/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1124 */
import { $, esc } from '../../core/dom';
import { S } from '../../state';
import { COMPS } from '../../data/comps';
import { app, go } from '../router';

/* ---- competitions ---- */
function scrComps(){const g=[['ICC & international',['wc','t20wc','ct','asia']],['Test cricket & series',['wtc','ashes','bgt','bil']],['Franchise leagues',['ipl','bbl','psl','sa20','hun','cpl']]];
 app.innerHTML=(S.T&&S.T.stage!=='done'?`<div class="panel" style="margin-top:8px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><b>In progress:</b> ${esc(COMPS.find(c=>c.id===S.T.cid).name)}<button class="btn red" id="resume" style="margin-left:auto">Resume</button></div>`:'')+
 g.map(([h,ids])=>`<h2 class="sec">${h}</h2><div class="comps">${ids.map(id=>{const c=COMPS.find(x=>x.id===id);return `<button class="comp" style="--c:${c.c}" data-c="${id}"><h3>${esc(c.name)}</h3><div class="meta">${esc(c.meta)}</div>${c.holder?`<div class="hold">Holders: ${esc(c.holder)}</div>`:''}</button>`}).join('')}</div>`).join('');
 app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const c=COMPS.find(x=>x.id===b.dataset.c);S.ts={cid:c.id,mode:'ai',ov:c.test?'T':5,len:c.len||3,mine:[null,null],pair:c.pair?c.pair.slice():[null,null]};go('tsetup')});
 const r=$('#resume');if(r)r.onclick=()=>go('hub')}

export { scrComps };
