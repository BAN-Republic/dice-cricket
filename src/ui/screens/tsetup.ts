/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1129 */
import { $, badge, esc } from '../../core/dom';
import { S, SET, saveSet } from '../../state';
import { POOLS } from '../../data/pools';
import { COMPS, FMTS } from '../../data/comps';
import { findTeam } from '../../engine/teams';
import { DIFF } from '../../engine/ai';
import { newTour } from '../../engine/tournament';
import { app, go } from '../router';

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

export { scrTSetup };
