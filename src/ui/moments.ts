/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1698, 1700, 1773 */
import { $, esc } from '../core/dom';
import { pick } from '../core/util';
import { MOM } from '../data/text';

function momentKind(ev){if(!ev)return 'ready';if(ev.rep)return 'notout';if(ev.out){const h=ev.how||'';return /^b /.test(h)?'bowled':/^lbw/.test(h)?'lbw':/^run out/.test(h)?'runout':/^st /.test(h)?'stumped':'caught'}
 return {drop:'drop',fh:'freehit',wd:'wide',nb:'noball',lb:'legbye',b:'bye',dot:'dot'}[ev.kind]||(ev.runs>=6?'six':ev.runs===4?'four':ev.runs>=3?'r3':ev.runs===2?'r2':ev.runs===1?'r1':'dot')}
function momentSVG(k,c1,c2){const kit=c1||'#1f5fbf',k2=c2||'#ffb612';
 const bat=(x,y,sw)=>`<g transform="translate(${x} ${y})"><circle cx="0" cy="-34" r="7" fill="${kit}"/><rect x="-6" y="-40" width="12" height="4" rx="2" fill="${k2}"/><rect x="-7" y="-27" width="14" height="22" rx="5" fill="#f5f2e9"/><rect x="-6" y="-5" width="5" height="18" rx="2" fill="#f5f2e9"/><rect x="1" y="-5" width="5" height="18" rx="2" fill="#f5f2e9"/><g class="${sw||''}" style="transform-origin:4px -18px"><rect x="3" y="-20" width="4" height="10" fill="#7a5a2c"/><rect x="1.5" y="-12" width="7" height="26" rx="2" fill="#e9d4a0" transform="rotate(${sw==='swing'?-60:20} 4 -12)"/></g></g>`;
 const ump=(x,y,arms)=>`<g transform="translate(${x} ${y})"><circle cx="0" cy="-36" r="7" fill="#e8c49a"/><ellipse cx="0" cy="-41" rx="10" ry="3" fill="#f5f2e9"/><rect x="-6" y="-46" width="12" height="6" rx="3" fill="#f5f2e9"/><rect x="-8" y="-28" width="16" height="24" rx="5" fill="#f5f2e9"/><rect x="-7" y="-4" width="6" height="18" fill="#2a2a2a"/><rect x="1" y="-4" width="6" height="18" fill="#2a2a2a"/>${arms}</g>`;
 const stumps=(x,y,cls)=>`<g transform="translate(${x} ${y})"><rect x="-8" y="-26" width="3" height="26" fill="#f5f2e9" class="${cls==='fly'?'s1':''}"/><rect x="-1.5" y="-26" width="3" height="26" fill="#f5f2e9" class="${cls==='fly'?'s2':''}"/><rect x="5" y="-26" width="3" height="26" fill="#f5f2e9" class="${cls==='fly'?'s3':''}"/><rect x="-8" y="-28" width="7" height="2" fill="#e3c27a" class="${cls?'bl1':''}"/><rect x="1" y="-28" width="7" height="2" fill="#e3c27a" class="${cls?'bl2':''}"/></g>`;
 const ball=(cls,x,y)=>`<circle class="${cls}" cx="${x}" cy="${y}" r="4.5" fill="#d8262f" stroke="#fff" stroke-width="1"/>`;
 const g=`<rect width="160" height="120" fill="url(#mg)"/><ellipse cx="80" cy="128" rx="120" ry="40" fill="#2a8a52"/>`;
 let s='';switch(k){
  case 'six':s=bat(46,100,'swing')+`<path d="M58 78 Q100 -10 160 10" fill="none" stroke="#fff" stroke-dasharray="3 4" opacity=".6"/>`+ball('m-six',58,78)+`<text x="150" text-anchor="end" y="44" class="m-pop" fill="#f3c64d" font-family="Teko,Arial Narrow,sans-serif" font-size="26" font-weight="700">SIX</text>`;break;
  case 'four':s=bat(40,100,'swing')+`<line x1="150" y1="82" x2="150" y2="118" stroke="#fff" stroke-width="3"/><g class="m-lines" stroke="#fff" opacity=".5"><line x1="70" y1="96" x2="88" y2="96"/><line x1="76" y1="102" x2="98" y2="102"/></g>`+ball('m-four',60,100)+`<text x="150" text-anchor="end" y="44" class="m-pop" fill="#58a9ea" font-family="Teko,Arial Narrow,sans-serif" font-size="26" font-weight="700">FOUR</text>`;break;
  case 'bowled':s=stumps(80,104,'fly')+ball('m-hit',40,98);break;
  case 'caught':s=`<g class="m-dive" transform="translate(82 92)"><ellipse cx="0" cy="0" rx="22" ry="8" fill="#f5f2e9"/><circle cx="24" cy="-4" r="7" fill="#e8c49a"/><rect x="26" y="-16" width="12" height="7" rx="3" fill="#f5f2e9"/></g>`+ball('m-catch',120,20);break;
  case 'lbw':s=ump(80,104,`<rect class="m-finger" x="6" y="-44" width="4" height="20" rx="2" fill="#e8c49a" style="transform-origin:8px -26px"/><rect x="-12" y="-24" width="5" height="14" rx="2" fill="#f5f2e9"/>`);break;
  case 'runout':s=stumps(112,104,'fly')+bat(62,104,'')+`<line x1="160" y1="40" x2="114" y2="78" stroke="#fff" stroke-dasharray="3 3" class="m-throw"/>`+ball('m-hit2',150,44);break;
  case 'stumped':s=stumps(70,104,'off')+`<g class="m-glove"><rect x="80" y="74" width="16" height="12" rx="5" fill="${k2}"/></g>`+bat(112,104,'');break;
  case 'wide':s=ump(80,104,`<rect x="8" y="-26" width="26" height="5" rx="2" fill="#f5f2e9" class="m-armR"/><rect x="-34" y="-26" width="26" height="5" rx="2" fill="#f5f2e9" class="m-armL"/>`);break;
  case 'noball':case 'freehit':s=ump(80,104,`<rect x="8" y="-26" width="28" height="5" rx="2" fill="#f5f2e9" class="m-armR"/>`)+(k==='freehit'?`<text x="10" y="30" fill="#f3c64d" font-family="Teko,Arial Narrow,sans-serif" font-size="20" font-weight="700" class="m-pop">FREE HIT</text>`:'');break;
  case 'legbye':s=ump(80,104,`<rect x="6" y="-14" width="14" height="5" rx="2" fill="#f5f2e9" class="m-armR"/>`);break;
  case 'bye':s=ump(80,104,`<rect x="6" y="-50" width="5" height="24" rx="2" fill="#f5f2e9" class="m-finger" style="transform-origin:8px -26px"/>`);break;
  case 'drop':s=`<g transform="translate(80 92)"><ellipse cx="0" cy="0" rx="22" ry="8" fill="#f5f2e9"/><circle cx="24" cy="-4" r="7" fill="#e8c49a"/></g>`+ball('m-drop',96,70);break;
  case 'notout':s=ump(80,104,`<rect x="-16" y="-24" width="32" height="5" rx="2" fill="#f5f2e9" transform="rotate(30)"/><rect x="-16" y="-24" width="32" height="5" rx="2" fill="#f5f2e9" transform="rotate(-30)"/>`)+`<text x="12" y="28" fill="#58ffa0" font-family="Teko,Arial Narrow,sans-serif" font-size="20" font-weight="700" class="m-pop">NOT OUT</text>`;break;
  case 'dot':s=bat(70,104,'')+ball('m-dead',110,60);break;
  case 'r1':case 'r2':case 'r3':s=bat(44,104,'')+`<g class="m-run">${bat(0,0,'')}</g>`.replace('<g class="m-run">',`<g class="m-run" style="--rx:110px">`)+`<text x="104" y="40" class="m-pop" fill="#f5f2e9" font-family="Teko,Arial Narrow,sans-serif" font-size="28" font-weight="700">${k.slice(1)}</text>`;break;
  default:s=bat(70,104,'')+ball('m-in',150,60)}
 return `<svg viewBox="0 0 160 120" aria-hidden="true"><defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173f2b"/><stop offset="1" stop-color="#0d2c1d"/></linearGradient></defs>${g}${s}</svg>`}
function showMoment(k,T,cap){const el=$('#mom');if(!el)return;el.className='moment'+(el.classList.contains('big')?' big':'')+' k-'+k;el.innerHTML=momentSVG(k,T&&T.c1,T&&T.c2)+`<p>${esc(cap||pick(MOM[k]||MOM.ready))}</p>`}

export { momentKind, momentSVG, showMoment };
