/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1226, 1261, 1263, 1264, 1265, 1266, 1267, 1268, 1269, 1271, 1272, 1281, 1283, 1284, 1285, 1289, 1299 */
import { esc } from '../core/dom';
import { lcGet, lcSet } from './cache';
import { squadOf } from '../engine/teams';
import { fmtKey, rateFrom } from '../engine/odds';

const today=()=>new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});

/* ---- live data via Claude + web search ---- */
/* ================= WEBSITE SETTINGS =================
   Hosting this file on your own website? Paste the address of your stats helper below
   (see SETUP.md). Leave it empty to use built-in ratings. Live weather needs nothing:
   outside Claude it comes from Open-Meteo automatically. */
const SITE={statsUrl:''};
/* ==================================================== */
let SMP=null,SMPws=false;
try{const u=window.claude&&window.claude.use&&window.claude.use('sample');if(u&&u.then)u.then(async s=>{SMP=s;if(s){try{SMPws=!!(await s.limits()).webSearch}catch(e){}}}).catch(()=>{})}catch(e){}
async function ask(prompt,sig){if(!SMP)throw {code:'none'};return await SMP.json(prompt,{webSearch:SMPws,modelTier:'default',signal:sig})}
const canStats=()=>!!(SMP||SITE.statsUrl);
/* outside Claude: team and player stats from your own helper (SETUP.md) */
async function siteStats(req,sig){const r=await fetch(SITE.statsUrl,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(req),signal:sig});
 if(r.status===429)throw {code:'rate_limited'};if(!r.ok)throw {code:'bad'};return await r.json()}
const safeUrl=u=>typeof u==='string'&&/^https:\/\//.test(u)?u:null;
const srcLinks=s=>(Array.isArray(s)?s:[]).map(x=>x&&safeUrl(x.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title||'source')}</a>`:'').filter(Boolean).slice(0,4).join(' · ');
async function liveStats(m,sig){const fk=fmtKey(m),fl=fk==='test'?'Test':fk==='odi'?'ODI':m.t[0].pool==='intl'?'T20I':'T20 (all T20 matches, career)';
 const k=`st4:${fk}:${m.t[0].id}${m.t[0].h?'s':''}:${m.t[1].id}${m.t[1].h?'s':''}:${m.t[0].pool}`;const c=lcGet(k,24);if(c)return c;
 const names=t=>(t.h?squadOf(t):t.xi).map(p=>p.n).join('; ');
 if(!SMP){const L=t=>(t.h?squadOf(t):t.xi).map(p=>p.n);const r=await siteStats({format:fl,teamA:m.t[0].n,teamB:m.t[1].n,playersA:L(m.t[0]),playersB:L(m.t[1])},sig);
  if(!r||!Array.isArray(r.players))throw {code:'bad'};lcSet(k,r);return r}
 const r=await ask(`You are a cricket statistician. Use web search for the latest figures (today is ${today()}). Give each listed player's ${fl} career statistics, and the ${fl} head-to-head record between ${m.t[0].n} and ${m.t[1].n}.
${m.t[0].n}: ${names(m.t[0])}
${m.t[1].n}: ${names(m.t[1])}
Reply with JSON only, no prose: {"asOf":"date","players":[{"name":"exactly as listed","type":"pace"|"spin"|"none","bat":{"inns":number,"runs":number,"avg":number,"sr":number},"bowl":{"wkts":number,"avg":number,"econ":number}}],"h2h":{"matches":number,"aWins":number,"bWins":number}|null,"sources":[{"title":"","url":""}]}. "type" is the player's bowling type. aWins = ${m.t[0].n} wins. Use null for any number you cannot find; never invent figures.`,sig);
 if(!r||!Array.isArray(r.players))throw {code:'bad'};lcSet(k,r);return r}
function applyStats(m,r){const fk=fmtKey(m),by={};r.players.forEach(x=>{if(x&&x.name)by[String(x.name).toLowerCase()]=x});let n=0;
 m.t.forEach(t=>(t.h?squadOf(t):t.xi).forEach(p=>{const s=by[p.n.toLowerCase()];if(s){rateFrom(p,s,fk);n++}}));
 if(r.h2h&&r.h2h.aWins!=null&&r.h2h.bWins!=null)m.h2h={a:+r.h2h.aWins||0,b:+r.h2h.bWins||0,n:+r.h2h.matches||0};
 m.live={asOf:r.asOf||today(),n,src:r.sources||[]};return n}

export { today, SITE, SMP, SMPws, lcGet, lcSet, ask, canStats, siteStats, safeUrl, srcLinks, liveStats, applyStats };
