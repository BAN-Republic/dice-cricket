/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1412, 1424, 1442, 1444, 1449, 1451, 1452, 1454, 1460, 1464, 1469, 1474, 1475, 1476, 1477, 1478, 1480, 1493, 1494, 1495 */
import { rng } from '../core/rng';
import { R, clamp } from '../core/util';
import { EXPRESS, SPEC, WRIST } from '../data/bowling';
import { btype, faceW, outP, pitchKey } from './odds';
import { FIELDS, curField, inPP } from './fields';
import { DF, shotW } from './ai';
import { cur } from './match';

/* ---- deliveries ---- */
// e: per shot [boundary multiplier, wicket multiplier, dot multiplier]; f: what a badly executed one becomes
const DLV: Record<string, any>={
 len:{l:'Good length',d:.1,e:{def:[1,1,1],att:[1,1,1],loft:[1,1,1]},f:'half'},
 yorker:{l:'Yorker',d:.45,e:{def:[.5,1.3,1.2],att:[.55,1.25,1.1],loft:[.6,1.5,1]},bias:'bl',f:'ft'},
 bounce:{l:'Bouncer',d:.3,e:{def:[.4,.8,1.5],att:[1.1,1.2,1],loft:[1.5,1.5,.8]},bias:'c',f:'wd'},
 slower:{l:'Slower ball',d:.35,e:{def:[.8,1,1.1],att:[.6,1.4,1.1],loft:[.7,1.6,1]},bias:'c',f:'half',read:1},
 out:{l:'Outswinger',d:.3,e:{def:[.9,1.2,1],att:[1.1,1.5,1],loft:[1,1.1,1]},bias:'cb',f:'half',swing:1},
 in:{l:'Inswinger',d:.3,e:{def:[.8,1.4,1],att:[.9,1.3,1],loft:[1.1,1,1]},bias:'bl',f:'half',swing:1},
 stock:{l:'Stock ball',d:.1,e:{def:[1,1,1],att:[1,1,1],loft:[1,1,1]},f:'ft',spin:1},
 flight:{l:'Flighted',d:.2,e:{def:[.9,1.1,1],att:[1.2,1.2,1],loft:[1.5,1.4,.9]},bias:'st',f:'ft',spin:1},
 quick:{l:'Quicker one',d:.2,e:{def:[.7,1.2,1.1],att:[.8,1.2,1],loft:[.9,1.1,1]},bias:'bl',f:'lh',spin:1},
 dart:{l:'Flat & tight',d:.1,e:{def:[.6,.7,1.3],att:[.7,.8,1.1],loft:[.8,.9,1]},f:'lh',spin:1},
 googly:{l:'Googly',d:.4,e:{def:[.8,1.4,1],att:[.8,1.6,1],loft:[.9,1.5,1]},bias:'bl',f:'lh',read:1,spin:1}};
const FAIL: Record<string, any>={half:{l:'Half-volley',e:[1.9,.6,.6]},ft:{l:'Full toss',e:[2,.5,.5]},lh:{l:'Long hop',e:[1.9,.55,.6]},wd:{l:'Too high — wide',wd:1}};
function dlDef(bp: any,k: any){if(k&&k.startsWith('sp:')){const s=(SPEC[bp.n]||[]).find((x: any)=>x[0]===k.slice(3));if(s)return Object.assign({},DLV[s[2]],{l:s[1],boost:s[3],bonus:s[4],sp:1,base:s[2]});k=null}
 if(!k||!DLV[k])k=btype(bp)==='pace'?'len':'stock';return Object.assign({base:k},DLV[k])}
function execP(m: any,bp: any,D: any){const c=m.cond&&m.cond.v!=null?m.cond:{v:0,pitch:'bal',wx:{condition:'sunny'}},wx=(c.wx&&c.wx.condition)||'sunny',pk=pitchKey(c),I=cur(m);
 let p=.74+(bp.bowl-75)/60-D.d*.5+(D.bonus||0)+(!m.t[I.bowl].h?DF(m).ae:0)+(((I.bw[I.cur]||{}).cf??50)-50)/600;
 if(D.swing&&/overcast|humid|cloudy/.test(wx))p+=.1;if(D.swing&&(inPP(m)||(m.cfg.test&&I.b<90)))p+=.06;
 if(D.spin&&(pk==='dust'||pk==='slow'))p+=.08;if(D.spin&&c.dn==='night'&&!m.cfg.test&&m.inns.filter((x: any)=>!x.sup).length===2)p-=.1;
 if(D.base==='bounce'&&pk==='green')p+=.05;if(btype(bp)==='none')p-=.15;return clamp(p,.25,.97)}
function dlEff(m: any,D: any,shot: any,bat: any){const e=D.e[shot].slice(),c=m.cond||{},wx=(c.wx&&c.wx.condition)||'sunny';if(D.boost)e[1]*=D.boost;
 if(D.swing&&/overcast|humid|cloudy/.test(wx))e[1]*=1.15;if(D.read&&bat){e[1]*=1-clamp((bat.bat-70)/150,0,.25);e[0]*=1+clamp((bat.bat-70)/200,0,.15)}return e}
function effApply(w0: any,k0: any,e: any){const w=Object.assign({},w0);w[4]*=e[0];w[6]*=e[0];w[5]*=e[2];const t=w[1]+w[2]+w[3]+w[4]+w[5]+w[6];for(const x in w)w[x]/=t;return {w,k:k0*e[1]}}
function distOf(r: any,F: any){let out=0,bnd=0;[1,2,3,4,6].forEach(f=>{const p=outP(f,r.k,F);out+=r.w[f]*p;if(f===4)bnd+=r.w[f]*(1-p)*(1-F.cut4);if(f===6)bnd+=r.w[f]*(1-p);if(f===1)bnd+=r.w[f]*(1-p)*F.gap1});return {out,bnd}}
/* ================= THE DELIVERY: type, length, line, speed ================= */
const LENS: Record<string, any>={
 yorker:{l:'Yorker',d:.45,e:{def:[.5,1.3,1.2],att:[.55,1.25,1.1],loft:[.6,1.5,1]},bias:'bl',f:'ft',x:335},
 full:{l:'Full',d:.08,e:{def:[1,1,1],att:[1.2,1.1,.9],loft:[1.25,1.1,1]},bias:'bl',f:'half',x:355},
 good:{l:'Good length',d:.04,e:{def:[1,1,1.05],att:[1,1,1],loft:[.95,1.05,1]},f:'half',x:385},
 short:{l:'Short',d:.1,e:{def:[.8,.9,1.2],att:[1.15,1,1],loft:[1.3,1.2,1]},bias:'c',f:'lh',x:420},
 bouncer:{l:'Bouncer',d:.3,e:{def:[.4,.8,1.5],att:[1.1,1.2,1],loft:[1.5,1.5,.8]},bias:'c',f:'wd',x:445}};
const SLENS: Record<string, any>={
 full:{l:'Tossed up',d:.12,e:{def:[1,1.05,1],att:[1.2,1.15,1],loft:[1.4,1.3,.9]},bias:'st',f:'ft',x:355},
 good:{l:'Good length',d:.04,e:{def:[1,1,1.05],att:[1,1,1],loft:[.95,1.05,1]},f:'ft',x:380},
 short:{l:'Flat, back of a length',d:.1,e:{def:[.9,.9,1.1],att:[1.1,.9,1],loft:[1.1,1,1]},f:'lh',x:410}};
const LINES: Record<string, any>={
 wide:{l:'Wide outside off',d:.06,e:{def:[.9,.75,1.35],att:[1.05,1.25,1],loft:[1,1.1,1]},bias:'cb',y:214,wd:.25},
 off:{l:'Off stump',d:.02,e:{def:[1,1.1,1],att:[1,1.15,1],loft:[1,1.05,1]},bias:'cb',y:207},
 stumps:{l:'At the stumps',d:.02,e:{def:[.9,1.1,1],att:[.95,1.1,1],loft:[1,1.15,1]},bias:'bl',y:200},
 leg:{l:'On the pads',d:.06,e:{def:[1.1,.9,1],att:[1.3,.9,1],loft:[1.2,1,1]},bias:'bl',y:192,wd:.3}};
const SPEEDS: Record<string, any>={
 fast:{l:'Full pace',sl:'Quick and flat',d:.06,e:{def:[1,1.1,1],att:[1.08,1.12,1],loft:[1.1,1.15,1]},kmh:6,skmh:8},
 norm:{l:'Stock pace',sl:'Stock pace',d:0,e:{def:[1,1,1],att:[1,1,1],loft:[1,1,1]},kmh:0,skmh:0},
 slow:{l:'Pace off',sl:'Slow and loopy',d:-.04,e:{def:[1,1,1.05],att:[.9,1.05,1],loft:[.9,1.12,1]},kmh:-14,skmh:-8}};
function dlMenu(bp: any){const ty=btype(bp),ks=ty==='pace'?['len','out','in','slower']:['stock','quick','dart'];if(ty!=='pace'&&WRIST.has(bp.n))ks.push('googly');(SPEC[bp.n]||[]).forEach((s: any)=>ks.push('sp:'+s[0]));return ks}
const tyName=(bp: any,k: any)=>{const D=dlDef(bp,k);return D.base==='len'&&!D.sp?'Seam up':D.l};
function lenMenu(bp: any){return btype(bp)==='pace'?LENS:SLENS}
function fixedLen(D: any){return D.base==='yorker'?'yorker':D.base==='bounce'?'bouncer':null}
function mph(bp: any,spd: any,ty: any,D: any){const S0=SPEEDS[spd||'norm'];if(ty!=='pace')return Math.round(84+(bp.bowl-70)*.25+S0.skmh+(D.base==='quick'||D.base==='dart'?6:0)+R(4));
 let v=133+(bp.bowl-70)*.35+(EXPRESS.has(bp.n)?9:0)+S0.kmh+R(4);if(D.base==='slower')v-=22;return Math.round(v)}
function deliver(m: any,sel: any){const I=cur(m),bp=m.t[I.bowl].xi[I.cur],ty=btype(bp),D=dlDef(bp,sel.dk),LM: Record<string, any>=lenMenu(bp);
 const len=fixedLen(D)||(LM[sel.len]?sel.len:'good'),L=ty==='pace'?(LENS[len]||LENS.good):(SLENS[len]||SLENS.good),line=LINES[sel.line]?sel.line:'off',Ln=LINES[line],spd=SPEEDS[sel.spd]?sel.spd:'norm',Sp=SPEEDS[spd];
 const b: Record<string, any>={sel:{dk:sel.dk,len,line,spd},type:D.base==='len'&&!D.sp?'Seam up':D.l,sp:!!D.sp,lenL:L.l,lineL:Ln.l,spdL:D.base==='slower'?'Pace off':ty==='pace'?Sp.l:Sp.sl,kmh:mph(bp,spd,ty,D),ok:true,bowler:bp.n,ty,px:L.x+R(9)-4,py:Ln.y+R(5)-2,len};
 if(len==='bouncer'||D.base==='bounce'){I.bc=(I.bc||0)+1;if(I.bc>(m.cfg.test?2:1)){b.nb=true;b.note='Second bouncer of the over: NO BALL'}}
 const c=m.cond||{},wx=(c.wx&&c.wx.condition)||'sunny';
 let p=execP(m,bp,Object.assign({},D,{d:Math.max(D.d,0)*.6+L.d+Ln.d+Sp.d}));
 if(D.swing&&/overcast|humid|cloudy/.test(wx))p+=0; // already in execP
 if(rng()>p){b.ok=false;const fk=(L.d>=D.d?L.f:D.f)||'half',Fl=FAIL[fk];b.fail=fk;b.failL=Fl.l;
  if(Fl.wd||(Ln.wd&&rng()<Ln.wd*2)){b.wd=true;b.failL=Fl.wd?'Too high, wide':line==='leg'?'Down the leg side, wide':'Too wide, wide'}
  if(fk==='ft'){b.px=332}else if(fk==='lh'){b.px=432}else if(fk==='half'){b.px=350}}
 // effects for each shot when it lands as planned
 b.eff={};['def','att','loft'].forEach(s=>{const e=[1,1,1];[D.e?D.e[s]:null,L.e[s],Ln.e[s],Sp.e[s]].forEach(x=>{if(x){e[0]*=x[0];e[1]*=x[1];e[2]*=x[2]}});if(D.boost)e[1]*=D.boost;if(D.swing&&/overcast|humid|cloudy/.test(wx))e[1]*=1.15;b.eff[s]=e});
 b.bias=D.bias||L.bias||Ln.bias||null;b.read=!!D.read;return b}
function ballEff(m: any,b: any,shot: any,bat: any){if(!b.ok)return FAIL[b.fail].e||[1.9,.6,.6];const e=b.eff[shot].slice();if(b.read&&bat){e[1]*=1-clamp((bat.bat-70)/150,0,.25);e[0]*=1+clamp((bat.bat-70)/200,0,.15)}return e}
function ballOdds(m: any,b: any,shot: any){if(b.wd||b.nb)return {out:0,bnd:0};const fw=faceW(m,shot);return distOf(effApply(fw.w,fw.k,ballEff(m,b,shot,fw.o.bat)),FIELDS[curField(m)])}
function selOdds(m: any,sel: any){const I=cur(m),bp=m.t[I.bowl].xi[I.cur],D=dlDef(bp,sel.dk),ty=btype(bp),len=fixedLen(D)||sel.len,L=(ty==='pace'?LENS:SLENS)[len]||LENS.good,Ln=LINES[sel.line]||LINES.off,Sp=SPEEDS[sel.spd]||SPEEDS.norm;
 const p=execP(m,bp,Object.assign({},D,{d:Math.max(D.d,0)*.6+L.d+Ln.d+Sp.d})),sw: Record<string, any>=shotW(m),tot=sw.def+sw.att+sw.loft,F=FIELDS[curField(m)],fk=(L.d>=D.d?L.f:D.f)||'half';let out=0,bnd=0;
 ['def','att','loft'].forEach(s=>{const q=sw[s]/tot;if(!q)return;const fw=faceW(m,s);const e=[1,1,1];[D.e?D.e[s]:null,L.e[s],Ln.e[s],Sp.e[s]].forEach(x=>{if(x){e[0]*=x[0];e[1]*=x[1];e[2]*=x[2]}});if(D.boost)e[1]*=D.boost;
  const a=distOf(effApply(fw.w,fw.k,e),F),bb=FAIL[fk].wd?{out:0,bnd:0}:distOf(effApply(fw.w,fw.k,FAIL[fk].e),F);out+=q*(p*a.out+(1-p)*bb.out);bnd+=q*(p*a.bnd+(1-p)*bb.bnd)});
 return {out,bnd,p}}

export { DLV, FAIL, dlDef, execP, dlEff, effApply, distOf, LENS, SLENS, LINES, SPEEDS, dlMenu, tyName, lenMenu, fixedLen, mph, deliver, ballEff, ballOdds, selOdds };
