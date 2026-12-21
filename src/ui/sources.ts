/**
 * Source links for live data. Only `https://` URLs are ever rendered (anything else from
 * the API is dropped), text is escaped, and links open with rel="noopener". From legacy.
 */
import { esc } from '../core/dom';

export const safeUrl = (u: unknown): string | null =>
  typeof u === 'string' && /^https:\/\//.test(u) ? u : null;

export const srcLinks = (s: unknown): string =>
  (Array.isArray(s) ? s : [])
    .map((x) =>
      x && safeUrl(x.url)
        ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title || 'source')}</a>`
        : '',
    )
    .filter(Boolean)
    .slice(0, 4)
    .join(' · ');
