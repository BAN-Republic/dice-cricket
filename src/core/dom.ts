/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 605, 606, 621, 867 */

/* ================= HELPERS ================= */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const badge=(t,cls='')=>`<span class="bd ${cls}" style="--a:${t.c1||t[2]};--b:${t.c2||t[3]}">${esc(t.s||t[0])}</span>`;
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

export { $, esc, badge, RM };
