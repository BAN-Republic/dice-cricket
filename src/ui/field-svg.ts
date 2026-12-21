/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1521, 1524, 1526, 1527, 1533, 1534, 1538, 1551, 1552, 1553 */
import { rng } from '../core/rng';
import { $ } from '../core/dom';
import { R } from '../core/util';
import { btype } from '../engine/odds';
import { curField } from '../engine/fields';
import { cur } from '../engine/match';

/* ---- field placings drawn on the ground ---- */
const FP={k:[296,200,'Wicketkeeper'],s1:[289,214,'First slip'],s2:[285,227,'Second slip'],s3:[281,240,'Third slip'],gu:[302,260,'Gully'],sp:[340,224,'Silly point'],sl:[340,177,'Short leg'],
 pt:[352,292,'Point'],co:[432,302,'Cover'],mo:[522,258,'Mid-off'],mn:[522,142,'Mid-on'],mw:[432,98,'Midwicket'],sq:[352,108,'Square leg'],
 dp:[330,385,'Deep point'],sw:[480,385,'Sweeper cover'],lo:[675,292,'Long-off'],ln:[675,108,'Long-on'],dm:[480,22,'Deep midwicket'],ds:[330,24,'Deep square leg'],fl:[115,112,'Fine leg'],tm:[115,290,'Third man']};
const FSET={pace:{att:['s1','s2','s3','gu','pt','co','mo','mn','sq'],bal:['s1','pt','co','mo','mn','mw','sq','tm','fl'],def:['pt','dp','sw','lo','ln','dm','ds','fl','tm']},
 spin:{att:['s1','sp','sl','pt','co','mo','mn','mw','sq'],bal:['s1','pt','co','mo','mn','mw','sq','dm','ln'],def:['pt','co','mw','sw','lo','ln','dm','ds','fl']}};
function fieldSpots(m){const I=cur(m),bp=m.t[I.bowl].xi[I.cur!=null?I.cur:(I.prev!=null?I.prev:0)],t=btype(bp)==='pace'?'pace':'spin';return FSET[t][curField(m)]}
function drawField(m){const g=$('#fldg');if(!g)return;const I=cur(m),B=m.t[I.bowl],T=m.t[I.bat],spots=['k',...fieldSpots(m)];
 if(!g.dataset.init){g.dataset.init=1;g.innerHTML=Array.from({length:10},(_,i)=>`<g class="fp" data-i="${i}"><ellipse cx="1" cy="8" rx="8" ry="3.2" fill="#000" opacity=".3"/><circle class="b" r="8" filter="url(#cly)"/><circle cx="-2.6" cy="-3" r="3" fill="#fff" opacity=".45"/><title></title></g>`).join('')+`<g class="fp bwl"><ellipse cx="1" cy="8" rx="8" ry="3.2" fill="#000" opacity=".3"/><circle class="b" r="8" filter="url(#cly)"/><circle cx="-2.6" cy="-3" r="3" fill="#fff" opacity=".45"/><title>Bowler</title></g><g class="bt st"><ellipse cx="1" cy="7" rx="7" ry="2.8" fill="#000" opacity=".3"/><circle class="b" r="7" filter="url(#cly)"/><circle cx="-2.2" cy="-2.6" r="2.6" fill="#fff" opacity=".6"/></g><g class="bt ns"><ellipse cx="1" cy="7" rx="7" ry="2.8" fill="#000" opacity=".3"/><circle class="b" r="7" filter="url(#cly)"/><circle cx="-2.2" cy="-2.6" r="2.6" fill="#fff" opacity=".6"/></g>`}
 g.querySelectorAll('.fp[data-i]').forEach((el,i)=>{const s=FP[spots[i]]||FP.co;el.style.transform=`translate(${s[0]}px,${s[1]}px)`;el.querySelector('title').textContent=s[2]});
 g.querySelectorAll('.fp circle.b').forEach(c=>{c.setAttribute('fill',B.c1);c.setAttribute('stroke',B.c2==='#111111'?'#fff':B.c2)});
 g.querySelector('.bwl').style.transform='translate(505px,206px)';g.querySelector('.st').style.transform='translate(330px,200px)';g.querySelector('.ns').style.transform='translate(474px,192px)';
 g.querySelectorAll('.bt circle.b').forEach(c=>{c.setAttribute('fill','#f5f2e9');c.setAttribute('stroke',T.c1)})}
let anim=0;
function animBall(b){const bl=$('#ballp'),pm=$('#pmark');if(!bl)return;cancelAnimationFrame(anim);const t0=performance.now(),D=680,sx=470,sy=197,ex=332,ey=200,bx=b.px,by=b.py,bounceH=b.len==='bouncer'?26:b.len==='short'?12:6,ft=b.fail==='ft';
 pm.setAttribute('cx',bx);pm.setAttribute('cy',by);pm.style.opacity=ft||b.wd?0:.9;bl.style.opacity=1;
 const step=t=>{let u=Math.min(1,(t-t0)/D),x,y;if(ft){x=sx+(ex-sx)*u;y=sy+(by-sy)*u-Math.sin(u*Math.PI)*6}else{const s=(sx-bx)/(sx-ex);if(u<s){const v=u/s;x=sx+(bx-sx)*v;y=sy+(by-sy)*v}else{const v=(u-s)/(1-s);x=bx+(ex-bx)*v;y=by+((b.wd?(b.sel.line==='leg'?178:226):ey)-by)*v-Math.sin(v*Math.PI)*bounceH}}
  bl.setAttribute('cx',x);bl.setAttribute('cy',y);if(u<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
function animHit(m,oc){const bl=$('#ballp');if(!bl||!oc)return;cancelAnimationFrame(anim);const k=oc.kind;if(k==='wd'||k==='nb'||k==='dot'||k==='fh'||k==='lb'||k==='b'){if(k==='dot'||k==='fh'){bl.setAttribute('cx',300);bl.setAttribute('cy',200)}return}
 const line=(oc.ball&&oc.ball.sel.line)||'off',side=line==='leg'?-1:line==='stumps'?(rng()<.5?-1:1)*.4:1,ang=side*(25+R(80))*Math.PI/180,r=oc.runs;
 let rad=r>=6?1.08:r===4?.98:r===0?.5:.55+r*.08,tx=400+Math.cos(ang)*372*rad*(oc.shot==='def'?.6:1),ty=200+Math.sin(ang)*214*rad*(oc.shot==='def'?.6:1);
 if(oc.wg){const q=wxy(oc.wg,400,200,372,214);tx=q[0];ty=q[1]}
 if(k==='out'&&/^c /.test(oc.how||'')&&!/†/.test(oc.how)){let best=null,bd=1e9;fieldSpots(m).forEach(s=>{const p=FP[s],d=(p[0]-tx)**2+(p[1]-ty)**2;if(d<bd){bd=d;best=p}});if(best){tx=best[0];ty=best[1]}}
 if(k==='out'&&/†/.test(oc.how||'')){tx=296;ty=200}if(k==='out'&&/^b |^lbw/.test(oc.how||'')){tx=322;ty=200}
 const t0=performance.now(),D=r>=4?900:650,sx=332,sy=200,H=r===6?60:k==='out'&&/^c /.test(oc.how||'')?40:8;
 const step=t=>{const u=Math.min(1,(t-t0)/D),e=1-(1-u)**2;bl.setAttribute('cx',sx+(tx-sx)*e);bl.setAttribute('cy',sy+(ty-sy)*e-Math.sin(u*Math.PI)*H);if(u<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
const wxy=(w,cx,cy,rx,ry)=>[cx+Math.cos(w.a*Math.PI/180)*rx*w.d,cy+Math.sin(w.a*Math.PI/180)*ry*w.d];
const rcol=e=>e.w?'#ff5a6e':e.r===6?'#f3c64d':e.r===4?'#58a9ea':e.k==='wd'||e.k==='nb'?'#b3a6f0':e.r>0?'#f5f2e9':'#8aa595';
function drawTrack(m){const g=$('#trk');if(!g)return;const I=cur(m),L=(I.ol&&I.ol.length?I.ol:(I.lastOl?I.lastOl.balls:[]))||[];
 g.innerHTML=L.map((e,i)=>{const op=.35+.65*(i+1)/L.length;let s='';if(e.px!=null)s+=`<circle cx="${e.px}" cy="${e.py}" r="3.4" fill="${rcol(e)}" opacity="${op}"/>`;
  if(e.wg){const [x,y]=wxy(e.wg,400,200,372,214);const h=e.w?40:e.r===6?70:e.r===4?16:8;s+=`<line x1="332" y1="200" x2="${x}" y2="${y}" stroke="#000" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round" opacity="${op}"/><path d="M332 200 Q${(332+x)/2} ${(200+y)/2-2*h} ${x} ${y}" fill="none" stroke="${rcol(e)}" stroke-width="2.4" stroke-linecap="round" opacity="${op*.9}" ${e.w?'stroke-dasharray="5 4"':''}/>`}return s}).join('')}

export { FP, FSET, fieldSpots, drawField, anim, animBall, animHit, wxy, rcol, drawTrack };
