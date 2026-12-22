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
import { BV, bvLoad, hush, say } from '../../audio/voice';
import { closeOv, ov } from '../overlay';
import { DIE, KLAB, faceT, labelFace } from '../die';
import { app, go } from '../router';
import { TGI, TI, tgl } from '../toggles';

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
 $('#setb').onclick=()=>{ov(`<h2>Settings</h2><p class="muted" style="margin-top:2px">Tweak it your way. We won't judge. Much.</p><div class="toggles" style="flex-direction:column;align-items:stretch">${tgl('band','Trumpet band')}${tgl('voice','Voice commentary')}${window.speechSynthesis&&BV.list.length?`<label class="vsel">Commentator voice <select id="vname">${BV.list.map(v=>`<option value="${esc(v.name)}" ${BV.v&&BV.v.name===v.name?'selected':''}>${esc(v.name.replace(/^Microsoft |^Google /,''))} (${esc(v.lang)})</option>`).join('')}</select></label>`:''}${tgl('snd','Sound effects')}${tgl('pro','Pro mode: the computer can use DRS too')}${tgl('auto','Auto-pick my bowlers (I trust the captain)')}${tgl('pure','Pure luck: ignore every stat')}</div><div style="margin-top:14px"><button class="btn red" id="setok">Done</button></div>`);
  $('#md').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;SET[k]=!SET[k];saveSet();if(k==='voice'){SET.voice?say('Voice commentary on.'):hush()}b.classList.toggle('on',SET[k]);b.setAttribute('aria-pressed',SET[k])});const vn=$('#vname');if(vn)vn.onchange=()=>{SET.vname=vn.value;saveSet();bvLoad();const o=SET.voice;SET.voice=true;say('Oh, what a shot! That is out of here!');SET.voice=o};$('#setok').onclick=closeOv};
 const KS=['six','bowled','four','caught','lbw','r2','stumped','wide','runout','dot','notout'],TT=POOLS.intl.teams;let i=0;
 const show=()=>{const ds=[...app.querySelectorAll('.drow .hdice')];if(S.scr!=='home'||!ds.length)return clearInterval(homeTimer);st.spinN++;
  ds.forEach((w,j)=>{const kk=KS[i++%KS.length],f=1+R(6),lb=KLAB[kk]||['DOT',''],d=w.querySelector('.die');
   setTimeout(()=>{if(!w.isConnected)return;labelFace(f,lb[0],lb[1],d);w.style.opacity=1;d.style.transform=faceT(f,st.spinN*3+j);if(!RM())try{w.animate([{transform:'translateY(-70px)',opacity:0},{opacity:1,offset:.2},{transform:'translateY(0)',offset:.6},{transform:'translateY(-12px)',offset:.8},{transform:'translateY(0)'}],{duration:1000,easing:'ease-out'})}catch(e){}},j*140)})};show();homeTimer=setInterval(show,3600)}

let homeTimer=0;

export { scrHome, homeTimer };
