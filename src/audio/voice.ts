/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1739, 2017, 2017, 2019, 2020, 2024, 2025, 2030, 2031, 2032, 2035 */
import { SET } from '../state';
import { unhl } from '../commentary/highlight';
import { pron } from '../commentary/pron';

/* ---- die tumbles while the commentator builds up, then lands on the call ---- */
function sayWait(x){return new Promise(res=>{if(!SET.voice||!x)return res();const t=spoken(x).slice(0,280),est=Math.min(4200,Math.max(700,t.split(/\s+/).length*300+250));let ended=false,floor=false;
 const fin=()=>{if(ended&&floor){res();ended=floor=null}};setTimeout(()=>{floor=true;fin()},est*.8);setTimeout(()=>{ended=true;floor=true;fin()},est*1.7+700);
 if(TTS){try{TTS.stop()}catch(e){}TTS.speak(t,{voice:'rounded',rate:1.08,language:'en'}).then(()=>{ended=true;fin()},e=>{if(e&&e.code==='not_granted')TTS=null;ended=true;fin()});return}
 bsay(t,false,()=>{ended=true;fin()})})}

/* ---- voice commentary ---- */
let TTS=null;
try{const u=window.claude&&window.claude.use&&window.claude.use('tts');if(u&&u.then)u.then(t=>{TTS=t}).catch(()=>{})}catch(e){}
/* ---- browser voice: used when the game runs outside Claude (a downloaded copy) ---- */
const BV={v:null,list:[]};
function bvLoad(){try{const sp=window.speechSynthesis;if(!sp)return;BV.list=sp.getVoices().filter(v=>/^en/i.test(v.lang));
 const want=SET.vname&&BV.list.find(v=>v.name===SET.vname);if(want){BV.v=want;return}
 const pref=[/Ryan.*Natural|Thomas.*Natural|William.*Natural|Prabhat.*Natural|Natural.*en-(GB|AU|IN)/i,/Google UK English Male/i,/^Daniel|^Arthur|^Oliver|^Rishi|^Lee\b/i,/Natural/i,/Google UK English/i,/en-GB/i];
 for(const r of pref){const v=BV.list.find(v=>r.test(v.name)||r.test(v.name+' '+v.lang));if(v){BV.v=v;return}}BV.v=BV.list.find(v=>/en-GB/i.test(v.lang))||BV.list[0]||null}catch(e){}}
try{if(window.speechSynthesis){bvLoad();speechSynthesis.onvoiceschanged=bvLoad}}catch(e){}
function bsay(t,hot,done){try{const sp=window.speechSynthesis;if(!sp){done&&done();return}if(!BV.v)bvLoad();
 const u=new SpeechSynthesisUtterance(t);if(BV.v){u.voice=BV.v;u.lang=BV.v.lang}else u.lang='en-GB';
 // match the in-app commentator: brisk, and lifted for the big moments
 u.rate=hot?1.18:1.04;u.pitch=hot?1.12:1;u.volume=1;if(done){u.onend=u.onerror=()=>done()}
 const busyNow=sp.speaking||sp.pending;sp.cancel();if(busyNow)setTimeout(()=>sp.speak(u),70);else sp.speak(u)}catch(e){done&&done()}}
const isHot=x=>/SIX|FOUR|GONE|GOT HIM|HUGE|MASSIVE|BOWLED|CAUGHT|DROPPED|STUMPED|RUN OUT|LBW|What a|Shot!|Glorious|strikes!|Look at that|you beauty|out of here|big hit|He's out|dropped it|electric|Not out/i.test(x);
function spoken(x){return pron(unhl(String(x))).replace(/^\d+\.\d\s+/,'').replace(/\s*\[([^\]]+)\]/g,(x,y)=>', '+y.replace(' · ',', ')+',').replace(/†/g,'').replace(/\bc & b\b/g,'caught and bowled').replace(/\blbw\b|\bLBW\b/g,'L B W').replace(/\bDRS\b/g,'D R S').replace(/(\d+)\/(\d+)/g,'$1 for $2').replace(/ — /g,', ')}
function say(x){if(!SET.voice||!x)return;const t=spoken(x).slice(0,280),hot=/SIX|FOUR|GONE|GOT HIM|HUGE|MASSIVE|BOWLED|CAUGHT|DROPPED|STUMPED|RUN OUT|LBW|What a|Shot!|Glorious|Massive|strikes!|Look at that|you beauty|out of here|big hit|He's out|dropped it|electric/i.test(x);
 if(TTS){try{TTS.stop()}catch(e){}TTS.speak(t,{voice:'rounded',rate:hot?1.25:1.05,language:'en'}).catch(e=>{if(e&&e.code==='not_granted')TTS=null});return}
 bsay(t,hot)}
function hush(){try{TTS&&TTS.stop()}catch(e){}try{window.speechSynthesis&&window.speechSynthesis.cancel()}catch(e){}}

export { sayWait, TTS, BV, bvLoad, bsay, isHot, spoken, say, hush };
