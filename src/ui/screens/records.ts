/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1176 */
import { $, esc } from '../../core/dom';
import { REC, saveRec } from '../../state';
import { COMPS, HOLDERS_VERIFIED } from '../../data/comps';
import { closeOv, ov } from '../overlay';
import { app } from '../router';

/* ---- records & how ---- */
function scrRecords(){const r=REC,c=(v,l,d)=>`<div class="rc"><span>${l}</span><b>${v}</b><span>${esc(d||'Play a match to set one')}</span></div>`;
 app.innerHTML=`<h2 class="sec" style="margin-top:8px">Your records</h2><p class="muted" style="margin-top:-6px">Saved in this browser, from matches you play (not simulated).</p>
 <div class="rec">${c(r.played,'Matches played',`${r.wins} won · ${r.losses} lost vs AI`)}${c(r.tot?r.tot.v:'—','Highest team total',r.tot&&r.tot.d)}${c(r.bat?r.bat.v:'—','Best individual score',r.bat&&r.bat.d)}${c(r.bowl?`${r.bowl.w}/${r.bowl.r}`:'—','Best bowling',r.bowl&&r.bowl.d)}${c(r.six?r.six.v:'—','Most sixes in an innings',r.six&&r.six.d)}${c(r.trophies.length,'Trophies won','')}</div>
 <h2 class="sec">Trophy cabinet</h2>${r.trophies.length?`<div class="grid">${r.trophies.map(t=>`<div class="fx"><b style="color:var(--gold)">${esc(t.c)}</b><span>${esc(t.t)}</span><span class="muted" style="margin-left:auto">${esc(t.d)}</span></div>`).join('')}</div>`:'<p class="muted">Empty for now. Trophies don\'t win themselves.</p>'}
 <h2 class="sec">Real-world holders</h2><p class="muted" style="margin-top:-4px">Last checked: ${esc(HOLDERS_VERIFIED)}</p><div class="rec">${COMPS.filter(x=>x.holder).map(x=>`<div class="rc"><span>${esc(x.name)}</span><b style="font-size:28px">${esc(x.holder)}</b></div>`).join('')}</div>
 <p style="margin-top:20px"><button class="btn" id="rclr">Reset my records</button></p>`;
 $('#rclr').onclick=()=>{ov(`<h2>Reset records?</h2><p class="muted">This clears your bests and trophy cabinet in this browser.</p><div style="display:flex;gap:10px"><button class="btn" id="cn">Cancel</button><button class="btn red" id="cy">Reset</button></div>`);$('#cn').onclick=closeOv;$('#cy').onclick=()=>{Object.assign(REC,{tot:null,bat:null,bowl:null,six:null,played:0,wins:0,losses:0,trophies:[]});saveRec();closeOv();scrRecords()}}}

export { scrRecords };
