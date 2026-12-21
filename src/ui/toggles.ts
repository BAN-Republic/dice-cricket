/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 868, 869, 870, 871 */
import { SET, saveSet } from '../state';
import { hush, say } from '../audio/voice';
import { app } from './router';

const TI={band:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',voice:'<path d="M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',snd:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',pro:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 21h8M12 16v5"/>',auto:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3-6.5 7-6.8M15 18l2 2 4-4"/>',pure:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/><circle cx="12" cy="12" r="1.2"/>',players:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.4M17 6h2.5a2.5 2.5 0 0 1-2.6 3.4M12 14v3M8.5 20h7l-1-3h-5z"/>',how:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',set:'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'};
const TGI=p=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function tgl(k,l){return `<button class="tg ${SET[k]?'on':''}" data-t="${k}" aria-pressed="${!!SET[k]}"><span class="sw"></span>${TI[k]?TGI(TI[k]):''}${l}</button>`}
function bindTgl(){app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;SET[k]=!SET[k];saveSet();if(k==='voice'){SET.voice?say('Voice commentary on.'):hush()}b.classList.toggle('on',SET[k]);b.setAttribute('aria-pressed',SET[k])})}

export { TI, TGI, tgl, bindTgl };
