/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 817, 830, 847, 863, 867 */
import { rng } from '../../core/rng';
import { $, RM, esc } from '../../core/dom';
import { R } from '../../core/util';
import { S, SET, saveSet, st } from '../../state';
import { POOLS } from '../../data/pools';
import { COMPS } from '../../data/comps';
import { BV, TTS, bvLoad, hush, say } from '../../audio/voice';
import { closeOv, ov } from '../overlay';
import { DIE, KLAB, faceT, labelFace } from '../die';
import { app, go } from '../router';
import { TGI, TI, tgl } from '../toggles';

const STADIUM=`<svg viewBox="0 0 500 410" aria-hidden="true"><defs>
<radialGradient id="gr" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#2f9a5c"/><stop offset=".7" stop-color="#1a6f3f"/><stop offset="1" stop-color="#0f4a2a"/></radialGradient>
<radialGradient id="lt" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<pattern id="cr" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.6" fill="#e9dfc6" opacity=".35"/><circle cx="7.5" cy="7" r="1.4" fill="#e3263f" opacity=".35"/></pattern></defs>
<ellipse cx="250" cy="230" rx="245" ry="175" fill="#0b2216"/><ellipse cx="250" cy="230" rx="245" ry="175" fill="url(#cr)"/>
<ellipse cx="250" cy="236" rx="205" ry="140" fill="url(#gr)" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="3 5"/>
${[0,1,2,3,4,5].map(i=>`<ellipse cx="250" cy="236" rx="${190-i*30}" ry="${130-i*20.5}" fill="none" stroke="#fff" stroke-opacity=".05" stroke-width="12"/>`).join('')}
<ellipse cx="250" cy="236" rx="85" ry="58" fill="none" stroke="#fff" stroke-opacity=".35" stroke-dasharray="4 5"/>
<rect x="232" y="186" width="36" height="100" rx="3" fill="#c9b27a"/><rect x="232" y="186" width="36" height="100" rx="3" fill="url(#cr)" opacity=".15"/>
<g stroke="#fff" stroke-width="2"><line x1="226" y1="200" x2="274" y2="200"/><line x1="226" y1="272" x2="274" y2="272"/></g>
<g fill="#f5f2e9"><rect x="244" y="190" width="2.5" height="10"/><rect x="249" y="190" width="2.5" height="10"/><rect x="254" y="190" width="2.5" height="10"/><rect x="244" y="272" width="2.5" height="10"/><rect x="249" y="272" width="2.5" height="10"/><rect x="254" y="272" width="2.5" height="10"/></g>
${[[40,40],[460,40],[30,380],[470,380]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="70" fill="url(#lt)" opacity=".35"/><rect x="${x-14}" y="${y-8}" width="28" height="14" rx="2" fill="#fffbe6"/>`).join('')}
</svg>`;
function HSTAD(){const fx=Array.from({length:34},()=>{const a=rng()*6.283,t=.8+rng()*.17;return `<circle class="hfx" cx="${(300+Math.cos(a)*300*t).toFixed(1)}" cy="${(200+Math.sin(a)*205*t).toFixed(1)}" r="1.6" fill="#fff" style="animation-delay:${(rng()*2.6).toFixed(2)}s"/>`}).join('');
 return `<svg class="hfld" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="hsg" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#66c98a"/><stop offset=".6" stop-color="#36985b"/><stop offset="1" stop-color="#1f6e40"/></radialGradient><linearGradient id="hsp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efdca6"/><stop offset="1" stop-color="#c2a462"/></linearGradient><pattern id="hcr" width="12" height="10" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.7" fill="#e3263f"/><circle cx="9" cy="2.5" r="1.6" fill="#f3c64d"/><circle cx="6" cy="7.5" r="1.7" fill="#58a9ea"/><circle cx="1" cy="8" r="1.5" fill="#f5f2e9"/><circle cx="11" cy="8" r="1.5" fill="#7dd3a0"/></pattern><radialGradient id="hlt" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect width="600" height="400" fill="url(#hsg)"/>


${[0,1,2,3,4,5].map(i=>`<ellipse cx="300" cy="200" rx="${300-i*44}" ry="${(200-i*30).toFixed(0)}" fill="none" stroke="#fff" stroke-opacity=".05" stroke-width="14"/>`).join('')}
<ellipse cx="300" cy="200" rx="286" ry="182" fill="none" stroke="#f5f2e9" stroke-opacity=".6" stroke-width="3"/><ellipse cx="300" cy="200" rx="132" ry="90" fill="none" stroke="#fff" stroke-opacity=".3" stroke-dasharray="3 6"/>
<rect x="286" y="138" width="28" height="124" rx="4" fill="url(#hsp)"/><g stroke="#fff" stroke-width="2" opacity=".9"><line x1="280" y1="152" x2="320" y2="152"/><line x1="280" y1="248" x2="320" y2="248"/></g><g fill="#f5f2e9"><rect x="294" y="143" width="3" height="3"/><rect x="299" y="143" width="3" height="3"/><rect x="304" y="143" width="3" height="3"/><rect x="294" y="254" width="3" height="3"/><rect x="299" y="254" width="3" height="3"/><rect x="304" y="254" width="3" height="3"/></g>
</svg>`}

function scrHome(){clearInterval(homeTimer);const hon=COMPS.filter(c=>c.holder);
 app.innerHTML=`<section class="home1"><div class="hl">
  <span class="kick">Bat. Bowl. Bluff the toss.</span>
  <h1>Dice<br><b>Cricket</b></h1>
  <p class="lede">Real squads, real grounds. Plan the yorker, read the googly.</p>
  <div class="cta"><button class="btn red big" data-a="quick">Play a match<small>One over to a five-day Test</small></button><button class="btn big" data-a="comps">Tournaments<small>World Cups, Ashes, IPL &amp; more</small></button></div>
  <div class="links"><button id="setb">${TGI(TI.set)}Settings</button></div>
 </div><div class="drow" aria-hidden="true">${Array.from({length:9},()=>`<div class="hdice">${DIE().replace(' id="die"','')}</div>`).join('')}</div></section>
 <div class="ticker"><span>Holding the silverware</span><div class="shelf">${hon.map(c=>`<div class="tro"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.4M17 6h2.5a2.5 2.5 0 0 1-2.6 3.4M12 14v3M8.5 20h7l-1-3h-5z"/></svg><div><b>${esc(c.holder)}</b><i>${esc(c.name)}</i></div></div>`).join('')}</div></div>`;
 app.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>go(b.dataset.a));
 $('#setb').onclick=()=>{ov(`<h2>Settings</h2><p class="muted" style="margin-top:2px">Tweak it your way. We won't judge. Much.</p><div class="toggles" style="flex-direction:column;align-items:stretch">${tgl('band','Trumpet band')}${tgl('voice','Voice commentary')}${!TTS&&window.speechSynthesis&&BV.list.length?`<label class="vsel">Commentator voice <select id="vname">${BV.list.map(v=>`<option value="${esc(v.name)}" ${BV.v&&BV.v.name===v.name?'selected':''}>${esc(v.name.replace(/^Microsoft |^Google /,''))} (${esc(v.lang)})</option>`).join('')}</select></label>`:''}${tgl('snd','Sound effects')}${tgl('pro','Pro mode: the computer can use DRS too')}${tgl('auto','Auto-pick my bowlers (I trust the captain)')}${tgl('pure','Pure luck: ignore every stat')}</div><div style="margin-top:14px"><button class="btn red" id="setok">Done</button></div>`);
  $('#md').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;SET[k]=!SET[k];saveSet();if(k==='voice'){SET.voice?say('Voice commentary on.'):hush()}b.classList.toggle('on',SET[k]);b.setAttribute('aria-pressed',SET[k])});const vn=$('#vname');if(vn)vn.onchange=()=>{SET.vname=vn.value;saveSet();bvLoad();const o=SET.voice;SET.voice=true;say('Oh, what a shot! That is out of here!');SET.voice=o};$('#setok').onclick=closeOv};
 const KS=['six','bowled','four','caught','lbw','r2','stumped','wide','runout','dot','notout'],TT=POOLS.intl.teams;let i=0;
 const show=()=>{const ds=[...app.querySelectorAll('.drow .hdice')];if(S.scr!=='home'||!ds.length)return clearInterval(homeTimer);st.spinN++;
  ds.forEach((w,j)=>{const kk=KS[i++%KS.length],f=1+R(6),lb=KLAB[kk]||['DOT',''],d=w.querySelector('.die');
   setTimeout(()=>{if(!w.isConnected)return;labelFace(f,lb[0],lb[1],d);w.style.opacity=1;d.style.transform=faceT(f,st.spinN*3+j);if(!RM())try{w.animate([{transform:'translateY(-70px)',opacity:0},{opacity:1,offset:.2},{transform:'translateY(0)',offset:.6},{transform:'translateY(-12px)',offset:.8},{transform:'translateY(0)'}],{duration:1000,easing:'ease-out'})}catch(e){}},j*140)})};show();homeTimer=setInterval(show,3600)}
 function oldShow(){const HS=[[34,36],[64,34],[48,62],[28,66],[70,64],[50,28],[40,48],[62,50]];const ds=[],hr=app,W=0,H=0,sl=HS;
  ds.forEach((w,j)=>{const kk=KS[i++%KS.length],f=1+R(6),lb=KLAB[kk]||['DOT',''],d=w.querySelector('.die'),a=rng()*Math.PI*2,D=Math.max(W,H)*.9,dx=Math.cos(a)*D,dy=Math.sin(a)*D-H*.25;
   setTimeout(()=>{if(!w.isConnected)return;labelFace(f,lb[0],lb[1],d);w.style.left=sl[j][0]+'%';w.style.top=sl[j][1]+'%';w.style.opacity=1;d.style.transform=faceT(f,st.spinN*3+j);try{w.animate([{transform:`translate(${dx}px,${dy}px)`,opacity:0},{opacity:1,offset:.15},{transform:'translate(0,0)',offset:.62},{transform:`translate(${(-dx*.05).toFixed(1)}px,${(-dy*.05).toFixed(1)}px)`,offset:.8},{transform:'translate(0,0)'}],{duration:1100,easing:'cubic-bezier(.25,.7,.35,1)'})}catch(e){}if(!RM()){const rg=document.createElement('i');rg.className='hring';rg.style.left=sl[j][0]+'%';rg.style.top=`calc(${sl[j][1]}% + 16px)`;hr.appendChild(rg);setTimeout(()=>rg.remove(),1500)}},j*220)});if(!RM())setTimeout(()=>{if(hr.isConnected)try{hr.animate([{transform:'translate(0,0)'},{transform:'translate(-3px,2px)'},{transform:'translate(3px,-1px)'},{transform:'translate(-1px,1px)'},{transform:'translate(0,0)'}],{duration:300})}catch(e){}},2*220+690)}

let homeTimer=0;

export { STADIUM, HSTAD, scrHome, oldShow, homeTimer };
