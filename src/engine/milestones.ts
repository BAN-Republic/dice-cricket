/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1600 */
import { ovs, sn } from '../core/util';
import { REC } from '../state';
import { addC } from './match';

/* ---- milestones & celebrations ---- */
function milestones(m,I,sb,bf,bat,bp,kind,oc,r0){const c=[],T=m.t[I.bat],hum=m.t.some(t=>t.h);
 if((kind==='runs'||kind==='drop')&&!sb.out)[50,100,150,200].forEach(x=>{if(r0<x&&sb.r>=x)c.push({k:x>=100?'100':'50',t:x===50?'FIFTY!':x===100?'CENTURY!':x===150?'150 UP!':'DOUBLE CENTURY!',sub:`${sn(bat.n)} · ${sb.r} off ${sb.b} balls · ${sb.f} fours, ${sb.s} sixes`})});
 if(kind!=='wd'&&kind!=='nb'){if(kind==='out'&&oc.cred){bf.ht=(bf.ht||0)+1;if(bf.ht===2)c.push({k:'on',t:'ON A HAT-TRICK!',sub:`${sn(bp.n)} has two in two`});if(bf.ht===3){c.push({k:'ht',t:'HAT-TRICK!',sub:`${sn(bp.n)} — three wickets in three balls!`});addC(m,`HAT-TRICK for ${bp.n}!`,'x')}}else bf.ht=0}
 if(kind==='out'&&oc.cred&&bf.w===5){c.push({k:'5w',t:'FIVE-WICKET HAUL!',sub:`${sn(bp.n)} · ${bf.w}/${bf.r} in ${ovs(bf.b)} overs`});addC(m,`Five-wicket haul for ${bp.n}: ${bf.w}/${bf.r}.`,'x')}
 if(hum&&!I.sup){const rec=(t,s)=>{c.push({k:'rec',t,sub:s});addC(m,`${t} ${s}.`,'x')};
  if(REC.tot&&!I.rt&&I.runs>REC.tot.v){I.rt=1;rec('NEW RECORD!',`Highest team total: ${T.n} ${I.runs}`)}
  if(REC.bat&&!sb.rb&&!sb.out&&sb.r>REC.bat.v){sb.rb=1;rec('RECORD BROKEN!',`Highest individual score: ${sn(bat.n)} ${sb.r}*`)}
  if(REC.six&&REC.six.v>0&&!I.rs&&I.six>REC.six.v){I.rs=1;rec('SIX RECORD!',`Most sixes in an innings: ${I.six}`)}
  if(REC.bowl&&!bf.rb&&kind==='out'&&bf.w>=3&&(bf.w>REC.bowl.w||(bf.w===REC.bowl.w&&bf.r<REC.bowl.r))){bf.rb=1;rec('BEST FIGURES EVER!',`${sn(bp.n)} ${bf.w}/${bf.r}`)}}
 return c}

export { milestones };
