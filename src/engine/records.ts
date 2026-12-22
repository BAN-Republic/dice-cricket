/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1094, 1348 */
import { REC, S, saveRec } from '../state';
import { recordFx } from './tournament';
import { saveTour } from '../services/tour-save';

function afterMatch(m){const hum=m.t.filter(t=>t.h);
 if(S.ctx==='tour'){const T=S.T,f=T.fx[S.fxi];if(f&&!f.res){recordFx(T,f,m);saveTour(T)}}
 if(!hum.length)return;REC.played++;recPlayers(m);capPlayers(REC.pl,MAX_PLAYERS);
 if(hum.length===1){const hi=m.t.indexOf(hum[0]);if(m.res.w===hi)REC.wins++;else if(m.res.w!=null)REC.losses++}
 m.inns.forEach(I=>{const T=m.t[I.bat],B=m.t[I.bowl],fmt=m.cfg.test?'Test':`${m.cfg.ov} ov`;if(I.sup)return;
  if(!REC.tot||I.runs>REC.tot.v)REC.tot={v:I.runs,d:`${T.n} ${I.runs}/${I.wk} v ${B.n} (${fmt})`};
  if(!REC.six||I.six>REC.six.v)REC.six={v:I.six,d:`${T.n} v ${B.n} (${fmt})`};
  I.bats.forEach(b=>{if(b.b&&(!REC.bat||b.r>REC.bat.v))REC.bat={v:b.r,d:`${T.xi[b.i].n} ${b.r}${b.out?'':'*'} (${b.b}) for ${T.n} (${fmt})`}});
  Object.entries(I.bw).forEach(([i,f])=>{if(f.w&&(!REC.bowl||f.w>REC.bowl.w||(f.w===REC.bowl.w&&f.r<REC.bowl.r)))REC.bowl={w:f.w,r:f.r,d:`${B.xi[i].n} ${f.w}/${f.r} for ${B.n} (${fmt})`}})});
 saveRec()}

/* ---- player records ---- */
// Phase 5.5: keep the 500 most recently played players (lp = REC.played when last seen;
// records from before 5.5 have no lp and go first).
const MAX_PLAYERS=500;
function capPlayers(pl,max){const ks=Object.keys(pl||{});if(ks.length<=max)return;
 ks.sort((a,b)=>(pl[b].lp||0)-(pl[a].lp||0)).slice(max).forEach(k=>{delete pl[k]})}
function recPlayers(m){if(!REC.pl)REC.pl={};const fmt=m.cfg.test?'Test':'LO';
 m.t.forEach((T,ti)=>T.xi.forEach((p,pi)=>{const key=p.n;const R0=REC.pl[key]||(REC.pl[key]={m:0,i:0,r:0,b:0,no:0,hs:0,hsno:false,f:0,s:0,h50:0,h100:0,w:0,bb:0,rc:0,best:null,t:T.n});R0.m++;R0.t=T.n;R0.lp=REC.played;
  m.inns.forEach(I=>{if(I.sup)return;if(I.bat===ti){const b=I.bats.find(x=>x.i===pi);if(b&&b.b){R0.i++;R0.r+=b.r;R0.b+=b.b;R0.f+=b.f;R0.s+=b.s;if(!b.out)R0.no++;if(b.r>R0.hs||(b.r===R0.hs&&!b.out)){R0.hs=b.r;R0.hsno=!b.out}if(b.r>=100)R0.h100++;else if(b.r>=50)R0.h50++}}
   if(I.bowl===ti){const f=I.bw[pi];if(f){R0.w+=f.w;R0.bb+=f.b;R0.rc+=f.r;if(f.w&&(!R0.best||f.w>R0.best.w||(f.w===R0.best.w&&f.r<R0.best.r)))R0.best={w:f.w,r:f.r}}}})}))}

export { afterMatch, recPlayers, capPlayers, MAX_PLAYERS };
