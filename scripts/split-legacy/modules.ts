/**
 * Where each legacy top-level statement goes. Keys are declared names, or `@<line>` for
 * expression statements. Anything not listed lands in src/_rest.ts (shrinks each step).
 * Module order = load order in src/modules.gen.ts.
 */
export const REST = '_rest';

export const MODULES: Record<string, string[]> = {
  // 2.2 core
  'core/dom': ['$', 'esc', 'badge', 'RM'],
  'core/util': ['R', 'pick', 'ovs', 'pl', 'wpick', 'clamp', 'ordinal', 'sn'],
  'core/storage': ['store'],
  state: ['S', 'SET', 'saveSet', 'REC', 'saveRec'],
  // 2.3 data tables
  'data/pools': ['POOLS', 'TESTN', 'RES', 'LRES', 'RETD'],
  'data/comps': ['COMPS', 'FMTS', 'TEST_OVERS', 'FOLLOW_ON'],
  'data/venues': ['VEN', 'HOME', 'PITCH', 'WXE', 'SZ'],
  'data/bowling': ['SPIN', 'WRIST', 'SPEC', 'EXPRESS', '@1914', '@1915', 'POWER'],
  'data/text': ['CM', 'CH4', 'CH6', 'OUTL', 'MOM', 'CALLV', 'LEADV', 'FLV', 'PRON', 'POS'],
  // 2.4 teams (engine/types.ts is hand-written)
  'engine/teams': ['parseXI', 'findTeam', 'teamObj', 'squadOf', 'setCap'],
  // 2.5 conditions + odds, fields, deliveries
  'engine/odds': ['btype', 'homeCode', 'defVenue', 'pitchKey', 'randCond', 'fmtKey', 'condMods', 'odds', 'statFace', 'rateFrom', 'SHOTS', 'faceW', 'outP', 'shotOdds'],
  'engine/fields': ['FIELDS', 'FQ', 'fq', 'inPP', 'fieldOK', 'curField', 'fhLock'],
  'engine/deliveries': ['DLV', 'FAIL', 'dlDef', 'execP', 'dlEff', 'effApply', 'distOf', 'LENS', 'SLENS', 'LINES', 'SPEEDS', 'dlMenu', 'tyName', 'lenMenu', 'fixedLen', 'mph', 'deliver', 'ballEff', 'ballOdds', 'selOdds'],
  // 2.6 AI, selection, form
  'engine/ai': ['aiBowler', 'aiBowler1', 'aiField', 'aiField1', 'aiDelivery', 'aiDelivery1', 'shotW', 'aiShot', 'aiShot1', 'DIFF', 'DF', 'brainOf', 'lamWkt', 'evShot', 'smartShot', 'smartDelivery', 'smartBowler', 'smartField', 'fieldMsg'],
  'engine/selection': ['fmB', 'roleL', 'specOf', 'fitOf', 'valOf', 'avgTop', 'bestXI', 'aiBest'],
  'engine/form': ['recForm', 'tourOf', 'formOf', 'formFor'],
  // 2.7 commentary (pkNR keeps cross-call history: module state, parity-relevant)
  'commentary/highlight': ['hlText', 'hlr', 'unhl'],
  'commentary/pron': ['pron'],
  'commentary/calls': ['resLabel', 'bndText', 'bowledText', 'resultCall', 'buildUp', 'pkNR', 'energize', 'intro', 'liveLine'],
  // 2.8 match lifecycle, per-ball engine, milestones, records
  'engine/match': ['cur', 'mkMatch', 'newInn', 'pitchReport', 'startInn', 'addC', 'maxOvers', 'eligible', 'setBowler', 'cfLab', 'surv', 'totals', 'aiDeclare', 'declare', 'advance', 'decideFO', 'finish', 'scoreStr'],
  'engine/resolve': ['wagonOf', 'resolve', 'bowlBall', 'autoBall', 'simToEnd'],
  'engine/milestones': ['milestones'],
  'engine/records': ['afterMatch', 'recPlayers'],
  // 2.9 tournaments
  'engine/tournament': ['rr', 'newTour', 'nrr', 'standings', 'nextFx', 'recordFx', 'progress', 'addKO', 'onChamp', 'tname', 'fxMatch', 'simFx'],
  // 2.10 audio, confetti/celebrations, overlay, die
  'audio/sfx': ['AC', 'ac', 'tone', 'noise', 'SFX', 'crowdReact'],
  'audio/band': ['BG', 'TR', 'E8', 'TUNE', 'TLEN', 'tNote', 'tDrum', 'tTick', 'bgStart', 'bgStop', 'FAN', 'fanfare', '@678'],
  'audio/voice': ['TTS', '@2017', 'BV', 'bvLoad', '@2024', 'bsay', 'isHot', 'spoken', 'say', 'hush', 'sayWait'],
  'ui/confetti': ['cv', 'parts', 'burst', 'tick', 'celQ', 'celebrate', 'nextCel'],
  'ui/overlay': ['ov', 'closeOv'],
  'ui/die': ['DL', 'flab', 'DIE', 'labelFace', 'ROT', 'spinN', 'faceT', 'rollDie', 'dieTumble', 'KLAB'],
  // 2.11 field + tracking graphics, moments
  'ui/field-svg': ['FP', 'FSET', 'fieldSpots', 'drawField', 'anim', 'animBall', 'animHit', 'wxy', 'rcol', 'drawTrack'],
  'ui/tracking': ['pitchMapSVG', 'wagonSVG', 'wagonSVGflat', 'overSummary', 'drsReplay'],
  'ui/moments': ['momentKind', 'momentSVG', 'showMoment'],
  // 2.12a router, toggles, home, quick, toss
  'ui/router': ['app', 'NAVH', 'setBack', 'goBack', 'go', '@813', '@814', 'render'],
  'ui/toggles': ['TI', 'TGI', 'tgl', 'bindTgl'],
  'ui/screens/home': ['STADIUM', 'HSTAD', 'scrHome', 'oldShow', 'homeTimer'],
  'ui/screens/quick': ['scrQuick'],
  'ui/screens/toss': ['tossFlow', 'pname', 'startMatch'],
  // 2.12b live data (verbatim; Phase 3 splits into api/weather/stats/player), conditions, squad
  'services/live': ['today', 'SITE', 'SMP', '@1264', 'LC', 'lcGet', 'lcSet', 'ask', 'canStats', 'CTRY', 'omWeather', 'siteStats', 'safeUrl', 'srcLinks', 'liveWeather', 'liveStats', 'applyStats'],
  'ui/screens/conditions': ['condFlow'],
  'ui/screens/squad': ['avatar', 'perfLines', 'tourLine', 'squadFlow', 'preMatch'],
  // 2.12c match screen
  'ui/screens/match': ['busy', 'scrMatch', 'CI', 'CS', 'cb', 'upd', 'day', 'needBowlerThen', 'roll', 'bowlNow', 'autoDeliver', 'spaceAct', 'drsPrompt', 'fx', 'autoTask', 'autoOver', 'simInn', 'innBreak', 'brk2', 'showResult', 'showCard', 'openConfirmLeave', '@1119'],
};

/** Legacy boot (window.claude.hot snapshot/ready + start) — replaced by render() in modules.gen.ts. */
export const DROP = ['start', '@2038', '@2039'];
