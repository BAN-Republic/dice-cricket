/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 767, 769, 778, 779, 780, 781, 786, 797, 798, 799, 800, 805 */
import { R, ordinal } from '../core/util';
import { REC, S, SET, saveRec } from '../state';
import { POOLS } from '../data/pools';
import { COMPS } from '../data/comps';
import { findTeam, setCap, squadOf, teamObj } from './teams';
import { randCond } from './odds';
import { aiBest } from './selection';
import { recForm } from './form';
import { mkMatch, scoreStr, startInn } from './match';
import { simToEnd } from './resolve';

/* ================= TOURNAMENTS ================= */
function rr(ids){const a=ids.slice();if(a.length%2)a.push(null);const n=a.length,rounds=[];
 for(let r=0;r<n-1;r++){const p=[];for(let i=0;i<n/2;i++){const x=a[i],y=a[n-1-i];if(x&&y)p.push(r%2?[y,x]:[x,y])}rounds.push(p);a.splice(1,0,a.pop())}return rounds}
function newTour(c,o){const T={cid:c.id,pool:c.pool,human:{},ov:o.ov,test:!!o.test,xk:o.test?'test':(c.xi||'t20'),fx:[],stage:'group',tab:{},groups:[],champ:null,kind:c.kind};
 o.mine.forEach((id,i)=>{if(id)T.human[id]=i+1});
 if(c.kind==='series'){T.ids=o.pair;T.stage='series';for(let i=0;i<o.len;i++)T.fx.push({a:o.pair[i%2],b:o.pair[(i+1)%2],st:o.len===1?(c.id==='wtc'?'Final':'One-off match'):`${ordinal(i+1)} ${T.test?'Test':'match'}`});return T}
 const ids=c.teams||POOLS[c.pool].teams.map(t=>t[0]);T.ids=ids;const g=c.groups;
 for(let k=0;k<g;k++)T.groups.push([]);
 ids.forEach((id,i)=>{const p=i%(2*g);T.groups[p<g?p:2*g-1-p].push(id);T.tab[id]={p:0,w:0,l:0,t:0,d:0,pts:0,rf:0,bf:0,ra:0,bb:0}});
 const rs=T.groups.map(gr=>rr(gr)),mx=Math.max(...rs.map(r=>r.length));
 for(let r=0;r<mx;r++)rs.forEach((gr,k)=>(gr[r]||[]).forEach(([a,b])=>T.fx.push({a,b,st:g>1?`Group ${'ABCD'[k]}`:'League',g:k})));
 T.adv=c.adv;return T}
const nrr=x=>x.bf&&x.bb?((x.rf/x.bf-x.ra/x.bb)*6):0;
function standings(T,k){return T.groups[k].slice().sort((a,b)=>T.tab[b].pts-T.tab[a].pts||nrr(T.tab[b])-nrr(T.tab[a]))}
function nextFx(T){return T.fx.find(f=>!f.res)}
function recordFx(T,f,m){recForm(T,m);const w=m.res.w;f.res={w:w==null?null:m.t[w].id,txt:m.res.txt,sa:`${m.t[0].s} ${scoreStr(m,0)}`,sb:`${m.t[1].s} ${scoreStr(m,1)}`,potm:m.res.potm};
 if(T.stage==='group'){const ins=m.inns.filter(x=>!x.sup);
  ins.forEach(I=>{const ta=T.tab[m.t[I.bat].id],tb=T.tab[m.t[I.bowl].id],balls=I.wk>=10?I.ov*6:I.b;ta.rf+=I.runs;ta.bf+=balls;tb.ra+=I.runs;tb.bb+=balls});
  [0,1].forEach(i=>{const x=T.tab[m.t[i].id];x.p++;if(w==null){x.d++;x.pts+=1}else if(w===i){x.w++;x.pts+=2}else x.l++})}
 progress(T)}
function progress(T){if(nextFx(T))return;const c=COMPS.find(x=>x.id===T.cid);
 if(T.stage==='series'){const w={};T.fx.forEach(f=>{if(f.res.w)w[f.res.w]=(w[f.res.w]||0)+1});const [a,b]=T.ids,wa=w[a]||0,wb=w[b]||0;
  T.stage='done';T.champ=wa>wb?a:wb>wa?b:null;T.sum=wa===wb?`Series drawn ${wa}-${wb}`:`${tname(T,T.champ)} win ${Math.max(wa,wb)}-${Math.min(wa,wb)}`;onChamp(T);return}
 if(T.stage==='group'){const q=T.groups.map((g,k)=>standings(T,k).slice(0,T.adv));let pairs;
  if(T.groups.length===1){const s=q[0];pairs=T.adv>=4?[[s[0],s[3]],[s[1],s[2]]]:[[s[0],s[1]]]}
  else if(T.groups.length===2)pairs=[[q[0][0],q[1][1]],[q[1][0],q[0][1]]];
  else pairs=[[q[0][0],q[1][1]],[q[1][0],q[0][1]],[q[2][0],q[3][1]],[q[3][0],q[2][1]]];
  T.stage='ko';addKO(T,pairs);return}
 if(T.stage==='ko'){const last=T.fx.filter(f=>f.ko===T.kr);const ws=last.map(f=>f.res.w||f.a);
  if(ws.length===1){T.stage='done';T.champ=ws[0];T.sum=`${tname(T,ws[0])} are champions!`;onChamp(T);return}
  const p=[];for(let i=0;i<ws.length;i+=2)p.push([ws[i],ws[i+1]]);addKO(T,p)}}
function addKO(T,pairs){T.kr=(T.kr||0)+1;const lab=pairs.length===1?'Final':pairs.length===2?'Semi-final':'Quarter-final';pairs.forEach((p,i)=>T.fx.push({a:p[0],b:p[1],st:`${lab}${pairs.length>1?' '+(i+1):''}`,ko:T.kr}))}
function onChamp(T){if(T.champ&&T.human[T.champ]){const c=COMPS.find(x=>x.id===T.cid);REC.trophies.unshift({c:c.name,t:tname(T,T.champ),d:new Date().toLocaleDateString()});REC.trophies=REC.trophies.slice(0,30);saveRec()}}
const tname=(T,id)=>findTeam(T.pool,id)[1];
function fxMatch(T,f){const ha=T.human[f.a]||0,hb=T.human[f.b]||0;
 const ts=[teamObj(T.pool,f.a,T.xk,ha),teamObj(T.pool,f.b,T.xk,hb)];
 ts.forEach(t=>{t.xi0=t.xi.map(p=>p.n);const sv=T.sel&&T.sel[t.id];if(sv){const sq=squadOf(t),xi=sv.map(n=>sq.find(p=>p.n===n)).filter(Boolean);if(xi.length===11)t.xi=xi;if(T.cap&&T.cap[t.id]&&t.xi.some(p=>p.n===T.cap[t.id]))setCap(t,T.cap[t.id])}});
 return mkMatch(ts[0],ts[1],{ov:T.test?null:T.ov,test:T.test,pro:SET.pro,diff:SET.diff,ko:!!f.ko,label:f.st,tour:true})}
function simFx(T,f){const m=fxMatch(T,f);m.cond=randCond(m);const pS=S.T;S.T=T;try{aiBest(m)}finally{S.T=pS}m.t[0].h=0;m.t[1].h=0;m.toss=R(2);startInn(m,R(2),{ov:m.cfg.ov});simToEnd(m);recordFx(T,f,m)}

export { rr, newTour, nrr, standings, nextFx, recordFx, progress, addKO, onChamp, tname, fxMatch, simFx };
