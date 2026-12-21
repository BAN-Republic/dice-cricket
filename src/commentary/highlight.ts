/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1805, 1810, 1811 */
import { esc } from '../core/dom';
import { sn } from '../core/util';

function hlText(t,h,k){const mk=(s,n,c)=>{if(!n)return s;for(const x of [n,sn(n)]){if(x&&x.length>1&&s.includes(x))return s.split(x).join(`⟦${c}|${x}⟧`)}return s};
 if(k==='w'){if(h.ro&&h.fld){t=mk(t,h.fld,'f');t=mk(t,h.bat,'o')}else{t=mk(t,h.bowl,'w');if(h.fld&&h.fld!==h.bowl)t=mk(t,h.fld,'f');t=mk(t,h.bat,'o')}}
 else if(h.k==='runs'||h.k==='drop')t=mk(t,h.bat,'b');
 else if(h.k==='dot')t=mk(t,h.bowl,'w');
 return t}
const hlr=s=>esc(s).replace(/⟦(\w)\|([^⟧]+)⟧/g,'<b class="h$1">$2</b>');
const unhl=s=>String(s).replace(/⟦\w\|([^⟧]+)⟧/g,'$1');

export { hlText, hlr, unhl };
