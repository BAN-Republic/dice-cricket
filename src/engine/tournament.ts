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
function rr(ids: any){const a=ids.slice();if(a.length%2)a.push(null);const n=a.length,rounds=[];
 for(let r=0;r<n-1;r++){const p=[];for(let i=0;i<n/2;i++){const x=a[i],y=a[n-1-i];if(x&&y)p.push(r%2?[y,x]:[x,y])}rounds.push(p);a.splice(1,0,a.pop())}return rounds}
function newTour(c: any,o: any){const T: Record<string, any>={cid:c.id,pool:c.pool,human:{},ov:o.ov,test:!!o.test,xk:o.test?'test':(c.xi||'t20'),fx:[],stage:'group',tab:{},groups:[],champ:null,kind:c.kind};
 o.mine.forEach((id: any,i: any)=>{if(id)T.human[id]=i+1});
 if(c.kind==='series'){T.ids=o.pair;T.stage='series';for(let i=0;i<o.len;i++)T.fx.push({a:o.pair[i%2],b:o.pair[(i+1)%2],st:o.len===1?(c.id==='wtc'?'Final':'One-off match'):`${ordinal(i+1)} ${T.test?'Test':'match'}`});return T}
 const ids=c.teams||POOLS[c.pool].teams.map((t: any)=>t[0]);T.ids=ids;const g=c.groups;
 for(let k=0;k<g;k++)T.groups.push([]);
 ids.forEach((id: any,i: any)=>{const p=i%(2*g);T.groups[p<g?p:2*g-1-p].push(id);T.tab[id]={p:0,w:0,l:0,t:0,d:0,pts:0,rf:0,bf:0,ra:0,bb:0}});
 const rs=T.groups.map((gr: any)=>rr(gr)),mx=Math.max(...rs.map((r: any)=>r.length));
 for(let r=0;r<mx;r++)rs.forEach((gr: any,k: any)=>(gr[r]||[]).forEach(([a,b]: any)=>T.fx.push({a,b,st:g>1?`Group ${'ABCD'[k]}`:'League',g:k})));
 T.adv=c.adv;return T}
const nrr=(x: any)=>x.bf&&x.bb?((x.rf/x.bf-x.ra/x.bb)*6):0;
function standings(T: any,k: any){return T.groups[k].slice().sort((a: any,b: any)=>T.tab[b].pts-T.tab[a].pts||nrr(T.tab[b])-nrr(T.tab[a]))}
function nextFx(T: any){return T.fx.find((f: any)=>!f.res)}
function recordFx(T: any,f: any,m: any){recForm(T,m);const w=m.res.w;f.res={w:w==null?null:m.t[w].id,txt:m.res.txt,sa:`${m.t[0].s} ${scoreStr(m,0)}`,sb:`${m.t[1].s} ${scoreStr(m,1)}`,potm:m.res.potm};
 if(T.stage==='group'){const ins=m.inns.filter((x: any)=>!x.sup);
  ins.forEach((I: any)=>{const ta=T.tab[m.t[I.bat].id],tb=T.tab[m.t[I.bowl].id],balls=I.wk>=10?I.ov*6:I.b;ta.rf+=I.runs;ta.bf+=balls;tb.ra+=I.runs;tb.bb+=balls});
  [0,1].forEach(i=>{const x=T.tab[m.t[i].id];x.p++;if(w==null){x.d++;x.pts+=1}else if(w===i){x.w++;x.pts+=2}else x.l++})}
 progress(T)}
function progress(T: any){if(nextFx(T))return;
 if(T.stage==='series'){const w: Record<string, any>={};T.fx.forEach((f: any)=>{if(f.res.w)w[f.res.w]=(w[f.res.w]||0)+1});const [a,b]=T.ids,wa=w[a]||0,wb=w[b]||0;
  T.stage='done';T.champ=wa>wb?a:wb>wa?b:null;T.sum=wa===wb?`Series drawn ${wa}-${wb}`:`${tname(T,T.champ)} win ${Math.max(wa,wb)}-${Math.min(wa,wb)}`;onChamp(T);return}
 if(T.stage==='group'){const q=T.groups.map((g: any,k: any)=>standings(T,k).slice(0,T.adv));let pairs;
  if(T.groups.length===1){const s=q[0];pairs=T.adv>=4?[[s[0],s[3]],[s[1],s[2]]]:[[s[0],s[1]]]}
  else if(T.groups.length===2)pairs=[[q[0][0],q[1][1]],[q[1][0],q[0][1]]];
  else pairs=[[q[0][0],q[1][1]],[q[1][0],q[0][1]],[q[2][0],q[3][1]],[q[3][0],q[2][1]]];
  T.stage='ko';addKO(T,pairs);return}
 if(T.stage==='ko'){const last=T.fx.filter((f: any)=>f.ko===T.kr);const ws=last.map((f: any)=>f.res.w||f.a);
  if(ws.length===1){T.stage='done';T.champ=ws[0];T.sum=`${tname(T,ws[0])} are champions!`;onChamp(T);return}
  const p=[];for(let i=0;i<ws.length;i+=2)p.push([ws[i],ws[i+1]]);addKO(T,p)}}
function addKO(T: any,pairs: any){T.kr=(T.kr||0)+1;const lab=pairs.length===1?'Final':pairs.length===2?'Semi-final':'Quarter-final';pairs.forEach((p: any,i: any)=>T.fx.push({a:p[0],b:p[1],st:`${lab}${pairs.length>1?' '+(i+1):''}`,ko:T.kr}))}
function onChamp(T: any){if(T.champ&&T.human[T.champ]){const c=COMPS.find(x=>x.id===T.cid);REC.trophies.unshift({c:c!.name,t:tname(T,T.champ),d:new Date().toLocaleDateString()});REC.trophies=REC.trophies.slice(0,30);saveRec()}}
const tname=(T: any,id: any)=>findTeam(T.pool,id)[1];
function fxMatch(T: any,f: any){const ha=T.human[f.a]||0,hb=T.human[f.b]||0;
 const ts=[teamObj(T.pool,f.a,T.xk,ha),teamObj(T.pool,f.b,T.xk,hb)];
 ts.forEach(t=>{t.xi0=t.xi.map((p: any)=>p.n);const sv=T.sel&&T.sel[t.id];if(sv){const sq=squadOf(t),xi=sv.map((n: any)=>sq.find((p: any)=>p.n===n)).filter(Boolean);if(xi.length===11)t.xi=xi;if(T.cap&&T.cap[t.id]&&t.xi.some((p: any)=>p.n===T.cap[t.id]))setCap(t,T.cap[t.id])}});
 return mkMatch(ts[0],ts[1],{ov:T.test?null:T.ov,test:T.test,pro:SET.pro,diff:SET.diff,ko:!!f.ko,label:f.st,tour:true})}
function simFx(T: any,f: any){const m: Record<string, any>=fxMatch(T,f);m.cond=randCond(m);const pS=S.T;S.T=T;try{aiBest(m)}finally{S.T=pS}m.t[0].h=0;m.t[1].h=0;m.toss=R(2);startInn(m,R(2),{ov:m.cfg.ov});simToEnd(m);recordFx(T,f,m)}

export { rr, newTour, nrr, standings, nextFx, recordFx, progress, addKO, onChamp, tname, fxMatch, simFx };
