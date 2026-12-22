/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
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
import { scrRecords } from './screens/records';
import { scrPlayers } from './screens/players';
import { scrHow } from './screens/how';
import { saveTour } from '../services/tour-save';

/* ================= SCREENS ================= */
const app=$('#app');
let NAVH=[];
function setBack(){const b=$('#backb');if(b)b.hidden=S.scr==='home'||!S.scr}
function goBack(){const t=NAVH[NAVH.length-1]||'home';if(S.scr==='match'&&S.m&&!S.m.res&&!S.m.done)openConfirmLeave(t);else go(t)}
function go(s){if(NAVH[NAVH.length-1]===s)NAVH.pop();else if(S.scr&&S.scr!==s&&S.scr!=='match'){NAVH.push(S.scr);if(NAVH.length>20)NAVH.shift()}if(s!=='match')document.body.classList.remove('inmatch');if(s!=='match')hush();if(s!=='match')bgStop();S.scr=s;render();scrollTo(0,0)}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{if(S.scr==='match'&&S.m&&!S.m.res&&!S.m.done){openConfirmLeave(b.dataset.go)}else go(b.dataset.go)}));
$('#backb').addEventListener('click',goBack);
function render(){closeOv();setBack();({home:scrHome,quick:scrQuick,comps:scrComps,tsetup:scrTSetup,hub:scrHub,match:scrMatch,records:scrRecords,players:scrPlayers,how:scrHow}[S.scr]||scrHome)();saveTour(S.T)}

export { app, NAVH, setBack, goBack, go, render };
