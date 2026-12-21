/**
 * Dice Cricket stats helper: a Cloudflare Worker.
 *
 * The game sends team and player names. This Worker asks Claude (with web search)
 * for their latest career stats and the head-to-head record, and sends back JSON.
 * Your Anthropic API key stays here, never in the web page.
 *
 * Settings (Cloudflare dashboard → your Worker → Settings → Variables and Secrets):
 *   ANTHROPIC_API_KEY  (Secret, required)  your key from console.anthropic.com
 *   ALLOWED_ORIGINS    (Text, required)    your site address, e.g. https://dicecricket.netlify.app
 *                                          separate several with commas; add "null" to test from a file on your computer
 *   MODEL              (Text, optional)    default claude-sonnet-5-5 (claude-haiku-5-5 is cheaper)
 *   DAILY_LIMIT        (Text, optional)    lookups per visitor per day, default 20
 */

const FORMATS = ['T20I', 'ODI', 'Test', 'T20 (all T20 matches, career)'];
const CACHE_HOURS = 24;

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const ok = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : (allowed[0] || ''),
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type',
      'Vary': 'Origin',
    };
    const reply = (body, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'content-type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers: cors });
    if (request.method !== 'POST') return reply({ error: 'POST only' }, 405);
    if (!ok) return reply({ error: 'This site is not allowed to use the helper' }, 403);
    if (!env.ANTHROPIC_API_KEY) return reply({ error: 'ANTHROPIC_API_KEY is not set' }, 500);

    // Only accept the shape the game sends; the Worker writes the prompt itself.
    let req;
    try { req = await request.json(); } catch { return reply({ error: 'Bad JSON' }, 400); }
    const clean = s => String(s || '').replace(/[^\p{L}\p{N} .,'’()&-]/gu, '').trim().slice(0, 40);
    const list = a => (Array.isArray(a) ? a : []).map(clean).filter(Boolean).slice(0, 30);
    const format = FORMATS.includes(req.format) ? req.format : 'T20I';
    const teamA = clean(req.teamA), teamB = clean(req.teamB);
    const playersA = list(req.playersA), playersB = list(req.playersB);
    if (!teamA || !teamB || !playersA.length || !playersB.length) return reply({ error: 'Missing teams or players' }, 400);

    // Same request within a day → cached answer, no cost.
    const key = await sha256(JSON.stringify({ format, teamA, teamB, playersA, playersB }));
    const cacheKey = new Request('https://cache.dicecricket/' + key);
    const cache = caches.default;
    const hit = await cache.match(cacheKey);
    if (hit) return reply(await hit.json());

    // Simple per-visitor daily limit (per Worker location; good enough to stop abuse).
    const ip = request.headers.get('CF-Connecting-IP') || 'anon';
    const limit = parseInt(env.DAILY_LIMIT || '20', 10);
    const day = new Date().toISOString().slice(0, 10);
    const rlKey = new Request(`https://rl.dicecricket/${day}/${await sha256(ip)}`);
    const used = parseInt((await (await cache.match(rlKey))?.text()) || '0', 10);
    if (used >= limit) return reply({ error: 'Daily limit reached' }, 429);
    ctx.waitUntil(cache.put(rlKey, new Response(String(used + 1), { headers: { 'Cache-Control': 'max-age=86400' } })));

    const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const prompt = `You are a cricket statistician. Use web search for the latest figures (today is ${today}). Give each listed player's ${format} career statistics, and the ${format} head-to-head record between ${teamA} and ${teamB}.
${teamA}: ${playersA.join('; ')}
${teamB}: ${playersB.join('; ')}
Reply with JSON only, no prose: {"asOf":"date","players":[{"name":"exactly as listed","type":"pace"|"spin"|"none","bat":{"inns":number,"runs":number,"avg":number,"sr":number},"bowl":{"wkts":number,"avg":number,"econ":number}}],"h2h":{"matches":number,"aWins":number,"bWins":number}|null,"sources":[{"title":"","url":""}]}. "type" is the player's bowling type. aWins = ${teamA} wins. Use null for any number you cannot find; never invent figures.`;

    try {
      const out = await askClaude(env, prompt);
      const json = extractJson(out.text);
      if (!json || !Array.isArray(json.players)) return reply({ error: 'Could not read stats' }, 502);
      if (!Array.isArray(json.sources) || !json.sources.length) json.sources = out.sources.slice(0, 4);
      ctx.waitUntil(cache.put(cacheKey, new Response(JSON.stringify(json), {
        headers: { 'content-type': 'application/json', 'Cache-Control': `max-age=${CACHE_HOURS * 3600}` },
      })));
      return reply(json);
    } catch (e) {
      return reply({ error: 'Lookup failed' }, e && e.status === 429 ? 429 : 502);
    }
  },
};

async function askClaude(env, prompt) {
  const messages = [{ role: 'user', content: prompt }];
  const sources = [];
  // Web search can pause a long turn; continue it a couple of times.
  for (let i = 0; i < 3; i++) {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: env.MODEL || 'claude-sonnet-5-5',
        max_tokens: 6000,
        messages,
        tools: [{ type: 'web_search_20260318', name: 'web_search', max_uses: 6 }],
      }),
    });
    if (!r.ok) { const e = new Error('api ' + r.status); e.status = r.status; throw e; }
    const data = await r.json();
    for (const b of data.content || []) {
      for (const c of b.citations || []) if (c.url && !sources.some(s => s.url === c.url)) sources.push({ title: c.title || 'source', url: c.url });
    }
    if (data.stop_reason === 'pause_turn') { messages.push({ role: 'assistant', content: data.content }); continue; }
    const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    return { text, sources };
  }
  throw new Error('too many pauses');
}

function extractJson(t) {
  if (!t) return null;
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(t.slice(a, b + 1)); } catch { return null; }
}

async function sha256(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('');
}
