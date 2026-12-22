/**
 * Boot.
 *
 * 0. Error handling (Phase 6.6), before anything else can throw.
 * 1. Styles, in the legacy cascade order.
 * 2. Every game module, in the order the Phase 2 splitter verified: modules with
 *    load-time side effects (event listeners, canvas lookup, voice setup) and
 *    load-time reads (e.g. COMPS reading TESTN) must keep this order.
 * 3. Start the /api/health check (non-blocking), then render() — what legacy start()
 *    did outside the Claude runtime.
 * 4. Register the service worker (production builds only).
 */
import './ui/errors-install';
import './styles/00-fonts.css';
import './styles/01-base.css';
import './styles/02-header.css';
import './styles/03-home.css';
import './styles/04-match.css';
import './styles/05-match-minimal.css';
import './styles/06-overlays.css';
import './styles/07-setup.css';
import './styles/08-errors.css';

import './core/dom';
import './core/util';
import './core/storage';
import './state';
import './data/pools';
import './data/comps';
import './data/venues';
import './data/bowling';
import './data/text';
import './engine/teams';
import './engine/odds';
import './engine/fields';
import './engine/deliveries';
import './engine/ai';
import './engine/selection';
import './engine/form';
import './commentary/highlight';
import './commentary/pron';
import './commentary/calls';
import './engine/match';
import './engine/resolve';
import './engine/milestones';
import './engine/records';
import './engine/tournament';
import './audio/sfx';
import './audio/band';
import './audio/voice';
import './ui/confetti';
import './ui/overlay';
import './ui/die';
import './ui/field-svg';
import './ui/tracking';
import './ui/router';
import './ui/toggles';
import './ui/screens/home';
import './ui/screens/quick';
import './ui/screens/toss';
import './ui/screens/conditions';
import './ui/screens/squad';
import './ui/screens/match';
import './ui/screens/comps';
import './ui/screens/tsetup';
import './ui/screens/hub';
import { prefetchScreens, render } from './ui/router';
import { checkHealth } from './services/health';
import { loadTour } from './services/tour-save';
import { S } from './state';
import { registerSW } from './services/sw-register';
import { safeBoot } from './ui/errors';

// Ask once whether live stats are available; the game never waits on the answer.
void checkHealth();
// Phase 5.3: carry an unfinished tournament over a refresh (Competitions shows Resume).
S.T = loadTour();
safeBoot(render);
// Phase 6.4: offline app shell (after first paint, so it never slows the first load).
registerSW();
// Phase 6.7: fetch the on-demand screens (Players, Records, How to play) once idle.
(window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1500)))(() => prefetchScreens());
