/**
 * askClaude(): one server-side question to Claude with web search, returning the reply's
 * text and the web pages it cited.
 *
 * - Messages API via the official SDK; the API key comes from the Worker's secret only.
 * - Web search `web_search_20260318` (dynamic filtering runs in a code-execution container,
 *   so a resumed turn must carry the last `container.id`).
 * - `pause_turn`: the paused response is sent back unchanged, at most MAX_RESUMES times.
 * - One overall deadline (60 s) across all requests of the turn.
 * - Refusals: server-side fallbacks (`fallbacks: "default"`) are on for models that support
 *   them; a refusal that survives the chain is reported as `refused`.
 *
 * Errors are thrown as UpstreamError with a `kind` that worker/index.ts maps to an HTTP status.
 */
import Anthropic from '@anthropic-ai/sdk';

export const DEFAULT_MODEL = 'claude-sonnet-5-6';
export const TIMEOUT_MS = 60_000;
export const MAX_RESUMES = 3;
const MAX_TOKENS = 16_000;
const FALLBACK_BETA = 'server-side-fallback-2026-07-01';

/** Models that accept `fallbacks: "default"` (Haiku and older models don't). */
const FALLBACK_MODELS = /^claude-(opus-5(-[5-9])?|sonnet-5-[5-9]|fable-5(-\d+)?|mythos-5(-\d+)?)$/;

export type UpstreamKind = 'timeout' | 'unavailable' | 'refused' | 'bad_output';

export class UpstreamError extends Error {
  constructor(
    readonly kind: UpstreamKind,
    message: string,
  ) {
    super(message);
    this.name = 'UpstreamError';
  }
}

export interface AskEnv {
  ANTHROPIC_API_KEY?: string;
  MODEL?: string;
}
export interface AskOptions {
  /** For tests: the fetch the SDK uses. */
  fetch?: typeof fetch;
  timeoutMs?: number;
}
export interface Source {
  title: string;
  url: string;
}
export interface AskResult {
  text: string;
  sources: Source[];
  model: string;
}

type Msg = Anthropic.Beta.Messages.BetaMessage;
type MsgParam = Anthropic.Beta.Messages.BetaMessageParam;

export async function askClaude(
  env: AskEnv,
  prompt: string,
  opts: AskOptions = {},
): Promise<AskResult> {
  if (!env.ANTHROPIC_API_KEY)
    throw new UpstreamError('unavailable', 'ANTHROPIC_API_KEY is not set');
  const model = env.MODEL || DEFAULT_MODEL;
  const signal = AbortSignal.timeout(opts.timeoutMs ?? TIMEOUT_MS);
  const client = new Anthropic({
    apiKey: env.ANTHROPIC_API_KEY,
    // One quick retry on 429/5xx/connection errors; the overall deadline still applies.
    maxRetries: 1,
    timeout: opts.timeoutMs ?? TIMEOUT_MS,
    ...(opts.fetch ? { fetch: opts.fetch } : {}),
  });
  const useFallbacks = FALLBACK_MODELS.test(model);

  const messages: MsgParam[] = [{ role: 'user', content: prompt }];
  const sources: Source[] = [];
  let container: string | undefined;

  for (let i = 0; i <= MAX_RESUMES; i++) {
    let res: Msg;
    try {
      res = await client.beta.messages.create(
        {
          model,
          max_tokens: MAX_TOKENS,
          messages,
          tools: [{ type: 'web_search_20260318', name: 'web_search', max_uses: 6 }],
          output_config: { effort: 'medium' },
          ...(container ? { container } : {}),
          ...(useFallbacks ? { betas: [FALLBACK_BETA], fallbacks: 'default' as const } : {}),
        },
        { signal },
      );
    } catch (e) {
      throw toUpstream(e, signal);
    }

    if (res.container?.id) container = res.container.id;
    collectSources(res, sources);

    if (res.stop_reason === 'pause_turn') {
      messages.push({ role: 'assistant', content: res.content });
      continue;
    }
    if (res.stop_reason === 'refusal') {
      throw new UpstreamError('refused', `refused (${res.stop_details?.category ?? 'unknown'})`);
    }
    const text = res.content
      .filter((b): b is Anthropic.Beta.Messages.BetaTextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('');
    return { text, sources, model: res.model };
  }
  throw new UpstreamError('unavailable', 'turn still paused after the resume limit');
}

/** Cited web pages, de-duplicated, in order of first citation (legacy behaviour). */
function collectSources(res: Msg, out: Source[]) {
  for (const b of res.content) {
    if (b.type !== 'text' || !b.citations) continue;
    for (const c of b.citations) {
      if (c.type !== 'web_search_result_location' || !c.url) continue;
      if (!out.some((s) => s.url === c.url)) out.push({ title: c.title || 'source', url: c.url });
    }
  }
}

function toUpstream(e: unknown, signal: AbortSignal): UpstreamError {
  if (e instanceof UpstreamError) return e;
  if (signal.aborted || e instanceof Anthropic.APIConnectionTimeoutError) {
    return new UpstreamError('timeout', 'Claude did not answer in time');
  }
  if (e instanceof Anthropic.APIError) {
    // 429/5xx/overload, bad key, bad request: all "the lookup is unavailable" to the player.
    // The status is logged; the key and the response body are not.
    console.error('anthropic error', e.status ?? 'network', e.name);
    return new UpstreamError('unavailable', `Claude API error ${e.status ?? 'network'}`);
  }
  console.error('anthropic call failed', e instanceof Error ? e.name : typeof e);
  return new UpstreamError('unavailable', 'Claude API call failed');
}

/** The JSON object in a reply: from the first "{" to the last "}" (legacy extractJson). */
export function extractJson(t: string): unknown {
  if (!t) return null;
  const a = t.indexOf('{'),
    b = t.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try {
    return JSON.parse(t.slice(a, b + 1));
  } catch {
    return null;
  }
}
