/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1226, 1261, 1263, 1264, 1265, 1266, 1267, 1268, 1269, 1271, 1272, 1281, 1283, 1284, 1285, 1289, 1299 */


/* ---- live data via Claude + web search ---- */
/* ================= WEBSITE SETTINGS =================
   Hosting this file on your own website? Paste the address of your stats helper below
   (see SETUP.md). Leave it empty to use built-in ratings. Live weather needs nothing:
   outside Claude it comes from Open-Meteo automatically. */
const SITE={statsUrl:''};
/* ==================================================== */
let SMP=null,SMPws=false;
try{const u=window.claude&&window.claude.use&&window.claude.use('sample');if(u&&u.then)u.then(async s=>{SMP=s;if(s){try{SMPws=!!(await s.limits()).webSearch}catch(e){}}}).catch(()=>{})}catch(e){}
async function ask(prompt,sig){if(!SMP)throw {code:'none'};return await SMP.json(prompt,{webSearch:SMPws,modelTier:'default',signal:sig})}
const canStats=()=>!!(SMP||SITE.statsUrl);
export { SITE, SMP, SMPws, ask, canStats };
