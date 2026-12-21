/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1226, 1261, 1263, 1264, 1265, 1266, 1267, 1268, 1269, 1271, 1272, 1281, 1283, 1284, 1285, 1289, 1299 */
import { esc } from '../core/dom';
import { store } from '../core/storage';
import { VEN, WXE } from '../data/venues';
import { squadOf } from '../engine/teams';
import { fmtKey, rateFrom } from '../engine/odds';

const today=()=>new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});

/* ---- live data via Claude + web search ---- */
/* ================= WEBSITE SETTINGS =================
   Hosting this file on your own website? Paste the address of your stats helper below
   (see SETUP.md). Leave it empty to use built-in ratings. Live weather needs nothing:
   outside Claude it comes from Open-Meteo automatically. */
const SITE={statsUrl:''};
/* ==================================================== */
let SMP=null,SMPws=false;
try{const u=window.claude&&window.claude.use&&window.claude.use('sample');if(u&&u.then)u.then(async s=>{SMP=s;if(s){try{SMPws=!!(await s.limits()).webSearch}catch(e){}}}).catch(()=>{})}catch(e){}
const LC=store.get('dc_live',{});
const lcGet=(k,h)=>{const e=LC[k];return e&&Date.now()-e.t<h*3600e3?e.v:null};
function lcSet(k,v){LC[k]={t:Date.now(),v};const ks=Object.keys(LC);while(ks.length>80)delete LC[ks.shift()];store.set('dc_live',LC)}
async function ask(prompt,sig){if(!SMP)throw {code:'none'};return await SMP.json(prompt,{webSearch:SMPws,modelTier:'default',signal:sig})}
const canStats=()=>!!(SMP||SITE.statsUrl);
/* outside Claude: weather from Open-Meteo (free, no key) */
const CTRY={'England':'United Kingdom','Wales':'United Kingdom','Scotland':'United Kingdom','UAE':'United Arab Emirates','USA':'United States','West Indies':''};
async function omWeather(V,sig){const g=await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(V[1])}&count=10&language=en&format=json`,{signal:sig})).json();
 const want=CTRY[V[2]]??V[2],R0=(g.results||[]),hit=R0.find(x=>want&&x.country===want)||R0.find(x=>!want&&/Antigua|Barbados|Jamaica|Trinidad|Guyana|Grenada|Saint|St\.|Dominica/.test(x.country||''))||R0[0];
 if(!hit)throw {code:'bad'};
 const w=await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${hit.latitude}&longitude=${hit.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,cloud_cover,wind_speed_10m,is_day,precipitation&timezone=auto`,{signal:sig})).json(),c=w.current;if(!c)throw {code:'bad'};
 const code=c.weather_code,rain=c.precipitation>0||(code>=51&&code<=67)||(code>=80&&code<=99),t=c.temperature_2m,h=c.relative_humidity_2m;
 const cond=rain?'rain':c.cloud_cover>=85?'overcast':c.cloud_cover>=55?'cloudy':t>=28&&h>70?'humid':c.is_day?'sunny':'clear';
 const sum={rain:'Rain about',overcast:'Heavy cloud cover',cloudy:'Partly cloudy',humid:'Hot and sticky',sunny:'Bright and sunny',clear:'Clear night'}[cond];
 return {tempC:t,condition:cond,humidity:h,windKph:c.wind_speed_10m,summary:sum,localTime:String(c.time||'').slice(11,16),sources:[{title:'Open-Meteo',url:'https://open-meteo.com/'}]}}
/* outside Claude: team and player stats from your own helper (SETUP.md) */
async function siteStats(req,sig){const r=await fetch(SITE.statsUrl,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(req),signal:sig});
 if(r.status===429)throw {code:'rate_limited'};if(!r.ok)throw {code:'bad'};return await r.json()}
const safeUrl=u=>typeof u==='string'&&/^https:\/\//.test(u)?u:null;
const srcLinks=s=>(Array.isArray(s)?s:[]).map(x=>x&&safeUrl(x.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title||'source')}</a>`:'').filter(Boolean).slice(0,4).join(' · ');
async function liveWeather(v,sig){const V=VEN[v],k='wx:'+V[1];const c=lcGet(k,1);if(c)return c;
 if(!SMP){const r=await omWeather(V,sig);lcSet(k,r);return r}
 const r=await ask(`Use web search to find the CURRENT weather right now in ${V[1]}, ${V[2]} (today is ${today()}). Reply with JSON only, no prose: {"tempC":number,"condition":"sunny"|"clear"|"cloudy"|"overcast"|"humid"|"rain","humidity":number,"windKph":number,"summary":"under 12 words","localTime":"HH:MM","sources":[{"title":"","url":""}]}. Choose "humid" when hot with humidity above 70%, "clear" for a fine night, "rain" for any rain or drizzle.`,sig);
 if(!r||!WXE[r.condition])throw {code:'bad'};lcSet(k,r);return r}
async function liveStats(m,sig){const fk=fmtKey(m),fl=fk==='test'?'Test':fk==='odi'?'ODI':m.t[0].pool==='intl'?'T20I':'T20 (all T20 matches, career)';
 const k=`st4:${fk}:${m.t[0].id}${m.t[0].h?'s':''}:${m.t[1].id}${m.t[1].h?'s':''}:${m.t[0].pool}`;const c=lcGet(k,24);if(c)return c;
 const names=t=>(t.h?squadOf(t):t.xi).map(p=>p.n).join('; ');
 if(!SMP){const L=t=>(t.h?squadOf(t):t.xi).map(p=>p.n);const r=await siteStats({format:fl,teamA:m.t[0].n,teamB:m.t[1].n,playersA:L(m.t[0]),playersB:L(m.t[1])},sig);
  if(!r||!Array.isArray(r.players))throw {code:'bad'};lcSet(k,r);return r}
 const r=await ask(`You are a cricket statistician. Use web search for the latest figures (today is ${today()}). Give each listed player's ${fl} career statistics, and the ${fl} head-to-head record between ${m.t[0].n} and ${m.t[1].n}.
${m.t[0].n}: ${names(m.t[0])}
${m.t[1].n}: ${names(m.t[1])}
Reply with JSON only, no prose: {"asOf":"date","players":[{"name":"exactly as listed","type":"pace"|"spin"|"none","bat":{"inns":number,"runs":number,"avg":number,"sr":number},"bowl":{"wkts":number,"avg":number,"econ":number}}],"h2h":{"matches":number,"aWins":number,"bWins":number}|null,"sources":[{"title":"","url":""}]}. "type" is the player's bowling type. aWins = ${m.t[0].n} wins. Use null for any number you cannot find; never invent figures.`,sig);
 if(!r||!Array.isArray(r.players))throw {code:'bad'};lcSet(k,r);return r}
function applyStats(m,r){const fk=fmtKey(m),by={};r.players.forEach(x=>{if(x&&x.name)by[String(x.name).toLowerCase()]=x});let n=0;
 m.t.forEach(t=>(t.h?squadOf(t):t.xi).forEach(p=>{const s=by[p.n.toLowerCase()];if(s){rateFrom(p,s,fk);n++}}));
 if(r.h2h&&r.h2h.aWins!=null&&r.h2h.bWins!=null)m.h2h={a:+r.h2h.aWins||0,b:+r.h2h.bWins||0,n:+r.h2h.matches||0};
 m.live={asOf:r.asOf||today(),n,src:r.sources||[]};return n}

export { today, SITE, SMP, SMPws, LC, lcGet, lcSet, ask, canStats, CTRY, omWeather, siteStats, safeUrl, srcLinks, liveWeather, liveStats, applyStats };
