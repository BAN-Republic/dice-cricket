/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 760, 1548, 1814, 1864, 1903 */
import { rng } from '../core/rng';
import { R, ovs, pick, pl, sn, wpick } from '../core/util';
import { SET } from '../state';
import { TEST_OVERS } from '../data/comps';
import { POS } from '../data/text';
import { faceW, outP } from './odds';
import { FIELDS, curField, fq } from './fields';
import { ballEff, deliver, effApply } from './deliveries';
import { aiBowler, aiDelivery, aiShot } from './ai';
import { bndText, bowledText, energize, intro } from '../commentary/calls';
import { addC, advance, aiDeclare, cur, decideFO, setBowler, surv } from './match';
import { milestones } from './milestones';

// instant simulation (AI everywhere)
function simToEnd(m: any,stopAtInnEnd?: any){let guard=0;
 while(!m.res&&guard++<20000){const I=cur(m);
  if(I.done){if(stopAtInnEnd)return;const r=advance(m);if(r==='fo')decideFO(m,true);continue}
  if(I.cur==null)setBowler(m,aiBowler(m));
  autoBall(m)}}

/* ---- ball tracking: pitch map, wagon wheel, over summary, DRS replay ---- */
function wagonOf(oc: any){const k=oc.kind;if(!(k==='runs'||k==='drop'||(k==='out'&&/^c /.test(oc.how||'')&&!/†|c & b/.test(oc.how))))return null;
 const line=(oc.ball&&oc.ball.sel.line)||'off',side=line==='leg'?-1:line==='stumps'?(rng()<.5?-1:1)*.5:1;const a=side*(oc.shot==='def'?40+R(110):20+R(90));
 const r=oc.runs;let d=k==='out'?.85:r>=6?1.08:r===4?.98:.42+r*.12;if(oc.shot==='def'&&r<4)d*=.75;return {a,d}}
function resolve(m: any,shot: any,field: any,b: any){const I=cur(m),B=m.t[I.bowl],F0=faceW(m,shot),o: Record<string, any>=F0.o,F=FIELDS[field]||FIELDS.bal,ty=o.ty,bp=o.bowl,bat=o.bat,q=fq(B);let w=F0.w,k=F0.k,bias=null,dlab='';
 if(b){dlab=b.ok?(b.type.toLowerCase().includes(b.lenL.toLowerCase())?b.type:`${b.type}, ${b.lenL.toLowerCase()}`):`${b.type} gone wrong, ${b.failL.toLowerCase()}`;
  if(b.nb)return {face:5,shot,field,dl:dlab,ball:b,kind:'nb',runs:1,txt:`NO BALL! Second bouncer of the over${m.cfg.test?'':' — FREE HIT next ball'}`};
  if(b.wd)return {face:5,shot,field,dl:dlab,ball:b,kind:'wd',runs:1,txt:`${b.failL.replace(', wide','')}, called WIDE`};
  const r=effApply(w,k,ballEff(m,b,shot,bat));w=r.w;k=r.k;if(b.ok)bias=b.bias}
 const face=+wpick(w),kp=B.xi.find((p: any)=>p.r==='W'),fl=()=>{const c=B.xi.filter((p: any,i: any)=>i!==I.cur&&p!==kp);return (c.length?pick(c):bp).n};
 const oc: Record<string, any>={face,shot,field,dl:dlab,ball:b,kind:'runs',runs:0,txt:''};
 const bw=(o: any)=>{if(bias==='bl'){if(o.b)o.b*=2;if(o.lbw)o.lbw*=2}else if(bias==='c'){if(o.c)o.c*=1.8}else if(bias==='cb'){if(o.c)o.c*=1.5}else if(bias==='st'){if(o.st)o.st*=2.5}return o};
 const S1={def:['soft hands, worked into the gap','dabbed down to third man','nudged off the pads'],att:['driven firmly to long-off','punched off the back foot','flicked through square'],loft:['top-edged but safe','chipped over the infield','skied, lands in no-man\'s land']};
 const mkOut=(type: any)=>{oc.kind='out';const c=rng()<.08;
  if(type==='ro'){const f=fl();oc.fld=f;oc.how=`run out (${f})`;oc.cred=false;oc.ro=true;oc.txt=pick([`RUN OUT! Mix-up in the middle, ${f} hits direct`,`RUN OUT! Going for a tight one, ${f} throws down the stumps`])}
  else if(type==='lbw'){oc.how=`lbw b ${bp.n}`;oc.txt=pick([`LBW! ${ty==='spin'?'Skids on with the arm':'Nips back'} and traps him in front`,'LBW! Plumb in front, the finger goes up'])}
  else if(type==='b'){oc.how=`b ${bp.n}`;oc.txt=bowledText(b,ty)}
  else if(type==='st'&&kp){oc.how=`st †${kp.n} b ${bp.n}`;oc.txt=`STUMPED! Down the track, beaten in flight, ${kp.n} whips the bails off`}
  else{ // caught
   let who,wh;if(face===4&&ty==='pace'&&kp&&rng()<(field==='att'?.6:.4)+(bias==='cb'?.3:0)){if(rng()<.55){who='†'+kp.n;wh='edged, taken by the keeper'}else{who=fl();wh=`edged to ${field==='att'?'second slip':'slip'}, ${who} holds on`}}
   else if(c){who='&';wh='caught and bowled! Straight back to the bowler'}
   else{who=fl();wh=`caught at ${pick(POS[face===6?6:face===4?4:6])} by ${who}`}
   if(rng()<(100-q)/300&&who!=='&'){oc.kind='drop';oc.runs=face===6?1:face===4?2:0;oc.txt=`DROPPED! ${who.replace('†','')} spills a chance. ${oc.runs?'They scramble '+pl(oc.runs,'run'):'No run'}`;return}
   oc.how=who==='&'?`c & b ${bp.n}`:`c ${who} b ${bp.n}`;if(who!=='&')oc.fld=who.replace('†','');oc.txt=`OUT! ${shot==='loft'?'Goes for the big one':'Plays the shot'}, ${wh}`}
  oc.cred=oc.cred!==false};
 if(face===5){const e=m.cfg.test?{dot:94,wd:1.3,nb:2,lb:2,b:1.3}:{dot:84,wd:8.5,lb:5.7,nb:.9,b:.9};
  if(ty==='pace'){e.wd*=1.3;e.nb*=1.4}else if(ty==='spin'){e.wd*=.6;e.nb*=.3;e.b*=1.5}if(shot==='def')e.lb*=1.3;if(shot==='loft')e.wd*=1.2;
  const x=wpick(e);oc.kind=x;
  if(x==='dot'){if(rng()<F.dot1){oc.kind='runs';oc.runs=1;oc.txt='Dropped at his feet and an easy single to the sweeper'}else oc.txt=pick(shot==='def'?['Solid forward defence, dot ball','Left alone outside off','Blocked back to the bowler']:shot==='loft'?['Swing and a miss! Beaten all ends up','Mistimed, straight to the fielder','Goes big, gets nothing']:['Beaten outside off','Straight to cover, no run','Good length, played to the infield'])}
  else if(x==='wd'){oc.runs=rng()<.03?5:1;oc.txt=oc.runs===5?'WIDE, and it races past the keeper — 5 wides!':pick(['Wide called, too far outside off','Wide down the leg side'])}
  else if(x==='nb'){oc.runs=1;oc.txt=`NO BALL! ${ty==='pace'?'Overstepped':'Front foot over the line'}${m.cfg.test?'':' — FREE HIT next ball'}`}
  else{oc.runs=rng()<.08?4:1;oc.txt=x==='lb'?(oc.runs===4?'Off the pads to fine leg, four leg byes':'Off the pad, leg bye'):(oc.runs===4?'Beats bat and keeper, four byes':'Keeper fumbles, a bye')}}
 else if(face<=3){if(rng()<outP(face,k,F))mkOut(rng()<(bias==='bl'?.25:.55)?'ro':'lbw');
  else{oc.runs=face;const LS=b&&b.ok&&(b.len==='short'||b.len==='bouncer')?{def:['fended down off the chest','dropped at his feet off the back foot'],att:['pulled in front of square','cut hard off the back foot'],loft:['hooked, top edge falls safe','swatted over midwicket on the bounce']}:b&&b.ok&&b.len==='yorker'?{def:['dug out at the last moment','jammed out towards mid-on'],att:['squeezed out past the bowler','drilled back past the stumps'],loft:['scooped fine','backs away and slaps it to cover']}:null;oc.txt=pick(((LS||S1) as Record<string, any>)[shot]);if(face===1&&rng()<F.gap1){oc.runs=4;oc.txt='FOUR! Finds the gap in the attacking field'}else if(face<3&&rng()<(100-q)/400){oc.runs++;oc.txt+=`, misfield — ${pl(oc.runs,'run')}`}else oc.txt+=`, ${pl(oc.runs,'run')}`}}
 else if(face===4){if(rng()<outP(4,k,F)){const t=wpick(bw(shot==='def'?{b:35,lbw:35,c:20,st:10}:shot==='loft'?{c:60,b:20,st:15,lbw:5}:{c:45,b:25,lbw:20,st:10}));mkOut(t==='st'&&!(ty==='spin'&&kp)?'c':t==='st'?'st':t)}
  else if(rng()<F.cut4){oc.runs=2;oc.txt='Hit well, but the sweeper cuts it off, two'}else{oc.runs=4;oc.txt=bndText(4,b,shot,ty)}}
 else{if(rng()<outP(6,k,F)){const t=wpick(bw({c:72,b:16,st:12}));mkOut(t==='st'&&!(ty==='spin'&&kp)?'c':t)}else{oc.runs=6;oc.txt=bndText(6,b,shot,ty)}}
 if(I.fh&&oc.kind==='out'&&!oc.ro){const h=oc.how||'';oc.how=null;oc.fld=null;
   if(/^c/.test(h)&&rng()<.5){oc.kind='runs';oc.runs=1;oc.txt="FREE HIT! Caught, but it doesn't count, and they've crossed for one"}
   else if(/^b /.test(h)&&rng()<.2){oc.kind='b';oc.runs=1;oc.txt="FREE HIT! Clean bowled, but not out, and they scamper a bye"}
   else{oc.kind='fh';oc.runs=0;oc.txt=`FREE HIT! ${/^b /.test(h)?'Clean bowled, but not out':/^lbw/.test(h)?'Plumb in front, but not out':/^st/.test(h)?'Stumped, but not out':"Caught, but it doesn't count"}`}}
 oc.wg=wagonOf(oc);oc.txt=energize(m,oc);return oc}
function bowlBall(m: any,oc: any,dr?: any){const I=cur(m);if(I.done||I.cur==null||!oc)return null;
 const T=m.t[I.bat],B=m.t[I.bowl],sb=I.bats[I.st],bat=T.xi[sb.i],bp=B.xi[I.cur],bf=I.bw[I.cur],r0=sb.r;m._hl={bat:bat.n,bowl:bp.n,fld:oc.fld||null,ro:!!oc.ro,k:oc.kind};I.ext=I.ext||{wd:0,nb:0,lb:0,b:0};
 const legal=oc.kind!=='wd'&&oc.kind!=='nb',ball=`${Math.floor(I.b/6)}.${I.b%6+1}`;
 const first=I.over.length===0;if(first){I.last=[];I.ol=[]}
 if(oc.kind!=='wd')sb.b++;if(legal){bf.b++;I.b++;m.tb++}
 const ev: Record<string, any>={face:oc.face,kind:oc.kind,ball,runs:oc.runs,out:false,rep:false,bat:bat.n,bowl:bp.n,shot:oc.shot,dl:oc.dl};
 const lead=intro(bp,bat,oc,first),pre=`${ball} ${oc.dl?`[${oc.dl}] `:''}${lead}`,tx=(t: any)=>lead.endsWith(', ')?t:t.charAt(0).toUpperCase()+t.slice(1),bn=sn(bat.n);
 const gone=()=>{const r=sb.r,n=sb.b;return r===0?pick([`${bn} goes for a duck!`,`Nought for ${bn}, a long walk back`]):r>=50?pick([`What an innings from ${bn}, ${r} off ${n}. The crowd stand to applaud`,`${bn} departs for a superb ${r} (${n})`]):pick([`${bn} has to go for ${r} off ${n}`,`${bn} walks back, ${r} (${n})`,`${bn} is gone, ${r} off ${n}`])};
 const mile=(r: any)=>{const pr=sb.r-r,tp=I.runs-r;let x='';if(pr<50&&sb.r>=50&&sb.r<100)x=` FIFTY for ${bn}! Bat raised to every corner of the ground.`;else if(pr<100&&sb.r>=100)x=` HUNDRED! What a knock from ${bn}, the whole ground is on its feet!`;else if(I.runs>=50&&Math.floor(tp/50)<Math.floor(I.runs/50))x=` That brings up ${I.runs} for ${T.s}.`;else if(I.tg&&I.ov&&I.runs<I.tg&&rng()<.35){const left=I.ov*6-I.b;if(left>0)x=` ${I.tg-I.runs} needed from ${left}.`}if(x&&m.comm[0])m.comm[0].t+=x};
 const swap=(r: any)=>{if(r%2===1){const t=I.st;I.st=I.ns;I.ns=t}};
 let kind=oc.kind;
 if(kind==='out'&&!oc.ro&&!dr&&m.cfg.pro&&!T.h&&rng()<surv(bat,bp))dr={ok:true,rev:true};
 if(kind==='out'&&dr&&dr.ok){kind='dot';ev.kind='dot';ev.rep=true;I.over.push('·');addC(m,`${pre}${tx(oc.txt.split('!')[0])}! Reviewed... NOT OUT! ${bn} survives on DRS.`,'')}
 else if(kind==='out'){ev.out=true;sb.out=true;sb.how=oc.how;I.wk++;if(oc.cred)bf.w++;I.over.push('W');I.fow.push(`${I.runs}-${I.wk} (${bat.n}, ${ovs(I.b)})`);
  addC(m,`${pre}${dr&&dr.rev?'Reviewed... decision stands! '+oc.txt:tx(oc.txt)}. ${gone()}`,'w');ev.how=oc.how;ev.sr=sb.r;ev.sb=sb.b;
  if(I.wk<I.mw&&I.nx<I.bats.length)I.st=I.nx++}
 else if(kind==='runs'||kind==='drop'){const r=oc.runs;sb.r+=r;bf.r+=r;I.runs+=r;if(r===4)sb.f++;if(r===6){sb.s++;I.six++}I.over.push(kind==='drop'?'D':String(r));addC(m,`${pre}${tx(oc.txt)}.`,r===4?'4':r===6?'6':'');mile(r);swap(r)}
 else if(kind==='dot'||kind==='fh'){I.over.push('•');addC(m,`${pre}${tx(oc.txt)}.`,kind==='fh'?'x':'')}
 else if(kind==='wd'||kind==='nb'){I.runs+=oc.runs;bf.r+=oc.runs;I.ext[kind]+=oc.runs;I.over.push(kind);addC(m,`${pre}${tx(oc.txt)}.`,'')}
 else{I.runs+=oc.runs;I.ext[kind]+=oc.runs;I.over.push(kind);addC(m,`${pre}${tx(oc.txt)}.`,oc.runs===4?'4':'');swap(oc.runs)}
 I.ol=I.ol||[];I.ol.push({px:oc.ball&&!oc.ball.wd?oc.ball.px:null,py:oc.ball?oc.ball.py:null,ft:!!(oc.ball&&oc.ball.fail==='ft'),k:kind,r:oc.runs||0,w:kind==='out',wg:kind==='dot'?null:oc.wg||null});
 if(kind==='dot')sb.ds=(sb.ds||0)+1;else if(kind==='runs'||kind==='drop')sb.ds=0;
{const c0=sb.cf??45,b0=bf.cf??50,adj=(o: any,d: any)=>{o.cf=Math.max(0,Math.min(100,(o.cf??50)+d))};
  if(kind==='out'){adj(bf,14);const ns=I.bats[I.ns];if(ns&&!ns.out)adj(ns,-4)}
  else{if(legal&&sb.b<=25)adj(sb,.6);
   if(kind==='runs')adj(sb,({1:2,2:3,3:3,4:8,5:3,6:10} as Record<string, any>)[oc.runs]||2);else if(kind==='dot')adj(sb,oc.shot==='def'?-1:-3);else if(kind==='drop'){adj(sb,-3);adj(bf,-5)}else if(ev.rep)adj(sb,-4);
   if(kind==='runs')adj(bf,oc.runs>=6?-9:oc.runs>=4?-6:-.6*oc.runs);else if(kind==='dot')adj(bf,2);else if(kind==='wd'||kind==='nb')adj(bf,-6)}
  const bn=sn(bat.n),pn=sn(bp.n);
  if(!sb.out&&c0<75&&sb.cf>=75)addC(m,`${bn} is in the zone now — seeing it like a football.`,'x');else if(!sb.out&&c0>=35&&sb.cf<35&&sb.b>3)addC(m,`${bn} looks nervous out there, the bowler is on top.`,'x');
  if(b0<75&&bf.cf>=75)addC(m,`${pn} has found his rhythm.`,'x');else if(b0>=35&&bf.cf<35)addC(m,`${pn} is rattled — his length has gone.`,'x')}
 if(kind==='nb'){const was=I.fh&&I.fhSt===I.bats[I.st].i?I.fhF:null;I.fh=!m.cfg.test;if(I.fh){I.fhSt=I.bats[I.st].i;I.fhF=was||curField(m)}}else if(legal)I.fh=false;
 if(I.tg&&I.runs>=I.tg)I.done=true;
 if(I.wk>=I.mw)I.done=true;
 if(I.ov&&I.b>=I.ov*6)I.done=true;
 if(m.cfg.test&&m.tb>=TEST_OVERS*6&&!I.done){I.done=true;m.timeUp=true}
 if(legal&&I.b%6===0){ev.oe=true;I.bc=0;I.lastOl={n:I.b/6,bw:bp.n,balls:I.ol||[],runs:(I.ol||[]).reduce((a: any,e: any)=>a+e.r,0),w:(I.ol||[]).filter((e: any)=>e.w).length};I.ol=[];I.hold=!!SET.osum;I.last=I.over;I.over=[];const t=I.st;I.st=I.ns;I.ns=t;I.prev=I.cur;I.cur=null;
  if(!I.done&&m.cfg.test&&!m.t[I.bat].h)aiDeclare(m)}
 ev.cel=milestones(m,I,sb,bf,bat,bp,kind,oc,r0);m._hl=null;
 return ev}
const autoBall=(m: any)=>{const b=deliver(m,aiDelivery(m));return bowlBall(m,resolve(m,aiShot(m,b),curField(m),b))};

export { simToEnd, wagonOf, resolve, bowlBall, autoBall };
