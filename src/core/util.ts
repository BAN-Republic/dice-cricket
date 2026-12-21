/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 607, 608, 609, 610, 700, 1205, 1409, 1852 */
import { rng } from './rng';

const R=n=>Math.floor(rng()*n);
const pick=a=>a[R(a.length)];
const ovs=b=>`${Math.floor(b/6)}.${b%6}`;
const pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const ordinal=n=>n+(['th','st','nd','rd'][(n%100-20)%10]||['th','st','nd','rd'][n%100]||'th');

/* ================= CONDITIONS & STATS ENGINE ================= */
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function wpick(o){const t=Object.values(o).reduce((a,b)=>a+b,0);let r=rng()*t;for(const k in o){r-=o[k];if(r<0)return k}return Object.keys(o)[0]}
const sn=n=>{const w=String(n).split(' ');let i=w.length-1;while(i>0&&/^[a-z]/.test(w[i-1]))i--;return w.slice(i).join(' ')};

export { R, pick, ovs, pl, ordinal, clamp, wpick, sn };
