/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1305 */
import { $, esc } from '../../core/dom';
import { S, SET } from '../../state';
import { PITCH, SZ, VEN, WXE } from '../../data/venues';
import { defVenue, pitchKey } from '../../engine/odds';
import { ov } from '../overlay';
import { tossFlow } from './toss';
import { checkHealth, statsAvailable as canStats } from '../../services/health';
import { applyStats, liveStats } from '../../services/stats';
import { srcLinks } from '../sources';
import { liveWeather } from '../../services/weather';

/* ---- conditions screen ---- */
function condFlow(next){const m=S.m;next=next||tossFlow;const hasH=m.t.some(t=>t.h);if(!m.cond)m.cond={v:defVenue(m),pitch:'nat',dn:'day',wx:{condition:'sunny'},wxMode:'live'};const c=m.cond;
 let ac=null,busyW=false,busyS=false,adv=false;
 const draw=()=>{const V=VEN[c.v],pk=pitchKey(c),P=PITCH[pk];
  const grp={};VEN.forEach((v,i)=>{(grp[v[2]]=grp[v[2]]||[]).push(i)});if(!c.cty||!grp[c.cty])c.cty=V[2];
  ov(`<h2>Match conditions</h2><p class="muted" style="margin-top:2px">${esc(m.t[0].n)} v ${esc(m.t[1].n)} · ${esc(m.cfg.label||'')}</p>
  <div class="csum"><div><b>${esc(V[0])}</b><span>${esc(V[1])} · ${esc(P.l)} · ${c.dn==='night'?'Day-night':'Day'} · ${esc((WXE[c.wx.condition]||WXE.sunny).l)}${c.wx.tempC!=null?' '+esc(Math.round(c.wx.tempC))+'°C':''}</span>${busyW||busyS?'<span class="muted">Loading live data…</span>':''}</div>
   <div class="cact"><button class="btn" id="cadv" aria-expanded="${adv}">${adv?'Hide options':'Change'}</button><button class="btn red" id="cgo" ${busyW||busyS?'disabled':''}>${busyW||busyS?'Loading…':hasH?'Next: pick your XI':'Next: the toss'}</button>${busyW||busyS?'<button class="btn" id="cskip">Skip</button>':''}</div></div>
  <div class="cadv" ${adv?'':'hidden'}>
  <div class="lbl">Ground</div><div class="gcty" id="gcty">${Object.keys(grp).map(g=>`<button class="chip ${g===c.cty?'on':''}" data-cty="${esc(g)}">${esc(g)}</button>`).join('')}</div>
  <div class="gcards" id="cv">${(grp[c.cty]||[]).map(i=>{const G=VEN[i],rx={S:17,M:21,L:26}[G[3]];return `<button class="gcard ${i===c.v?'on':''}" data-v="${i}" aria-pressed="${i===c.v}"><svg viewBox="0 0 56 38" aria-hidden="true"><ellipse cx="28" cy="19" rx="${rx}" ry="${rx*.68}" fill="#1b6b44" stroke="rgba(255,255,255,.75)" stroke-width="1.2"/><rect x="26.5" y="13" width="3" height="12" rx="1" fill="#d9c58f"/></svg><b>${esc(G[0])}</b><span>${esc(G[1])}</span><span class="tags"><span class="tag">${SZ[G[3]]}</span><span class="tag">${esc(PITCH[G[4]].l)}</span></span></button>`}).join('')}</div>
  <div class="lbl">Pitch</div><div class="chips">${[['nat',`Natural (${PITCH[V[4]].l})`],...Object.entries(PITCH).map(([k,x])=>[k,x.l])].map(([k,l])=>`<button class="chip ${c.pitch===k?'on':''}" data-p="${k}">${esc(l)}</button>`).join('')}</div>
  <p class="muted" style="font-size:13px;margin:6px 0 0">${esc(P.d)}</p>
  <div class="lbl">Start time</div><div class="chips"><button class="chip ${c.dn==='day'?'on':''}" data-d="day">Day</button><button class="chip ${c.dn==='night'?'on':''}" data-d="night">Day-night (lights${m.cfg.test?', pink ball':', dew later'})</button></div>
  <div class="lbl">Weather</div><div class="chips"><button class="chip ${c.wxMode==='live'?'on':''}" data-w="live">Live in ${esc(V[1])}</button>${Object.entries(WXE).map(([k,x])=>`<button class="chip ${c.wxMode===k?'on':''}" data-w="${k}">${x.l}</button>`).join('')}</div>
  <p id="wxs" style="font-size:14px;margin:8px 0 0">${wxLine()}</p>
  <div class="lbl">Player data</div><p id="sts" style="font-size:14px;margin:0">${stLine()}</p></div>`,true);
  $('#cadv').onclick=()=>{adv=!adv;draw()};
  $('#md').querySelectorAll('[data-cty]').forEach(b=>b.onclick=()=>{c.cty=b.dataset.cty;if(!grp[c.cty].includes(c.v)){c.v=grp[c.cty][0];if(c.wxMode==='live')getW()}draw()});
  $('#md').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;if(v===c.v)return;c.v=v;if(c.wxMode==='live')getW();draw()});
  if(adv)[['#gcty','.chip.on'],['#cv','.gcard.on']].forEach(([w,s])=>{const box=$(w),el=box&&box.querySelector(s);if(el)box.scrollLeft=el.offsetLeft-(box.clientWidth-el.offsetWidth)/2});
  $('#md').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{c.pitch=b.dataset.p;draw()});
  $('#md').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{c.dn=b.dataset.d;draw()});
  $('#md').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{c.wxMode=b.dataset.w;if(c.wxMode==='live')getW();else c.wx={condition:c.wxMode};draw()});
  const sb=$('#stb');if(sb)sb.onclick=getS;
  const sk=$('#cskip');if(sk)sk.onclick=()=>{if(ac)ac.abort();busyW=busyS=false;if(c.wxMode==='live'&&!c.wx.live){c.wxMode='sunny';c.wx={condition:'sunny'}}draw()};
  $('#cgo').onclick=()=>{if(c.dn==='night'&&c.wx.condition==='sunny')c.wx.condition='clear';next()}};
 const wxLine=()=>{if(c.wxMode!=='live')return `<span class="muted">Set manually: ${WXE[c.wxMode].l}</span>`;if(busyW)return `<span class="muted">Checking live weather in ${esc(VEN[c.v][1])}…</span>`;
  const w=c.wx;if(w.live)return `<b>${esc(VEN[c.v][1])} now:</b> ${w.tempC!=null?esc(Math.round(w.tempC))+'°C, ':''}${esc(WXE[w.condition].l)}${w.humidity!=null?`, ${esc(w.humidity)}% humidity`:''}${w.summary?` — ${esc(w.summary)}`:''} <span class="muted" style="font-size:12px">${srcLinks(w.sources)}</span>`;
  return `<span class="muted">${esc(w.err||'Live weather isn\'t available right now.')} Using ${WXE[w.condition].l}.</span>`};
 const stLine=()=>{if(SET.pure)return `<span class="muted">Pure dice is on, so stats don't affect rolls.</span>`;if(busyS)return `<span class="muted">Looking up the latest career stats for both squads${m.cfg.test?'':' and the head-to-head record'}… this can take a minute.</span>`;
  if(m.live)return `<b>Latest stats loaded</b> for ${m.live.n} players (as of ${esc(m.live.asOf)})${m.h2h?` · head-to-head ${esc(m.t[0].s)} ${m.h2h.a}–${m.h2h.b} ${esc(m.t[1].s)} (for information only — it never affects a ball)`:''} <span class="muted" style="font-size:12px">${srcLinks(m.live.src)}</span>`;
  return canStats()?`<span class="muted">${m.stErr?esc(m.stErr)+' ':''}Using built-in ratings.</span> <button class="btn" id="stb" style="min-height:36px;padding:6px 12px">Load latest stats</button>`:`<span class="muted">Using built-in ratings. Live player stats aren't available right now.</span>`};
 async function getW(){busyW=true;ac=ac||new AbortController();draw();
  try{const r=await liveWeather(c.v,ac.signal);c.wx=Object.assign({live:true},r)}catch(e){c.wx={condition:'sunny',err:e&&e.code==='rate_limited'?'Weather lookup is rate-limited right now.':'Couldn\'t get live weather.'}}
  busyW=false;if($('#cv'))draw()}
 async function getS(){if(!canStats()||SET.pure)return;busyS=true;ac=ac||new AbortController();draw();
  try{applyStats(m,await liveStats(m,ac.signal));m.stErr=null}catch(e){m.stErr=e&&e.code==='rate_limited'?'Stats lookup is rate-limited right now.':'Couldn\'t load live stats.'}
  busyS=false;if($('#cv'))draw()}
 draw();
 // wait for the boot-time health check before deciding whether to fetch live stats
 checkHealth().then(()=>{if(!$('#cv')&&!$('#cgo'))return;if(c.wxMode==='live'&&!c.wx.live)getW();if(canStats()&&!m.live&&!SET.pure)getS();else draw()})}

export { condFlow };
