/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 624, 625, 626, 627, 628 */
import { store } from './core/storage';

/** Shared mutable state that several modules reassign (legacy top-level `let`s). */
export const st: any = {
  spinN: 0, // legacy line 873
};

/* ================= STATE ================= */
const S: Record<string, any>={scr:'home',q:{mode:'ai',fmt:5,pool:'intl',t1:null,t2:null},m:null,T:null,ts:null};
const SET: Record<string, any>=Object.assign({pro:false,snd:true,auto:false,band:true,pure:false,voice:false,osum:true,diff:'med'},store.obj('dc_set'));
const saveSet=()=>store.set('dc_set',SET);
const REC: Record<string, any>=Object.assign({tot:null,bat:null,bowl:null,six:null,played:0,wins:0,losses:0,trophies:[]},store.obj('dc_rec'));
fixRec(REC);
const saveRec=()=>store.set('dc_rec',REC);

/** Phase 6.6: a hand-edited or half-written `dc_rec` must not stop the game loading.
 * Fields of the wrong type fall back to their empty value; good data is untouched. */
function fixRec(r: Record<string, any>){
  const isObj=(v: any)=>!!v&&typeof v==='object'&&!Array.isArray(v);
  for(const k of ['played','wins','losses'])if(!Number.isFinite(r[k]))r[k]=0;
  if(!Array.isArray(r.trophies))r.trophies=[];
  for(const k of ['tot','bat','bowl','six'])if(r[k]!=null&&!isObj(r[k]))r[k]=null;
  if(r.pl!=null&&!isObj(r.pl))delete r.pl;
}

export { S, SET, saveSet, REC, saveRec, fixRec };
