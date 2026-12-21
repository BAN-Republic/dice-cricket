/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1352, 1362 */
import { $, esc } from '../../core/dom';
import { REC, S } from '../../state';
import { POOLS } from '../../data/pools';
import { SPEC, WRIST } from '../../data/bowling';
import { findTeam, parseXI } from '../../engine/teams';
import { btype } from '../../engine/odds';
import { closeOv, ov } from '../overlay';
import { app } from '../router';
import { SMP, ask, lcGet, lcSet, srcLinks, today } from '../../services/live';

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

export { scrPlayers, playerCard };
