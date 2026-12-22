/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 706, 707, 1392, 1393, 1500, 1501, 1510, 1514, 1515, 1620, 1625, 1626, 1627, 1629, 1631, 1633, 1638, 1646, 1651 */
import { rng } from '../core/rng';
import { pick, sn, wpick } from '../core/util';
import { SET } from '../state';
import { btype, faceW, outP, pitchKey } from './odds';
import { FIELDS, curField, inPP } from './fields';
import { LINES, SPEEDS, ballEff, dlDef, dlMenu, effApply, fixedLen, lenMenu, selOdds } from './deliveries';
import { addC, cfLab, cur, eligible, maxOvers, totals } from './match';

function aiBowler(m: any){const br=brainOf(m);if(br>=2)return smartBowler(m);if(br===0)return pick(eligible(m)).i;return aiBowler1(m)}
function aiBowler1(m: any){const e=eligible(m).sort((a: any,b: any)=>b.p.bowl-a.p.bowl),r=rng();return e[Math.min(e.length-1,r<.55?0:r<.85?1:2)].i}
function aiField(m: any){const br=brainOf(m);if(br>=2)return smartField(m);if(br===0)return pick(['att','bal','bal','def']);return aiField1(m)}
function aiField1(m: any){const I=cur(m),sb=I.bats[I.st];
 if(m.cfg.test)return sb.b<12||I.wk>=7?'att':rng()<.3?'att':'bal';
 if(inPP(m))return I.sup||rng()<.5?'att':'bal';
 const ph=I.b/(I.ov*6);if(I.tg){const need=(I.tg-I.runs)/Math.max(1,I.ov*6-I.b);if(need>1.8)return 'att';if(need>1)return 'def'}
 return ph>.7?'def':sb.b<6?'att':'bal'}
function aiDelivery(m: any){const br=brainOf(m);if(br>=2)return smartDelivery(m);if(br===0){const I=cur(m),bp=m.t[I.bowl].xi[I.cur];return {dk:pick(dlMenu(bp)),len:pick(Object.keys(lenMenu(bp)).filter(k=>k!=='bouncer')),line:pick(Object.keys(LINES)),spd:pick(Object.keys(SPEEDS))}}return aiDelivery1(m)}
function aiDelivery1(m: any){const I=cur(m),bp=m.t[I.bowl].xi[I.cur],test=m.cfg.test,ph=test?0:I.b/(I.ov*6),sb=I.bats[I.st],wx=((m.cond||{}).wx||{}).condition||'sunny',ty=btype(bp),w: Record<string, any>={};
 dlMenu(bp).forEach(k=>{const D=dlDef(bp,k);let x=(D.base==='len'||D.base==='stock')?3:1;if(D.sp)x=1.6;
  if(!test&&ph>.7&&(D.base==='yorker'||D.base==='slower'))x*=2.5;if(D.swing&&(inPP(m)||/overcast|humid|cloudy/.test(wx)))x*=1.8;if(test&&D.swing)x*=1.5;if(test&&D.base==='yorker')x*=.4;
  if(D.base==='bounce'&&sb.b<6)x*=1.4;if(D.base==='dart'&&!test&&ph>.5)x*=1.8;if(D.base==='googly'&&sb.b<8)x*=1.5;w[k]=x});
 const dk=wpick(w);let len,line,spd;
 if(ty==='pace'){len=wpick(test?{good:60,full:20,short:14,bouncer:5,yorker:1}:ph>.7?{yorker:40,full:10,good:20,short:15,bouncer:15}:{good:50,full:28,short:10,bouncer:10,yorker:2});
  line=wpick(!test&&ph>.7?{stumps:50,wide:30,off:20}:{off:60,stumps:25,wide:10,leg:5});spd=wpick({norm:70,fast:23,slow:7})}
 else{len=wpick(test?{good:60,full:28,short:12}:{good:55,full:20,short:25});line=wpick({stumps:50,off:40,leg:10});spd=wpick(test?{norm:60,slow:28,fast:12}:{norm:55,fast:30,slow:15})}
 return {dk,len,line,spd}}
function shotW(m: any){const I=cur(m),sb=I.bats[I.st],p=m.t[I.bat].xi[sb.i];
 if(m.cfg.test){if(I.tg&&I.tg-I.runs<25)return {def:.4,att:.6,loft:.05};const t=totals(m),lead=t[I.bat]-t[1-I.bat];if(m.inns.length===3&&lead>120)return {def:.2,att:.45,loft:.35};return sb.b<15||p.bat<45?{def:.8,att:.2,loft:.02}:{def:.6,att:.4,loft:.05}}
 const left=I.ov*6-I.b;if(I.tg){const rrr=(I.tg-I.runs)/Math.max(1,left);if(rrr>2.2)return {def:.05,att:.25,loft:.7};if(rrr>1.5)return {def:.05,att:.45,loft:.5};if(rrr<.8)return {def:.6,att:.35,loft:.05};return {def:.1,att:.7,loft:.2}}
 if(10-I.wk<=2)return {def:.5,att:.45,loft:.05};if(I.b/(I.ov*6)>.7||I.ov<=2)return {def:.05,att:.35,loft:.6};if(p.bat<40)return {def:.45,att:.5,loft:.05};return {def:.1,att:.65,loft:.25}}
function aiShot(m: any,b: any){const br=brainOf(m);if(br>=2&&b&&!b.wd&&!b.nb)return smartShot(m,b);if(br===0)return wpick({def:1,att:1.4,loft:1});return aiShot1(m,b)}
function aiShot1(m: any,b: any){const w: Record<string, any>=shotW(m);if(cur(m).fh){w.loft*=3;w.att*=1.3;w.def*=.25}if(b&&!b.wd&&!b.nb){const L=b.len;
 if(!b.ok){w.loft*=3;w.att*=1.6;w.def*=.25}else if(L==='yorker'){w.def*=2.5;w.loft*=.35}else if(L==='bouncer'){if(m.cfg.test){w.def*=3;w.loft*=.3}else{w.loft*=1.6;w.att*=.6}}else if(L==='short'){w.att*=1.4;w.loft*=1.3;w.def*=.7}else if(L==='full'){w.att*=1.3}
 if(b.line==='wide'){w.def*=m.cfg.test?2.2:1;w.loft*=.8}if(b.line==='leg'){w.att*=1.4;w.def*=.7}}
 ['def','att','loft'].forEach(k=>w[k]=Math.max(w[k],.01));return wpick(w)}

/* ================= DIFFICULTY & CONFIDENCE-AWARE CAPTAINCY ================= */
const DIFF: Record<string, any>={
 easy:{l:'Easy',d:'Net-session vibes. The computer is generous and a little sleepy, and you get a small, openly shown assist (+8 edge) every ball.',help:.08,ae:-.06,cfk:.6,press:0,bnd:1,dot:1,out:1,brain:0},
 med:{l:'Medium',d:'A fair fight. May the better side win, and the other side blame the pitch.',help:0,ae:0,cfk:1,press:0,bnd:1,dot:1,out:1,brain:1},
 hard:{l:'Hard',d:'The computer reads body language. Nervous batter? Catchers everywhere. Dot balls pile on the pressure, for both sides.',help:0,ae:0,cfk:1.4,press:1,bnd:1,dot:1,out:1,brain:2},
 ext:{l:'Extreme',d:'Basically real cricket. Boundaries are earned, dots hurt, confidence swings double, and the computer captains like it\'s a World Cup final. Same rules for both sides.',help:0,ae:0,cfk:2,press:1,bnd:.85,dot:1.25,out:.85,brain:3}};
const DF=(m: any)=>DIFF[(m&&m.cfg&&m.cfg.diff)||SET.diff]||DIFF.med;
const brainOf=(m: any)=>m.t.every((t: any)=>!t.h)?1:DF(m).brain;
function lamWkt(m: any){const I=cur(m),wl=10-I.wk;if(m.cfg.test)return 45;const left=I.ov*6-I.b,ph=I.b/(I.ov*6);let l=wl<=2?40:wl<=4?28:18;
 if(I.tg){const rrr=(I.tg-I.runs)/Math.max(1,left);l/=Math.max(.6,rrr*.9)}else l*=1-ph*.6;return l}
function evShot(m: any,b: any,s: any){const fw=faceW(m,s),r=effApply(fw.w,fw.k,ballEff(m,b,s,fw.o.bat)),F=FIELDS[curField(m)],w=r.w,k=r.k,p13=outP(1,k,F),p4=outP(4,k,F),p6=outP(6,k,F);
 return {er:w[1]*(1-p13)*(1+F.gap1*3)+w[2]*(1-p13)*2+w[3]*(1-p13)*3+w[4]*(1-p4)*(4-2*F.cut4)+w[6]*(1-p6)*6+w[5]*.84*F.dot1,out:(w[1]+w[2]+w[3])*p13+w[4]*p4+w[6]*p6}}
function smartShot(m: any,b: any){const I=cur(m),sb=I.bats[I.st],cf=sb.cf??45,temp=brainOf(m)>=3?.1:.3,lam=I.fh?0:lamWkt(m)*(cf<35?1.25:cf>=75?.85:1),v: Record<string, any>={};
 ['def','att','loft'].forEach(s=>{const e=evShot(m,b,s);v[s]=e.er-lam*e.out});const mx=Math.max(v.def,v.att,v.loft),w: Record<string, any>={};for(const s in v)w[s]=Math.exp((v[s]-mx)/temp);return wpick(w)}
function smartDelivery(m: any){const I=cur(m),bp=m.t[I.bowl].xi[I.cur],sb=I.bats[I.st],menu=dlMenu(bp),LM=Object.keys(lenMenu(bp)).filter(k=>k!=='bouncer'||(I.bc||0)<(m.cfg.test?2:1)),LN=Object.keys(LINES),SP=Object.keys(SPEEDS),ext=brainOf(m)>=3;
 const cf=sb.cf??45,ph=m.cfg.test?0:I.b/(I.ov*6);let W=1,Bc=m.cfg.test?.25:.55;if(cf>=70)Bc*=1.6;if(cf<35)W*=1.5;if(!m.cfg.test&&ph>.7)Bc*=1.4;
 if(I.tg&&I.ov){const need=(I.tg-I.runs)/Math.max(1,I.ov*6-I.b);if(need>1.6)Bc*=.7;if(need<.9)W*=1.4}
 // Phase 5.9 fix: once the over's bouncer allowance is used, a plan that would be another
 // bouncer (an automatic no-ball, by length or by a bounce-type delivery, exactly as deliver()
 // counts it) is no longer a candidate; legacy let Hard/Extreme choose it again and again.
 // While a bouncer is still allowed, the random draws are exactly as before.
 const bOK=(I.bc||0)<(m.cfg.test?2:1),LMo: Record<string, any>=lenMenu(bp),isB=(x: any)=>{const D=dlDef(bp,x.dk),len=fixedLen(D)||(LMo[x.len]?x.len:'good');return len==='bouncer'||D.base==='bounce'};
 const menu2=bOK?menu:menu.filter(k=>dlDef(bp,k).base!=='bounce');
 const a1=aiDelivery1(m),c=bOK||!isB(a1)?[a1]:[];for(let i=0;i<(ext?70:40);i++)c.push({dk:pick(menu2.length?menu2:menu),len:pick(LM),line:pick(LN),spd:pick(SP)});
 const sc=c.map(x=>{const o=selOdds(m,x);return [W*o.out-Bc*o.bnd,x] as [number, any]}).sort((a,b)=>b[0]-a[0]);return ext?sc[0][1]:pick(sc.slice(0,4))[1]}
function smartBowler(m: any){const I=cur(m),sb=I.bats[I.st],bat=m.t[I.bat].xi[sb.i],el=eligible(m),pk=pitchKey(m.cond||{v:0,pitch:'bal'}),ph=m.cfg.test?0:I.b/(I.ov*6),cfB=sb.cf??45,mx=maxOvers(m),pv=I.prev!=null?I.bw[I.prev]:null;
 let best=null,bv=-1e9,why='';el.forEach((x: any)=>{const f=I.bw[x.i]||{},ty=btype(x.p);let v=x.p.bowl+((f.cf??50)-50)*.5,r='';
  if(ty==='spin'&&(pk==='dust'||pk==='slow')){v+=8;r=' to exploit the turning pitch'}if(ty==='pace'&&pk==='green'){v+=8;r=' to use the green surface'}
  if(!m.cfg.test&&ph>.75&&ty==='pace')v+=5;if(!m.cfg.test&&inPP(m)&&ty==='pace')v+=4;
  if(f.b&&f.r/f.b*6>(m.cfg.test?4.5:10))v-=8;if((f.cf??50)<35)v-=15;if(cfB>=70){v+=(x.p.bowl-75)*.6;r=` to try and break ${sn(bat.n)}'s rhythm`}if(cfB<35&&(f.cf??50)>=60){v+=6;r=` to keep the pressure on a nervous ${sn(bat.n)}`}
  if(!m.cfg.test&&ph<.5&&x.o>=mx-1&&mx>1&&x.p.bowl>=85)v-=6;v+=rng()*(brainOf(m)>=3?2:6);if(v>bv){bv=v;best=x;why=r}});
 if(pv&&(pv.cf??50)<35)why+=` — ${sn(m.t[I.bowl].xi[I.prev].n)} looked rattled`;
 if(why&&!m.t.every((t: any)=>!t.h)&&(!(I.bw[best!.i]||{}).b||/rhythm|nervous|rattled/.test(why)))addC(m,`Captain's call: ${best!.p.n} into the attack${why}.`,'x');return best!.i}
function smartField(m: any){const I=cur(m),sb=I.bats[I.st],cf=sb.cf??45,bcf=((I.bw[I.cur]||{}).cf)??50;
 if(m.cfg.test)return cf<40||sb.b<12||bcf>=72?'att':'bal';
 if(inPP(m))return cf>=70?'bal':'att';const ph=I.b/(I.ov*6);
 if(I.tg){const need=(I.tg-I.runs)/Math.max(1,I.ov*6-I.b);if(need<.85)return cf<45?'att':'bal';if(need>1.5)return 'def'}
 if(cf>=70||ph>.75)return 'def';if(cf<35&&bcf>=50)return 'att';return 'bal'}
function fieldMsg(m: any,f: any){const I=cur(m),b=m.t[I.bat].xi[I.bats[I.st].i],c=cfLab(I.bats[I.st].cf??45).toLowerCase();
 return f==='att'?`Field change: catchers in around ${sn(b.n)}, who looks ${c}.`:f==='def'?`Field change: sweepers out to cut off ${sn(b.n)} (${c}).`:`Field change: back to a balanced set-up.`}

export { aiBowler, aiBowler1, aiField, aiField1, aiDelivery, aiDelivery1, shotW, aiShot, aiShot1, DIFF, DF, brainOf, lamWkt, evShot, smartShot, smartDelivery, smartBowler, smartField, fieldMsg };
