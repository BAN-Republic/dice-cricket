/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1920, 1927, 1928, 1937 */
import { S } from '../state';

/* ---- tournament form: built from this tournament's own scorecards ---- */
function recForm(T,m){if(!T.ps)T.ps={};
 m.t.forEach((tm,ti)=>tm.xi.forEach((p,pi)=>{let bt=null,bw=null;
  m.inns.forEach(I=>{if(I.sup)return;if(I.bat===ti){const b=I.bats.find(x=>x.i===pi);if(b&&(b.b||b.out)){bt=bt||[0,0,1];bt[0]+=b.r;bt[1]+=b.b;bt[2]=bt[2]&&b.out?1:0}}
   if(I.bowl===ti){const f=I.bw[pi];if(f&&f.b){bw=bw||[0,0,0];bw[0]+=f.w;bw[1]+=f.r;bw[2]+=f.b}}});
  const R0=T.ps[p.n]||(T.ps[p.n]={t:tm.id,role:p.r,m:0,i:0,r:0,b:0,no:0,hs:0,w:0,rc:0,bb:0,rec:[]});R0.m++;
  if(bt){R0.i++;R0.r+=bt[0];R0.b+=bt[1];if(!bt[2])R0.no++;R0.hs=Math.max(R0.hs,bt[0])}if(bw){R0.w+=bw[0];R0.rc+=bw[1];R0.bb+=bw[2]}
  R0.rec.unshift({bt,bw});R0.rec.length=Math.min(R0.rec.length,5)}))}
function tourOf(m){return m&&m.cfg&&m.cfg.tour&&S.T?S.T:null}
function formOf(T,n){const R0=T&&T.ps&&T.ps[n];if(!R0||!R0.m)return null;const te=T.test,ov=T.ov||20;
 const eR=te?30:Math.max(6,Math.min(30,ov*1.6)),eSR=te?0:ov>=40?90:130,eW=te?2:ov<=5?.6:1,eE=te?3.2:ov>=40?5.5:ov<=10?9:8,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 let sb=0,wb=0,sw=0,ww=0;R0.rec.slice(0,3).forEach((x,k)=>{const wt=[3,2,1][k];
  if(x.bt){const [r,b,out]=x.bt;let v=out&&r<=2?-.8:(r-eR)/eR;if(eSR&&b>=5)v+=(r/b*100-eSR)/eSR*.5;sb+=cl(v,-1,1.2)*wt;wb+=wt}
  if(x.bw&&x.bw[2]>=6){const [w,rc,bb]=x.bw;let v=(w-eW)*.45;if(!te)v+=(eE-rc/bb*6)/eE;sw+=cl(v,-1,1.2)*wt;ww+=wt}});
 const r0=(R0.role)||'B',bat=wb&&r0!=='P'?cl(sb/wb,-1,1):0,bowl=ww?cl(sw/ww,-1,1):0,main=r0==='P'?bowl:r0==='A'?(wb&&ww?(bat+bowl)/2:ww?bowl:bat):bat;
 const lab=main>=.35?'Red-hot':main>=.12?'In form':main<=-.35?'Out of form':main<=-.12?'Scratchy':'Steady';
 const last=R0.rec.slice(0,3).map(x=>[x.bt?`${x.bt[0]}${x.bt[2]?'':'*'}`:'',x.bw&&x.bw[2]?`${x.bw[0]}/${x.bw[1]}`:''].filter(Boolean).join(' & ')||'dnb');
 return {bat,bowl,main,lab,cls:main>=.12?'up':main<=-.12?'dn':'',last,R0}}
function formFor(m,p){const f=formOf(tourOf(m),p.n);return f||{bat:0,bowl:0,main:0}}

export { recForm, tourOf, formOf, formFor };
