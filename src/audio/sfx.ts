/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 631, 632, 633, 634, 638, 676 */
import { rng } from '../core/rng';
import { SET } from '../state';
import { fanfare } from './band';

/* ================= SOUND ================= */
let AC=null;
function ac(){if(!SET.snd)return null;if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){AC=null}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});return AC}
function tone(f,d,type,v,t0){const a=ac();if(!a)return;const t=a.currentTime+(t0||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v||.15,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,v,fc,t0,swell){const a=ac();if(!a)return;const t=a.currentTime+(t0||0),len=Math.floor(a.sampleRate*d),buf=a.createBuffer(1,len,a.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<len;i++)ch[i]=rng()*2-1;
 const s=a.createBufferSource();s.buffer=buf;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=fc||1000;f.Q.value=.8;const g=a.createGain();
 if(swell){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.35);g.gain.exponentialRampToValueAtTime(.0001,t+d)}else{g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
 s.connect(f).connect(g).connect(a.destination);s.start(t);s.stop(t+d)}
const SFX={
 roll(){for(let i=0;i<5;i++)noise(.04,.25,2600,i*.09)},
 hit(){tone(1400,.08,'triangle',.25);noise(.06,.4,3000)},
 four(){SFX.hit();crowdReact(.6)},
 six(){SFX.hit();crowdReact(1)},
 out(){tone(180,.3,'sawtooth',.1);crowdReact(.85)},
 win(){[523,659,784,1046].forEach((f,i)=>tone(f,.35,'triangle',.18,i*.14));fanfare('win')},
 coin(){for(let i=0;i<8;i++)tone(2400+i*80,.05,'sine',.08,i*.12)}
};
function crowdReact(x){fanfare(x>=1?'6':x>=.8?'w':'4')}

export { AC, ac, tone, noise, SFX, crowdReact };
