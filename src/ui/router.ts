/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 808, 809, 810, 811, 812, 813, 814, 815 */
import { $ } from '../core/dom';
import { S } from '../state';
import { bgStop } from '../audio/band';
import { hush } from '../audio/voice';
import { closeOv } from './overlay';
import { scrHome } from './screens/home';
import { scrQuick } from './screens/quick';
import { openConfirmLeave, scrMatch } from './screens/match';
import { scrComps } from './screens/comps';
import { scrTSetup } from './screens/tsetup';
import { scrHub } from './screens/hub';
import { saveTour } from '../services/tour-save';

/* ================= SCREENS ================= */
const app=$('#app');
const NAVH: any[]=[];
function setBack(){const b=$('#backb');if(b)b.hidden=S.scr==='home'||!S.scr}
function goBack(){const t=NAVH[NAVH.length-1]||'home';if(S.scr==='match'&&S.m&&!S.m.res&&!S.m.done)openConfirmLeave(t);else go(t)}
function go(s: any){if(NAVH[NAVH.length-1]===s)NAVH.pop();else if(S.scr&&S.scr!==s&&S.scr!=='match'){NAVH.push(S.scr);if(NAVH.length>20)NAVH.shift()}if(s!=='match')document.body.classList.remove('inmatch');if(s!=='match')hush();if(s!=='match')bgStop();S.scr=s;render();scrollTo(0,0)}
document.querySelectorAll('[data-go]').forEach((b: any)=>b.addEventListener('click',()=>{if(S.scr==='match'&&S.m&&!S.m.res&&!S.m.done){openConfirmLeave(b.dataset.go)}else go(b.dataset.go)}));
$('#backb').addEventListener('click',goBack);
// Phase 6.7: rarely used screens are separate chunks, fetched on first visit (and
// prefetched when the browser is idle, so normally they are ready before a click).
const LAZY: Record<string, () => Promise<any>>={
  records:()=>import('./screens/records').then(m=>m.scrRecords),
  players:()=>import('./screens/players').then(m=>m.scrPlayers),
  how:()=>import('./screens/how').then(m=>m.scrHow),
};
const LOADED: Record<string, any>={};
const loadScreen=(k: string)=>LAZY[k]().then(f=>(LOADED[k]=f));
function lazy(k: string){return LOADED[k]||(()=>{app.innerHTML='<p class="muted" role="status">Loading…</p>';
 loadScreen(k).then(()=>{if(S.scr===k)render()},()=>{if(S.scr===k)app.innerHTML='<div class="panel" role="alert"><p>This page couldn\'t load. Check your connection and try again.</p><button class="btn red" id="lzretry">Try again</button></div>';const b=$('#lzretry');if(b)b.onclick=render})})}
function prefetchScreens(){for(const k in LAZY)loadScreen(k).catch(()=>{})}
function render(){closeOv();setBack();(({home:scrHome,quick:scrQuick,comps:scrComps,tsetup:scrTSetup,hub:scrHub,match:scrMatch,records:lazy('records'),players:lazy('players'),how:lazy('how')} as Record<string, any>)[S.scr]||scrHome)();saveTour(S.T)}

export { app, NAVH, setBack, goBack, go, render, prefetchScreens };
