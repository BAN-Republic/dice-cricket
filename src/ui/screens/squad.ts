/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1973, 1975, 1980, 1984, 2012 */
import { $, esc } from '../../core/dom';
import { sn } from '../../core/util';
import { REC, S } from '../../state';
import { SPEC } from '../../data/bowling';
import { setCap, squadOf } from '../../engine/teams';
import { btype, condMods, fmtKey } from '../../engine/odds';
import { aiBest, bestXI, fitOf, roleL, specOf, valOf } from '../../engine/selection';
import { formOf, tourOf } from '../../engine/form';
import { ov } from '../overlay';
import { tossFlow } from './toss';
import { condFlow } from './conditions';

function avatar(p: any,T: any){let h=0;for(const ch of p.n)h=(h*31+ch.charCodeAt(0))>>>0;const skin=['#f1c9a5','#e0ac7f','#c68b5e','#a8714a','#8a5a3b','#6e4630'][h%6],c1=T.c1||'#1f5fbf',c2=T.c2||'#ffb612',ini=p.n.split(' ').map((w: any)=>w[0]).join('').slice(0,2).toUpperCase(),cap=p.r==='P';
 return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#163a28"/><path d="M8 66c2-15 12-21 24-21s22 6 24 21z" fill="${c1}"/><path d="M25 45h14l-7 7z" fill="${c2}"/><text x="32" y="61" text-anchor="middle" font-size="8" font-weight="800" fill="#fff" font-family="Inter,sans-serif">${esc(ini)}</text><circle cx="32" cy="29" r="11.5" fill="${skin}"/>${cap?`<path d="M20 26a12 12 0 0 1 24 0z" fill="${c1}"/><rect x="36" y="24" width="12" height="3.2" rx="1.6" fill="${c1}"/><circle cx="32" cy="15.5" r="1.6" fill="${c2}"/>`:`<path d="M19.5 28a12.5 12.5 0 0 1 25 0v1h-25z" fill="${c1}"/><rect x="19" y="27.5" width="26" height="2.6" rx="1.3" fill="${c2}"/><g stroke="#cfd6d2" stroke-width="1.3"><line x1="22" y1="32" x2="42" y2="32"/><line x1="23" y1="35.5" x2="41" y2="35.5"/><line x1="32" y1="30" x2="32" y2="40"/></g>`}${p.r==='W'?`<circle cx="50" cy="50" r="8" fill="${c2}"/><path d="M46 48h8v6a4 4 0 0 1-8 0z" fill="#fff"/>`:''}</svg>`}
function perfLines(m: any,p: any){const fk=fmtKey(m),fl=fk==='test'?'Test':fk==='odi'?'ODI':m.t[0].pool==='intl'?'T20I':'T20',out=[];const f1=(x: any)=>x==null?'–':(+x).toFixed(1).replace(/\.0$/,''),n0=(x: any)=>x==null?'–':Math.round(x).toLocaleString('en-GB');
 const s=p.st;if(s){const b=s.bat||{},w=s.bowl||{};const a=[];if(b.runs!=null||b.avg!=null)a.push(`${n0(b.runs)} runs @ ${f1(b.avg)}${b.sr!=null?', SR '+f1(b.sr):''}`);if(w.wkts)a.push(`${n0(w.wkts)} wkts @ ${f1(w.avg)}${w.econ!=null?', econ '+f1(w.econ):''}`);if(a.length)out.push(`<b>${fl} career</b> ${esc(a.join(' · '))}`)}
 else out.push(`<span class="muted">Built-in ratings. Live career stats load on the conditions screen when web access is available.</span>`);
 const R0=REC.pl&&REC.pl[p.n];if(R0&&R0.m){const a=[`${R0.m} match${R0.m>1?'es':''}`];if(R0.i)a.push(`${R0.r} runs @ ${f1(R0.r/Math.max(1,R0.i-R0.no))}, HS ${R0.hs}${R0.hsno?'*':''}`);if(R0.w)a.push(`${R0.w} wkts`);out.push(`<b>In your games</b> ${esc(a.join(' · '))}`)}
 return out.join('<br>')}
function tourLine(m: any,p: any){const T=tourOf(m),fo=formOf(T,p.n);if(!fo)return `<b>This tournament</b> <span class="muted">No games yet, so ${esc(sn(p.n))} starts on normal confidence.</span>`;
 const R0=fo.R0,f1=(x: any)=>(+x).toFixed(1).replace(/\.0$/,''),a=[`${R0.m} m`];if(R0.i)a.push(`${R0.r} runs @ ${R0.i>R0.no?f1(R0.r/(R0.i-R0.no)):'–'}${!T!.test&&R0.b?', SR '+Math.round(R0.r/R0.b*100):''}`);if(R0.bb)a.push(`${R0.w} wkts${!T!.test?', econ '+f1(R0.rc/R0.bb*6):''}`);
 const cb=Math.round(fo.bat*14),cw=Math.round(fo.bowl*14),eff=[p.r!=='P'&&R0.i?`batting confidence ${cb>=0?'+':''}${cb}`:'',(p.r==='P'||p.r==='A')&&R0.bb?`bowling rhythm ${cw>=0?'+':''}${cw}`:''].filter(Boolean).join(', ');
 return `<b>This tournament</b> ${esc(a.join(' · '))} · last ${R0.rec.slice(0,3).length}: ${esc(fo.last.join(' · '))} · <span class="fit ${fo.cls}">${fo.lab}${eff?` (starts with ${eff})`:''}</span>`}
function squadFlow(ti: any,next: any){const m=S.m,t=m!.t[ti],o=m!.t[1-ti],sq=squadOf(t),TT: Record<string, any>=tourOf(m);if(!t.xi0)t.xi0=t.xi.map((p: any)=>p.n);
 let sel=t.xi.map((p: any)=>p.n),pickI=-1,foc=sel[0],cap=(sq.find((p: any)=>p.c)||{}).n;const B=bestXI(m,ti),bestSet=new Set(B.xi);let note='';
 const by=(n: any)=>sq.find((p: any)=>p.n===n);
 const draw=()=>{const bowl=sel.filter((n: any)=>{const p=by(n);return p.r==='P'||p.r==='A'}).length,kp=sel.some((n: any)=>by(n).r==='W'),capIn=sel.includes(cap);
  const warn=[bowl<5?`only ${bowl} bowlers (you need 5)`:'',kp?'':'no wicketkeeper',capIn?'':'no captain'].filter(Boolean).join(' · ');
  const {P}=condMods(m),fp=by(foc),fit=fp?fitOf(m,fp):0,isBest=sel.length===11&&B.xi.every((n: any)=>sel.includes(n));
  ov(`<div class="sqm"><div class="sqh"><div><h2>${t.h===2?'Player 2: pick your XI':t.h===1&&m!.t.some((x: any)=>x.h===2)?'Player 1: pick your XI':'Pick your XI'}</h2><p class="muted">${esc(t.n)} v ${esc(o.n)} · ${esc(P.l)} · tap a player for their profile, the corner button to pick or drop</p></div>
   <div class="sqc"><b class="${sel.length===11?'ok':'bad'}">${sel.length}/11</b><span class="${warn?'bad':'muted'}">${warn||`${bowl} bowling options · keeper and captain sorted`}</span></div>
   <div class="sqb"><button class="btn ${isBest?'':'gold'}" id="sqbest" title="Best XI for this pitch, weather and opponent">${isBest?'✓ Best XI':'★ Best XI'}</button><button class="btn" id="sqre">Reset</button><button class="btn red" id="sqok" ${sel.length===11?'':'disabled'}>Lock in the XI</button></div></div>
   ${note?`<div class="sqnote">${note}</div>`:''}
   <div class="xi">${Array.from({length:11},(_,i)=>{const p=sel[i]?by(sel[i]):null;return p?`<button class="xs ${pickI===i?'sel':''}" data-x="${i}" title="${esc(p.n)}" aria-label="Batting at ${i+1}: ${esc(p.n)}">${avatar(p,t)}<i>${i+1}</i>${p.n===cap?'<i class="xc">C</i>':''}<span>${esc(sn(p.n))}</span></button>`:`<div class="xs empty"><i>${i+1}</i></div>`}).join('')}</div>
   <div class="sqg">${sq.map((p: any)=>{const i=sel.indexOf(p.n),f=fitOf(m,p);return `<div class="pc ${i>=0?'on':''} ${p.n===foc?'foc':''}" data-f="${esc(p.n)}" role="button" tabindex="0" aria-label="${esc(p.n)} profile"><button class="tg" data-t="${esc(p.n)}" aria-pressed="${i>=0}" aria-label="${i>=0?'Drop':'Pick'} ${esc(p.n)}">${i>=0?i+1:'+'}</button>${p.n===cap?'<i class="cp">C</i>':''}<span class="av ${bestSet.has(p.n)?'best':''}">${avatar(p,t)}${(fo=>fo?`<i class="fmb ${fo.cls}" title="${fo.lab}">${fo.main>=.35?'🔥':fo.main>=.12?'▲':fo.main<=-.12?'▼':'•'}</i>`:'')(formOf(TT,p.n))}</span><b>${esc(sn(p.n))}</b><small class="spc">${esc(specOf(p))}</small>${TT?(fo=>`<small class="lst ${fo?fo.cls:''}">${fo?esc(fo.last.join(' · ')):'No games yet'}</small>`)(formOf(TT,p.n)):''}<span class="rt2"><em>BAT ${p.bat}</em>${p.r==='P'||p.r==='A'?`<em class="${f>=.08?'up':f<=-.04?'dn':''}">BOWL ${p.bowl}${f>=.08?' ▲':f<=-.04?' ▼':''}</em>`:''}</span></div>`}).join('')}</div>
   ${fp?`<div class="sqi"><span class="av ${bestSet.has(fp.n)?'best':''}">${avatar(fp,t)}</span><div class="sqid"><div><b>${esc(fp.n)}</b>${fp.n===cap?' <span class="tagc">Captain</span>':''}${bestSet.has(fp.n)?' <span class="tagb">In the best XI</span>':''}</div>
    <div class="muted">${roleL(fp)}${btype(fp)!=='none'&&fp.r!=='B'&&fp.r!=='W'?' · '+btype(fp):''} · <span class="hi">${esc(specOf(fp))}</span>${SPEC[fp.n]&&SPEC[fp.n].length>1?'<span class="also"> · also '+esc(SPEC[fp.n].slice(1).map((x: any)=>x[1]).join(', '))+'</span>':''}</div>
    <div class="bars"><span>BAT</span><i style="--v:${fp.bat}%"></i><em>${fp.bat}</em><span>BOWL</span><i style="--v:${fp.bowl}%"></i><em>${fp.bowl}</em>${fp.r==='P'||fp.r==='A'?`<span class="fit ${fit>=.08?'up':fit<=-.04?'dn':''}">${fit>=.08?'Loves':fit<=-.04?'Not suited to':'Neutral on'} this ${esc(P.l.toLowerCase())} (${fit>=0?'+':''}${Math.round(fit*100)}%)</span>`:''}</div>
    ${TT?`<div class="pf tf">${tourLine(m,fp)}</div>`:''}<div class="pf">${perfLines(m,fp)}</div></div>
    <div class="sqia"><button class="btn" id="fpick">${sel.includes(fp.n)?'Drop':'Pick'}</button><button class="btn" id="fcap" ${sel.includes(fp.n)&&fp.n!==cap?'':'disabled'}>${fp.n===cap?'Captain':'Make captain'}</button></div></div>`:''}</div>`,true);
  const tog=(n: any)=>{if(sel.includes(n))sel=sel.filter((x: any)=>x!==n);else if(sel.length<11)sel.push(n);pickI=-1;note=''};
  $('#md').querySelectorAll('[data-t]').forEach((b: any)=>b.onclick=(e: any)=>{e.stopPropagation();foc=b.dataset.t;tog(b.dataset.t);draw()});
  $('#md').querySelectorAll('[data-f]').forEach((b: any)=>{b.onclick=()=>{foc=b.dataset.f;draw()};b.onkeydown=(e: any)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();foc=b.dataset.f;draw()}}});
  $('#md').querySelectorAll('[data-x]').forEach((b: any)=>b.onclick=()=>{const i=+b.dataset.x;foc=sel[i];if(pickI<0)pickI=i;else if(pickI===i)pickI=-1;else{[sel[pickI],sel[i]]=[sel[i],sel[pickI]];pickI=-1}draw()});
  const fpk=$('#fpick');if(fpk)fpk.onclick=()=>{tog(foc);draw()};
  const fc=$('#fcap');if(fc)fc.onclick=()=>{cap=foc;note='';draw()};
  $('#sqbest').onclick=()=>{sel=B.xi.slice();pickI=-1;if(!sel.includes(cap))cap=sel.slice().sort((a: any,b: any)=>valOf(m,by(b))-valOf(m,by(a)))[0];note=`<b>Best XI:</b> ${B.why.map(esc).join(' · ')}`;draw()};
  $('#sqre').onclick=()=>{sel=t.xi0.slice();cap=(sq.find((p: any)=>p.c0)||sq.find((p: any)=>p.c)||{}).n;pickI=-1;note='';draw()};
  $('#sqok').onclick=()=>{if(!sel.includes(cap))cap=sel.slice().sort((a: any,b: any)=>valOf(m,by(b))-valOf(m,by(a)))[0];setCap(t,cap);t.xi=sel.map((n: any)=>by(n));if(TT){TT.sel=TT.sel||{};TT.sel[t.id]=sel.slice();TT.cap=TT.cap||{};TT.cap[t.id]=cap}next()}};
 sq.forEach((p: any)=>{if(p.c0==null)p.c0=!!p.c});draw()}

function preMatch(){const m=S.m,hs=[0,1].filter(i=>m!.t[i].h);
 const step=(j: any)=>j<hs.length?squadFlow(hs[j],()=>step(j+1)):tossFlow();
 condFlow(()=>{if(hs.length)aiBest(m);step(0)})}

export { avatar, perfLines, tourLine, squadFlow, preMatch };
