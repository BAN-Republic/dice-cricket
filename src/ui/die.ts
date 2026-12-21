/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 839, 840, 841, 845, 872, 874, 1724, 1743, 1772 */
import { $, RM } from '../core/dom';
import { st } from '../state';
import { SFX } from '../audio/sfx';

const DL={1:'1 RUN',2:'2 RUNS',3:'3 RUNS',4:'FOUR',5:'DOT',6:'SIX'};
const flab=t=>`<span class="${t.length>5?'sm':''}">${t.replace(' ','<br>')}</span>`;
const DIE=()=>`<div class="tilt"><div class="die" id="die"><i class="core cx"></i><i class="core cy"></i><i class="core cz"></i>${[1,2,3,4,5,6].map(f=>`<div class="fc f${f}" data-f="${f}">${flab(DL[f])}</div>`).join('')}</div></div>`;
function labelFace(f,t,cls,el){const d=el||$('#die');if(!d)return;d.querySelectorAll('.fc').forEach(e=>{const g=+e.dataset.f;if(g===f){e.className=`fc f${g} ${cls||''}`;e.innerHTML=flab(t);if(g===3||g===6)e.firstChild.style.transform='rotate(180deg)'}else if(e.className!==`fc f${g}`){e.className=`fc f${g}`;e.innerHTML=flab(DL[g])}})}
const ROT={1:[90,0],2:[180,0],3:[0,-90],4:[0,90],5:[0,0],6:[-90,0]};
function faceT(f,n){const [x,z]=ROT[f];return `rotateX(${x+720*n}deg) rotateY(${720*n+(n%2?360:0)}deg) rotateZ(${z}deg)`}
function rollDie(face,fast){const d=$('#die');if(!d)return;const w=d.closest('.dicewrap');d.classList.toggle('fast',!!fast);
 if(fast||!w||!w.animate||RM()){d.style.transition='';d.style.transform=faceT(face,st.spinN);return}
 const D=1300,ar=w.offsetParent||w.parentElement,cx=w.offsetLeft+w.offsetWidth/2+'px',cy=w.offsetTop+w.offsetHeight/2+'px',sh=ar&&ar.querySelector('.shadow'),tl=w.querySelector('.tilt');SFX.roll();
 // one clock for travel and tumble: the faces turn exactly as far as the die travels, then it rests
 d.style.transition=`transform ${Math.round(D*.86)}ms cubic-bezier(.2,.62,.3,1)`;d.style.transform=faceT(face,st.spinN);
 clearTimeout(rollDie.t);rollDie.t=setTimeout(()=>{d.style.transition=''},D);
 const K=[[-210,-70,.78,0],[-150,0,1,.2],[-112,-22,1,.3],[-80,0,1,.4],[-58,-8,1,.47],[-40,0,1,.54],[-6,0,1,.84],[0,0,1,1]];
 const ez=['cubic-bezier(.45,0,.9,.6)','cubic-bezier(.15,.6,.45,1)','cubic-bezier(.55,0,.9,.6)','cubic-bezier(.15,.6,.45,1)','cubic-bezier(.55,0,.9,.6)','cubic-bezier(.2,.55,.35,1)','ease-out','linear'];
 try{w.animate(K.map(([x,y,s,o],i)=>({transform:`translate(${x}px,${y}px) scale(${s})`,opacity:i?1:0,offset:o,easing:ez[i]})),{duration:D});
  if(sh)sh.animate(K.map(([x,y,s,o],i)=>({transform:`translate(${x}px,0) scale(${(1+y/90).toFixed(2)})`,opacity:i?(1+y/110):0,offset:o,easing:ez[i]})),{duration:D});
  // soft landings: dust puffs where it touches down, then a short scuff as it rolls to a stop
  [[.2,-150],[.4,-80],[.54,-40]].forEach(([t,x],j)=>setTimeout(()=>{if(!w.isConnected)return;const p=document.createElement('i');p.className='dpuff';p.style.left=cx;p.style.top=cy;p.style.setProperty('--x',x+'px');p.style.setProperty('--s',(1-j*.25).toFixed(2));ar.appendChild(p);setTimeout(()=>p.remove(),900)},D*t));
  setTimeout(()=>{if(!w.isConnected)return;const k=document.createElement('i');k.className='dscuff';k.style.left=cx;k.style.top=cy;ar.appendChild(k);setTimeout(()=>k.remove(),1500)},D*.56);
  if(tl){const ts=matchMedia('(max-width:600px)').matches?' scale(.7)':'';tl.animate([{transform:'rotateX(-34deg) rotateY(14deg) rotateZ(0)'+ts},{transform:'rotateX(-37deg) rotateY(14deg) rotateZ(-4deg)'+ts,offset:.35},{transform:'rotateX(-33deg) rotateY(14deg) rotateZ(1.5deg)'+ts,offset:.7},{transform:'rotateX(-34deg) rotateY(14deg) rotateZ(0)'+ts}],{duration:420,delay:D*.82,easing:'ease-out'})}}catch(e){}}
function dieTumble(){const d=$('#die');if(!d)return null;const w=d.closest('.dicewrap');if(!w||!w.animate||RM())return null;SFX.roll();
 const tl=w.querySelector('.tilt');d.style.transition='none';
 const inA=w.animate([{transform:'translate(-210px,-70px) scale(.78)',opacity:0,easing:'cubic-bezier(.45,0,.9,.6)'},{transform:'translate(-120px,0) scale(1)',opacity:1,offset:.55,easing:'cubic-bezier(.15,.6,.45,1)'},{transform:'translate(-70px,-18px)',offset:.8,easing:'cubic-bezier(.55,0,.9,.6)'},{transform:'translate(-40px,0)'}],{duration:620,fill:'forwards'});
 // then it keeps rolling round its spot in little hops until the call comes
 const pts=[[-40,0],[-26,-12],[-10,0],[6,-10],[20,0],[8,-12],[-8,0],[-24,-10],[-40,0]];
 let loop=null;const t0=setTimeout(()=>{if(!w.isConnected)return;loop=w.animate(pts.map(([x,y],i)=>({transform:`translate(${x}px,${y}px)`,offset:i/(pts.length-1),easing:y?'cubic-bezier(.55,0,.9,.6)':'cubic-bezier(.15,.6,.45,1)'})),{duration:1150,iterations:Infinity})},600);
 const spin=d.animate([{transform:'rotateX(0deg) rotateY(0deg) rotateZ(0deg)'},{transform:'rotateX(360deg) rotateY(720deg) rotateZ(180deg)'}],{duration:720,iterations:Infinity});
 return {land(face,cb){clearTimeout(t0);let cw='translate(-40px,0)';try{cw=getComputedStyle(w).transform;if(cw==='none')cw='translate(0,0)'}catch(e){}
  let cd='none';try{cd=getComputedStyle(d).transform}catch(e){}
  [inA,loop,spin].forEach(a=>{try{a&&a.cancel()}catch(e){}});
  d.style.transition='none';d.style.transform=cd==='none'?'':cd;d.offsetHeight;d.style.transition='transform 560ms cubic-bezier(.2,.7,.3,1)';d.style.transform=faceT(face,st.spinN);
  setTimeout(()=>{d.style.transition='';d.querySelectorAll('.fc').forEach(e=>{const g=+e.dataset.f;if(g!==face){e.className=`fc f${g} blank`;e.innerHTML=''}})},600);
  try{w.animate([{transform:cw},{transform:'translate(-6px,-14px)',offset:.45,easing:'cubic-bezier(.55,0,.9,.6)'},{transform:'translate(0,0)'}],{duration:520,easing:'cubic-bezier(.2,.6,.35,1)'});
   const ar=w.offsetParent||w.parentElement,cx=w.offsetLeft+w.offsetWidth/2+'px',cy=w.offsetTop+w.offsetHeight/2+'px';
   setTimeout(()=>{if(!w.isConnected)return;const p=document.createElement('i');p.className='dpuff';p.style.left=cx;p.style.top=cy;p.style.setProperty('--x','0px');p.style.setProperty('--s','1');ar.appendChild(p);setTimeout(()=>p.remove(),900);const k=document.createElement('i');k.className='dscuff';k.style.left=cx;k.style.top=cy;ar.appendChild(k);setTimeout(()=>k.remove(),1500)},500);
   if(tl){const ts=matchMedia('(max-width:600px)').matches?' scale(.7)':'';tl.animate([{transform:'rotateX(-34deg) rotateY(14deg) rotateZ(0)'+ts},{transform:'rotateX(-37deg) rotateY(14deg) rotateZ(-4deg)'+ts,offset:.35},{transform:'rotateX(-33deg) rotateY(14deg) rotateZ(1.5deg)'+ts,offset:.7},{transform:'rotateX(-34deg) rotateY(14deg) rotateZ(0)'+ts}],{duration:420,delay:480,easing:'ease-out'})}}catch(e){}
  if(cb)cb()}}}
const KLAB={six:['SIX','k-six'],four:['FOUR','k-four'],bowled:['BOWLED','k-out'],caught:['CAUGHT','k-out'],lbw:['LBW','k-out'],r1:['1 RUN',''],r2:['2 RUNS',''],r3:['3 RUNS',''],stumped:['STUMPED','k-out'],wide:['WIDE','k-ext'],noball:['NO BALL','k-ext'],runout:['RUN OUT','k-out'],dot:['DOT',''],notout:['NOT OUT','k-four'],drop:['DROPPED','k-out'],legbye:['LEG BYE','k-ext'],bye:['BYE','k-ext'],freehit:['FREE HIT','k-six']};

export { DL, flab, DIE, labelFace, ROT, faceT, rollDie, dieTumble, KLAB };
