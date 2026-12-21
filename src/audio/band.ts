/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 649, 651, 652, 654, 658, 659, 664, 666, 670, 673, 674, 675, 678 */
import { rng } from '../core/rng';
import { S, SET } from '../state';
import { ac } from './sfx';

/* ================= CROWD NOISE ================= */
const BG={on:false};
// Trumpet band: a looping baila-style trumpet tune with light drums, and short fanfares for fours, sixes and wickets.
const TR={on:false,a:null,g:null,iv:0,next:0,step:0,mute:0};
const E8=60/132/2,C5=523.25;
// [semitones from C5 or null for rest, length in eighths]
const TUNE=[[-5,1],[0,1],[4,1],[7,1],[4,2],[0,1],[2,1],[4,1],[5,1],[4,1],[2,1],[0,2],[null,2],
 [-5,1],[0,1],[4,1],[7,1],[9,2],[7,1],[4,1],[5,1],[4,1],[2,1],[-1,1],[0,3],[null,9],
 [7,1],[7,1],[9,1],[7,1],[4,2],[null,1],[4,1],[5,1],[5,1],[7,1],[5,1],[2,2],[null,1],[2,1],
 [4,1],[4,1],[5,1],[4,1],[0,1],[2,1],[4,1],[7,1],[5,1],[4,1],[2,1],[-1,1],[0,3],[null,13]];
const TLEN=TUNE.reduce((a,n)=>a+n[1],0);
function tNote(f,t,d,v){const a=TR.a,o1=a.createOscillator(),o2=a.createOscillator(),lp=a.createBiquadFilter(),g=a.createGain(),vib=a.createOscillator(),vg=a.createGain();
 o1.type='sawtooth';o2.type='sawtooth';o1.frequency.value=f;o2.frequency.value=f*1.004;vib.frequency.value=5.6;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.007,t+Math.min(.2,d));vib.connect(vg);vg.connect(o1.frequency);vg.connect(o2.frequency);
 lp.type='lowpass';lp.Q.value=1.5;lp.frequency.setValueAtTime(600,t);lp.frequency.linearRampToValueAtTime(2600+f,t+.04);lp.frequency.setTargetAtTime(1500+f*.6,t+.06,.15);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.setTargetAtTime(v*.72,t+.04,.08);g.gain.setValueAtTime(v*.72,t+Math.max(.05,d-.04));g.gain.linearRampToValueAtTime(.0001,t+d+.05);
 o1.connect(lp);o2.connect(lp);lp.connect(g).connect(TR.g);[o1,o2,vib].forEach(o=>{o.start(t);o.stop(t+d+.12)})}
function tDrum(t,kick){const a=TR.a,g=a.createGain();g.connect(TR.g);if(kick){const o=a.createOscillator();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(48,t+.14);g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g);o.start(t);o.stop(t+.2)}
 else{const s=a.createBufferSource(),n=Math.floor(a.sampleRate*.08),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=rng()*2-1;s.buffer=b;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=320;f.Q.value=2.5;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09);s.connect(f).connect(g);s.start(t);s.stop(t+.1)}}
function tTick(){const a=TR.a;if(!TR.on||!a)return;while(TR.next<a.currentTime+.3){const t=TR.next;let pos=TR.step%TLEN,acc=0;
  if(t>TR.mute){for(const [n,l] of TUNE){if(acc===pos){if(n!=null)tNote(C5*2**(n/12),t,E8*l*.95,.045);break}acc+=l;if(acc>pos)break}
   if(pos%2===0)tDrum(t,pos%4===0);}
  TR.next+=E8;TR.step++}}
function bgStart(){if(TR.on||!SET.band)return;const a=ac();if(!a)return;TR.on=true;BG.on=true;TR.a=a;
 TR.g=a.createGain();TR.g.gain.setValueAtTime(.0001,a.currentTime);TR.g.gain.exponentialRampToValueAtTime(.9,a.currentTime+.8);TR.g.connect(a.destination);
 TR.next=a.currentTime+.2;TR.step=0;TR.iv=setInterval(tTick,60)}
function bgStop(){if(!TR.on)return;TR.on=false;BG.on=false;clearInterval(TR.iv);const a=TR.a,g=TR.g;if(!a||!g)return;const t=a.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(Math.max(.0001,g.gain.value),t);g.gain.exponentialRampToValueAtTime(.0001,t+.4);setTimeout(()=>g.disconnect(),600)}
const FAN={4:[[-5,1],[0,1],[4,1],[7,3]],6:[[-5,1],[0,1],[4,1],[7,2],[4,1],[7,5]],w:[[7,1],[7,1],[7,1],[12,5]],win:[[0,1],[4,1],[7,1],[12,2],[7,1],[12,6]]};
function fanfare(k){if(!TR.on)return;const a=TR.a,sp=.12;let t=a.currentTime+.03,len=0;FAN[k].forEach(([n,l])=>{tNote(C5*2**(n/12),t,sp*l*.92,.09);tNote(C5/2*2**(n/12)*1.5,t,sp*l*.92,.04);t+=sp*l;len+=sp*l});TR.mute=a.currentTime+len+.2}

document.addEventListener('visibilitychange',()=>{if(document.hidden)bgStop();else if(S.scr==='match')bgStart()});

export { BG, TR, E8, C5, TUNE, TLEN, tNote, tDrum, tTick, bgStart, bgStop, FAN, fanfare };
