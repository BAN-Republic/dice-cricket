/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 681, 681, 682, 685, 1610, 1611, 1612 */
import { rng } from '../core/rng';
import { $, esc } from '../core/dom';
import { pick } from '../core/util';
import { fanfare } from '../audio/band';
import { say } from '../audio/voice';

/* ================= CONFETTI ================= */
const cv=$('#cf'),cx=cv.getContext('2d');
let parts=[],raf=0;
function burst(n,cols){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;cv.width=innerWidth;cv.height=innerHeight;
 for(let i=0;i<n;i++)parts.push({x:innerWidth/2+(rng()-.5)*200,y:innerHeight*.45,vx:(rng()-.5)*14,vy:-rng()*14-4,s:rng()*8+4,c:pick(cols),r:rng()*6,vr:(rng()-.5)*.3,l:120});
 if(!raf)raf=requestAnimationFrame(tick)}
function tick(){cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.l-->0&&p.y<cv.height+20);
 for(const p of parts){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);cx.restore()}
 raf=parts.length?requestAnimationFrame(tick):0;if(!raf)cx.clearRect(0,0,cv.width,cv.height)}
let celQ=[],celOn=false;
function celebrate(list){if(!list||!list.length)return;celQ.push(...list);if(!celOn)nextCel()}
function nextCel(){const a=document.querySelector('.arena'),c=celQ.shift();if(!c||!a){celOn=false;celQ=[];return}celOn=true;
 const lab={50:'Milestone',100:'Milestone',on:'Hat-trick ball next',ht:'Bowling',['5w']:'Bowling',rec:'Record'}[c.k]||'';
 const el=document.createElement('div');el.className='cel k'+c.k;el.innerHTML=`<div class="rays"></div><div class="cb"><span class="ck">${lab}</span><b>${esc(c.t)}</b><span class="cs">${esc(c.sub)}</span><small>Tap to continue</small></div>`;a.appendChild(el);
 if(c.k!=='on'){burst(c.k==='100'||c.k==='ht'?240:150,['#f3c64d','#fff','#e3263f','#58a9ea']);fanfare(c.k==='50'?'6':'win')}
 say(`${c.t.replace(/!/g,'')}. ${c.sub}`);
 const done=()=>{if(!el.isConnected)return;el.classList.add('out');setTimeout(()=>{el.remove();nextCel()},350)};el.onclick=done;setTimeout(done,c.k==='on'?1900:3400)}

export { cv, cx, parts, raf, burst, tick, celQ, celOn, celebrate, nextCel };
