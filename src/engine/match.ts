/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 690, 691, 692, 695, 698, 701, 702, 703, 708, 709, 710, 717, 718, 720, 722, 749, 751, 757 */
import { R, ordinal, ovs, pl } from '../core/util';
import { FOLLOW_ON } from '../data/comps';
import { VEN } from '../data/venues';
import { pitchKey } from './odds';
import { formFor } from './form';
import { hlText } from '../commentary/highlight';

/* ================= ENGINE ================= */
const cur=(m: any)=>m.inns[m.inns.length-1];
function mkMatch(tA: any,tB: any,cfg: any){return {t:[tA,tB],cfg,inns:[],res:null,tb:0,comm:[],pend:null,toss:null,timeUp:false,so:0}}
function newInn(m: any,bat: any,o: any){const T=m.t[bat];let order=T.xi.map((_: any,i: any)=>i);
 if(o.sup)order=order.slice().sort((a: any,b: any)=>T.xi[b].bat-T.xi[a].bat).slice(0,3);
 return {bat,bowl:1-bat,runs:0,wk:0,b:0,ov:o.ov||null,mw:o.sup?2:10,tg:o.tg||null,sup:!!o.sup,bats:order.map((i: any)=>({i,r:0,b:0,f:0,s:0,out:false,how:'',cf:Math.round(Math.max(10,Math.min(65,30+(T.xi[i].bat-70)*.6+formFor(m,T.xi[i]).bat*14)))})),rv:o.sup?1:2,nx:2,st:0,ns:1,bw:{},cur:null,prev:null,over:[],last:[],fow:[],done:false,dec:false,six:0}}
function pitchReport(m: any){const c=m.cond;if(!c)return '';const k=pitchKey(c),V=VEN[c.v]||[],g=V[0]||'the ground';
 const R: Record<string, any>={green:"There's a lovely tinge of green out here, and the key goes in with a bit of give. The quicks will be licking their lips",dust:"Look at this! The key goes in and the top just crumbles. This is going to turn square, mark my words",flat:"The key barely goes in! Rock hard, an absolute belter. Bowlers, I'm sorry, you're in for a long day",slow:"The key goes in, but there's no pace in this at all. It's two-paced, the ball will stop on them",bal:"The key goes in nicely. A good, even surface, something in it for everyone"};
 return `Pitch report from ${g}: car keys into the surface. ${R[k]||R.bal}!`}
function startInn(m: any,bat: any,o: any){m.inns.push(newInn(m,bat,o));const I=cur(m);if(m.inns.length===1&&m.cond&&!o.sup)addC(m,pitchReport(m),'x');
 addC(m,`${I.sup?'SUPER OVER: ':''}${m.t[bat].n} begin ${I.sup?'':'their '+ordinal(m.inns.filter((x: any)=>x.bat===bat&&!x.sup).length)+' '}innings${I.tg?` needing ${I.tg} to win`:''}.`,'x')}
function addC(m: any,t: any,k: any){t=String(t).replace(/([!?])\.(\s|$)/g,'$1$2');if(m._hl&&typeof hlText==='function')t=hlText(t,m._hl,k||'');m.comm.unshift({t,k:k||''});if(m.comm.length>80)m.comm.length=80}
function maxOvers(m: any){const I=cur(m);if(I.sup)return 1;if(m.cfg.test)return 999;return Math.max(1,Math.ceil(m.cfg.ov/5))}
function eligible(m: any): any[]{const I=cur(m),T=m.t[I.bowl],mx=maxOvers(m);
 const l=T.xi.map((p: any,i: any)=>({p,i,o:Math.floor(((I.bw[i]||{}).b||0)/6)})).filter((x: any)=>x.i!==I.prev);
 let a=l.filter((x: any)=>(x.p.r==='P'||x.p.r==='A')&&x.o<mx);if(!a.length)a=l.filter((x: any)=>x.o<mx);if(!a.length)a=l;return a}
function setBowler(m: any,i: any){const I=cur(m);I.cur=i;if(!I.bw[i])I.bw[i]={b:0,r:0,w:0,cf:Math.round(Math.max(25,Math.min(80,50+(m.t[I.bowl].xi[i].bowl-75)/2+formFor(m,m.t[I.bowl].xi[i]).bowl*14)))}}
const cfLab=(v: any)=>v>=75?'In the zone':v>=55?'Set':v>=35?'Settling':'Nervous',rhLab=(v: any)=>v>=75?'In rhythm':v>=55?'Settled':v>=35?'Steady':'Rattled',cfCls=(v: any)=>v>=75?'hot':v>=55?'set':v>=35?'mid':'cold';
function surv(bat: any,bw: any){return Math.max(.02,Math.min(.2,.05+(bat.bat-70)/200-(bw.bowl-75)/250))}
function totals(m: any){const t=[0,0];m.inns.forEach((x: any)=>{if(!x.sup)t[x.bat]+=x.runs});return t}
function aiDeclare(m: any){const I=cur(m),n=m.inns.length,t=totals(m),lead=t[I.bat]-t[1-I.bat];
 if((n===3&&lead>=200)||(n===1&&I.runs>=380)||(n===2&&lead>=250)){I.done=true;I.dec=true;addC(m,`${m.t[I.bat].n} declare at ${I.runs}/${I.wk}.`,'x')}}
function declare(m: any){const I=cur(m);I.done=true;I.dec=true;addC(m,`${m.t[I.bat].n} declare at ${I.runs}/${I.wk}.`,'x')}
// called when current innings is done. returns 'fo' if a follow-on decision is pending
function advance(m: any){const I=m.inns,n=I.length,L=I[n-1];
 if(!m.cfg.test){
  if(L.sup){const sups=I.filter((x: any)=>x.sup);
   if(sups.length%2===1){startInn(m,1-L.bat,{ov:1,sup:true,tg:L.runs+1});return}
   const A=sups[sups.length-2];
   if(L.runs>=L.tg)return finish(m,L.bat,'won the Super Over');
   if(L.runs<A.runs)return finish(m,A.bat,'won the Super Over');
   m.so++;if(m.so>=3){const w=R(2);return finish(m,w,'won the bowl-out after three tied Super Overs!')}
   addC(m,'Super Over tied! Another one!','x');startInn(m,L.bat,{ov:1,sup:true});return}
  if(n===1){startInn(m,1-L.bat,{ov:m.cfg.ov,tg:L.runs+1});return}
  const A=I[0],B=I[1];
  if(B.runs>=B.tg){const left=B.ov*6-B.b;return finish(m,B.bat,`won by ${pl(10-B.wk,'wicket')}${left?` (${pl(left,'ball')} left)`:''}`)}
  if(B.runs<A.runs)return finish(m,A.bat,`won by ${pl(A.runs-B.runs,'run')}`);
  addC(m,'MATCH TIED! We go to a Super Over!','x');startInn(m,B.bat,{ov:1,sup:true});return}
 if(m.timeUp)return finish(m,null,'Match drawn — time ran out on day 5');
 const t=totals(m);
 if(n===1){startInn(m,1-L.bat,{});return}
 if(n===2){const f=I[0].bat,lead=t[f]-t[1-f];
  if(lead>=FOLLOW_ON&&!m.foDone){m.pend={k:'fo',team:f,lead};if(!m.t[f].h)return decideFO(m,true);return 'fo'}
  startInn(m,f,{});return}
 if(n===3){const a=L.bat,o=1-a,d=t[a]-t[o];
  if(d<0)return finish(m,o,`won by an innings and ${pl(-d,'run')}`);
  startInn(m,o,{tg:d+1});return}
 const o=1-L.bat;
 if(L.runs>=L.tg)return finish(m,L.bat,`won by ${pl(10-L.wk,'wicket')}`);
 if(L.runs===L.tg-1&&!L.dec)return finish(m,null,'Match TIED — only the third tied Test ever!');
 return finish(m,o,`won by ${pl(L.tg-1-L.runs,'run')}`)}
function decideFO(m: any,enf: any){const f=m.pend.team;m.foDone=true;m.pend=null;
 if(enf){addC(m,`${m.t[f].n} enforce the follow-on!`,'x');startInn(m,1-f,{})}else startInn(m,f,{})}
function finish(m: any,w: any,txt: any){m.res={w,txt:w==null?txt:`${m.t[w].n} ${txt}`};
 // player of the match
 let best: any=null;m.inns.forEach((I: any)=>{const T=m.t[I.bat],B=m.t[I.bowl];
  I.bats.forEach((b: any)=>{if(!b.b)return;const s=b.r+(b.r>=50?20:0)+(I.bat===w?10:0);const p=T.xi[b.i].n;if(!best||s>best.s)best={s,n:p,t:T.n,d:`${b.r}${b.out?'':'*'} (${b.b})`}});
  Object.entries(I.bw).forEach(([i,f])=>{const s=(f as any).w*22-(f as any).r*.4+(I.bowl===w?10:0);if((f as any).w&&(!best||s>best.s))best={s,n:B.xi[i].n,t:B.n,d:`${(f as any).w}/${(f as any).r}`}})});
 m.res.potm=best;addC(m,m.res.txt+'.','x');return 'end'}
function scoreStr(m: any,i: any){const ins=m.inns.filter((x: any)=>x.bat===i&&!x.sup);if(!ins.length)return 'Yet to bat';
 return ins.map((x: any)=>`${x.runs}${x.wk<10?'/'+x.wk:''}${x.dec?'d':''}`).join(' & ')+(m.cfg.test?'':` (${ovs(ins[0].b)})`)}

export { cur, mkMatch, newInn, pitchReport, startInn, addC, maxOvers, eligible, setBowler, cfLab, rhLab, cfCls, surv, totals, aiDeclare, declare, advance, decideFO, finish, scoreStr };
