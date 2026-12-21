/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 920, 921, 942, 943, 944, 945, 1001, 1003, 1011, 1023, 1026, 1029, 1030, 1048, 1063, 1064, 1067, 1070, 1076, 1081, 1104, 1118, 1119, 1124, 1129, 1152, 1176, 1183, 1352, 1362 */
import { rng } from './core/rng';
import { $, badge, esc } from './core/dom';
import { R, ordinal, ovs, pick, pl, sn } from './core/util';
import { REC, S, SET, saveRec, saveSet, st } from './state';
import { POOLS } from './data/pools';
import { COMPS, FMTS, FOLLOW_ON } from './data/comps';
import { PITCH, VEN, WXE } from './data/venues';
import { SPEC, WRIST } from './data/bowling';
import { CH4, CH6, OUTL } from './data/text';
import { findTeam, parseXI } from './engine/teams';
import { SHOTS, btype, odds, pitchKey, randCond, shotOdds } from './engine/odds';
import { FIELDS, curField, fhLock, fieldOK, inPP } from './engine/fields';
import { LENS, LINES, SPEEDS, ballOdds, deliver, dlDef, dlMenu, fixedLen, lenMenu, selOdds, tyName } from './engine/deliveries';
import { DIFF, aiBowler, aiDelivery, aiShot } from './engine/ai';
import { hlr } from './commentary/highlight';
import { buildUp, liveLine, resLabel, resultCall } from './commentary/calls';
import { advance, cfCls, cfLab, cur, decideFO, declare, eligible, maxOvers, mkMatch, rhLab, scoreStr, setBowler, startInn, surv, totals } from './engine/match';
import { autoBall, bowlBall, resolve, simToEnd } from './engine/resolve';
import { afterMatch } from './engine/records';
import { fxMatch, newTour, nextFx, nrr, recordFx, simFx, standings } from './engine/tournament';
import { SFX, tone } from './audio/sfx';
import { bgStart, bgStop } from './audio/band';
import { hush, say, sayWait } from './audio/voice';
import { burst, celebrate } from './ui/confetti';
import { closeOv, ov } from './ui/overlay';
import { DIE, dieTumble, faceT, labelFace, rollDie } from './ui/die';
import { animBall, animHit, drawField, drawTrack } from './ui/field-svg';
import { drsReplay, overSummary } from './ui/tracking';
import { momentKind, showMoment } from './ui/moments';
import { app, go, goBack } from './ui/router';
import { pname, tossFlow } from './ui/screens/toss';
import { SMP, ask, lcGet, lcSet, srcLinks, today } from './services/live';
import { preMatch } from './ui/screens/squad';

/* ---- match screen ---- */
let busy=false;
function scrMatch(){const m=S.m;if(!m)return go('home');setTimeout(()=>{if(S.m===m&&$('#mom')&&!$('#mom').innerHTML)showMoment('ready',m.t[cur(m).bat])},0);document.body.classList.add('inmatch');if(cur(m))cur(m).hold=false;
 app.innerHTML=`<section class="mt"><div class="bug" id="bug"></div>
 <div class="arena">
  <svg class="fld" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><radialGradient id="g2" cx="45%" cy="32%" r="70%"><stop offset="0" stop-color="#66c98a"/><stop offset=".6" stop-color="#36985b"/><stop offset="1" stop-color="#1f6e40"/></radialGradient><filter id="cly" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="2.5" stdDeviation="2" flood-color="#021a0e" flood-opacity=".55"/></filter><linearGradient id="pch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efdca6"/><stop offset="1" stop-color="#c2a462"/></linearGradient><radialGradient id="l2" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <rect width="800" height="400" fill="#0b2418"/><ellipse cx="400" cy="214" rx="392" ry="232" fill="#0e4a2a"/><ellipse cx="400" cy="200" rx="390" ry="230" fill="url(#g2)"/><ellipse cx="400" cy="196" rx="380" ry="222" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="8"/>
  ${[0,1,2,3,4,5,6].map(i=>`<ellipse cx="400" cy="200" rx="${370-i*50}" ry="${215-i*30}" fill="none" stroke="#fff" stroke-opacity=".045" stroke-width="22"/>`).join('')}
  <ellipse cx="400" cy="200" rx="372" ry="214" fill="none" stroke="#f5f2e9" stroke-opacity=".6" stroke-width="5" filter="url(#cly)"/>
  <rect x="300" y="178" width="200" height="44" rx="12" fill="url(#pch)" filter="url(#cly)"/>
  <g stroke="#fff" stroke-width="2.5" opacity=".9"><line x1="322" y1="172" x2="322" y2="228"/><line x1="478" y1="172" x2="478" y2="228"/></g>
  <g fill="#f5f2e9"><rect x="306" y="191" width="8" height="3"/><rect x="306" y="198" width="8" height="3"/><rect x="306" y="205" width="8" height="3"/><rect x="486" y="191" width="8" height="3"/><rect x="486" y="198" width="8" height="3"/><rect x="486" y="205" width="8" height="3"/></g>
  <circle cx="60" cy="30" r="120" fill="url(#l2)" opacity=".4"/><circle cx="740" cy="30" r="120" fill="url(#l2)" opacity=".4"/><ellipse cx="400" cy="200" rx="205" ry="120" fill="none" stroke="#fff" stroke-opacity=".3" stroke-dasharray="3 6"/><circle id="pmark" r="4.5" fill="#ff5a6e" opacity="0"/><g id="trk"></g><g id="fldg"></g><circle id="ballp" r="4.5" fill="#d8262f" stroke="#fff" stroke-width="1.3" opacity="0"/>
  <text x="400" y="380" text-anchor="middle" fill="#fff" opacity=".2" font-family="Teko,Arial Narrow,sans-serif" font-size="34">${esc(m.cfg.label||'')}</text></svg>
  <div class="shadow"></div><div class="dicewrap">${DIE()}</div>
  <div class="flash" id="flash"></div>
  <div class="info" id="info" style="display:none"></div>
  <div class="tvs" id="tvs"></div>
 </div>
 <div class="lastb" id="lastb"></div><div class="deck" id="deck"></div><div class="ctrl" id="ctrl"></div></section>
 <aside class="drawer" id="drawer" aria-label="Match details"><div class="dhd"><h3 style="font-size:28px">Match details</h3><button class="btn" id="dclose">Close</button></div><div class="panel" id="now"></div><div class="panel"><h3 style="font-size:24px;margin-bottom:8px">Commentary</h3><div class="comm" id="comm"></div></div></aside>`;$('#dclose').onclick=()=>$('#drawer').classList.remove('on');
 const d=$('#die');d.style.transition='none';d.style.transform=faceT(1,st.spinN);d.offsetHeight;d.style.transition='';
 bgStart();upd();if(cur(m).done&&!m.res)innBreak();else if(m.res)showResult()}
const CI={skip:'<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>',back:'<path d="M15 5l-7 7 7 7"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',aover:'<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>',ainn:'<path d="M5 6l9 6-9 6zM18 6v12"/>',dec:'<path d="M5 21V4h11l-2 4 2 4H5"/>',card:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',dets:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',voice:'<path d="M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',band:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',voice0:'<path d="M4 9h4l5-4v14l-5-4H4zM17 9.5l5 5M22 9.5l-5 5"/>',band0:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M3 3l18 18"/>'};
const CS={aover:'Auto',ainn:'Sim',card:'Score',dets:'Info'};
const cb=(id,l,cls,ex,ic)=>`<button class="btn ib ${cls||''}" id="${id}" aria-label="${l}" title="${l}"${ex||''}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CI[ic||id]}</svg><span class="cl">${l}</span><span class="cs" aria-hidden="true">${CS[id]||l}</span></button>`;
function upd(){const m=S.m,I=cur(m),[A,B]=m.t;autoDeliver(m);
 const sideH=(i,r)=>{const T=m.t[i],bat=I.bat===i&&!m.res;return `<div class="side ${r?'r':''} ${bat?'bat':'idle'}">${badge(T,'lg')}<div><div class="nm">${esc(T.n)} <span class="muted" style="font-weight:500;font-size:12px">${pname(T)}</span></div><div class="sc ${m.inns.some(x=>x.bat===i&&!x.sup)?'':'yb'}">${esc(scoreStr(m,i))}</div></div></div>`};
 let mid='';
 if(m.res)mid=`<b>Result</b>${esc(m.res.txt)}`;
 else if(I.sup)mid=`<b>Super Over</b>${esc(m.t[I.bat].s)} ${I.runs}/${I.wk} (${ovs(I.b)})${I.tg?` · need ${Math.max(0,I.tg-I.runs)} off ${6-I.b}`:''}`;
 else if(I.tg){const need=I.tg-I.runs,left=I.ov?I.ov*6-I.b:null;mid=`<b>Need ${Math.max(0,need)}${left!=null?` off ${left}`:''}</b>${m.cfg.test?`${pl(10-I.wk,'wicket')} left · Day ${day(m)}`:`RRR ${left?(need*6/left).toFixed(2):'-'} · CRR ${I.b?(I.runs*6/I.b).toFixed(2):'0.00'}`}`}
 else if(m.cfg.test){const t=totals(m),o=1-I.bat;const diff=t[I.bat]-t[o];mid=`<b>Day ${day(m)} · ${ordinal(m.inns.length)} inns</b>${m.inns.length>1?(diff>=0?`${esc(m.t[I.bat].s)} lead by ${diff}`:`${esc(m.t[I.bat].s)} trail by ${-diff}`):`${esc(m.t[I.bat].s)} batting`}`}
 else mid=`<b>${ovs(I.b)} / ${I.ov} ov</b>CRR ${I.b?(I.runs*6/I.b).toFixed(2):'0.00'} · ${esc(m.cfg.label)}`;
 $('#bug').innerHTML=sideH(0,0)+`<div class="mid">${mid}</div>`+sideH(1,1);
 if(0){const c=m.cond;$('#info').innerHTML=c?`<span>${esc(VEN[c.v][0])} · ${esc(PITCH[pitchKey(c)].l)} · ${c.dn==='night'?'Lights':'Day'} · ${esc(WXE[c.wx.condition].l)}${c.wx.tempC!=null?' '+esc(Math.round(c.wx.tempC))+'°C':''}</span>`:''}
 {const tv=$('#tvs');if(tv){const TB=m.t[I.bat],BB=m.t[I.bowl],sx=I.bats[I.st],nx=I.bats[I.ns],bi=I.cur!=null?I.cur:I.prev,bw=bi!=null?I.bw[bi]:null;
  const br=(b,s)=>b&&!b.out?`<div class="tr${s?' on':''}"><span>${esc(sn(TB.xi[b.i].n))}${s?' *':''} <em class="cf ${cfCls(b.cf??45)}">${cfLab(b.cf??45)}</em></span><b>${b.r} <small>(${b.b})</small></b></div>`:'';
  tv.innerHTML=`<div class="ts">${badge(TB,'sm')}<div><b>${I.runs}/${I.wk}</b><small>${ovs(I.b)} ov${I.tg&&!m.res?` · need ${Math.max(0,I.tg-I.runs)}`:''}</small></div></div><div class="tb">${br(sx,1)}${br(nx,0)}${bw?`<div class="tr bw"><span>${esc(sn(BB.xi[bi].n))} <em class="cf ${cfCls(bw.cf??50)}">${rhLab(bw.cf??50)}</em></span><b>${ovs(bw.b)}-${bw.r}-${bw.w}</b></div>`:''}</div>`}}
 // now panel
 const T=m.t[I.bat],Bw=m.t[I.bowl];const st=I.bats[I.st],ns=I.bats[I.ns];
 const brow=(b,s)=>b?`<div class="n">${esc(T.xi[b.i].n)}${s?' <em>*</em>':''}${T.xi[b.i].c?' (c)':''}</div><div class="num">${b.r}</div><div class="num muted">${b.b}</div><div class="num muted">${b.f}/${b.s}</div><div class="num muted">${b.b?(b.r*100/b.b).toFixed(0):'-'}</div>`:'';
 const bwI=I.cur!=null?I.cur:I.prev,bf=bwI!=null?I.bw[bwI]:null;
 const showBalls=I.over.length?I.over:I.last;
 $('#now').innerHTML=`<h3 style="font-size:26px">${esc(T.n)} batting</h3>
 <div class="bt" style="margin-top:8px"><div class="h">Batter</div><div class="h num">R</div><div class="h num">B</div><div class="h num">4s/6s</div><div class="h num">SR</div>
 ${(!st.out&&!I.done)||m.res?brow(st,1):''}${!ns.out?brow(ns,0):''}</div>
 <div class="bt" style="margin-top:14px"><div class="h">Bowler${I.cur==null&&!I.done&&!m.res?' — new over':''}</div><div class="h num">O</div><div class="h num">R</div><div class="h num">W</div><div class="h num">Econ</div>
 ${bf?`<div class="n">${esc(Bw.xi[bwI].n)}</div><div class="num">${ovs(bf.b)}</div><div class="num">${bf.r}</div><div class="num">${bf.w}</div><div class="num muted">${bf.b?(bf.r*6/bf.b).toFixed(1):'-'}</div>`:'<div class="muted" style="grid-column:1/-1">Choose a bowler to start</div>'}</div>
 <div class="h muted" style="font-size:12px;margin-top:14px">${I.over.length?'This over':'Last over'}</div>
 <div class="balls">${showBalls.map(x=>`<span class="bl ${x==='4'?'b4':x==='6'?'b6':x==='W'?'bw':['wd','nb','lb','b','D'].includes(x)?'bx':''} ${I.over.length?'':'old'}">${x}</span>`).join('')||'<span class="muted" style="font-size:13px">—</span>'}</div>
 ${I.fow.length?`<div class="muted" style="font-size:12px;margin-top:12px">Last wicket: ${esc(I.fow[I.fow.length-1])}</div>`:''}`;
 {const nw=$('#now');if(nw&&!I.done&&!m.res){const o=odds(m),f=curField(m);nw.insertAdjacentHTML('beforeend',`<div class="odds"><div class="muted" style="font-size:12px">Matchup · ${esc(o.bat.n)} (bat ${o.bat.bat}${o.bat.st?' · live':''}) v ${esc(o.bowl.n)} (${o.ty==='none'?'part-timer':o.ty} ${o.bowl.bowl}${o.bowl.st?' · live':''})</div>
  <div class="ol" style="margin-top:6px">${Object.entries(SHOTS).map(([k,x])=>{const y=shotOdds(m,k);return `<span>${x.l}: out ${Math.round(y.out*100)}% · boundary ${Math.round(y.bnd*100)}%</span>`}).join('')}</div>
  <div class="muted" style="font-size:12px;margin-top:6px">Field: <b style="color:var(--ink)">${FIELDS[f].l}</b> — ${FIELDS[f].d}${inPP(m)?' · powerplay':''}${I.fh?' · <b style="color:var(--gold)">FREE HIT</b>':''}</div></div>`);nw.insertAdjacentHTML('beforeend',`<div class="why" id="why"><h4>Why these odds</h4><p class="muted">The same formula is used for every team. Positive numbers favour the batter, negative the bowler.</p>${o.parts.map(x=>`<div><span>${esc(x[0])}</span><b class="${x[1]>=0?'pos':'neg'}">${x[1]>=0?'+':''}${Math.round(x[1]*100)}</b></div>`).join('')}<div class="tot"><span>Overall edge</span><b class="${o.edge>=0?'pos':'neg'}">${o.edge>=0?'+':''}${Math.round(o.edge*100)}</b></div><p class="muted">Field: ${FIELDS[f].l}. Delivery and shot choices then change these odds, as shown on the buttons.</p></div>`)}}

 {const lb=$('#lastb');if(lb){const c=m.comm[0];lb.innerHTML=c?hlr(c.t):''}}
 $('#comm').innerHTML=m.comm.slice(0,40).map(c=>{const mt=c.t.match(/^(\d+\.\d) (.*)$/);return `<div class="k${c.k}">${mt?`<b>${mt[1]}</b>${hlr(mt[2])}`:hlr(c.t)}</div>`}).join('');
 // controls
 const humanBat=!!T.h,canDec=m.cfg.test&&humanBat&&!I.done&&!m.res&&m.inns.length<4;
 if(!m.res&&!I.done&&I.cur==null&&m.t[I.bowl].h&&SET.auto)setBowler(m,aiBowler(m));
 const bp=I.cur!=null?Bw.xi[I.cur]:null,bb=I.ball;let deck='';
 const card=b=>`<div class="bcard ${b.ok?'':'bad'}"><span class="bh">${esc(sn(b.bowler))} bowls</span><b>${esc(b.type)}${b.sp?' ★':''}</b><span>${esc(b.ok?b.lenL:b.failL)} · ${esc(b.lineL)} · ${b.kmh} km/h · ${esc(b.spdL)}</span>${b.ok?'':`<span class="warn">Missed the plan!</span>`}${b.nb?'<span class="warn">NO BALL</span>':''}</div>`;
 if(!m.res&&!I.done){
  if(bb){deck=card(bb)+(bb.wd||bb.nb?`<div class="dwait">${bb.wd?'Wide called':'No ball'} — extra run coming…</div>`:T.h?`<div class="hint"></div><div class="shots">${Object.entries(SHOTS).map(([k,x])=>{const o=ballOdds(m,bb,k);return `<button class="btn shot s-${k}" data-shot="${k}"><b>${x.l}</b><small>${Math.round(o.out*100)}% risk · ${Math.round(o.bnd*100)}% boundary</small></button>`}).join('')}</div>`:`<div class="dwait">${esc(sn(T.xi[I.bats[I.st].i].n))} is thinking it over. Hopefully…</div>`)}
  else if(Bw.h){if(I.cur==null)deck=`<button class="btn gold" id="pickb">${esc(pname(Bw))}: pick your bowler</button>`;
   else{const menu=dlMenu(bp);if(!I.sel||!menu.includes(I.sel.dk))I.sel={dk:menu[0],len:'good',line:'off',spd:'norm'};const sl=I.sel,D=dlDef(bp,sl.dk),fx=fixedLen(D),LM=lenMenu(bp),od=selOdds(m,sl);
    const row=(lab,key,obj,cur0,dis)=>`<div class="brow"><span>${lab}</span>${Object.entries(obj).map(([k,v])=>`<button class="chip ${cur0===k?'on':''}" data-${key}="${k}" ${dis?'disabled':''}>${esc(typeof v==='string'?v:(key==='spd'&&btype(bp)!=='pace'?v.sl:v.l))}</button>`).join('')}</div>`;
    const types={};menu.forEach(k=>types[k]=tyName(bp,k)+(k.startsWith('sp:')?' ★':''));
    deck=`<div class="bowlpad"><div class="bph">${esc(pname(Bw))} · ${esc(sn(bp.n))} (${btype(bp)==='none'?'part-timer':btype(bp)})</div>
     ${row('Type','dk',types,sl.dk)}${row('Length','len',fx?{[fx]:LENS[fx]}:LM,fx||sl.len,!!fx)}${SET.ft?row('Line','line',LINES,sl.line)+row('Speed','spd',SPEEDS,sl.spd):''}<button class="lnk ftb" id="ftb">${SET.ft?'Fewer options':'Fine-tune line & speed'}</button>
     <div class="bsum"><button class="btn red bowlb" id="bowl">BOWL<small>Space</small></button><span>Wicket <b>${Math.round(od.out*100)}%</b> · boundary <b>${Math.round(od.bnd*100)}%</b></span></div></div>`}}}
 $('#deck').innerHTML=deck;
 {const wb=$('#whyb');if(wb)wb.onclick=()=>{$('#drawer').classList.add('on');setTimeout(()=>{const w=$('#why');if(w)w.scrollIntoView({block:'start'})},260)}}
 {const d=$('#deck');d.querySelectorAll('[data-shot]').forEach(x=>x.onclick=()=>roll(x.dataset.shot));const sl=I.sel;['dk','len','line','spd'].forEach(k=>d.querySelectorAll(`[data-${k}]`).forEach(x=>x.onclick=()=>{sl[k]=x.dataset[k];upd()}));const bw=$('#bowl');if(bw)bw.onclick=bowlNow;const ft=$('#ftb');if(ft)ft.onclick=()=>{SET.ft=!SET.ft;saveSet();upd()};const pb=$('#pickb');if(pb)pb.onclick=()=>needBowlerThen(()=>upd())}
 drawField(m);drawTrack(m);
 $('#ctrl').innerHTML=m.res?`<button class="btn red" id="cres">See result</button>`:I.done?`<button class="btn red" id="cbrk">Continue</button>`:
 `${m.t[I.bowl].h?`<div class="fldc"><span class="muted" style="font-size:13px;font-weight:700">${esc(pname(m.t[I.bowl]))} field${inPP(m)?' · powerplay':''}:</span>${Object.entries(FIELDS).map(([k,f])=>`<button class="chip ${curField(m)===k?'on':''}" data-fld="${k}" ${fieldOK(m,k)?'':'disabled'} title="${esc(fieldOK(m,k)?f.d:'Powerplay: only 2 fielders allowed outside the circle')}">${f.l}</button>`).join('')}</div>`:''}
 ${cb('back','Back')}${cb('skip','Skip')}${canDec?cb('dec','Declare','gold'):''}${cb('card','Scorecard')}${cb('dets','Details')}<span class="sp"></span>${cb('voice','Voice','tgb '+(SET.voice?'on':''),` aria-pressed="${!!SET.voice}"`,SET.voice?'voice':'voice0')}${cb('band','Music','tgb '+(SET.band?'on':''),` aria-pressed="${!!SET.band}"`,SET.band?'band':'band0')}`;
 const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
 $('#ctrl').querySelectorAll('[data-fld]').forEach(b=>{if(fhLock(m)){b.disabled=true;b.title="Field can't be changed for a free hit"}b.onclick=()=>{if(fhLock(m))return;m.fld=m.fld||{};m.fld[I.bowl]=b.dataset.fld;upd()}});
  {const ar=document.querySelector('.mt .arena');if(ar){let fb=ar.querySelector('.fhb');const onF=!!(I.fh&&!I.done);if(onF&&!fb){fb=document.createElement('div');fb.className='fhb';fb.innerHTML='<b>FREE HIT</b><span>Only a run-out can get the batter</span>';ar.appendChild(fb)}else if(!onF&&fb)fb.remove()}}on('skip',()=>{ov(`<h2>Skip ahead</h2><p class="muted">Let the computer play for you for a bit.</p><div class="skl"><button class="btn" id="sk1">Play this over for me</button><button class="btn" id="sk2">Simulate the rest of the innings</button><button class="btn ghost" id="sk0">Cancel</button></div>`);$('#sk1').onclick=()=>{closeOv();autoOver()};$('#sk2').onclick=()=>{closeOv();simInn()};$('#sk0').onclick=closeOv});on('dec',()=>{declare(S.m);upd();innBreak()});on('card',showCard);on('cres',showResult);on('cbrk',innBreak);on('back',goBack);on('menu',()=>{const d=S.ctx==='tour'?'hub':'home';if(S.m&&!S.m.res)openConfirmLeave(d);else go(d)});on('dets',()=>$('#drawer').classList.toggle('on'));on('voice',()=>{SET.voice=!SET.voice;saveSet();if(SET.voice)say('Voice commentary on.');else hush();upd()});on('band',()=>{SET.band=!SET.band;saveSet();SET.band?bgStart():bgStop();upd()})}
const day=m=>Math.min(5,Math.floor(m.tb/(45*6))+1);

function needBowlerThen(fn){const m=S.m,I=cur(m);if(I.cur!=null)return fn();const Bw=m.t[I.bowl];
 if(!Bw.h||SET.auto||fn.auto){setBowler(m,aiBowler(m));upd();return fn()}
 const el=eligible(m);
 ov(`<h2>${esc(pname(Bw))}: pick a bowler</h2><p class="muted">${esc(Bw.n)} · over ${Math.floor(I.b/6)+1}${I.sup?' (Super Over)':''}${m.cfg.test?'':` · max ${maxOvers(m)} over${maxOvers(m)>1?'s':''} each`}</p>
 <div class="plist">${el.sort((a,b)=>b.p.bowl-a.p.bowl).map(x=>{const f=I.bw[x.i];return `<button class="prow" data-b="${x.i}"><span class="tag">${x.p.r==='P'?'BOWL':x.p.r==='A'?'AR':'PT'}</span><b>${esc(x.p.n)}</b><span class="bar"><i style="width:${x.p.bowl}%"></i></span><span class="rt">${f?`${ovs(f.b)}-${f.r}-${f.w}`:'fresh'} · ${x.p.bowl}</span></button>`}).join('')}</div>
 <div style="margin-top:12px"><button class="btn" id="bauto">Auto-pick</button></div>`);
 $('#md').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{setBowler(m,+b.dataset.b);closeOv();upd();fn()});
 $('#bauto').onclick=()=>{setBowler(m,aiBowler(m));closeOv();upd();fn()}}
function roll(shot,fast){if(busy)return;const m=S.m;if(!m||m.res||cur(m).done)return;
 needBowlerThen(()=>{const I=cur(m),T=m.t[I.bat],Bw=m.t[I.bowl];let b=I.ball;I.ball=null;if(!b)b=deliver(m,aiDelivery(m));busy=true;
  const sh=b.wd||b.nb?'def':(T.h&&!fast?(shot||'att'):aiShot(m,b));
  const oc=resolve(m,sh,curField(m),b),d=$('#die');{const [t,c]=resLabel(oc);labelFace(oc.face,t,c)}const ln=fast?'':liveLine(m,oc),call=fast?'':resultCall(oc,ln);let bu='';if(!fast){const bt=T.xi[I.bats[I.st].i];bu=buildUp(m,I,b,bt,sh);const lb=$('#lastb');if(lb)lb.textContent=bu}
  const after=ev=>{busy=false;if(!ev)return;if(ev.rep)say(`Not out! ${sn(ev.bat)} survives on review!`);showMoment(momentKind(ev),T);if(!fast)animHit(m,oc);fx(ev,fast);upd();if(!fast&&ev.cel&&ev.cel.length)setTimeout(()=>celebrate(ev.cel),700);if(ev.oe&&!cur(m).done&&cur(m)===I){const cont=()=>{I.hold=false;if(S.m!==m)return;if(Bw.h&&!SET.auto&&cur(m).cur==null)needBowlerThen(()=>upd());else upd()};setTimeout(()=>{if(S.m===m&&S.scr==='match'&&!busy&&!$('#ov').classList.contains('on'))overSummary(m,cont);else cont()},fast?500:1400)}
   if(cur(m).done){if(!fast)setTimeout(innBreak,900);else innBreak()}
   if(fast&&autoTask)autoTask()};
  const settle=()=>{if(oc.kind==='out'&&!oc.ro&&!/^b /.test(oc.how||'')&&!fast&&T.h&&(I.rv??2)>0&&!I.done)return drsPrompt(m,oc,after);after(bowlBall(m,oc))};
  if(fast){st.spinN++;rollDie(oc.face,true);setTimeout(settle,320);return}
  st.spinN++;showMoment('ready',T);const tb=dieTumble();const t0=Date.now();
  const land=()=>{if(S.m!==m){busy=false;return}if(call)say(call);if(tb)tb.land(oc.face);else rollDie(oc.face,false);setTimeout(()=>{if(S.m===m)settle();else busy=false},tb?560:900)};
  sayWait(bu).then(()=>{const wait=Math.max(0,(SET.voice?700:1100)-(Date.now()-t0));setTimeout(land,wait)})})}
function bowlNow(){const m=S.m;if(!m||busy||m.res)return;const I=cur(m);if(I.done||I.ball||I.cur==null)return;const T=m.t[I.bat];
 const b=deliver(m,I.sel||aiDelivery(m));I.ball=b;animBall(b);upd();
 if(b.wd||b.nb||!T.h)setTimeout(()=>{if(S.m===m&&cur(m).ball===b)roll(null)},b.wd||b.nb?1200:1500)}
function autoDeliver(m){const I=cur(m),T=m.t[I.bat],Bw=m.t[I.bowl];if(m.res||I.done||busy||I.ball||I.hold||!T.h||Bw.h||S.scr!=='match')return;
 if(I.cur==null)setBowler(m,aiBowler(m));const b=deliver(m,aiDelivery(m));I.ball=b;setTimeout(()=>animBall(b),60);
 if(b.wd||b.nb)setTimeout(()=>{if(S.m===m&&cur(m).ball===b)roll(null)},1300)}
function spaceAct(){const m=S.m;if(!m||m.res)return;const I=cur(m);if(I.done)return;const T=m.t[I.bat],Bw=m.t[I.bowl];if(I.ball&&T.h&&!I.ball.wd&&!I.ball.nb)return roll('att');if(!I.ball&&Bw.h){if(I.cur==null)return needBowlerThen(()=>upd());return bowlNow()}}
function drsPrompt(m,oc,after){const I=cur(m),a=document.querySelector('.arena');if(!a)return after(bowlBall(m,oc));
 SFX.out();const left=I.rv??2,el=document.createElement('div');el.className='drs';
 el.innerHTML=`<div class="drsb" role="dialog" aria-label="DRS review"><h3>Given OUT!</h3><p style="color:var(--ink);margin-bottom:4px">${esc((oc.txt||'').split('!')[0])}!</p><p>Review it? <b id="drsn">10</b>s · ${pl(left,'review')} left</p><div class="drst"><i></i></div><div class="row"><button class="btn gold" id="drsy">Review (DRS)</button><button class="btn" id="drsw">Walk off</button></div></div>`;
 a.appendChild(el);let n=10,gone=false;const nEl=el.querySelector('#drsn');
 const iv=setInterval(()=>{n--;if(nEl)nEl.textContent=n;if(n<=0)end(false)},1000);
 const apply=dr=>{el.remove();if(S.m!==m){busy=false;return}const ev=bowlBall(m,oc,dr);if(S.scr==='match'&&$('#bug'))after(ev);else busy=false};
 function end(rev){if(gone)return;gone=true;clearInterval(iv);
  if(!rev)return apply({ok:false});
  const sb=I.bats[I.st],bat=m.t[I.bat].xi[sb.i],bp=m.t[I.bowl].xi[I.cur],ok=rng()<surv(bat,bp);if(!ok)I.rv=left-1;
  const kd=/^lbw/.test(oc.how||'')?'lbw':/^c /.test(oc.how||'')?'c':/^st /.test(oc.how||'')?'st':'b';
  el.querySelector('.drsb').classList.add('wide');el.querySelector('.drsb').innerHTML=`<p class="muted" style="margin:0 0 4px;font-size:13px">Third umpire is checking the replay…</p>${drsReplay(kd,ok,oc)}<div class="tu" id="tu"></div>`;
  setTimeout(()=>{const tu=el.querySelector('#tu');if(tu){tu.innerHTML=`<span>Third umpire</span><b class="${ok?'no':'yes'}">${ok?'NOT OUT':'OUT'}</b>`;tu.classList.add('on')}},3300);
  setTimeout(()=>apply({ok,rev:true}),5400)}
 el.querySelector('#drsy').onclick=()=>end(true);el.querySelector('#drsw').onclick=()=>end(false);
 el.querySelector('#drsy').focus({preventScroll:true})}
function fx(ev,fast){const f=$('#flash');if(!f)return;let t='',c='',sub='';
 if(ev.out){c='w';SFX.out();const h=ev.how||'';t=/^run out/.test(h)?'RUN OUT!':/^st /.test(h)?'STUMPED!':/^lbw/.test(h)?'LBW!':/^b /.test(h)?'BOWLED!':/^c & b/.test(h)?'CAUGHT & BOWLED!':'CAUGHT!';sub=`${sn(ev.bat)} ${ev.sr??''}${ev.sb!=null?` (${ev.sb})`:''} · ${pick(OUTL)}`}
 else if(ev.rep){labelFace(ev.face,'NOT OUT','k-four');t='NOT OUT!';c='f';sub='Saved by DRS!'}
 else if(ev.kind==='wd'){t='WIDE';c='f';sub=ev.runs>1?'5 wides!':'One extra run'}
 else if(ev.kind==='nb'){t='NO BALL!';c='s';sub=S.m&&S.m.cfg.test?'One extra run':'FREE HIT next ball!'}
 else if(ev.kind==='drop'){t='DROPPED!';c='w';sub=`A life for ${sn(ev.bat)}`;SFX.out()}
 else if(ev.kind==='fh'){t='FREE HIT!';c='s';sub=`Not out — ${sn(ev.bat)} survives`}
 else if(ev.kind==='lb'||ev.kind==='b'){t=`${ev.runs===4?'FOUR ':''}${ev.kind==='lb'?'LEG BYE':'BYE'}${ev.runs===4?'S':''}`;c='f'}
 else if(ev.kind==='dot'){if(!fast){t='DOT';c=''}}
 else if(ev.runs===6){t='SIX!';c='s';sub=pick(CH6);SFX.six();if(!fast)burst(60,['#f3c64d','#fff','#e3263f'])}
 else if(ev.runs===4){t='FOUR!';c='f';sub=pick(CH4);SFX.four()}
 else if(!fast){t=String(ev.runs);c='';tone(500+ev.runs*90,.06,'triangle',.08)}
 if(ev.dl&&t)sub=sub?`${ev.dl} · ${sub}`:ev.dl;
 f.className='flash';f.offsetWidth;if(t){f.innerHTML=`<span class="ft">${t}</span>${sub?`<span class="fs">${esc(sub)}</span>`:''}`;f.className=`flash go ${c}`}
 const ar=document.querySelector('.arena');if(ar&&(ev.out||ev.runs>=4)){ar.classList.remove('glow','gw','gs','gf');ar.offsetWidth;ar.classList.add('glow','g'+c)}}
let autoTask=null;
function autoOver(){if(busy)return;const m=S.m,I=cur(m);const startOv=Math.floor(I.b/6);
 const step=()=>{const J=cur(S.m);if(S.scr!=='match'||J!==I||J.done||S.m.res||(Math.floor(J.b/6)!==startOv)){autoTask=null;return}roll(null,true)};
 autoTask=step;const f=()=>{autoTask=step;roll(null,true)};f.auto=true;needBowlerThen(f)}
function simInn(){if(busy)return;const m=S.m,I=cur(m);I.ball=null;
 while(!I.done&&!m.res){if(I.cur==null)setBowler(m,aiBowler(m));autoBall(m)}
 upd();innBreak()}
function innBreak(){const m=S.m;if(m.res)return showResult();const I=cur(m);if(!I.done)return;
 const r=advance(m);
 if(r==='end'){upd();return setTimeout(showResult,400)}
 if(r==='fo'){const p=m.pend;ov(`<h2>Follow-on?</h2><p>${esc(m.t[p.team].n)} lead by <b>${p.lead}</b>. ${esc(pname(m.t[p.team]))}, enforce the follow-on?</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn red" id="fy">Enforce follow-on</button><button class="btn" id="fn">Bat again</button></div>`);
  $('#fy').onclick=()=>{decideFO(m,true);closeOv();brk2()};$('#fn').onclick=()=>{decideFO(m,false);closeOv();brk2()};return}
 brk2()}
function brk2(){const m=S.m,N=cur(m),prev=m.inns[m.inns.length-2];say(`${prev.sup?'':'End of the innings. '}${m.t[prev.bat].n} ${prev.runs} for ${prev.wk}. ${m.t[N.bat].n} to bat${N.tg?`, needing ${N.tg} to win`:''}.`);
 ov(`<h2>${N.sup?'Super Over!':'Innings break. Chai is served.'}</h2>
 <p>${esc(m.t[prev.bat].n)} ${prev.runs}/${prev.wk}${prev.dec?' declared':''} (${ovs(prev.b)} ov)</p>
 <p style="font-size:20px"><b>${esc(m.t[N.bat].n)}</b> to bat${N.tg?` — target <b style="color:var(--gold)">${N.tg}</b>${N.ov?` from ${N.ov*6} balls`:''}`:''}${m.cfg.test&&!N.tg?` (${ordinal(m.inns.length)} innings)`:''}</p>
 <button class="btn red" id="nx">Let's go</button>`);$('#nx').onclick=()=>{closeOv();upd()};upd()}
function showResult(){const m=S.m;if(!m.res)return;closeOv();if(!m.said){m.said=1;say(`${m.res.txt}.${m.res.potm?` Player of the match, ${m.res.potm.n}.`:''}`)}
 if(!m.recd){m.recd=true;afterMatch(m)}
 const w=m.res.w,W=w!=null?m.t[w]:null,p=m.res.potm;
 if(W){SFX.win();burst(160,[W.c1,W.c2,'#fff','#f3c64d'])}
 const ctx=S.ctx;
 ov(`<div style="text-align:center">${W?badge(W,'lg'):''}<h2 style="margin-top:10px">${W?esc(W.n)+' win!':'Honours even'}</h2>
 <p style="font-size:18px">${esc(m.res.txt)}</p>
 <p class="muted">${esc(m.t[0].n)} ${esc(scoreStr(m,0))} · ${esc(m.t[1].n)} ${esc(scoreStr(m,1))}</p>
 ${p?`<div class="panel" style="display:inline-block;margin:6px 0 14px"><div class="muted" style="font-size:12px">Player of the match</div><b style="font-family:var(--disp);font-size:30px">${esc(p.n)}</b><div class="muted">${esc(p.t)} · ${esc(p.d)}</div></div>`:''}
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${ctx==='tour'?`<button class="btn red" id="rb">Back to ${esc(COMPS.find(c=>c.id===S.T.cid).name)}</button>`:`<button class="btn red" id="rr">Rematch</button><button class="btn" id="rn">New match</button>`}<button class="btn" id="rc">Full scorecard</button></div></div>`,true);
 const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
 on('rb',()=>{S.m=null;go('hub')});on('rn',()=>{S.m=null;go('quick')});on('rc',()=>showCard(true));
 on('rr',()=>{const o=S.m;const m2=mkMatch(Object.assign({},o.t[0]),Object.assign({},o.t[1]),Object.assign({},o.cfg,{pro:SET.pro}));m2.cond=o.cond;m2.h2h=o.h2h;m2.live=o.live;S.m=m2;tossFlow()})}
function showCard(back){const m=S.m;let k=m.inns.length-1;
 const draw=()=>{const I=m.inns[k],T=m.t[I.bat],B=m.t[I.bowl];
  $('#cardb').innerHTML=`<div class="scroll"><table><thead><tr><th>Batter</th><th></th><th class="num">R</th><th class="num">B</th><th class="num">4s</th><th class="num">6s</th></tr></thead><tbody>
  ${I.bats.map((b,j)=>{const inb=j<I.nx||b.b;return `<tr><td><b>${esc(T.xi[b.i].n)}</b>${T.xi[b.i].c?' (c)':''}${T.xi[b.i].r==='W'?' †':''}</td><td class="muted" style="font-size:13px">${b.out?esc(b.how):inb?'not out':'yet to bat'}</td><td class="num"><b>${inb?b.r:''}</b></td><td class="num">${inb?b.b:''}</td><td class="num">${inb?b.f:''}</td><td class="num">${inb?b.s:''}</td></tr>`}).join('')}
  <tr><td>Extras</td><td class="muted">${I.ext?`wd ${I.ext.wd}, nb ${I.ext.nb}, lb ${I.ext.lb}, b ${I.ext.b}`:''}</td><td class="num">${I.ext?I.ext.wd+I.ext.nb+I.ext.lb+I.ext.b:0}</td><td colspan="3"></td></tr><tr><td><b>Total</b></td><td class="muted">${ovs(I.b)} ov${I.dec?' · declared':''}</td><td class="num"><b>${I.runs}/${I.wk}</b></td><td colspan="3"></td></tr></tbody></table></div>
  ${I.fow.length?`<p class="muted" style="font-size:13px">Fall of wickets: ${esc(I.fow.join(', '))}</p>`:''}
  <div class="scroll"><table><thead><tr><th>Bowler</th><th class="num">O</th><th class="num">R</th><th class="num">W</th><th class="num">Econ</th></tr></thead><tbody>
  ${Object.entries(I.bw).map(([i,f])=>`<tr><td><b>${esc(B.xi[i].n)}</b></td><td class="num">${ovs(f.b)}</td><td class="num">${f.r}</td><td class="num">${f.w}</td><td class="num">${f.b?(f.r*6/f.b).toFixed(2):'-'}</td></tr>`).join('')}</tbody></table></div>`;
  $('#md').querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',+b.dataset.k===k))};
 ov(`<h2>Scorecard</h2><div class="tabs">${m.inns.map((I,i)=>`<button class="chip" data-k="${i}">${esc(m.t[I.bat].s)} ${I.sup?'Super Over':ordinal(m.inns.slice(0,i+1).filter(x=>x.bat===I.bat&&!x.sup).length)+' inns'}</button>`).join('')}</div><div id="cardb"></div><div style="margin-top:14px"><button class="btn red" id="cclose">${back&&m.res?'Back to result':'Close'}</button></div>`,true);
 $('#md').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{k=+b.dataset.k;draw()});draw();
 $('#cclose').onclick=()=>{if(back&&m.res)showResult();else closeOv()}}
function openConfirmLeave(dest){ov(`<h2>Leave this match?</h2><p class="muted">Your match stays saved here until you start another one.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="lst">Keep playing</button><button class="btn red" id="lgo">Leave</button></div>`);$('#lst').onclick=closeOv;$('#lgo').onclick=()=>{closeOv();go(dest)}}
addEventListener('keydown',e=>{if(S.scr==='match'&&!$('#ov').classList.contains('on')&&S.m&&!S.m.res&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){const k={KeyD:'def',KeyA:'att',KeyL:'loft'}[e.code],I0=cur(S.m);if(k&&S.m.t[I0.bat].h&&I0.ball&&!I0.ball.wd&&!I0.ball.nb){e.preventDefault();roll(k);return}}
if(e.code==='Space'&&S.scr==='match'&&!$('#ov').classList.contains('on')&&!/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)){e.preventDefault();spaceAct()}else if(e.code==='Space'&&S.scr==='match'&&document.activeElement.id==='roll'){/* button handles */}
 if(e.key==='Escape'&&$('#ov').classList.contains('on')&&$('#cclose'))$('#cclose').click()});

/* ---- competitions ---- */
function scrComps(){const g=[['ICC & international',['wc','t20wc','ct','asia']],['Test cricket & series',['wtc','ashes','bgt','bil']],['Franchise leagues',['ipl','bbl','psl','sa20','hun','cpl']]];
 app.innerHTML=(S.T&&S.T.stage!=='done'?`<div class="panel" style="margin-top:8px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><b>In progress:</b> ${esc(COMPS.find(c=>c.id===S.T.cid).name)}<button class="btn red" id="resume" style="margin-left:auto">Resume</button></div>`:'')+
 g.map(([h,ids])=>`<h2 class="sec">${h}</h2><div class="comps">${ids.map(id=>{const c=COMPS.find(x=>x.id===id);return `<button class="comp" style="--c:${c.c}" data-c="${id}"><h3>${esc(c.name)}</h3><div class="meta">${esc(c.meta)}</div>${c.holder?`<div class="hold">Holders: ${esc(c.holder)}</div>`:''}</button>`}).join('')}</div>`).join('');
 app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const c=COMPS.find(x=>x.id===b.dataset.c);S.ts={cid:c.id,mode:'ai',ov:c.test?'T':5,len:c.len||3,mine:[null,null],pair:c.pair?c.pair.slice():[null,null]};go('tsetup')});
 const r=$('#resume');if(r)r.onclick=()=>go('hub')}
function scrTSetup(){const s=S.ts,c=COMPS.find(x=>x.id===s.cid),series=c.kind==='series';
 let pool=POOLS[c.pool].teams;if(c.teams)pool=c.teams.map(id=>findTeam(c.pool,id));if(c.pick)pool=c.pick.map(id=>findTeam(c.pool,id));
 const fixedPair=!!c.pair;
 if(series&&c.test)s.ov='T';
 app.innerHTML=`<h2 class="sec" style="margin-top:8px">${esc(c.name)}</h2>
 <div class="panel"><div class="lbl" style="margin-top:0">Players</div><div class="chips"><button class="chip ${s.mode==='ai'?'on':''}" data-m="ai">1 Player vs AI</button><button class="chip ${s.mode==='2p'?'on':''}" data-m="2p">2 Players</button></div><div class="lbl">Difficulty</div><div class="chips">${Object.entries(DIFF).map(([k,d])=>`<button class="chip ${SET.diff===k?'on':''}" data-df="${k}">${d.l}</button>`).join('')}</div><p class="muted" style="font-size:13px;margin:6px 0 0">${esc(DIFF[SET.diff].d)}</p>
 ${!(series&&c.test)?`<div class="lbl">Match format</div><div class="chips">${FMTS.filter(f=>f.k!=='T'||c.anyFmt).map(f=>`<button class="chip ${s.ov===f.k?'on':''}" data-f="${f.k}">${f.l}</button>`).join('')}</div>`:''}
 ${c.lens?`<div class="lbl">Series length</div><div class="chips">${c.lens.map(n=>`<button class="chip ${s.len===n?'on':''}" data-l="${n}">${n===1?'One-off':n+' matches'}</button>`).join('')}</div>`:''}
 <p class="muted" style="font-size:14px;margin:14px 0 0">${series?(fixedPair?'Pick which side you control':'Pick the two teams — first pick is yours'):'Pick your team'}${s.mode==='2p'?' — then Player 2\'s team':''}. ${series?'':'Every other team is run by the computer.'}</p>
 <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap"><button class="btn red" id="tgo" ${ready()?'':'disabled'}>Start ${series?'series':'tournament'}</button></div></div>
 <div class="teams" style="margin-top:14px">${(fixedPair?s.pair.map(id=>findTeam(c.pool,id)):pool).map(t=>{const i=s.mine.indexOf(t[0]),ip=!fixedPair&&series?s.pair.indexOf(t[0]):-1;const lab=i===0?(s.mode==='ai'?'You':'P1'):i===1?'P2':ip>=0?'AI':'';return `<button class="tcard ${i===0?'s1':i===1||ip>=0?'s2':''}" data-id="${t[0]}">${lab?`<span class="pk">${lab}</span>`:''}${badge(t)}<span>${esc(t[1])}</span></button>`}).join('')}</div>`;
 function ready(){const need=s.mode==='2p'?2:1;if(series&&!fixedPair)return s.pair[0]&&s.pair[1]&&s.mine.filter(Boolean).length>=Math.min(need,2);return s.mine.filter(Boolean).length>=need}
 app.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{SET.diff=b.dataset.df;saveSet();scrTSetup()});app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{s.mode=b.dataset.m;s.mine=[s.mine[0],null];if(series&&!fixedPair)s.pair=[s.mine[0],null];scrTSetup()});
 app.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{s.ov=b.dataset.f==='T'?'T':+b.dataset.f;scrTSetup()});
 app.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{s.len=+b.dataset.l;scrTSetup()});
 app.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const id=b.dataset.id;
  if(series&&!fixedPair){ // choose two teams: first = P1, second = P2 or AI
   if(s.pair.includes(id)){s.pair=s.pair.map(x=>x===id?null:x);s.mine=s.mine.map(x=>x===id?null:x)}
   else if(!s.pair[0]){s.pair[0]=id;s.mine[0]=id}else if(!s.pair[1]){s.pair[1]=id;if(s.mode==='2p')s.mine[1]=id}
  }else{const i=s.mine.indexOf(id);if(i>=0)s.mine[i]=null;else if(!s.mine[0])s.mine[0]=id;else if(s.mode==='2p'&&!s.mine[1])s.mine[1]=id;else s.mine[s.mode==='2p'?1:0]=id}
  scrTSetup()});
 $('#tgo').onclick=()=>{const test=s.ov==='T'||(series&&c.test);
  S.T=newTour(c,{mine:s.mine.filter(Boolean),ov:test?null:s.ov,test,len:c.len||s.len,pair:fixedPair?s.pair:s.pair});go('hub')}}
function scrHub(){const T=S.T;if(!T)return go('comps');const c=COMPS.find(x=>x.id===T.cid),nf=nextFx(T);
 const tn=id=>findTeam(T.pool,id),you=id=>T.human[id]?`<span class="youtag">${T.human[id]===1?(Object.keys(T.human).length>1?'P1':'YOU'):'P2'}</span>`:'';
 const mineNext=nf&&(T.human[nf.a]||T.human[nf.b]);
 const fxH=f=>{const a=tn(f.a),b=tn(f.b),me=T.human[f.a]||T.human[f.b];return `<div class="fx ${f===nf?'next':''} ${me&&f!==nf?'me':''}"><div class="st">${esc(f.st)}</div>${badge(a,'sm')}<b>${esc(a[1])}</b>${you(f.a)}<span class="muted">v</span>${badge(b,'sm')}<b>${esc(b[1])}</b>${you(f.b)}${f.res?`<div class="rs">${esc(f.res.sa)} · ${esc(f.res.sb)} — <b style="color:var(--ink)">${esc(f.res.txt)}</b></div>`:''}</div>`};
 const done=T.fx.filter(f=>f.res),up=T.fx.filter(f=>!f.res);
 let side='';
 if(T.groups.length)side=T.groups.map((g,k)=>`<h3 style="font-size:26px;margin:4px 0 8px">${T.groups.length>1?'Group '+'ABCD'[k]:'Points table'}</h3><div class="scroll"><table><thead><tr><th>#</th><th>Team</th><th class="num">P</th><th class="num">W</th><th class="num">L</th><th class="num">Pts</th><th class="num">NRR</th></tr></thead><tbody>${standings(T,k).map((id,i)=>{const x=T.tab[id];return `<tr style="${i<T.adv?'':'opacity:.7'}"><td>${i+1}</td><td><span style="display:inline-flex;gap:8px;align-items:center">${badge(tn(id),'sm')}<b>${esc(tn(id)[1])}</b>${you(id)}</span></td><td class="num">${x.p}</td><td class="num">${x.w}</td><td class="num">${x.l}</td><td class="num"><b>${x.pts}</b></td><td class="num">${nrr(x).toFixed(2)}</td></tr>`}).join('')}</tbody></table></div><p class="muted" style="font-size:12px">Top ${T.adv} go through.</p>`).join('');
 else{const w={};done.forEach(f=>{if(f.res.w)w[f.res.w]=(w[f.res.w]||0)+1});side=`<h3 style="font-size:26px">Series score</h3><div style="display:flex;gap:14px;align-items:center;margin-top:10px">${T.ids.map(id=>`<div style="text-align:center">${badge(tn(id),'lg')}<div style="font-family:var(--disp);font-size:48px;line-height:1">${w[id]||0}</div><div class="muted" style="font-size:13px">${esc(tn(id)[1])}</div></div>`).join('<b style="font-family:var(--disp);font-size:30px">–</b>')}</div><p class="muted">${done.filter(f=>!f.res.w).length} drawn</p>`}
 app.innerHTML=`<div style="display:flex;align-items:end;gap:12px;flex-wrap:wrap;margin-top:8px"><div><h2 class="sec" style="margin:0">${esc(c.name)}</h2><div class="muted">${T.test?'Test matches':T.ov+'-over matches'} · ${esc(T.stage==='done'?'Complete':T.stage==='ko'?'Knockouts':T.stage==='series'?'Series':'Group stage')}</div></div>
 <div style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap">${T.stage==='done'?`<button class="btn red" id="hnew">New tournament</button>`:`${mineNext?`<button class="btn red" id="hplay">Play your match</button><button class="btn" id="hsim1">Simulate it</button>`:`<button class="btn red" id="hnext">Simulate next</button>${Object.keys(T.human).length?`<button class="btn" id="hto">Simulate to my match</button>`:''}`}`}<button class="btn" id="hquit">Quit</button></div></div>
 ${T.stage==='done'?`<div class="panel" style="margin-top:16px;text-align:center"><div class="trophy">CHAMPIONS</div>${T.champ?badge(tn(T.champ),'lg'):''}<h2 style="font-size:44px;margin-top:8px">${esc(T.sum)}</h2>${T.champ&&T.human[T.champ]?'<p style="color:var(--gold);font-weight:700">Added to your trophy cabinet!</p>':''}</div>`:''}
 <div class="hub" style="margin-top:16px"><div class="panel"><h3 style="font-size:26px;margin-bottom:8px">Fixtures</h3><div class="grid">${up.slice(0,6).map(fxH).join('')||'<p class="muted">All done.</p>'}</div>
 ${done.length?`<h3 style="font-size:26px;margin:18px 0 8px">Results</h3><div class="grid">${done.slice().reverse().slice(0,12).map(fxH).join('')}</div>`:''}</div>
 <div class="panel">${side}</div></div>`;
 if(T.stage==='done'&&T.champ&&T.human[T.champ]){SFX.win();burst(200,['#f3c64d','#fff','#e3263f'])}
 const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
 on('hnext',()=>{simFx(T,nf);scrHub()});
 on('hto',()=>{let f;while((f=nextFx(T))&&!(T.human[f.a]||T.human[f.b]))simFx(T,f);scrHub()});
 on('hsim1',()=>{const m=fxMatch(T,nf);m.cond=randCond(m);m.t.forEach(t=>t.h=0);m.toss=R(2);startInn(m,R(2),{ov:m.cfg.ov});simToEnd(m);
  const hi=m.t.findIndex(t=>T.human[t.id]);recordFx(T,nf,m);ov(`<h2>Simulated</h2><p>${esc(nf.res.sa)} · ${esc(nf.res.sb)}</p><p><b>${esc(nf.res.txt)}</b></p><button class="btn red" id="ok">OK</button>`);$('#ok').onclick=()=>{closeOv();scrHub()}});
 on('hplay',()=>{S.m=fxMatch(T,nf);S.ctx='tour';S.fxi=T.fx.indexOf(nf);preMatch()});
 on('hnew',()=>{S.T=null;go('comps')});on('hquit',()=>{ov(`<h2>Quit ${esc(c.name)}?</h2><p class="muted">Progress in this tournament will be lost.</p><div style="display:flex;gap:10px"><button class="btn" id="qn">Keep playing</button><button class="btn red" id="qy">Quit</button></div>`);$('#qn').onclick=closeOv;$('#qy').onclick=()=>{S.T=null;closeOv();go('comps')}})}

/* ---- records & how ---- */
function scrRecords(){const r=REC,c=(v,l,d)=>`<div class="rc"><span>${l}</span><b>${v}</b><span>${esc(d||'Play a match to set one')}</span></div>`;
 app.innerHTML=`<h2 class="sec" style="margin-top:8px">Your records</h2><p class="muted" style="margin-top:-6px">Saved in this browser, from matches you play (not simulated).</p>
 <div class="rec">${c(r.played,'Matches played',`${r.wins} won · ${r.losses} lost vs AI`)}${c(r.tot?r.tot.v:'—','Highest team total',r.tot&&r.tot.d)}${c(r.bat?r.bat.v:'—','Best individual score',r.bat&&r.bat.d)}${c(r.bowl?`${r.bowl.w}/${r.bowl.r}`:'—','Best bowling',r.bowl&&r.bowl.d)}${c(r.six?r.six.v:'—','Most sixes in an innings',r.six&&r.six.d)}${c(r.trophies.length,'Trophies won','')}</div>
 <h2 class="sec">Trophy cabinet</h2>${r.trophies.length?`<div class="grid">${r.trophies.map(t=>`<div class="fx"><b style="color:var(--gold)">${esc(t.c)}</b><span>${esc(t.t)}</span><span class="muted" style="margin-left:auto">${esc(t.d)}</span></div>`).join('')}</div>`:'<p class="muted">Empty for now. Trophies don\'t win themselves.</p>'}
 <h2 class="sec">Real-world holders</h2><div class="rec">${COMPS.filter(x=>x.holder).map(x=>`<div class="rc"><span>${esc(x.name)}</span><b style="font-size:28px">${esc(x.holder)}</b></div>`).join('')}</div>
 <p style="margin-top:20px"><button class="btn" id="rclr">Reset my records</button></p>`;
 $('#rclr').onclick=()=>{ov(`<h2>Reset records?</h2><p class="muted">This clears your bests and trophy cabinet in this browser.</p><div style="display:flex;gap:10px"><button class="btn" id="cn">Cancel</button><button class="btn red" id="cy">Reset</button></div>`);$('#cn').onclick=closeOv;$('#cy').onclick=()=>{Object.assign(REC,{tot:null,bat:null,bowl:null,six:null,played:0,wins:0,losses:0,trophies:[]});saveRec();closeOv();scrRecords()}}}
function scrHow(){app.innerHTML=`<h2 class="sec" style="margin-top:8px">How to play</h2>
 <div class="how"><div><b>1·2·3</b>runs<br><small>5% run out / LBW</small></div><div><b>4</b>FOUR<br><small>30% caught, bowled, stumped, LBW</small></div><div class="o"><b>5</b>dot, wide, no-ball or bye</div><div><b>6</b>SIX<br><small>50% caught, bowled, stumped</small></div></div>
 <div class="panel"><ul style="margin:0;padding-left:20px;line-height:1.9">
 <li><b>Each ball</b>: the batting side picks a shot — <b>Defensive</b> (few boundaries, rarely out), <b>Attacking</b> or <b>Lofted</b> (sixes, but caught often). Keys D, A and L. The die then lands; the face on top is the result. The risk on each face shrinks or grows with the matchup, the field and the conditions. Face 5 is a dot ball or an extra in real-world proportions (in T20s about 84% dots, 8.5% wides, 6% leg byes, 1% no-balls, 1% byes; Tests have fewer wides). A no-ball gives a <b>free hit</b> in white-ball games. Catches can be dropped — better fielding sides drop fewer.</li>
 <li><b>Every ball, step by step</b>: the bowler plans the delivery — type (seam up, swing, slower ball, spin variations and signature balls ★), length (yorker, full, good, short, bouncer), line (wide outside off, off stump, at the stumps, on the pads) and speed. You see the ball arrive, with its length, line and km/h, and where it pitched, before choosing your shot; the shot buttons show the odds against that exact ball. Then the die lands. A ball that misses the plan becomes a full toss, half-volley, long hop or wide. The fielders on the ground move to match the field setting and bowler type.</li>
 <li><b>Deliveries</b>: the bowling side picks every ball. Quicks choose good length, yorker, bouncer, slower ball, outswinger or inswinger; spinners choose stock ball, flighted, quicker one or flat and tight, and leg-spinners add the googly. Some players have signature deliveries (★), such as Bumrah's toe-crushing yorker, Narine's doosra and carrom ball, or Rashid's rapid googly. Each delivery changes the odds against each shot — a yorker kills lofted hitting, a bouncer invites the hook, a googly beats the attacking drive — but harder balls can go wrong and become a full toss, half-volley, long hop or wide. Swing works better under cloud and with the new ball, spin on dry pitches. Only one bouncer an over is allowed in white-ball games (two in Tests).</li>
 <li><b>Fair play</b>: every team plays under exactly the same rules and formula. Team names, countries, home grounds and past head-to-head records never change a ball; the toss is a true 50/50; every fielding side is rated the same; and the computer gets no hidden bonus on any difficulty (only Easy gives you a small assist, and it is shown on screen). Players differ only by their ratings (built-in estimates from career records, replaced by live stats when loaded — see the Players page). Tap <b>Why these odds?</b> during a match for the full breakdown of the next ball.</li>
 <li><b>Difficulty</b>: Easy, Medium, Hard or Extreme, chosen before each match or tournament. On Hard and Extreme the computer captains by confidence: it brings on the bowler most likely to break a batter who is in the zone, rests a rattled bowler, crowds a nervous batter with catchers, spreads the field against a set one, plans each delivery to exploit the matchup, and bats by weighing risk against the run rate. Extreme is closest to real cricket: fewer boundaries, more dot balls, dot-ball pressure and double-strength confidence swings.</li>
 <li><b>Field</b>: the bowling side chooses Attacking (more edges carried, gaps for boundaries), Balanced, or Defensive (sweepers cut fours to twos and catch lofted hits, singles come easy). In the powerplay (first 30% of overs) only two fielders may be outside the circle, so Defensive is unavailable.</li>
 <li><b>Squads</b>: before each match, pick your XI from the full squad and set the batting order.</li>
 <li><b>Stats-driven dice</b>: every ball the die is weighted by the batter against the bowler — their latest career stats (looked up live before the match when available), the bowler's type, the ground's boundary size, the pitch, day or night (dew, pink ball), the weather and the head-to-head record. The odds bar under the batters shows the chances for the next ball. Turn on <b>Pure dice</b> on the home screen for plain 1-in-6 rolls.</li>
 <li>Odd runs swap the strike, and batters change ends after every over.</li>
 <li><b>Limited overs</b> (1, 2, 5 or 10 overs): 10 wickets, highest score wins. Bowlers may bowl at most one-fifth of the overs and never two in a row. A tie goes to a <b>Super Over</b> (top three batters, two wickets).</li>
 <li><b>Test match</b>: two innings each, five days of 45 overs (Auto over and Sim innings keep it quick). Declare whenever you like. A lead of ${FOLLOW_ON}+ lets you enforce the follow-on. Run out of time and it's a draw.</li>
 <li><b>Pro mode</b>: when a 5 comes up, the batter may survive on DRS. Better batters against weaker bowlers survive more often (up to 20%).</li>
 <li><b>DRS</b>: when your batter is given out, you have 10 seconds to review. Each innings gets two reviews (one in a Super Over); a failed review uses one up.</li>
 <li><b>2 Players</b>: pass the device — the bug at the top shows whose turn it is to roll and to pick bowlers.</li>
 <li><b>Space</b> rolls. <b>Auto over</b> plays out the over; <b>Sim innings</b> finishes the innings instantly.</li></ul>
 <p class="muted" style="font-size:13px;margin-bottom:0">Squads reflect the most recent selections and franchise seasons up to December 2026; built-in ratings are game ratings, replaced by live career stats when they load. Live weather, stats and player records are looked up with Claude's web search and can be imperfect.</p></div>
 <p><button class="btn red" id="hq">Start a quick match</button></p>`;$('#hq').onclick=()=>go('quick')}
function scrPlayers(){const st=S.pp||(S.pp={pool:'intl',team:'IND'});const pool=POOLS[st.pool];if(!findTeam(st.pool,st.team))st.team=pool.teams[0][0];
 const t=findTeam(st.pool,st.team),xis=[['T20',t[4]],['Test',t[5]],['ODI',t[6]]].filter(x=>x[1]);const seen=new Set(),pls=[];
 xis.forEach(([f,s])=>parseXI(s).forEach(p=>{if(!seen.has(p.n)){seen.add(p.n);pls.push(p)}}));const P=REC.pl||{};
 app.innerHTML=`<h2 class="sec" style="margin-top:8px">Players</h2><p class="muted" style="margin-top:-6px">Tap a player for game ratings, their career record in this game, and their latest real-world record.</p>
 <div class="chips">${Object.entries(POOLS).map(([k,p])=>`<button class="chip ${st.pool===k?'on':''}" data-pool="${k}">${p.name}</button>`).join('')}</div>
 <div class="chips" style="margin-top:10px">${pool.teams.map(x=>`<button class="chip ${st.team===x[0]?'on':''}" data-tm="${x[0]}">${esc(x[1])}</button>`).join('')}</div>
 <div class="plist" style="margin-top:16px">${pls.map((p,i)=>{const r=P[p.n];return `<button class="prow" data-pi="${i}"><span class="tag">${p.r==='P'?'BOWL':p.r==='A'?'AR':p.r==='W'?'WK':'BAT'}</span><b>${esc(p.n)}${p.c?' (c)':''}</b><span class="muted" style="font-size:12px">${btype(p)==='none'?'':btype(p)}</span><span class="rt">${r?`${r.r} runs · ${r.w} wkts in ${r.m} games · `:''}bat ${p.bat} · bowl ${p.bowl}</span></button>`}).join('')}</div>`;
 app.querySelectorAll('[data-pool]').forEach(b=>b.onclick=()=>{st.pool=b.dataset.pool;st.team=POOLS[st.pool].teams[0][0];scrPlayers()});
 app.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{st.team=b.dataset.tm;scrPlayers()});
 app.querySelectorAll('[data-pi]').forEach(b=>b.onclick=()=>playerCard(pls[+b.dataset.pi],t[1]))}
function playerCard(p,team){const r=(REC.pl||{})[p.n],key='pc2:'+p.n;let busy=false,err='';
 const real=()=>{const d=lcGet(key,72);if(busy)return `<p class="muted">Looking up ${esc(p.n)}'s latest record…</p>`;
  if(d&&Array.isArray(d.formats)){const n=v=>v==null||v===''?'–':esc(v);return `<p style="margin:4px 0">${d.role?esc(d.role):''}${d.battingStyle?' · '+esc(d.battingStyle):''}${d.bowlingStyle?' · '+esc(d.bowlingStyle):''}</p>
   <div class="scroll"><table><thead><tr><th>Format</th><th class="num">M</th><th class="num">Runs</th><th class="num">Avg</th><th class="num">SR</th><th class="num">HS</th><th class="num">100/50</th><th class="num">Wkts</th><th class="num">Bowl avg</th><th class="num">Econ</th><th class="num">Best</th></tr></thead><tbody>
   ${d.formats.map(f=>`<tr><td><b>${n(f.format)}</b></td><td class="num">${n(f.matches)}</td><td class="num">${n(f.runs)}</td><td class="num">${n(f.batAvg)}</td><td class="num">${n(f.strikeRate)}</td><td class="num">${n(f.highest)}</td><td class="num">${n(f.hundreds)}/${n(f.fifties)}</td><td class="num">${n(f.wickets)}</td><td class="num">${n(f.bowlAvg)}</td><td class="num">${n(f.economy)}</td><td class="num">${n(f.bestBowling)}</td></tr>`).join('')}</tbody></table></div>
   ${Array.isArray(d.notable)&&d.notable.length?`<ul style="font-size:14px;margin:8px 0">${d.notable.slice(0,4).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
   <p class="muted" style="font-size:12px">As of ${esc(d.asOf||'today')} · ${srcLinks(d.sources)}</p>`}
  return SMP?`${err?`<p class="muted">${esc(err)}</p>`:''}<button class="btn" id="pcl">Load latest real record</button>`:`<p class="muted">Real career records are looked up live with Claude's web search, which isn't available in this view.</p>`};
 const draw=()=>{ov(`<h2>${esc(p.n)}</h2><p class="muted" style="margin-top:2px">${esc(team)} · ${p.r==='P'?'Bowler':p.r==='A'?'All-rounder':p.r==='W'?'Wicketkeeper-batter':'Batter'}${btype(p)!=='none'?' · '+btype(p):''}</p>
  <div style="display:flex;gap:16px;flex-wrap:wrap;margin:10px 0"><div>Batting <b>${p.bat}</b><div class="bar" style="width:140px"><i style="width:${p.bat}%"></i></div></div><div>Bowling <b>${p.bowl}</b><div class="bar" style="width:140px"><i style="width:${p.bowl}%"></i></div></div></div>
  ${(()=>{const sp=SPEC[p.n]||[],v=[...(WRIST.has(p.n)?['Googly']:[]),...sp.map(x=>x[1])];return v.length?`<p style="margin:4px 0"><b style="color:var(--gold)">Signature deliveries:</b> ${esc(v.join(', '))}</p>`:''})()}<h3 style="font-size:26px;margin-top:14px">In this game</h3>${r?`<div class="scroll"><table><thead><tr><th class="num">M</th><th class="num">Inns</th><th class="num">Runs</th><th class="num">Avg</th><th class="num">SR</th><th class="num">HS</th><th class="num">100/50</th><th class="num">4s/6s</th><th class="num">Wkts</th><th class="num">Econ</th><th class="num">Best</th></tr></thead><tbody><tr><td class="num">${r.m}</td><td class="num">${r.i}</td><td class="num">${r.r}</td><td class="num">${r.i-r.no?(r.r/(r.i-r.no)).toFixed(1):'–'}</td><td class="num">${r.b?(r.r*100/r.b).toFixed(1):'–'}</td><td class="num">${r.hs}${r.hsno?'*':''}</td><td class="num">${r.h100}/${r.h50}</td><td class="num">${r.f}/${r.s}</td><td class="num">${r.w}</td><td class="num">${r.bb?(r.rc*6/r.bb).toFixed(2):'–'}</td><td class="num">${r.best?r.best.w+'/'+r.best.r:'–'}</td></tr></tbody></table></div>`:'<p class="muted">No matches played yet.</p>'}
  <h3 style="font-size:26px;margin-top:14px">Real-world record</h3><div id="pcr">${real()}</div>
  <div style="margin-top:14px"><button class="btn red" id="cclose">Close</button></div>`,true);
  $('#cclose').onclick=closeOv;const b=$('#pcl');if(b)b.onclick=load};
 async function load(){busy=true;draw();
  try{const d=await ask(`Use web search for the latest career statistics of ${p.n}, the ${team} cricketer (today is ${today()}). Reply with JSON only, no prose: {"role":"","battingStyle":"","bowlingStyle":"","formats":[{"format":"Test"|"ODI"|"T20I"|"IPL"|"T20s","matches":number,"runs":number,"batAvg":number,"strikeRate":number,"highest":"string","hundreds":number,"fifties":number,"wickets":number,"bowlAvg":number,"economy":number,"bestBowling":"string"}],"notable":["up to 3 short career highlights or records"],"asOf":"date","sources":[{"title":"","url":""}]}. Include only formats the player has played. Use null for anything you cannot find; never invent figures.`);
   if(!d||!Array.isArray(d.formats))throw {code:'bad'};lcSet(key,d)}catch(e){err=e&&e.code==='rate_limited'?'Lookups are rate-limited right now; try again shortly.':'Couldn\'t load the record. Try again.'}
  busy=false;if($('#pcr'))draw()}
 draw()}

export { busy, scrMatch, CI, CS, cb, upd, day, needBowlerThen, roll, bowlNow, autoDeliver, spaceAct, drsPrompt, fx, autoTask, autoOver, simInn, innBreak, brk2, showResult, showCard, openConfirmLeave, scrComps, scrTSetup, scrHub, scrRecords, scrHow, scrPlayers, playerCard };
