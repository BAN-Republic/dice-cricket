/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1556, 1564, 1571, 1576, 1585 */
import { rng } from '../core/rng';
import { $, esc } from '../core/dom';
import { ovs, pick, pl, sn } from '../core/util';
import { cur } from '../engine/match';
import { closeOv, ov } from './overlay';
import { rcol } from './field-svg';

function pitchMapSVG(balls){const Y=px=>30+(470-px)/(470-332)*240,X=py=>100+(py-200)*3.6;
 return `<svg viewBox="0 0 200 300" class="hk" role="img" aria-label="Hawk-Eye pitch map"><rect x="0" y="0" width="200" height="300" fill="#0f3a26"/>
 <rect x="62" y="14" width="76" height="276" fill="#c9b27a" opacity=".9"/><rect x="62" y="150" width="76" height="70" fill="#fff" opacity=".07"/>
 <text x="144" y="120" fill="#cfe3d6" font-size="9">short</text><text x="144" y="188" fill="#cfe3d6" font-size="9">good</text><text x="144" y="250" fill="#cfe3d6" font-size="9">full</text>
 <line x1="62" y1="268" x2="138" y2="268" stroke="#fff" stroke-width="1.5"/><line x1="62" y1="34" x2="138" y2="34" stroke="#fff" stroke-width="1.5"/>
 <rect x="93" y="272" width="14" height="6" fill="#f5f2e9"/><rect x="93" y="22" width="14" height="6" fill="#f5f2e9"/>
 <text x="8" y="292" fill="#cfe3d6" font-size="9">LEG</text><text x="168" y="292" fill="#cfe3d6" font-size="9">OFF</text>
 ${balls.filter(e=>e.px!=null).map(e=>{const x=X(e.py),y=e.ft?268:Y(e.px),ex=100+(e.py-200)*1.2;return `<path d="M100 26 L${x} ${y} L${ex} 276" fill="none" stroke="${rcol(e)}" stroke-width="1.4" opacity=".55"/><circle cx="${x}" cy="${y}" r="5" fill="${rcol(e)}" stroke="#0b2418" stroke-width="1.5"/>`}).join('')}</svg>`}
function wagonSVG(balls){const pts=balls.filter(e=>e.wg),cy=92,rx=100,ry=62,sy=cy+6;
 return `<svg viewBox="0 0 220 190" class="hk" role="img" aria-label="Wagon wheel"><defs><radialGradient id="wwg" cx="45%" cy="32%" r="70%"><stop offset="0" stop-color="#66c98a"/><stop offset=".6" stop-color="#36985b"/><stop offset="1" stop-color="#1f6e40"/></radialGradient><filter id="wws" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="1.5" flood-color="#021a0e" flood-opacity=".55"/></filter></defs>
 <ellipse cx="110" cy="${cy+12}" rx="${rx+2}" ry="${ry+3}" fill="#0b3a22"/><ellipse cx="110" cy="${cy+7}" rx="${rx}" ry="${ry}" fill="#17603a"/><ellipse cx="110" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#wwg)"/>
 <ellipse cx="110" cy="${cy}" rx="${rx-4}" ry="${ry-3}" fill="none" stroke="#f5f2e9" stroke-opacity=".55" stroke-width="2.5" filter="url(#wws)"/><ellipse cx="110" cy="${cy}" rx="56" ry="35" fill="none" stroke="#fff" stroke-opacity=".3" stroke-dasharray="3 4"/>
 <rect x="106" y="${cy-10}" width="8" height="18" rx="3" fill="#e6d197" filter="url(#wws)"/><text x="4" y="${cy+4}" fill="#cfe3d6" font-size="10">LEG</text><text x="190" y="${cy+4}" fill="#cfe3d6" font-size="10">OFF</text>
 ${pts.map(e=>{const a=e.wg.a*Math.PI/180,dd=Math.min(1.04,e.wg.d),x=110+Math.sin(a)*(rx-4)*dd,y=sy-Math.cos(a)*(ry-3)*dd,h=e.w?26:e.r===6?44:e.r===4?10:5;return `<line x1="110" y1="${sy}" x2="${x}" y2="${y}" stroke="#000" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/><path d="M110 ${sy} Q${(110+x)/2} ${(sy+y)/2-2*h} ${x} ${y}" fill="none" stroke="${rcol(e)}" stroke-width="3" stroke-linecap="round" filter="url(#wws)" ${e.w?'stroke-dasharray="5 4"':''}/><circle cx="${x}" cy="${y}" r="3.8" fill="${rcol(e)}" filter="url(#wws)"/>`}).join('')}
 ${pts.length?'':`<text x="110" y="${cy+ry+22}" text-anchor="middle" fill="#cfe3d6" font-size="11">No scoring shots</text>`}</svg>`}
function wagonSVGflat(balls){const pts=balls.filter(e=>e.wg);
 return `<svg viewBox="0 0 220 220" class="hk" role="img" aria-label="Wagon wheel"><circle cx="110" cy="110" r="104" fill="#16653a"/><circle cx="110" cy="110" r="58" fill="none" stroke="#fff" stroke-opacity=".3" stroke-dasharray="3 4"/>
 <rect x="106" y="96" width="8" height="28" fill="#c9b27a"/><text x="6" y="114" fill="#cfe3d6" font-size="10">LEG</text><text x="186" y="114" fill="#cfe3d6" font-size="10">OFF</text>
 ${pts.map(e=>{const a=e.wg.a*Math.PI/180,x=110+Math.sin(a)*100*Math.min(1.04,e.wg.d),y=118-Math.cos(a)*100*Math.min(1.04,e.wg.d);return `<line x1="110" y1="118" x2="${x}" y2="${y}" stroke="${rcol(e)}" stroke-width="3" stroke-linecap="round" ${e.w?'stroke-dasharray="5 4"':''}/><circle cx="${x}" cy="${y}" r="3.5" fill="${rcol(e)}"/>`}).join('')}
 ${pts.length?'':'<text x="110" y="200" text-anchor="middle" fill="#cfe3d6" font-size="11">No scoring shots</text>'}</svg>`}
function overSummary(m,next){const I=cur(m),O=I.lastOl;if(!O)return next();
 const T=m.t[I.bat],chips=O.balls.map(e=>`<span class="bl ${e.w?'bw':e.r===6&&e.k==='runs'?'b6':e.r===4&&e.k==='runs'?'b4':e.k!=='runs'&&e.k!=='dot'&&e.k!=='drop'?'bx':''}">${e.w?'W':e.k==='runs'||e.k==='drop'?e.r:e.k==='dot'||e.k==='fh'?'•':e.k}</span>`).join('');
 const st=I.bats[I.st],ns=I.bats[I.ns],bl=b=>b&&!b.out?`${esc(sn(T.xi[b.i].n))} ${b.r} (${b.b})`:'';
 ov(`<div class="osum"><div class="osh"><div><span class="muted" style="font-size:13px;font-weight:700">End of over ${O.n}</span><h2 style="font-size:34px">${esc(sn(O.bw))}: ${O.runs} run${O.runs===1?'':'s'}${O.w?`, ${pl(O.w,'wicket')}`:''}</h2></div><div class="balls">${chips}</div></div>
 <div class="osg"><figure><figcaption>Hawk-Eye · where each ball pitched</figcaption>${pitchMapSVG(O.balls)}</figure><figure><figcaption>Wagon wheel · where each shot went</figcaption>${wagonSVG(O.balls)}</figure></div>
 <p class="muted" style="margin:6px 0 0;font-size:14px">${esc(T.n)} ${I.runs}/${I.wk} after ${ovs(I.b)} ov · ${[bl(st),bl(ns)].filter(Boolean).join(' · ')}${I.tg?` · need ${Math.max(0,I.tg-I.runs)}${I.ov?` from ${I.ov*6-I.b}`:''}`:''}</p>
 <div class="osf"><div class="drst"><i style="animation-duration:8s"></i></div><button class="btn red" id="osgo">Next over</button></div></div>`,true);
 let done=false;const fin=()=>{if(done)return;done=true;clearTimeout(tm);closeOv();next()},tm=setTimeout(()=>{if($('#osgo'))fin()},8000);
 $('#osgo').onclick=fin}
function drsReplay(kind,ok,oc){const line=(oc.ball&&oc.ball.sel.line)||'stumps';
 if(kind==='lbw'){const why=ok?pick(['pitch','impact','miss']):null,px=why==='pitch'?62:line==='wide'?136:line==='leg'?92:112,ix=why==='impact'?150:118,ex=why==='miss'?(rng()<.5?86:152):120;
  const rows=[['Pitching',why==='pitch'?'Outside leg':'In line',why==='pitch'],['Impact',why==='impact'?'Outside off':'In line',why==='impact'],['Wickets',why==='miss'?'Missing':why?'—':'Hitting',why==='miss']];
  return `<h3 style="color:var(--gold)">Hawk-Eye</h3><svg viewBox="0 0 240 200" class="rp"><polygon points="90,10 150,10 210,195 30,195" fill="#c9b27a" opacity=".85"/><line x1="40" y1="175" x2="200" y2="175" stroke="#fff"/>
   <g fill="#f5f2e9"><rect x="110" y="150" width="4" height="40"/><rect x="118" y="150" width="4" height="40"/><rect x="126" y="150" width="4" height="40"/></g>
   <path class="trk1" d="M120 14 L${px} 110 L${ix} 150" fill="none" stroke="#e3263f" stroke-width="5" stroke-linecap="round"/><path class="trk2" d="M${ix} 150 L${ex} 172" fill="none" stroke="#e3263f" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 5" opacity=".8"/>
   <circle cx="${px}" cy="110" r="5" fill="#fff" class="pt1"/><circle cx="${ix}" cy="150" r="5" fill="#ffd54d" class="pt2"/></svg>
   <div class="drr">${rows.map((r,i)=>`<div style="animation-delay:${.9+i*.7}s"><span>${r[0]}</span><b class="${r[2]?'no':'yes'}">${r[1]}</b></div>`).join('')}</div>`}
 if(kind==='c'||kind==='st'&&false){const pts=Array.from({length:60},(_,i)=>{let y=40+Math.sin(i*1.7)*3*rng();if(!ok&&i>=30&&i<=33)y=40-(i===31?32:i===32?26:14)*(rng()*.4+.8);return `${i*4},${y.toFixed(1)}`}).join(' ');
  return `<h3 style="color:var(--gold)">UltraEdge</h3><svg viewBox="0 0 240 80" class="rp ue"><line x1="120" y1="0" x2="120" y2="80" stroke="#ffd54d" stroke-dasharray="3 3"/><polyline class="uel" points="${pts}" fill="none" stroke="#58ffa0" stroke-width="2"/><text x="124" y="12" fill="#ffd54d" font-size="9">ball passes bat</text></svg>
   <div class="drr"><div style="animation-delay:1.6s"><span>Edge</span><b class="${ok?'no':'yes'}">${ok?'No spike — no bat involved':'Spike — clear edge'}</b></div><div style="animation-delay:2.2s"><span>Catch</span><b class="${ok?'no':'yes'}">${ok?'—':'Taken cleanly'}</b></div></div>`}
 if(kind==='st')return `<h3 style="color:var(--gold)">Front-on replay</h3><div class="drr"><div style="animation-delay:.6s"><span>Bails off</span><b class="yes">Yes</b></div><div style="animation-delay:1.4s"><span>Back foot</span><b class="${ok?'no':'yes'}">${ok?'Grounded behind the line':'In the air'}</b></div></div>`;
 return `<h3 style="color:var(--gold)">Replay</h3><div class="drr"><div style="animation-delay:.6s"><span>Ball hits stumps</span><b class="${ok?'no':'yes'}">${ok?'Off the keeper\'s gloves — not the ball':'Yes, bails off'}</b></div></div>`}

export { pitchMapSVG, wagonSVG, wagonSVGflat, overSummary, drsReplay };
