/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1124, 1129, 1152, 1176, 1183, 1352, 1362 */
import { $, badge, esc } from './core/dom';
import { R } from './core/util';
import { REC, S, SET, saveRec, saveSet } from './state';
import { POOLS } from './data/pools';
import { COMPS, FMTS, FOLLOW_ON } from './data/comps';
import { SPEC, WRIST } from './data/bowling';
import { findTeam, parseXI } from './engine/teams';
import { btype, randCond } from './engine/odds';
import { DIFF } from './engine/ai';
import { startInn } from './engine/match';
import { simToEnd } from './engine/resolve';
import { fxMatch, newTour, nextFx, nrr, recordFx, simFx, standings } from './engine/tournament';
import { SFX } from './audio/sfx';
import { burst } from './ui/confetti';
import { closeOv, ov } from './ui/overlay';
import { app, go } from './ui/router';
import { SMP, ask, lcGet, lcSet, srcLinks, today } from './services/live';
import { preMatch } from './ui/screens/squad';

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

export { scrComps, scrTSetup, scrHub, scrRecords, scrHow, scrPlayers, playerCard };
