/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 613, 617, 618, 1917, 1972 */
import { LRES, POOLS, RES, RETD } from '../data/pools';

function parseXI(str){return str.split(',').map(s=>{const m=s.trim().match(/^(\*?)(.+)\|([BWAP])(\d+)?(?:\/(\d+))?$/);if(!m)return null;
 const r=m[3],x=m[4]?+m[4]:null,y=m[5]?+m[5]:null;let bat,bowl;
 if(r==='P'){bowl=x||76;bat=20}else if(r==='A'){bat=x||70;bowl=y||70}else{bat=x||74;bowl=r==='W'?5:18}
 return {n:m[2].trim(),r,bat,bowl,c:!!m[1]}}).filter(Boolean)}
function findTeam(pool,id){return POOLS[pool].teams.find(t=>t[0]===id)}
function teamObj(pool,id,xk,h){const t=findTeam(pool,id);let s=t[4];
 if(xk==='test'&&t[5])s=t[5];else if(xk==='odi'&&t[6])s=t[6];
 return {id:t[0],n:t[1],s:t[0],c1:t[2],c2:t[3],xi:parseXI(s),h:h||0,pool,xk}}
function squadOf(t){if(t._sq)return t._sq;const T=findTeam(t.pool,t.id),seen=new Set(t.xi.map(p=>p.n).concat(t.pool==='intl'?[...(RETD[t.xk==='test'?'test':t.xk==='odi'?'odi':'t20']||[])]:[])),out=t.xi.slice();
 [T[4],T[5],T[6],t.pool==='intl'?RES[t.id]:LRES[t.id]].filter(Boolean).forEach(s=>parseXI(s).forEach(p=>{if(!seen.has(p.n)){seen.add(p.n);out.push(p)}}));Object.defineProperty(t,'_sq',{value:out,writable:true,enumerable:false});return out}
function setCap(t,n){squadOf(t).forEach(p=>p.c=p.n===n)}

export { parseXI, findTeam, teamObj, squadOf, setCap };
