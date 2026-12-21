/**
 * Engine entry points used outside the UI — notably by the parity suite
 * (tests/parity/parity.test.ts), which drives whole matches and tournaments
 * through exactly this surface. Keep it free of DOM-touching imports.
 */
export { POOLS } from '../data/pools';
export { COMPS } from '../data/comps';
export { teamObj } from './teams';
export { randCond } from './odds';
export { aiBest } from './selection';
export { mkMatch, startInn, scoreStr } from './match';
export { simToEnd } from './resolve';
export { newTour, simFx, nextFx } from './tournament';
