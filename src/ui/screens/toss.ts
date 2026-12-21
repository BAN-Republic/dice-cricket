/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 904, 916, 917 */
import { rng } from '../../core/rng';
import { $, esc } from '../../core/dom';
import { pick } from '../../core/util';
import { S } from '../../state';
import { DF } from '../../engine/ai';
import { addC, startInn } from '../../engine/match';
import { SFX } from '../../audio/sfx';
import { closeOv, ov } from '../overlay';
import { NAVH, setBack } from '../router';
import { scrMatch } from '../../_rest';

/* ---- toss ---- */
function tossFlow(){const m=S.m,[A,B]=m.t;const caller=A.h?0:B.h?1:0;const who=m.t[caller];
 const isHuman=!!who.h;
 ov(`<h2>The toss</h2><p class="muted">${esc(m.cfg.label)} · ${esc(A.n)} vs ${esc(B.n)}${m.cfg.pro?' · Pro mode':''} · ${esc(DF(m).l)} difficulty</p>
 <div class="cstage"><div class="ctilt"><div class="coin3" id="coin">${Array.from({length:9},(_,i)=>`<div class="ce" style="transform:translateZ(${i-4}px)"></div>`).join('')}<div class="cf ch" style="transform:translateZ(5px)"><svg viewBox="0 0 100 100"><g fill="#8a6510" stroke="#fff3c4" stroke-width="1.2"><path d="M22 58 L28 30 L40 46 L50 24 L60 46 L72 30 L78 58 Z"/><rect x="22" y="60" width="56" height="9" rx="2"/></g><circle cx="50" cy="20" r="4" fill="#8a6510"/><text x="50" y="88" text-anchor="middle" font-family="Teko,sans-serif" font-size="17" font-weight="700" fill="#7a5a0c">HEADS</text></svg></div><div class="cf ct" style="transform:rotateX(180deg) translateZ(5px)"><svg viewBox="0 0 100 100"><g fill="#8a6510" stroke="#fff3c4" stroke-width="1.2"><g transform="rotate(-35 50 46)"><rect x="45" y="14" width="10" height="44" rx="5"/><rect x="47.5" y="56" width="5" height="16" rx="2"/></g><g transform="rotate(35 50 46)"><rect x="45" y="14" width="10" height="44" rx="5"/><rect x="47.5" y="56" width="5" height="16" rx="2"/></g></g><circle cx="50" cy="30" r="7" fill="#b3263a" stroke="#fff3c4" stroke-width="1.2"/><text x="50" y="92" text-anchor="middle" font-family="Teko,sans-serif" font-size="17" font-weight="700" fill="#7a5a0c">TAILS</text></svg></div></div></div><div class="cshadow" id="cshad"></div></div><div class="tres" id="tres"></div>
 <p style="text-align:center" id="tmsg">${isHuman?`${esc(pname(who))}, heads or tails? No pressure. Only the whole match.`:`${esc(who.n)} are calling it…`}</p>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap" id="tbtn">${isHuman?`<button class="btn gold" data-c="H">Heads</button><button class="btn gold" data-c="T">Tails</button>`:`<button class="btn gold" data-c="${pick(['H','T'])}">Flip the coin</button>`}</div>`);
 $('#md').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const call=b.dataset.c,res=pick(['H','T']);$('#tbtn').innerHTML='';const c=$('#coin');SFX.coin();{const fin=(res==='H'?0:180)+360*5,ez='cubic-bezier(.25,.7,.35,1)';try{c.animate([{transform:'translateY(0) rotateX(0deg)'},{transform:`translateY(-130px) rotateX(${fin*.55}deg)`,offset:.45},{transform:`translateY(0) rotateX(${fin}deg)`,offset:.82},{transform:`translateY(-14px) rotateX(${fin}deg)`,offset:.9},{transform:`translateY(0) rotateX(${fin}deg)`}],{duration:1700,easing:ez,fill:'forwards'});$('#cshad').animate([{transform:'scale(1)',opacity:1},{transform:'scale(.45)',opacity:.35,offset:.45},{transform:'scale(1)',opacity:1,offset:.82},{transform:'scale(.85)',offset:.9},{transform:'scale(1)',opacity:1}],{duration:1700,fill:'forwards'})}catch(e){c.style.transform=`rotateX(${fin}deg)`}}
  setTimeout(()=>{{const tr=$('#tres');if(tr)tr.textContent=res==='H'?'Heads!':'Tails!'}const win=call===res?caller:1-caller,W=m.t[win];m.toss=win;
   if(W.h){$('#tmsg').innerHTML=`<b>${esc(W.n)}</b> (${esc(pname(W))}) won the toss!`;$('#tbtn').innerHTML=`<button class="btn red" data-b="bat">Bat first</button><button class="btn" data-b="bowl">Bowl first</button>`;
    $('#md').querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>startMatch(x.dataset.b==='bat'?win:1-win,`${W.n} won the toss and chose to ${x.dataset.b}.`))}
   else{const ch=m.cfg.test?(rng()<.7?'bat':'bowl'):(rng()<.6?'bowl':'bat');$('#tmsg').innerHTML=`<b>${esc(W.n)}</b> won the toss and will <b>${ch}</b> first.`;
    $('#tbtn').innerHTML=`<button class="btn red" id="tgo">Play ball!</button>`;$('#tgo').onclick=()=>startMatch(ch==='bat'?win:1-win,`${W.n} won the toss and chose to ${ch}.`)}},1800)})}
const pname=t=>t.h===1?(S.m&&S.m.t.some(x=>x.h===2)?'Player 1':'You'):t.h===2?'Player 2':'Computer';
function startMatch(bat,msg){const m=S.m;addC(m,msg,'x');startInn(m,bat,{ov:m.cfg.ov});if(S.scr&&S.scr!=='match'&&NAVH[NAVH.length-1]!==S.scr)NAVH.push(S.scr);S.scr='match';setBack();closeOv();scrMatch()}

export { tossFlow, pname, startMatch };
