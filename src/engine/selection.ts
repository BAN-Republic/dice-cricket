/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 804, 1938, 1940, 1941, 1948, 1949, 1951, 1952 */
import { sn } from '../core/util';
import { S } from '../state';
import { POWER, SPEC, WRIST } from '../data/bowling';
import { setCap, squadOf } from './teams';
import { btype, condMods, fmtKey } from './odds';
import { formFor, formOf, tourOf } from './form';

function aiBest(m: any){[0,1].forEach(i=>{const t=m.t[i];if(t.h||m.cfg.diff==='easy')return;const B=bestXI(m,i),sq=squadOf(t);t.xi=B.xi.map((n: any)=>sq.find((p: any)=>p.n===n));if(!t.xi.some((p: any)=>p.c)){const c=t.xi.slice().sort((a: any,b: any)=>valOf(m,b)-valOf(m,a))[0];setCap(t,c.n)}})}
const fmB=(m: any,p: any)=>p.bat+Math.round(formFor(m,p).bat*12),fmW=(m: any,p: any)=>p.bowl+Math.round(formFor(m,p).bowl*12);
const roleL=(p: any)=>p.r==='P'?'Bowler':p.r==='A'?'All-rounder':p.r==='W'?'Wicketkeeper':'Batter';
function specOf(p: any){const ty=btype(p),sp=SPEC[p.n],st=p.st&&p.st.bat||{};
 if(p.r==='P')return sp?sp[0][1]:ty==='spin'?(WRIST.has(p.n)?'Wrist spinner':'Finger spinner'):p.bowl>=88?'Strike fast bowler':p.bowl>=82?'Seam & swing':'Workhorse seamer';
 const hit=POWER.has(p.n)||(st.sr&&st.inns>=5&&st.sr>=(fmtKey(S.m)==='t20'?150:fmtKey(S.m)==='odi'?105:80));
 if(p.r==='A')return (p.bat>=p.bowl?'Batting':'Bowling')+' all-rounder · '+(ty==='spin'?(WRIST.has(p.n)?'wrist spin':'finger spin'):'seam')+(sp?'':hit?' · big hitter':'');
 if(p.r==='W')return hit?'Attacking keeper-batter':'Keeper-batter';
 return hit?'Power hitter':p.bat>=89?'Run machine':p.bat>=84?'Top-order anchor':'Middle-order batter'}
function fitOf(m: any,p: any){if(p.r!=='P'&&p.r!=='A')return 0;const {P,W}=condMods(m),ty=btype(p);return ty==='pace'?P.pace+W.pace:ty==='spin'?P.spin+W.spin:0}
function valOf(m: any,p: any){const f=1+fitOf(m,p),fk=fmtKey(m);p={...p,bat:fmB(m,p),bowl:fmW(m,p)};
 if(p.r==='P')return Math.round(p.bowl*f+(p.bat-20)*.1);if(p.r==='A')return Math.round(Math.max(p.bat,p.bowl*f)+Math.min(p.bat,p.bowl*f)*(fk==='t20'?.22:.15));return p.bat}
const avgTop=(a: any,k: any)=>{a=a.slice().sort((x: any,y: any)=>y-x).slice(0,k);return a.reduce((s: any,x: any)=>s+x,0)/Math.max(1,a.length)};
function bestXI(m: any,ti: any){const t=m.t[ti],o=m.t[1-ti],sq=squadOf(t),{P,W,pk}=condMods(m),fk=fmtKey(m),why=[];
 const bm=(p: any)=>fmW(m,p)*(1+fitOf(m,p))+(p.r==='A'?fmB(m,p)*.12:0),oBat=avgTop(o.xi.map((p: any)=>fmB(m,p)),7),oBowl=avgTop(o.xi.map((p: any)=>fmW(m,p)),5);
 const nb=fk!=='test'&&oBat>=84?6:5,used=new Set(),take=(p: any)=>{used.add(p.n);return p};
 why.push(`${P.l}${W.l!=='Sunny'?', '+W.l.toLowerCase():''}`);
 const wk=sq.filter((p: any)=>p.r==='W').sort((a: any,b: any)=>fmB(m,b)-fmB(m,a))[0];if(wk)take(wk);
 const bowlers=sq.filter((p: any)=>p.r==='P'||p.r==='A');const best=(ty: any)=>bowlers.filter((p: any)=>!used.has(p.n)&&btype(p)===ty).sort((a: any,b: any)=>bm(b)-bm(a));
 const minSp=pk==='dust'?(fk==='test'?2:3):pk==='slow'?2:1,minPc=pk==='green'?(fk==='test'?4:3):2;
 const bw: any[]=[];best('spin').slice(0,minSp).forEach((p: any)=>bw.push(take(p)));best('pace').slice(0,minPc).forEach((p: any)=>bw.push(take(p)));
 bowlers.filter((p: any)=>!used.has(p.n)).sort((a: any,b: any)=>bm(b)-bm(a)).forEach((p: any)=>{if(bw.length<nb)bw.push(take(p))});
 const sp=bw.filter(p=>btype(p)==='spin').length;why.push(`${sp} spinner${sp===1?'':'s'}, ${bw.length-sp} seamer${bw.length-sp===1?'':'s'}`);
 why.push(nb===6?`${o.n}'s top seven average ${Math.round(oBat)} with the bat, so a sixth bowling option`:`five bowling options`);
 const room=11-used.size,bt=sq.filter((p: any)=>!used.has(p.n)&&p.r!=='P').sort((a: any,b: any)=>(fmB(m,b)+(b.r==='A'?fmW(m,b)*(oBowl>=84?.2:.12):0))-(fmB(m,a)+(a.r==='A'?fmW(m,a)*(oBowl>=84?.2:.12):0)));
 bt.slice(0,room).forEach(take);if(used.size<11)sq.filter((p: any)=>!used.has(p.n)).sort((a: any,b: any)=>valOf(m,b)-valOf(m,a)).slice(0,11-used.size).forEach(take);
 if(oBowl>=84)why.push(`${o.n}'s attack averages ${Math.round(oBowl)}, so batting depth counts`);
 // batting order: keep the real order for regulars, slot newcomers by batting rating
 const pickd=sq.filter((p: any)=>used.has(p.n)),def=t.xi0||t.xi.map((p: any)=>p.n),ord=pickd.filter((p: any)=>def.includes(p.n)).sort((a: any,b: any)=>def.indexOf(a.n)-def.indexOf(b.n));
 pickd.filter((p: any)=>!def.includes(p.n)).sort((a: any,b: any)=>fmB(m,b)-fmB(m,a)).forEach((p: any)=>{let i=ord.findIndex((q: any)=>p.r!=='P'?(q.r==='P'||fmB(m,q)<fmB(m,p)):(q.r==='P'&&fmB(m,q)<fmB(m,p)));if(i<0)i=ord.length;ord.splice(i,0,p)});
 const TT=tourOf(m);if(TT){const dr=(t.xi0||[]).filter((n: any)=>!used.has(n)).filter((n: any)=>{const x=formOf(TT,n);return x&&x.main<=-.12}),inn=[...used].filter(n=>!(t.xi0||[]).includes(n)).filter(n=>{const x=formOf(TT,n);return x&&x.main>=.12});
  if(dr.length)why.push(`dropped on form: ${dr.map(sn).join(', ')}`);if(inn.length)why.push(`in on form: ${inn.map(sn).join(', ')}`);if(!dr.length&&!inn.length)why.push('form counted from this tournament')}
 return {xi:ord.map((p: any)=>p.n),why}}

export { aiBest, fmB, fmW, roleL, specOf, fitOf, valOf, avgTop, bestXI };
