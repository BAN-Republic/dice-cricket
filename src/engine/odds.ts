/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1207, 1227, 1228, 1229, 1230, 1231, 1232, 1250, 1251, 1383, 1400, 1405, 1406, 1947 */
import { rng } from '../core/rng';
import { R, clamp, pick, sn } from '../core/util';
import { S, SET } from '../state';
import { HOME, PITCH, VEN, WXE } from '../data/venues';
import { SPIN } from '../data/bowling';
import { FIELDS, curField } from './fields';
import { DF } from './ai';
import { cfLab, cur, rhLab } from './match';

const btype=(p: any)=>p.ty||(SPIN.has(p.n)?'spin':(p.r==='P'||p.r==='A')?'pace':'none');
function homeCode(t: any){return HOME[t.pool]||HOME[t.id]||t.id}
function defVenue(m: any){const h=homeCode(m.t[0]),list=VEN.map((v,i)=>i).filter(i=>VEN[i][5]===h);return list.length?pick(list):R(VEN.length)}
function pitchKey(c: any){return c.pitch==='nat'?VEN[c.v][4]:c.pitch}
function randCond(m: any){const v=defVenue(m);return {v,pitch:'nat',dn:rng()<.4?'night':'day',wx:{condition:pick(['sunny','sunny','cloudy','overcast','humid','clear'])}}}
function fmtKey(m: any){return m.cfg.test?'test':(m.t[0].pool==='intl'&&S.T&&S.T.xk==='odi'&&S.ctx==='tour')?'odi':'t20'}
function odds(m: any){const I=cur(m),T=m.t[I.bat],B=m.t[I.bowl],sb=I.bats[I.st],p=T.xi[sb.i],bp=B.xi[I.cur!=null?I.cur:(I.prev!=null?I.prev:0)],c=m.cond||{v:0,pitch:'bal',dn:'day',wx:{condition:'sunny'}};
 const test=m.cfg.test,ty=btype(bp),P=PITCH[pitchKey(c)]||PITCH.bal,W=WXE[(c.wx&&c.wx.condition)||'sunny']||WXE.sunny;
 const parts: any[]=[],add=(l: any,v: any)=>{if(Math.abs(v)>=.004)parts.push([l,v])},k=m.inns.filter((x: any)=>!x.sup).length;
 add(`Ratings: ${sn(p.n)} bats ${p.bat}${p.st?' (live stats)':''}, ${sn(bp.n)} bowls ${bp.bowl}${bp.st?' (live stats)':''}`,(p.bat-bp.bowl)/100);
 add(`Pitch: ${P.l} vs ${ty==='none'?'part-timer':ty}`,P.bat-(ty==='pace'?P.pace:ty==='spin'?P.spin:0));
 add(`Weather: ${W.l} vs ${ty==='none'?'part-timer':ty}`,W.bat-(ty==='pace'?W.pace:ty==='spin'?W.spin:0));
 if(c.dn==='night'){if(!test&&k===2)add('Dew under lights (chasing side)',ty==='spin'?.09:.03);if(test&&ty==='pace')add('Pink ball under lights',-.06)}
 if(test){if(ty==='spin')add(`Pitch wear, innings ${k}`,-.035*(k-1));if(sb.b<5)add('New batter at the crease',-.04)}
 const bwf=I.bw[I.cur!=null?I.cur:I.prev]||{},DD=DF(m),hl=(T.h&&!B.h)?DD.help:(B.h&&!T.h)?-DD.help:0,prs=DD.press?Math.min(.15,.025*(sb.ds||0)):0;
 add(`${sn(p.n)}'s confidence: ${cfLab(sb.cf??45)}`,((sb.cf??45)-50)/250*DD.cfk);add(`${sn(bp.n)}'s rhythm: ${rhLab(bwf.cf??50)}`,-((bwf.cf??50)-50)/300*DD.cfk);
 add(`Dot-ball pressure (${sb.ds||0} in a row)`,-prs);add(`${DD.l} difficulty assist for you`,hl);
 const edge=parts.reduce((a,x)=>a+x[1],0),base=test?.095:.15;
 const pOut=clamp(base*Math.exp(-edge*1.8),.035,.4);
 const sz=VEN[c.v]?VEN[c.v][3]:'M',s6=sz==='S'?1.3:sz==='L'?.78:1,s4=sz==='S'?1.08:sz==='L'?.95:1;
 const sr=p.st&&p.st.bat&&p.st.bat.sr;let agg=0;if(sr)agg=test?(sr-55)/60:(sr-(fmtKey(m)==='odi'?90:135))/90;
 const bm=Math.exp(edge+agg*.6),wb=test?{1:.40,2:.24,3:.08,4:.22,6:.06}:{1:.24,2:.18,3:.06,4:.27,6:.25};
 const w: Record<string, any>={1:wb[1]/Math.sqrt(bm),2:wb[2],3:wb[3],4:wb[4]*Math.pow(bm,.8)*s4*W.bnd,6:wb[6]*Math.pow(bm,1.2)*s6*W.bnd},tot=w[1]+w[2]+w[3]+w[4]+w[6];
 const o: Record<string, any>={5:pOut};[1,2,3,4,6].forEach(x=>o[x]=w[x]/tot*(1-pOut));o.ty=ty;o.edge=edge;o.parts=parts;o.s4=s4;o.s6=s6;o.bnd=W.bnd;o.bat=p;o.bowl=bp;return o}
function statFace(m: any){if(SET.pure)return 1+R(6);const o: Record<string, any>=odds(m);let r=rng(),a=0;for(const k of [1,2,3,4,5,6]){a+=o[k];if(r<a)return k}return 1}
function rateFrom(p: any,st: any,fmt: any){const b=st.bat||{},w=st.bowl||{};
 if(b.avg!=null&&(b.inns||0)>=5){let r;if(fmt==='test')r=20+b.avg*1.4;else if(fmt==='odi')r=30+b.avg*1.05+((b.sr||85)-85)*.4;else r=28+b.avg+((b.sr||125)-125)*.4;p.bat=clamp(Math.round(r),12,99)}
 if((w.wkts||0)>=5&&w.avg!=null){let r;if(fmt==='test')r=100-(w.avg-20)*1.5;else if(fmt==='odi')r=96-((w.econ||5.5)-4.8)*14-(w.avg-25)*.5;else r=96-((w.econ||8)-6.5)*9-(w.avg-20)*.5;p.bowl=clamp(Math.round(r),20,99)}
 if(st.type==='pace'||st.type==='spin')p.ty=st.type;p.st=st}

/* ================= SHOTS, FIELDS & BALL OUTCOMES ================= */
const SHOTS: Record<string, any>={def:{l:'Defensive',k:'D',w:{1:.30,2:.17,3:.04,4:.07,5:.39,6:.03}},att:{l:'Attacking',k:'A',w:{1:.20,2:.17,3:.06,4:.30,5:.18,6:.09}},loft:{l:'Lofted',k:'L',w:{1:.10,2:.10,3:.05,4:.20,5:.15,6:.40}}};
function faceW(m: any,shot: any){const o: Record<string, any>=odds(m),S0=SHOTS[shot].w;
 if(SET.pure){const w: Record<string, any>={};[1,2,3,4,5,6].forEach(k=>w[k]=1/6);return {w,o,k:1}}
 const e=o.edge+.06,w: Record<string, any>={1:S0[1],2:S0[2],3:S0[3],4:S0[4]*Math.exp(e*.9)*o.s4*o.bnd,5:S0[5]*Math.exp(-e*.8),6:S0[6]*Math.exp(e*1.1)*o.s6*o.bnd};
 if(m.cfg.test){w[5]*=2;w[6]*=.6}{const DD=DF(m);w[4]*=DD.bnd;w[6]*=DD.bnd;w[5]*=DD.dot}
 const t=w[1]+w[2]+w[3]+w[4]+w[5]+w[6];for(const k in w)w[k]/=t;return {w,o,k:DF(m).out*(m.cfg.test?.55:1)*Math.exp(-e*(m.cfg.test?1:1.2))}}
function outP(face: any,k: any,F: any){return face<=3?clamp(.05*F.o13*k,.01,.2):face===4?clamp(.30*F.o4*k,.08,.6):face===6?clamp(.50*F.o6*k,.15,.85):0}
function shotOdds(m: any,shot: any){const {w,k}=faceW(m,shot),F=FIELDS[curField(m)];let out=0,bnd=0,dot=w[5]*.84*(1-F.dot1);
 [1,2,3,4,6].forEach(f=>{const p=outP(f,k,F);out+=w[f]*p;if(f===4)bnd+=w[f]*(1-p)*(1-F.cut4);if(f===6)bnd+=w[f]*(1-p);if(f===1)bnd+=w[f]*(1-p)*F.gap1});
 return {out,bnd,dot}}
function condMods(m: any){const c=m.cond||{v:0,pitch:'bal',wx:{condition:'sunny'}},P=PITCH[pitchKey(c)]||PITCH.bal,W=WXE[(c.wx&&c.wx.condition)||'sunny']||WXE.sunny;return {P,W,pk:pitchKey(c)}}

export { btype, homeCode, defVenue, pitchKey, randCond, fmtKey, odds, statFace, rateFrom, SHOTS, faceW, outP, shotOdds, condMods };
