/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 920, 921, 942, 943, 944, 945, 1001, 1003, 1011, 1023, 1026, 1029, 1030, 1048, 1063, 1064, 1067, 1070, 1076, 1081, 1104, 1118, 1119 */
import { rng } from '../../core/rng';
import { $, badge, esc } from '../../core/dom';
import { ordinal, ovs, pick, pl, sn } from '../../core/util';
import { S, SET, saveSet, st } from '../../state';
import { COMPS } from '../../data/comps';
import { CH4, CH6, OUTL } from '../../data/text';
import { SHOTS, btype, odds, shotOdds } from '../../engine/odds';
import { FIELDS, curField, fhLock, fieldOK, inPP } from '../../engine/fields';
import { LENS, LINES, SPEEDS, ballOdds, deliver, dlDef, dlMenu, fixedLen, lenMenu, selOdds, tyName } from '../../engine/deliveries';
import { aiBowler, aiDelivery, aiShot } from '../../engine/ai';
import { hlr } from '../../commentary/highlight';
import { buildUp, liveLine, resLabel, resultCall } from '../../commentary/calls';
import { advance, cfCls, cfLab, cur, decideFO, declare, eligible, maxOvers, mkMatch, rhLab, scoreStr, setBowler, surv, totals } from '../../engine/match';
import { autoBall, bowlBall, resolve } from '../../engine/resolve';
import { afterMatch } from '../../engine/records';
import { SFX, tone } from '../../audio/sfx';
import { bgStart, bgStop } from '../../audio/band';
import { hush, say, sayWait } from '../../audio/voice';
import { burst, celebrate } from '../confetti';
import { closeOv, escOv, ov } from '../overlay';
import { DIE, dieTumble, faceT, labelFace, rollDie } from '../die';
import { animBall, animHit, drawField, drawTrack } from '../field-svg';
import { drsReplay, overSummary } from '../tracking';
import { app, go, goBack } from '../router';
import { pname, tossFlow } from './toss';

/* ---- match screen ---- */
let busy=false;
function scrMatch(){const m: Record<string, any>=S.m;if(!m)return go('home');document.body.classList.add('inmatch');if(cur(m))cur(m).hold=false;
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
const CI: Record<string, any>={skip:'<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>',back:'<path d="M15 5l-7 7 7 7"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',aover:'<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>',ainn:'<path d="M5 6l9 6-9 6zM18 6v12"/>',dec:'<path d="M5 21V4h11l-2 4 2 4H5"/>',card:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',dets:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',voice:'<path d="M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',band:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',voice0:'<path d="M4 9h4l5-4v14l-5-4H4zM17 9.5l5 5M22 9.5l-5 5"/>',band0:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M3 3l18 18"/>'};
const CS: Record<string, any>={aover:'Auto',ainn:'Sim',card:'Score',dets:'Info'};
const cb=(id: any,l: any,cls?: any,ex?: any,ic?: any)=>`<button class="btn ib ${cls||''}" id="${id}" aria-label="${l}" title="${l}"${ex||''}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CI[ic||id]}</svg><span class="cl">${l}</span><span class="cs" aria-hidden="true">${CS[id]||l}</span></button>`;
function upd(){const m=S.m,I=cur(m);autoDeliver(m);
 const sideH=(i: any,r: any)=>{const T=m!.t[i],bat=I.bat===i&&!m!.res;return `<div class="side ${r?'r':''} ${bat?'bat':'idle'}">${badge(T,'lg')}<div><div class="nm">${esc(T.n)} <span class="muted" style="font-weight:500;font-size:12px">${pname(T)}</span></div><div class="sc ${m!.inns.some((x: any)=>x.bat===i&&!x.sup)?'':'yb'}">${esc(scoreStr(m,i))}</div></div></div>`};
 let mid='';
 if(m!.res)mid=`<b>Result</b>${esc(m!.res.txt)}`;
 else if(I.sup)mid=`<b>Super Over</b>${esc(m!.t[I.bat].s)} ${I.runs}/${I.wk} (${ovs(I.b)})${I.tg?` · need ${Math.max(0,I.tg-I.runs)} off ${6-I.b}`:''}`;
 else if(I.tg){const need=I.tg-I.runs,left=I.ov?I.ov*6-I.b:null;mid=`<b>Need ${Math.max(0,need)}${left!=null?` off ${left}`:''}</b>${m!.cfg.test?`${pl(10-I.wk,'wicket')} left · Day ${day(m)}`:`RRR ${left?(need*6/left).toFixed(2):'-'} · CRR ${I.b?(I.runs*6/I.b).toFixed(2):'0.00'}`}`}
 else if(m!.cfg.test){const t=totals(m),o=1-I.bat;const diff=t[I.bat]-t[o];mid=`<b>Day ${day(m)} · ${ordinal(m!.inns.length)} inns</b>${m!.inns.length>1?(diff>=0?`${esc(m!.t[I.bat].s)} lead by ${diff}`:`${esc(m!.t[I.bat].s)} trail by ${-diff}`):`${esc(m!.t[I.bat].s)} batting`}`}
 else mid=`<b>${ovs(I.b)} / ${I.ov} ov</b>CRR ${I.b?(I.runs*6/I.b).toFixed(2):'0.00'} · ${esc(m!.cfg.label)}`;
 $('#bug').innerHTML=sideH(0,0)+`<div class="mid">${mid}</div>`+sideH(1,1);
 
 {const tv=$('#tvs');if(tv){const TB=m!.t[I.bat],BB=m!.t[I.bowl],sx=I.bats[I.st],nx=I.bats[I.ns],bi=I.cur!=null?I.cur:I.prev,bw=bi!=null?I.bw[bi]:null;
  const br=(b: any,s: any)=>b&&!b.out?`<div class="tr${s?' on':''}"><span>${esc(sn(TB.xi[b.i].n))}${s?' *':''} <em class="cf ${cfCls(b.cf??45)}">${cfLab(b.cf??45)}</em></span><b>${b.r} <small>(${b.b})</small></b></div>`:'';
  tv.innerHTML=`<div class="ts">${badge(TB,'sm')}<div><b>${I.runs}/${I.wk}</b><small>${ovs(I.b)} ov${I.tg&&!m!.res?` · need ${Math.max(0,I.tg-I.runs)}`:''}</small></div></div><div class="tb">${br(sx,1)}${br(nx,0)}${bw?`<div class="tr bw"><span>${esc(sn(BB.xi[bi].n))} <em class="cf ${cfCls(bw.cf??50)}">${rhLab(bw.cf??50)}</em></span><b>${ovs(bw.b)}-${bw.r}-${bw.w}</b></div>`:''}</div>`}}
 // now panel
 const T=m!.t[I.bat],Bw=m!.t[I.bowl];const st=I.bats[I.st],ns=I.bats[I.ns];
 const brow=(b: any,s: any)=>b?`<div class="n">${esc(T.xi[b.i].n)}${s?' <em>*</em>':''}${T.xi[b.i].c?' (c)':''}</div><div class="num">${b.r}</div><div class="num muted">${b.b}</div><div class="num muted">${b.f}/${b.s}</div><div class="num muted">${b.b?(b.r*100/b.b).toFixed(0):'-'}</div>`:'';
 const bwI=I.cur!=null?I.cur:I.prev,bf=bwI!=null?I.bw[bwI]:null;
 const showBalls=I.over.length?I.over:I.last;
 $('#now').innerHTML=`<h3 style="font-size:26px">${esc(T.n)} batting</h3>
 <div class="bt" style="margin-top:8px"><div class="h">Batter</div><div class="h num">R</div><div class="h num">B</div><div class="h num">4s/6s</div><div class="h num">SR</div>
 ${(!st.out&&!I.done)||m!.res?brow(st,1):''}${!ns.out?brow(ns,0):''}</div>
 <div class="bt" style="margin-top:14px"><div class="h">Bowler${I.cur==null&&!I.done&&!m!.res?' — new over':''}</div><div class="h num">O</div><div class="h num">R</div><div class="h num">W</div><div class="h num">Econ</div>
 ${bf?`<div class="n">${esc(Bw.xi[bwI].n)}</div><div class="num">${ovs(bf.b)}</div><div class="num">${bf.r}</div><div class="num">${bf.w}</div><div class="num muted">${bf.b?(bf.r*6/bf.b).toFixed(1):'-'}</div>`:'<div class="muted" style="grid-column:1/-1">Choose a bowler to start</div>'}</div>
 <div class="h muted" style="font-size:12px;margin-top:14px">${I.over.length?'This over':'Last over'}</div>
 <div class="balls">${showBalls.map((x: any)=>`<span class="bl ${x==='4'?'b4':x==='6'?'b6':x==='W'?'bw':['wd','nb','lb','b','D'].includes(x)?'bx':''} ${I.over.length?'':'old'}">${x}</span>`).join('')||'<span class="muted" style="font-size:13px">—</span>'}</div>
 ${I.fow.length?`<div class="muted" style="font-size:12px;margin-top:12px">Last wicket: ${esc(I.fow[I.fow.length-1])}</div>`:''}`;
 {const nw=$('#now');if(nw&&!I.done&&!m!.res){const o: Record<string, any>=odds(m),f=curField(m);nw.insertAdjacentHTML('beforeend',`<div class="odds"><div class="muted" style="font-size:12px">Matchup · ${esc(o.bat.n)} (bat ${o.bat.bat}${o.bat.st?' · live':''}) v ${esc(o.bowl.n)} (${o.ty==='none'?'part-timer':o.ty} ${o.bowl.bowl}${o.bowl.st?' · live':''})</div>
  <div class="ol" style="margin-top:6px">${Object.entries(SHOTS).map(([k,x])=>{const y=shotOdds(m,k);return `<span>${x.l}: out ${Math.round(y.out*100)}% · boundary ${Math.round(y.bnd*100)}%</span>`}).join('')}</div>
  <div class="muted" style="font-size:12px;margin-top:6px">Field: <b style="color:var(--ink)">${FIELDS[f].l}</b> — ${FIELDS[f].d}${inPP(m)?' · powerplay':''}${I.fh?' · <b style="color:var(--gold)">FREE HIT</b>':''}</div></div>`);nw.insertAdjacentHTML('beforeend',`<div class="why" id="why"><h4>Why these odds</h4><p class="muted">The same formula is used for every team. Positive numbers favour the batter, negative the bowler.</p>${o.parts.map((x: any)=>`<div><span>${esc(x[0])}</span><b class="${x[1]>=0?'pos':'neg'}">${x[1]>=0?'+':''}${Math.round(x[1]*100)}</b></div>`).join('')}<div class="tot"><span>Overall edge</span><b class="${o.edge>=0?'pos':'neg'}">${o.edge>=0?'+':''}${Math.round(o.edge*100)}</b></div><p class="muted">Field: ${FIELDS[f].l}. Delivery and shot choices then change these odds, as shown on the buttons.</p></div>`)}}

 {const lb=$('#lastb');if(lb){const c=m!.comm[0];lb.innerHTML=c?hlr(c.t):''}}
 $('#comm').innerHTML=m!.comm.slice(0,40).map((c: any)=>{const mt=c.t.match(/^(\d+\.\d) (.*)$/);return `<div class="k${c.k}">${mt?`<b>${mt[1]}</b>${hlr(mt[2])}`:hlr(c.t)}</div>`}).join('');
 // controls
 const humanBat=!!T.h,canDec=m!.cfg.test&&humanBat&&!I.done&&!m!.res&&m!.inns.length<4;
 if(!m!.res&&!I.done&&I.cur==null&&m!.t[I.bowl].h&&SET.auto)setBowler(m,aiBowler(m));
 const bp=I.cur!=null?Bw.xi[I.cur]:null,bb=I.ball;let deck='';
 const card=(b: any)=>`<div class="bcard ${b.ok?'':'bad'}"><span class="bh">${esc(sn(b.bowler))} bowls</span><b>${esc(b.type)}${b.sp?' ★':''}</b><span>${esc(b.ok?b.lenL:b.failL)} · ${esc(b.lineL)} · ${b.kmh} km/h · ${esc(b.spdL)}</span>${b.ok?'':`<span class="warn">Missed the plan!</span>`}${b.nb?'<span class="warn">NO BALL</span>':''}</div>`;
 if(!m!.res&&!I.done){
  if(bb){deck=card(bb)+(bb.wd||bb.nb?`<div class="dwait">${bb.wd?'Wide called':'No ball'} — extra run coming…</div>`:T.h?`<div class="hint"></div><div class="shots">${Object.entries(SHOTS).map(([k,x])=>{const o=ballOdds(m,bb,k);return `<button class="btn shot s-${k}" data-shot="${k}"><b>${x.l}</b><small>${Math.round(o.out*100)}% risk · ${Math.round(o.bnd*100)}% boundary</small></button>`}).join('')}</div><button class="lnk whyb" id="whyb">Why these odds?</button>`:`<div class="dwait">${esc(sn(T.xi[I.bats[I.st].i].n))} is thinking it over. Hopefully…</div>`)}
  else if(Bw.h){if(I.cur==null)deck=`<button class="btn gold" id="pickb">${esc(pname(Bw))}: pick your bowler</button>`;
   else{const menu=dlMenu(bp);if(!I.sel||!menu.includes(I.sel.dk))I.sel={dk:menu[0],len:'good',line:'off',spd:'norm'};const sl=I.sel,D=dlDef(bp,sl.dk),fx=fixedLen(D),LM=lenMenu(bp),od=selOdds(m,sl);
    const row=(lab: any,key: any,obj: any,cur0: any,dis?: any)=>`<div class="brow"><span>${lab}</span>${Object.entries(obj).map(([k,v])=>`<button class="chip ${cur0===k?'on':''}" data-${key}="${k}" ${dis?'disabled':''}>${esc(typeof v==='string'?v:(key==='spd'&&btype(bp)!=='pace'?(v as any).sl:(v as any).l))}</button>`).join('')}</div>`;
    const types: Record<string, any>={};menu.forEach(k=>types[k]=tyName(bp,k)+(k.startsWith('sp:')?' ★':''));
    deck=`<div class="bowlpad"><div class="bph">${esc(pname(Bw))} · ${esc(sn(bp.n))} (${btype(bp)==='none'?'part-timer':btype(bp)})</div>
     ${row('Type','dk',types,sl.dk)}${row('Length','len',fx?{[fx]:LENS[fx]}:LM,fx||sl.len,!!fx)}${SET.ft?row('Line','line',LINES,sl.line)+row('Speed','spd',SPEEDS,sl.spd):''}<button class="lnk ftb" id="ftb">${SET.ft?'Fewer options':'Fine-tune line & speed'}</button>
     <div class="bsum"><button class="btn red bowlb" id="bowl">BOWL<small>Space</small></button><span>Wicket <b>${Math.round(od.out*100)}%</b> · boundary <b>${Math.round(od.bnd*100)}%</b></span><button class="lnk whyb" id="whyb">Why these odds?</button></div></div>`}}}
 $('#deck').innerHTML=deck;
 {const wb=$('#whyb');if(wb)wb.onclick=()=>{$('#drawer').classList.add('on');setTimeout(()=>{const w=$('#why');if(w)w.scrollIntoView({block:'start'})},260)}}
 {const d=$('#deck');d.querySelectorAll('[data-shot]').forEach((x: any)=>x.onclick=()=>roll(x.dataset.shot));const sl=I.sel;['dk','len','line','spd'].forEach(k=>d.querySelectorAll(`[data-${k}]`).forEach((x: any)=>x.onclick=()=>{sl[k]=x.dataset[k];upd()}));const bw=$('#bowl');if(bw)bw.onclick=bowlNow;const ft=$('#ftb');if(ft)ft.onclick=()=>{SET.ft=!SET.ft;saveSet();upd()};const pb=$('#pickb');if(pb)pb.onclick=()=>needBowlerThen(()=>upd())}
 drawField(m);drawTrack(m);
 $('#ctrl').innerHTML=m!.res?`<button class="btn red" id="cres">See result</button>`:I.done?`<button class="btn red" id="cbrk">Continue</button>`:
 `${m!.t[I.bowl].h?`<div class="fldc"><span class="muted" style="font-size:13px;font-weight:700">${esc(pname(m!.t[I.bowl]))} field${inPP(m)?' · powerplay':''}:</span>${Object.entries(FIELDS).map(([k,f])=>`<button class="chip ${curField(m)===k?'on':''}" data-fld="${k}" ${fieldOK(m,k)?'':'disabled'} title="${esc(fieldOK(m,k)?f.d:'Powerplay: only 2 fielders allowed outside the circle')}">${f.l}</button>`).join('')}</div>`:''}
 ${cb('back','Back')}${cb('skip','Skip')}${canDec?cb('dec','Declare','gold'):''}${cb('card','Scorecard')}${cb('dets','Details')}<span class="sp"></span>${cb('voice','Voice','tgb '+(SET.voice?'on':''),` aria-pressed="${!!SET.voice}"`,SET.voice?'voice':'voice0')}${cb('band','Music','tgb '+(SET.band?'on':''),` aria-pressed="${!!SET.band}"`,SET.band?'band':'band0')}`;
 const on=(id: any,f: any)=>{const e=$('#'+id);if(e)e.onclick=f};
 $('#ctrl').querySelectorAll('[data-fld]').forEach((b: any)=>{if(fhLock(m)){b.disabled=true;b.title="Field can't be changed for a free hit"}b.onclick=()=>{if(fhLock(m))return;m!.fld=m!.fld||{};m!.fld[I.bowl]=b.dataset.fld;upd()}});
  {const ar=document.querySelector('.mt .arena');if(ar){let fb=ar.querySelector('.fhb');const onF=!!(I.fh&&!I.done);if(onF&&!fb){fb=document.createElement('div');fb.className='fhb';fb.innerHTML='<b>FREE HIT</b><span>Only a run-out can get the batter</span>';ar.appendChild(fb)}else if(!onF&&fb)fb.remove()}}on('skip',()=>{ov(`<h2>Skip ahead</h2><p class="muted">Let the computer play for you for a bit.</p><div class="skl"><button class="btn" id="sk1">Play this over for me</button><button class="btn" id="sk2">Simulate the rest of the innings</button><button class="btn ghost" id="sk0">Cancel</button></div>`);$('#sk1').onclick=()=>{closeOv();autoOver()};$('#sk2').onclick=()=>{closeOv();simInn()};$('#sk0').onclick=closeOv});on('dec',()=>{declare(S.m);upd();innBreak()});on('card',showCard);on('cres',showResult);on('cbrk',innBreak);on('back',goBack);on('menu',()=>{const d=S.ctx==='tour'?'hub':'home';if(S.m&&!S.m.res)openConfirmLeave(d);else go(d)});on('dets',()=>$('#drawer').classList.toggle('on'));on('voice',()=>{SET.voice=!SET.voice;saveSet();if(SET.voice)say('Voice commentary on.');else hush();upd()});on('band',()=>{SET.band=!SET.band;saveSet();SET.band?bgStart():bgStop();upd()})}
const day=(m: any)=>Math.min(5,Math.floor(m.tb/(45*6))+1);

function needBowlerThen(fn: any){const m=S.m,I=cur(m);if(I.cur!=null)return fn();const Bw=m!.t[I.bowl];
 if(!Bw.h||SET.auto||fn.auto){setBowler(m,aiBowler(m));upd();return fn()}
 const el=eligible(m);
 ov(`<h2>${esc(pname(Bw))}: pick a bowler</h2><p class="muted">${esc(Bw.n)} · over ${Math.floor(I.b/6)+1}${I.sup?' (Super Over)':''}${m!.cfg.test?'':` · max ${maxOvers(m)} over${maxOvers(m)>1?'s':''} each`}</p>
 <div class="plist">${el.sort((a: any,b: any)=>b.p.bowl-a.p.bowl).map((x: any)=>{const f=I.bw[x.i];return `<button class="prow" data-b="${x.i}"><span class="tag">${x.p.r==='P'?'BOWL':x.p.r==='A'?'AR':'PT'}</span><b>${esc(x.p.n)}</b><span class="bar"><i style="width:${x.p.bowl}%"></i></span><span class="rt">${f?`${ovs(f.b)}-${f.r}-${f.w}`:'fresh'} · ${x.p.bowl}</span></button>`}).join('')}</div>
 <div style="margin-top:12px"><button class="btn" id="bauto">Auto-pick</button></div>`);
 $('#md').querySelectorAll('[data-b]').forEach((b: any)=>b.onclick=()=>{setBowler(m,+b.dataset.b);closeOv();upd();fn()});
 $('#bauto').onclick=()=>{setBowler(m,aiBowler(m));closeOv();upd();fn()}}
function roll(shot: any,fast?: any){if(busy)return;const m: Record<string, any>=S.m;if(!m||m.res||cur(m).done)return;
 needBowlerThen(()=>{const I=cur(m),T=m.t[I.bat],Bw=m.t[I.bowl];let b=I.ball;I.ball=null;if(!b)b=deliver(m,aiDelivery(m));busy=true;
  const sh=b.wd||b.nb?'def':(T.h&&!fast?(shot||'att'):aiShot(m,b));
  const oc: Record<string, any>=resolve(m,sh,curField(m),b);{const [t,c]=resLabel(oc);labelFace(oc.face,t,c)}const ln=fast?'':liveLine(m,oc),call=fast?'':resultCall(oc,ln);let bu='';if(!fast){const bt=T.xi[I.bats[I.st].i];bu=buildUp(m,I,b,bt,sh);const lb=$('#lastb');if(lb)lb.textContent=bu}
  const after=(ev: any)=>{busy=false;if(!ev)return;if(ev.rep)say(`Not out! ${sn(ev.bat)} survives on review!`);if(!fast)animHit(m,oc);fx(ev,fast);upd();if(!fast&&ev.cel&&ev.cel.length)setTimeout(()=>celebrate(ev.cel),700);if(ev.oe&&!cur(m).done&&cur(m)===I){const cont=()=>{I.hold=false;if(S.m!==m)return;if(Bw.h&&!SET.auto&&cur(m).cur==null)needBowlerThen(()=>upd());else upd()};setTimeout(()=>{if(S.m===m&&S.scr==='match'&&!busy&&!$('#ov').classList.contains('on'))overSummary(m,cont);else cont()},fast?500:1400)}
   if(cur(m).done){if(!fast)setTimeout(innBreak,900);else innBreak()}
   if(fast&&autoTask)autoTask()};
  const settle=()=>{if(oc.kind==='out'&&!oc.ro&&!/^b /.test(oc.how||'')&&!fast&&T.h&&(I.rv??2)>0&&!I.done)return drsPrompt(m,oc,after);after(bowlBall(m,oc))};
  if(fast){st.spinN++;rollDie(oc.face,true);setTimeout(settle,320);return}
  st.spinN++;const tb=dieTumble();const t0=Date.now();
  const land=()=>{if(S.m!==m){busy=false;return}if(call)say(call);if(tb)tb.land(oc.face);else rollDie(oc.face,false);setTimeout(()=>{if(S.m===m)settle();else busy=false},tb?560:900)};
  sayWait(bu).then(()=>{const wait=Math.max(0,(SET.voice?700:1100)-(Date.now()-t0));setTimeout(land,wait)})})}
function bowlNow(){const m: Record<string, any>=S.m;if(!m||busy||m.res)return;const I=cur(m);if(I.done||I.ball||I.cur==null)return;const T=m.t[I.bat];
 const b: Record<string, any>=deliver(m,I.sel||aiDelivery(m));I.ball=b;animBall(b);upd();
 if(b.wd||b.nb||!T.h)setTimeout(()=>{if(S.m===m&&cur(m).ball===b)roll(null)},b.wd||b.nb?1200:1500)}
function autoDeliver(m: any){const I=cur(m),T=m.t[I.bat],Bw=m.t[I.bowl];if(m.res||I.done||busy||I.ball||I.hold||!T.h||Bw.h||S.scr!=='match')return;
 if(I.cur==null)setBowler(m,aiBowler(m));const b: Record<string, any>=deliver(m,aiDelivery(m));I.ball=b;setTimeout(()=>animBall(b),60);
 if(b.wd||b.nb)setTimeout(()=>{if(S.m===m&&cur(m).ball===b)roll(null)},1300)}
function spaceAct(){const m: Record<string, any>=S.m;if(!m||m.res)return;const I=cur(m);if(I.done)return;const T=m.t[I.bat],Bw=m.t[I.bowl];if(I.ball&&T.h&&!I.ball.wd&&!I.ball.nb)return roll('att');if(!I.ball&&Bw.h){if(I.cur==null)return needBowlerThen(()=>upd());return bowlNow()}}
function drsPrompt(m: any,oc: any,after: any){const I=cur(m),a=document.querySelector('.arena');if(!a)return after(bowlBall(m,oc));
 SFX.out();const left=I.rv??2,el=document.createElement('div');el.className='drs';
 el.innerHTML=`<div class="drsb" role="dialog" aria-label="DRS review"><h3>Given OUT!</h3><p style="color:var(--ink);margin-bottom:4px">${esc((oc.txt||'').split('!')[0])}!</p><p>Review it? <b id="drsn">10</b>s · ${pl(left,'review')} left</p><div class="drst"><i></i></div><div class="row"><button class="btn gold" id="drsy">Review (DRS)</button><button class="btn" id="drsw">Walk off</button></div></div>`;
 a.appendChild(el);let n=10,gone=false;const nEl: any=el.querySelector('#drsn');
 const iv=setInterval(()=>{n--;if(nEl)nEl.textContent=n;if(n<=0)end(false)},1000);
 const apply=(dr: any)=>{el.remove();if(S.m!==m){busy=false;return}const ev=bowlBall(m,oc,dr);if(S.scr==='match'&&$('#bug'))after(ev);else busy=false};
 function end(rev: any){if(gone)return;gone=true;clearInterval(iv);
  if(!rev)return apply({ok:false});
  const sb=I.bats[I.st],bat=m.t[I.bat].xi[sb.i],bp=m.t[I.bowl].xi[I.cur],ok=rng()<surv(bat,bp);if(!ok)I.rv=left-1;
  const kd=/^lbw/.test(oc.how||'')?'lbw':/^c /.test(oc.how||'')?'c':/^st /.test(oc.how||'')?'st':'b';
  el.querySelector('.drsb')!.classList.add('wide');el.querySelector('.drsb')!.innerHTML=`<p class="muted" style="margin:0 0 4px;font-size:13px">Third umpire is checking the replay…</p>${drsReplay(kd,ok,oc)}<div class="tu" id="tu"></div>`;
  setTimeout(()=>{const tu=el.querySelector('#tu');if(tu){tu.innerHTML=`<span>Third umpire</span><b class="${ok?'no':'yes'}">${ok?'NOT OUT':'OUT'}</b>`;tu.classList.add('on')}},3300);
  setTimeout(()=>apply({ok,rev:true}),5400)}
 (el.querySelector('#drsy') as any).onclick=()=>end(true);(el.querySelector('#drsw') as any).onclick=()=>end(false);
 (el.querySelector('#drsy') as any).focus({preventScroll:true})}
function fx(ev: any,fast: any){const f=$('#flash');if(!f)return;let t='',c='',sub='';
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
 const ar: any=document.querySelector('.arena');if(ar&&(ev.out||ev.runs>=4)){ar.classList.remove('glow','gw','gs','gf');ar.offsetWidth;ar.classList.add('glow','g'+c)}}
let autoTask: any=null;
function autoOver(){if(busy)return;const m=S.m,I=cur(m);const startOv=Math.floor(I.b/6);
 const step=()=>{const J=cur(S.m);if(S.scr!=='match'||J!==I||J.done||S.m!.res||(Math.floor(J.b/6)!==startOv)){autoTask=null;return}roll(null,true)};
 autoTask=step;const f=()=>{autoTask=step;roll(null,true)};f.auto=true;needBowlerThen(f)}
function simInn(){if(busy)return;const m=S.m,I=cur(m);I.ball=null;
 while(!I.done&&!m!.res){if(I.cur==null)setBowler(m,aiBowler(m));autoBall(m)}
 upd();innBreak()}
function innBreak(){const m=S.m;if(!m)return;if(m.res)return showResult();const I=cur(m);if(!I||!I.done)return; // guard: a pending timer may fire after Rematch/New match replaced S.m

 const r=advance(m);
 if(r==='end'){upd();return setTimeout(showResult,400)}
 if(r==='fo'){const p=m!.pend;ov(`<h2>Follow-on?</h2><p>${esc(m!.t[p.team].n)} lead by <b>${p.lead}</b>. ${esc(pname(m!.t[p.team]))}, enforce the follow-on?</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn red" id="fy">Enforce follow-on</button><button class="btn" id="fn">Bat again</button></div>`);
  $('#fy').onclick=()=>{decideFO(m,true);closeOv();brk2()};$('#fn').onclick=()=>{decideFO(m,false);closeOv();brk2()};return}
 brk2()}
function brk2(){const m=S.m,N=cur(m),prev=m!.inns[m!.inns.length-2];say(`${prev.sup?'':'End of the innings. '}${m!.t[prev.bat].n} ${prev.runs} for ${prev.wk}. ${m!.t[N.bat].n} to bat${N.tg?`, needing ${N.tg} to win`:''}.`);
 ov(`<h2>${N.sup?'Super Over!':'Innings break. Chai is served.'}</h2>
 <p>${esc(m!.t[prev.bat].n)} ${prev.runs}/${prev.wk}${prev.dec?' declared':''} (${ovs(prev.b)} ov)</p>
 <p style="font-size:20px"><b>${esc(m!.t[N.bat].n)}</b> to bat${N.tg?` — target <b style="color:var(--gold)">${N.tg}</b>${N.ov?` from ${N.ov*6} balls`:''}`:''}${m!.cfg.test&&!N.tg?` (${ordinal(m!.inns.length)} innings)`:''}</p>
 <button class="btn red" id="nx">Let's go</button>`);$('#nx').onclick=()=>{closeOv();upd()};upd()}
function showResult(){const m=S.m;if(!m||!m.res)return;closeOv();if(!m!.said){m!.said=1;say(`${m!.res.txt}.${m!.res.potm?` Player of the match, ${m!.res.potm.n}.`:''}`)}
 if(!m!.recd){m!.recd=true;afterMatch(m)}
 const w=m!.res.w,W=w!=null?m!.t[w]:null,p=m!.res.potm;
 if(W){SFX.win();burst(160,[W.c1,W.c2,'#fff','#f3c64d'])}
 const ctx=S.ctx;
 ov(`<div style="text-align:center">${W?badge(W,'lg'):''}<h2 style="margin-top:10px">${W?esc(W.n)+' win!':'Honours even'}</h2>
 <p style="font-size:18px">${esc(m!.res.txt)}</p>
 <p class="muted">${esc(m!.t[0].n)} ${esc(scoreStr(m,0))} · ${esc(m!.t[1].n)} ${esc(scoreStr(m,1))}</p>
 ${p?`<div class="panel" style="display:inline-block;margin:6px 0 14px"><div class="muted" style="font-size:12px">Player of the match</div><b style="font-family:var(--disp);font-size:30px">${esc(p.n)}</b><div class="muted">${esc(p.t)} · ${esc(p.d)}</div></div>`:''}
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${ctx==='tour'?`<button class="btn red" id="rb">Back to ${esc(COMPS.find(c=>c.id===S.T!.cid)!.name)}</button>`:`<button class="btn red" id="rr">Rematch</button><button class="btn" id="rn">New match</button>`}<button class="btn" id="rc">Full scorecard</button></div></div>`,true);
 const on=(id: any,f: any)=>{const e=$('#'+id);if(e)e.onclick=f};
 on('rb',()=>{S.m=null;go('hub')});on('rn',()=>{S.m=null;go('quick')});on('rc',()=>showCard(true));
 on('rr',()=>{const o=S.m;const m2: Record<string, any>=mkMatch(Object.assign({},o!.t[0]),Object.assign({},o!.t[1]),Object.assign({},o!.cfg,{pro:SET.pro}));m2.cond=o!.cond;m2.h2h=o!.h2h;m2.live=o!.live;S.m=m2;tossFlow()})}
function showCard(back: any){const m=S.m;let k=m!.inns.length-1;
 const draw=()=>{const I=m!.inns[k],T=m!.t[I.bat],B=m!.t[I.bowl];
  $('#cardb').innerHTML=`<div class="scroll"><table><thead><tr><th>Batter</th><th></th><th class="num">R</th><th class="num">B</th><th class="num">4s</th><th class="num">6s</th></tr></thead><tbody>
  ${I.bats.map((b: any,j: any)=>{const inb=j<I.nx||b.b;return `<tr><td><b>${esc(T.xi[b.i].n)}</b>${T.xi[b.i].c?' (c)':''}${T.xi[b.i].r==='W'?' †':''}</td><td class="muted" style="font-size:13px">${b.out?esc(b.how):inb?'not out':'yet to bat'}</td><td class="num"><b>${inb?b.r:''}</b></td><td class="num">${inb?b.b:''}</td><td class="num">${inb?b.f:''}</td><td class="num">${inb?b.s:''}</td></tr>`}).join('')}
  <tr><td>Extras</td><td class="muted">${I.ext?`wd ${I.ext.wd}, nb ${I.ext.nb}, lb ${I.ext.lb}, b ${I.ext.b}`:''}</td><td class="num">${I.ext?I.ext.wd+I.ext.nb+I.ext.lb+I.ext.b:0}</td><td colspan="3"></td></tr><tr><td><b>Total</b></td><td class="muted">${ovs(I.b)} ov${I.dec?' · declared':''}</td><td class="num"><b>${I.runs}/${I.wk}</b></td><td colspan="3"></td></tr></tbody></table></div>
  ${I.fow.length?`<p class="muted" style="font-size:13px">Fall of wickets: ${esc(I.fow.join(', '))}</p>`:''}
  <div class="scroll"><table><thead><tr><th>Bowler</th><th class="num">O</th><th class="num">R</th><th class="num">W</th><th class="num">Econ</th></tr></thead><tbody>
  ${Object.entries(I.bw).map(([i,f])=>`<tr><td><b>${esc(B.xi[i].n)}</b></td><td class="num">${ovs((f as any).b)}</td><td class="num">${(f as any).r}</td><td class="num">${(f as any).w}</td><td class="num">${(f as any).b?((f as any).r*6/(f as any).b).toFixed(2):'-'}</td></tr>`).join('')}</tbody></table></div>`;
  $('#md').querySelectorAll('[data-k]').forEach((b: any)=>b.classList.toggle('on',+b.dataset.k===k))};
 ov(`<h2>Scorecard</h2><div class="tabs">${m!.inns.map((I: any,i: any)=>`<button class="chip" data-k="${i}">${esc(m!.t[I.bat].s)} ${I.sup?'Super Over':ordinal(m!.inns.slice(0,i+1).filter((x: any)=>x.bat===I.bat&&!x.sup).length)+' inns'}</button>`).join('')}</div><div id="cardb"></div><div style="margin-top:14px"><button class="btn red" id="cclose">${back&&m!.res?'Back to result':'Close'}</button></div>`,true);
 $('#md').querySelectorAll('[data-k]').forEach((b: any)=>b.onclick=()=>{k=+b.dataset.k;draw()});draw();
 $('#cclose').onclick=()=>{if(back&&m!.res)showResult();else closeOv()}}
function openConfirmLeave(dest: any){ov(`<h2>Leave this match?</h2><p class="muted">Your match stays saved here until you start another one.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="lst">Keep playing</button><button class="btn red" id="lgo">Leave</button></div>`);$('#lst').onclick=closeOv;$('#lgo').onclick=()=>{closeOv();go(dest)}}
addEventListener('keydown',e=>{if(S.scr==='match'&&!$('#ov').classList.contains('on')&&S.m&&!S.m.res&&!/INPUT|TEXTAREA/.test(document.activeElement!.tagName)){const k={KeyD:'def',KeyA:'att',KeyL:'loft'}[e.code],I0=cur(S.m);if(k&&S.m.t[I0.bat].h&&I0.ball&&!I0.ball.wd&&!I0.ball.nb){e.preventDefault();roll(k);return}}
if(e.code==='Space'&&S.scr==='match'&&!$('#ov').classList.contains('on')&&!/INPUT|TEXTAREA|BUTTON/.test(document.activeElement!.tagName)){e.preventDefault();spaceAct()}
 if(e.key==='Escape'&&escOv())e.preventDefault()});

export { busy, scrMatch, CI, CS, cb, upd, day, needBowlerThen, roll, bowlNow, autoDeliver, spaceAct, drsPrompt, fx, autoTask, autoOver, simInn, innBreak, brk2, showResult, showCard, openConfirmLeave };
