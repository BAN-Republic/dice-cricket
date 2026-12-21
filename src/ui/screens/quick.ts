/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 877 */
import { $, badge, esc } from '../../core/dom';
import { pick } from '../../core/util';
import { S, SET, saveSet } from '../../state';
import { POOLS } from '../../data/pools';
import { FMTS } from '../../data/comps';
import { findTeam, teamObj } from '../../engine/teams';
import { DIFF } from '../../engine/ai';
import { mkMatch } from '../../engine/match';
import { app } from '../router';
import { preMatch } from '../../_rest';

/* ---- quick match ---- */
function scrQuick(){const q=S.q,teams=POOLS[q.pool].teams.filter(t=>q.fmt!=='T'||q.pool!=='intl'||t[5]||true);
 const testOk=q.pool==='intl';if(q.fmt==='T'&&!testOk)q.fmt=5;
 const sl=(id,n)=>{if(!id)return `<span class="bd" style="--a:#24402f;--b:#24402f">?</span><div><b>${n===1?(q.mode==='ai'?'Your team':'Player 1'):(q.mode==='ai'?'AI opponent':'Player 2')}</b><div class="muted" style="font-size:13px">Tap a team above</div></div>`;const t=findTeam(q.pool,id);return `${badge(t)}<div><b>${esc(t[1])}</b><div class="muted" style="font-size:13px">${n===1?(q.mode==='ai'?'You':'Player 1'):(q.mode==='ai'?'Computer':'Player 2')}</div></div>`};
 const tsc=(app.querySelector('.qk .teams')||{}).scrollTop||0;
 const tcol=id=>{if(!id)return '';const t=findTeam(q.pool,id);return `--a:${t[2]};--b:${t[3]}`};
 app.innerHTML=`<section class="qk"><h2 class="sec">Pick your battle</h2>
 <div class="qset"><label class="qsel"><span>Players</span><select data-q="mode"><option value="ai" ${q.mode==='ai'?'selected':''}>1 Player vs AI</option><option value="2p" ${q.mode==='2p'?'selected':''}>2 Players</option></select></label><label class="qsel"><span>Difficulty</span><select data-q="df">${Object.entries(DIFF).map(([k,d])=>`<option value="${k}" ${SET.diff===k?'selected':''}>${esc(d.l)}</option>`).join('')}</select></label>
 <label class="qsel"><span>Format</span><select data-q="fmt">${FMTS.map(f=>`<option value="${f.k}" ${q.fmt===f.k?'selected':''} ${f.k==='T'&&!testOk?'disabled':''}>${esc(f.l)}${f.k==='T'&&!testOk?' (internationals only)':''}</option>`).join('')}</select></label>
 <label class="qsel"><span>Squads</span><select data-q="pool">${Object.entries(POOLS).map(([k,p])=>`<option value="${k}" ${q.pool===k?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label></div>
 <div class="qtl">${q.t1?'Now pick the opponent':'Pick your team'}</div>
 <div class="teams">${teams.map(t=>`<button class="tcard ${q.t1===t[0]?'s1':q.t2===t[0]?'s2':''}" data-id="${t[0]}" style="--a:${t[2]};--b:${t[3]}">${q.t1===t[0]?'<span class="pk">'+(q.mode==='ai'?'You':'P1')+'</span>':q.t2===t[0]?'<span class="pk">'+(q.mode==='ai'?'AI':'P2')+'</span>':''}${badge(t)}<span>${esc(t[1])}</span></button>`).join('')}</div>
 <div class="qbar"><div class="vs"><div class="slot${q.t1?' on':''}" style="${tcol(q.t1)}">${sl(q.t1,1)}</div><b class="v">VS</b><div class="slot r${q.t2?' on':''}" style="${tcol(q.t2)}">${sl(q.t2,2)}</div></div><div class="qbtn"><button class="btn red" id="qs" ${q.t1&&q.t2?'':'disabled'}>Next</button><button class="btn" id="qr">Surprise me</button></div></div></section>`;
 {const k=app.querySelector('.qk');k.style.setProperty('--qt',(k.getBoundingClientRect().top+scrollY)+'px');const tl=k.querySelector('.teams');if(tl)tl.scrollTop=tsc}
 app.querySelectorAll('select[data-q]').forEach(s=>s.onchange=()=>{const v=s.value,k=s.dataset.q;if(k==='mode')q.mode=v;else if(k==='df'){SET.diff=v;saveSet()}else if(k==='fmt')q.fmt=v==='T'?'T':+v;else{q.pool=v;q.t1=q.t2=null}scrQuick()});app.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{SET.diff=b.dataset.df;saveSet();scrQuick()});
 app.querySelectorAll('[data-fmt]').forEach(b=>b.onclick=()=>{if(b.disabled)return;q.fmt=b.dataset.fmt==='T'?'T':+b.dataset.fmt;scrQuick()});
 app.querySelectorAll('[data-pool]').forEach(b=>b.onclick=()=>{q.pool=b.dataset.pool;q.t1=q.t2=null;scrQuick()});
 const paint=()=>{app.querySelectorAll('.tcard[data-id]').forEach(c=>{const id=c.dataset.id,a=q.t1===id,b2=q.t2===id;c.classList.toggle('s1',a);c.classList.toggle('s2',b2);const p=c.querySelector('.pk');if(p)p.remove();if(a||b2)c.insertAdjacentHTML('afterbegin',`<span class="pk">${a?(q.mode==='ai'?'You':'P1'):(q.mode==='ai'?'AI':'P2')}</span>`)});
  const tl=app.querySelector('.qtl');if(tl)tl.textContent=q.t1&&q.t2?'Ready. Tap Next':q.t1?'Now pick the opponent':'Pick your team';
  const vs=app.querySelector('.qbar .vs');if(vs)vs.innerHTML=`<div class="slot${q.t1?' on':''}" style="${tcol(q.t1)}">${sl(q.t1,1)}</div><b class="v">VS</b><div class="slot r${q.t2?' on':''}" style="${tcol(q.t2)}">${sl(q.t2,2)}</div>`;
  $('#qs').disabled=!(q.t1&&q.t2)};
 app.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const id=b.dataset.id;if(q.t1===id)q.t1=null;else if(q.t2===id)q.t2=null;else if(!q.t1)q.t1=id;else q.t2=id;paint()});
 $('#qr').onclick=()=>{const ids=POOLS[q.pool].teams.map(t=>t[0]);q.t1=pick(ids);do{q.t2=pick(ids)}while(q.t2===q.t1);paint()};
 $('#qs').onclick=()=>{const test=q.fmt==='T',xk=test?'test':'t20';
  const m=mkMatch(teamObj(q.pool,q.t1,xk,1),teamObj(q.pool,q.t2,xk,q.mode==='2p'?2:0),{ov:test?null:q.fmt,test,pro:SET.pro,diff:SET.diff,label:test?'Test match':`${q.fmt}-over match`});
  S.m=m;S.ctx='quick';preMatch()}}

export { scrQuick };
