/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 842, 1655, 1670, 1762, 1777, 1793, 1794, 1853, 1859 */
import { rng } from '../core/rng';
import { pick, sn } from '../core/util';
import { CALLV, FLV, LEADV } from '../data/text';
import { btype } from '../engine/odds';
import { cur } from '../engine/match';

function resLabel(oc: any){const k=oc.kind;if(k==='out'){const h=oc.how||'';return [/^run out/.test(h)?'RUN OUT':/^st /.test(h)?'STUMPED':/^lbw/.test(h)?'LBW':/^b |^c & b/.test(h)?(/^c/.test(h)?'CAUGHT':'BOWLED'):'CAUGHT','k-out']}
 if(k==='runs')return oc.runs===6?['SIX','k-six']:oc.runs===4?['FOUR','k-four']:[`${oc.runs} RUN${oc.runs>1?'S':''}`,''];
 return (({dot:['DOT',''],wd:['WIDE','k-ext'],nb:['NO BALL','k-ext'],lb:['LEG BYE','k-ext'],b:['BYE','k-ext'],drop:['DROPPED','k-out'],fh:['FREE HIT','k-six']}) as Record<string, any>)[k]||['DOT','']}

/* ---- shot-appropriate commentary & pronunciation ---- */
function bndText(r: any,b: any,shot: any,ty: any){const L=b?(b.ok?b.len:b.fail==='ft'?'ft':b.fail==='lh'?'short':'full'):'good',ln=b?b.sel.line:'off',sp=ty==='spin';
 if(r===4){if(shot==='def')return pick(['FOUR! Just a firm push, and it beats the man at cover','FOUR! Soft hands, but it runs away past the slips']);
  if(L==='yorker')return pick(['FOUR! Dug out, and it squirts past the keeper','FOUR! Jammed out, it finds the gap at fine leg']);
  if(L==='short'||L==='bouncer')return pick(sp?['FOUR! Long hop, pulled away through midwicket','FOUR! Rocks back and cuts it past point']:['FOUR! Pulled hard in front of square','FOUR! Cut away fiercely past point','FOUR! Hooked, one bounce over fine leg']);
  if(L==='ft')return 'FOUR! Full toss, put away through the covers';
  if(shot==='loft')return pick(['FOUR! Lofted over mid-off, one bounce into the rope',sp?'FOUR! Down the track, chipped over extra cover':'FOUR! Over the top of cover, one bounce']);
  if(ln==='leg')return pick(['FOUR! Flicked off the pads through square leg','FOUR! Glanced fine, beats short fine leg']);
  if(ln==='wide')return pick(['FOUR! Late cut, beats third man','FOUR! Square drive, races to the point boundary']);
  return pick(L==='full'?['FOUR! Driven handsomely through the covers','FOUR! Straight drive, past the bowler']:['FOUR! Punched off the back foot through cover','FOUR! On the up, through extra cover'])}
 if(L==='yorker')return pick(['SIX! Scooped over fine leg','SIX! Backs away and slaps it over cover']);
 if(L==='short'||L==='bouncer')return pick(['SIX! Pulled into the stands at deep midwicket','SIX! Hooked over fine leg, all the way']);
 if(sp&&ln!=='wide')return pick(['SIX! Down the track and launched over long-on','SIX! Slog-swept over deep midwicket']);
 if(ln==='leg')return 'SIX! Whipped off the pads over square leg';
 if(ln==='wide')return 'SIX! Lofted inside-out over extra cover';
 return pick(['SIX! Launched straight down the ground','SIX! Clears the front leg, over cow corner','SIX! Lofted over long-off'])}
function bowledText(b: any,ty: any){const L=b&&b.ok?b.len:'good',D=(b&&b.type)||'';
 if(/googly|wrong|doosra|carrom|mystery/i.test(D))return `BOWLED! Didn't pick the ${D.toLowerCase()}, through the gate`;
 if(L==='yorker')return 'BOWLED! Yorker crashes into the base of the stumps';
 if(ty==='spin')return pick(['BOWLED! Turns past the outside edge and clips off stump','BOWLED! Skids through and hits middle stump']);
 return pick(['BOWLED! Nips back through the gate','BOWLED! Plays on, the ball cannons onto the stumps','BOWLED! Plays all around it, off stump out of the ground'])}
function resultCall(oc: any,_ln: any){let t=String(oc.txt||'').replace(/\s+/g,' ').trim(),head='',k='';
 const mm=t.match(/^(SIX|FOUR|OUT|BOWLED|CAUGHT|LBW|STUMPED|RUN OUT|WIDE|NO BALL|DROPPED|FREE HIT)!\s*/);
 if(mm){head=CALLV[mm[1]]?pkNR(CALLV[mm[1]]):mm[1]+'!';t=t.slice(mm[0].length);k=mm[1]==='SIX'||mm[1]==='FOUR'?mm[1]:mm[1]==='DROPPED'?'DROP':/^(WIDE|NO BALL|FREE HIT)$/.test(mm[1])?'':'OUT'}
 else{const [l]=resLabel(oc),v=LEADV[l];head=v?pkNR(v):l.charAt(0)+l.slice(1).toLowerCase()+'!'}
 // one short clause: first sentence, no repeated run count, trimmed at a comma if it runs long
 let body=(t.split(/(?<=[.!?])\s/)[0]||'').replace(/,?\s*\d+ runs?\.?$/i,'').replace(/[.!]$/,'').trim();
 if(body.length>64){const c=body.indexOf(',',24);if(c>0)body=body.slice(0,c)}
 if(body)body=body.charAt(0).toUpperCase()+body.slice(1)+'.';
 const fl=k&&FLV[k]&&rng()<.5?' '+pkNR(FLV[k]):'';
 return `${head}${body?' '+body:''}${fl}`}

/* ---- commentary energy & name highlighting ---- */
/* ---- varied build-up calls: never the same opener twice running ---- */
function buildUp(m: any,I: any,b: any,bt: any,sh: any){const B=sn(b.bowler),P=sn(bt.n),bp=m.t[I.bowl].xi.find((p: any)=>p.n===b.bowler)||{},sp=btype(bp)==='spin',bi=I.b%6,sb=I.bats[I.st]||{},tgt=I.tg,need=tgt?tgt-I.runs:0,left=I.ov?I.ov*6-I.b:0;
 if(b.wd||b.nb)return pkNR([`${B} in… oh, that's gone astray… and…`,`${B} loses his radar here… and…`,`Oh, ${B} has sprayed that one… and…`,`${B}, and he's lost his line… and…`,`That's wayward from ${B}… and…`]);
 const ru=sp?[`${B} flights it to ${P}…`,`${B} tosses this one up…`,`In comes ${B}, a little tweak of the fingers…`,`${B} gives it a rip…`,`${B}, round the wicket to ${P}…`,`Here's ${B}, loop and drift…`,`${B} to ${P}, slower through the air…`]
  :[`${B} runs in to ${P}…`,`${B} steams in…`,`Here comes ${B}, charging in…`,`${B} from over the wicket…`,`${B} hits the crease…`,`In comes ${B}, full of menace…`,`${B} to ${P}…`,`${B} with a big leap at the crease…`,`Up comes ${B}, ${P} waiting…`];
 const ctx=[];if(bi===0)ctx.push(`New over, ${B} to begin…`,`${B} starts the over…`);if(bi===5)ctx.push(`Last ball of the over, ${B}…`,`${B} to finish the over…`);
 if(tgt&&left&&left<=12&&need>0)ctx.push(`${need} needed off ${left}… ${B} runs in…`,`The tension is unbearable… ${B} to ${P}…`,`Here we go, ${need} to get… ${B}…`);
 if(sb.r>=45&&sb.r<50)ctx.push(`${P} on ${sb.r}, eyeing fifty… ${B} in…`);if(sb.r>=93&&sb.r<100)ctx.push(`${P} in the nineties… ${B} runs in…`,`The nervous nineties for ${P}… here's ${B}…`);
 if((sb.ds||0)>=3)ctx.push(`${P} is tied down… ${B} again…`,`Dot after dot… ${B} to ${P}…`);
 if(I.fh)return pkNR([`Free hit… ${B} runs in…`,`It's a free hit, ${P} can swing away… and…`,`Free hit coming up… ${B} to ${P}… and…`]);
 const pre=pkNR(ctx.length&&rng()<.55?ctx:ru);
 const mid=({def:[`${P} gets right behind it…`,`${P} plays it with soft hands…`,`watchful from ${P}…`,`${P} shows the full face…`,`${P} stays leg-side of nothing…`],
  att:[`${P} goes after it…`,`${P} shapes to drive…`,`${P} has a go…`,`he's looking for runs…`,`${P} opens the face…`,`${P} swings hard…`],
  loft:[`${P} goes for the big one…`,`${P} dances down the track…`,`he's giving it everything…`,`${P} clears the front leg…`,`up and over, he's going…`,`${P} is going aerial…`]} as Record<string, any>)[sh]||[`${P} plays…`,`${P} is ready…`];
 return rng()<.35?`${(x=>x.charAt(0).toUpperCase()+x.slice(1))(pkNR(mid))} and…`:`${pre} ${pick(['and…','and…',"it's…"])}`}
const pkNR: ((a: any[]) => any) & { h?: any[] }=(a: any)=>{let x,n=0;do x=pick(a);while(a.length>2&&(pkNR.h||[]).includes(x)&&n++<12);pkNR.h=[x,...(pkNR.h||[])].slice(0,40);return x};
function energize(m: any,oc: any){const I=cur(m);if(!I||I.cur==null)return oc.txt;const sb=I.bats[I.st],bat=sn(m.t[I.bat].xi[sb.i].n),bp=sn(m.t[I.bowl].xi[I.cur].n),k=oc.kind,r=oc.runs||0;
 const close=!!(I.tg&&I.ov&&(I.tg-I.runs)<=15&&(I.ov*6-I.b)<=12),death=!!(I.ov&&I.b>=I.ov*6-12);let add='';
 if(k==='runs'&&r===6){add=pkNR(["Oh, that's a big hit! That's gone right into the crowd!",'Look at that! Right out of the middle of the bat!',"That's OUT of here! Way back, way back, gone!",'Just look at the power in that! The bowler can only stand and watch!',"I tell you what, that is MASSIVE! Somebody fetch the ball!",`Oh, ${bat}, you beauty! That's sailed into the second tier!`,'Up, up and away! Nobody in the ground is catching that one!']);if(close)add+=pkNR([` ${bat} might just have won it!`,' Can you believe this? This is absolutely electric!',' You could not script it!'])}
 else if(k==='runs'&&r===4){add=pkNR(["Oh, what a shot! That's an absolute peach!",'Look at that! Timed to perfection, the fielder had no chance!','Exquisite! Absolutely exquisite!',"Shot! That's raced away like a tracer bullet!",`Oh, ${bat} has played that beautifully! Hardly any effort at all!`,"Glorious! That's a shot fit for a coaching manual!"]);if(close)add+=pkNR([' The equation is shrinking!',' The crowd are on their feet!',' Oh, the pressure is right back on the bowling side!'])}
 else if(k==='out'){if(oc.ro)add=pkNR(['Brilliant fielding!','What a throw!','Electric in the field!','Lightning quick!']);else add=(sb.r>=30?'Oh, the big fish is gone! ':'')+pkNR([`He's GONE! He's gone! ${bp} has his man!`,`Oh, that's OUT! What a delivery from ${bp}!`,`GOT HIM! ${bp} has gone right through him!`,`Oh, ${bp}, you beauty! What a breakthrough!`,`That's the one! ${bp} is pumped, and so is this crowd!`,`He's out! I tell you what, ${bp} has been threatening that all over!`]);if(close)add+=' This match has swung again!'}
 else if(k==='drop')add=pkNR(["Oh no! He's dropped it! That's an absolute dolly!","Oh, he's put down a sitter! He'll be kicking himself all the way to the dressing room!",'Oh dear, oh dear! That could prove very, very costly!']);
 else if(k==='dot'&&(sb.ds||0)>=2)add=pkNR([`Oh, ${bat} is in all sorts of trouble here!`,`${bp} is squeezing him! The pressure is enormous!`,'Another dot! The noose is tightening!',`Look at that! ${bat} hasn't got a clue!`]);
 else if(k==='runs'&&r>0&&r<=3&&close)add=pkNR(['Every run counts now!','Hard running! This is nail-biting stuff!',"They're scampering like their lives depend on it!",'Oh, this is tense! Nobody in the ground is sitting down!']);
 else if(k==='fh')add=pkNR(['Lucky boy!','Oh, he has got away with that one!']);
 if(!add)return oc.txt;if(close||(death&&(r===6||k==='out')))add=add.toUpperCase();
 const base=String(oc.txt).replace(/[.\s]+$/,'');return `${base}${/[!?]$/.test(base)?'':'.'} ${add}`}
function intro(bp: any,bat: any,oc: any,first: any){const B=sn(bp.n),b=sn(bat.n),ty=btype(bp),r=rng();
 if(first&&r<.7)return pick(ty==='spin'?[`${B} to start the over, tossed up to ${b}... `,`${B} wheels away from round the wicket... `,`New over, ${B} gives it a rip... `]:[`${B} charges in to begin the over... `,`${B} steams in, ${b} waiting... `,`Fresh over, ${B} at the top of his mark... `]);
 if(r<.2)return `${B} to ${b}, `;
 if(r<.45)return pick(oc.shot==='def'?[`${b} gets right behind this one... `,`${b} plays it with soft hands... `,`${b} presses forward... `]:oc.shot==='loft'?[`${b} dances down the track... `,`${b} clears the front leg... `,`${b} gives it the charge... `]:[`${b} looks to go through the line... `,`${b} shapes to drive... `,`${b} rocks back... `]);
 if(r<.7&&!oc.dl)return pick(ty==='spin'?[`Flighted by ${B}... `,`Quicker one from ${B}... `,`${B} pushes it through... `,`Big turn from ${B}... `]:ty==='pace'?[`Full and fast from ${B}... `,`Short of a length from ${B}... `,`${B} goes wide of the crease... `,`Good length, ${B} hits the deck... `]:[`${B} rolls the arm over... `,`Gentle stuff from ${B}... `]);
 return ''}
function liveLine(m: any,oc: any){const I=cur(m);if(I.cur==null)return oc.txt;const sb=I.bats[I.st],bat=m.t[I.bat].xi[sb.i],bp=m.t[I.bowl].xi[I.cur],b=sn(bat.n);
 let t=(oc.dl?`${sn(bp.n)}, ${oc.dl}. `:'')+intro(bp,bat,oc,I.over.length===0)+(oc.txt||'');
 if(oc.kind==='runs'||oc.kind==='drop'){const r=sb.r+oc.runs;if(sb.r<50&&r>=50&&r<100)t+=`. That's fifty for ${b}!`;else if(sb.r<100&&r>=100)t+=`. A hundred for ${b}! What a knock!`;if(I.tg&&I.ov){const need=I.tg-I.runs-oc.runs,left=I.ov*6-I.b-1;if(need>0&&left>0&&rng()<.4)t+=`. ${need} needed from ${left}.`}}
 else if(oc.kind==='out'&&!m.t[I.bat].h)t+=`. ${b} is gone for ${sb.r}.`;
 return t}

export { resLabel, bndText, bowledText, resultCall, buildUp, pkNR, energize, intro, liveLine };
