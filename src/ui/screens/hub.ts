/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1152 */
import { $, badge, esc } from '../../core/dom';
import { R } from '../../core/util';
import { S } from '../../state';
import { COMPS } from '../../data/comps';
import { findTeam } from '../../engine/teams';
import { randCond } from '../../engine/odds';
import { startInn } from '../../engine/match';
import { simToEnd } from '../../engine/resolve';
import { fxMatch, nextFx, nrr, recordFx, simFx, standings } from '../../engine/tournament';
import { SFX } from '../../audio/sfx';
import { burst } from '../confetti';
import { closeOv, ov } from '../overlay';
import { app, go } from '../router';
import { preMatch } from './squad';
import { saveTour } from '../../services/tour-save';

function scrHub(){const T=S.T;if(!T)return go('comps');saveTour(T);const c=COMPS.find(x=>x.id===T.cid),nf=nextFx(T);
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

export { scrHub };
