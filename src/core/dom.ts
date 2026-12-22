/**
 * DOM helpers (from legacy). The UI renders HTML strings and then looks up the ids it has
 * just rendered, reading element-specific properties (.value, .dataset, .checked …), so
 * $() returns `any` rather than forcing a cast at every one of its ~300 call sites.
 */
export const $ = (s: string): any => document.querySelector(s);

const ESC: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
/** Escape any value for use in HTML text or a quoted attribute. */
export const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

/** A team badge; `t` is a team object ({s, c1, c2}) or a packed pool row ([id, name, c1, c2]). */
export const badge = (t: any, cls = ''): string =>
  `<span class="bd ${cls}" style="--a:${t.c1 || t[2]};--b:${t.c2 || t[3]}">${esc(t.s || t[0])}</span>`;

export const RM = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
