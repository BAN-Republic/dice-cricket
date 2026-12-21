/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1680 */
import { PRON } from '../data/text';

function pron(t){return t.replace(/\bhat[- ]?tricks?\b/gi,w=>/s$/i.test(w)?'hattricks':'hattrick').replace(/\b[A-Z][a-z]+\b/g,w=>PRON[w]||w).replace(/km\/h/g,'kilometres per hour').replace(/\bODI\b/g,'O D I').replace(/\bT20I?\b/g,'T twenty').replace(/\b(\d+)\*/g,'$1 not out')}

export { pron };
