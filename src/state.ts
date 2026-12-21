/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 624, 625, 626, 627, 628 */
import { store } from './core/storage';

/** Shared mutable state that several modules reassign (legacy top-level `let`s). */
export const st: any = {
  spinN: 0, // legacy line 873
};

/* ================= STATE ================= */
let S={scr:'home',q:{mode:'ai',fmt:5,pool:'intl',t1:null,t2:null},m:null,T:null,ts:null};
const SET=Object.assign({pro:false,snd:true,auto:false,band:true,pure:false,voice:false,osum:true,diff:'med'},store.get('dc_set',{}));
const saveSet=()=>store.set('dc_set',SET);
const REC=Object.assign({tot:null,bat:null,bowl:null,six:null,played:0,wins:0,losses:0,trophies:[]},store.get('dc_rec',{}));
const saveRec=()=>store.set('dc_rec',REC);

export { S, SET, saveSet, REC, saveRec };
