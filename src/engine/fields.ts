/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1384, 1388, 1389, 1390, 1391, 1398, 1399 */
import { aiField, brainOf, fieldMsg } from './ai';
import { addC, cur } from '../_rest';

const FIELDS={att:{l:'Attacking',d:'Slips, gully & close catchers; gaps in the ring',o13:1.6,o4:1.2,o6:.85,cut4:0,gap1:.2,dot1:0},
 bal:{l:'Balanced',d:'Standard ring with a couple of men out',o13:1,o4:1,o6:1,cut4:.1,gap1:.05,dot1:.1},
 def:{l:'Defensive',d:'Sweepers on the rope, singles given away',o13:.7,o4:.9,o6:1.25,cut4:.35,gap1:0,dot1:.3}};
// fielding quality (game rating; higher = fewer drops and misfields)
const FQ={AUS:88,SA:88,NZ:87,ENG:84,IND:84,AFG:79,SL:77,WI:76,PAK:75,BAN:75,IRE:78,ZIM:74,NED:78,SCO:77,USA:74,NEP:76,UAE:72,OMA:72,HK:70};
const fq=T=>80;
 // every side fields to the same standard: no team bias
function inPP(m){const I=cur(m);if(m.cfg.test)return false;const pp=I.sup?1:Math.max(1,Math.round(I.ov*.3));return Math.floor(I.b/6)<pp}
function fieldOK(m,f){return f!=='def'||!inPP(m)}
function curField(m){const I=cur(m),B=m.t[I.bowl];let f;if(B.h)f=(m.fld&&m.fld[I.bowl])||'bal';else{const o=Math.floor(I.b/6)+':'+I.st;if(I.afo!==o){const nf=aiField(m);if(I.af&&nf!==I.af&&brainOf(m)>=2)addC(m,fieldMsg(m,nf),'x');I.af=nf;I.afo=o}f=I.af}if(!fieldOK(m,f))f='bal';if(fhLock(m))return I.fhF;return f}
function fhLock(m){const I=cur(m);return !!(I&&I.fh&&I.fhF&&I.bats[I.st]&&I.bats[I.st].i===I.fhSt)}

export { FIELDS, FQ, fq, inPP, fieldOK, curField, fhLock };
