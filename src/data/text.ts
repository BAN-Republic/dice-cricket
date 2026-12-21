/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 711, 1045, 1046, 1047, 1676, 1684, 1761, 1791, 1792, 1813 */

const CM={
1:['nudged into the gap for a single','dabbed to third man, one','pushed to mid-on, they scamper through','tucked off the pads for one'],
2:['driven into the gap, they come back for two','clipped wide of deep square, two runs','worked through midwicket, easy two'],
3:['placed into the deep, they run three','superb running, three taken','chased down just inside the rope, three'],
4:['FOUR! Crunched through the covers','FOUR! Pulled hard, one bounce over the rope','FOUR! Delicate late cut, beats third man','FOUR! Straight past the bowler'],
6:['SIX! Launched into the second tier','SIX! Muscled over long-on','SIX! Ramp shot, sails over fine leg','SIX! Out of the ground, the crowd is on its feet']};
const CH4=['Cracking shot! The crowd roars','Races away to the rope!','Pure timing, what a stroke!','Pierced the gap beautifully!'];
const CH6=['Into the stands! The crowd is up!','Massive! That has gone miles!','Out of the park! The band strikes up!','Huge hit, what a strike!'];
const OUTL=['Big breakthrough!','The bowler is pumped!','Walking back to the pavilion','The crowd goes silent'];
// how names and terms should sound when read aloud
const PRON={Bumrah:'Boom-rah',Kohli:'Koe-lee',Jaiswal:'Jais-waal',Pant:'Punt',Jadeja:'Ja-day-ja',Siraj:'Si-raaj',Chakaravarthy:'Chuck-ruh-varthy',Abhishek:'Ab-hi-shek',Suryakumar:'Soorya-kumar',Arshdeep:'Arsh-deep',Gaikwad:'Gaik-waad',Sooryavanshi:'Soorya-vun-shee',Sudharsan:'Su-dar-shun',
 Rabada:'Ra-baa-da',Maharaj:'Maha-raj',Markram:'Mark-rum',Jansen:'Yan-sen',Bavuma:'Ba-voo-ma',Ngidi:'N-gee-dee',Nissanka:'Nis-sun-ka',Hasaranga:'Ha-sa-run-ga',Theekshana:'Teek-sha-na',Pathirana:'Pa-thi-ra-na',Asalanka:'A-sa-lun-ka',Kamindu:'Ka-min-du',Chameera:'Cha-mee-ra',Shanaka:'Sha-na-ka',Jayasuriya:'Jaya-soo-riya',
 Babar:'Baa-bur',Rizwan:'Riz-waan',Shaheen:'Sha-heen',Naseem:'Na-seem',Abrar:'Ab-raar',Farhan:'Far-haan',Gurbaz:'Gur-baaz',Zadran:'Zad-raan',Omarzai:'O-mar-zai',Mujeeb:'Mu-jeeb',Farooqi:'Fa-roo-qi',Mehidy:'Meh-di',Mushfiqur:'Mush-fi-kur',Mustafizur:'Mus-ta-fi-zur',
 Labuschagne:'Laa-boo-shane',Hazlewood:'Hazel-wood',Bethell:'Beth-ul',Bashir:'Ba-sheer',Hetmyer:'Het-myer',Hosein:'Ho-sain',Sikandar:'Si-kun-dar',Muzarabani:'Mu-za-ra-baa-ni',Lamichhane:'La-mi-chaa-nay',Paudel:'Pau-del',Netravalkar:'Net-ra-val-kar',Doosra:'Doos-ra'};

/* ================= CRICKET MOMENTS (replace the die) ================= */
// little hand-drawn scenes: batter, umpire, stumps, ball — coloured in the batting side's kit
const MOM={
 ready:['Here he comes…','Bowler at the top of his mark.','Fielders crouch. Crowd holds its breath.'],
 six:['Gone. Somebody call the neighbours.','A fan in the top tier has the ball now.','That one needs a passport.','Out of the ground, into the parking lot.'],
 four:['Along the carpet, kisses the rope.','No fielder, no chance, four.','See you later, ball.','Pure timing. Zero effort. Pure joy.'],
 bowled:['Timber! The stumps are doing cartwheels.','Middle stump, meet the grass.','The bails have gone on holiday.'],
 caught:['Up, up… and pouched.','Safe hands. Long walk back.','Catches win matches. This one might.'],
 lbw:['Finger up. The pads couldn\'t save him.','Plumb. Even his mother would give that.','The loneliest finger in cricket.'],
 runout:['Yes! No! Sorry! Gone.','Direct hit. Somebody forgot to run.','Two batters, one crease, zero communication.'],
 stumped:['Keeper\'s hands quicker than his feet.','Danced down. Didn\'t dance back.'],
 dot:['Dot. Bowler smiles, scoreboard yawns.','Played and missed. Breathe.','Solid as a brick wall.'],
 r1:['Quick single. Legs doing the talking.','Nudge and run. Classic.'],r2:['Two. Hard running, happy captain.','Back for the second. Fitness test passed.'],r3:['Three! Someone\'s been to the gym.','Three runs. The fielder needs a nap.'],
 wide:['Wide. Free run, no questions asked.','Too wide. Even the umpire stretched.'],noball:['No-ball! Free hit coming. Free fun.','Overstepped. Expensive shoes, these.'],
 legbye:['Off the pad, into the scorebook.'],bye:['Keeper blinked. Bye.'],drop:['Dropped! Somebody buy that fielder some glue.','Dropped. That one will haunt his dreams.'],
 freehit:['Free hit. Out? Not today, my friend.'],notout:['Third umpire says: not so fast!','Overturned. Drama, thy name is DRS.']};
// the spoken result starts with the result itself, so "Six!" is said as the six shows
const FLV={SIX:['What a hit!','Into the crowd!','Massive!','Huge!','Gone all the way!'],FOUR:['Shot!','Lovely!','Beautifully timed!','Cracking shot!'],OUT:['Big wicket!','The crowd erupts!','What a moment!','He has to go!'],DROP:['Oh, that is a let-off!','He will be kicking himself!']};
const CALLV={SIX:["SIX!","It's a SIX!","That's SIX!","SIX, and it's huge!","Maximum! SIX!"],FOUR:["FOUR!","That's FOUR!","FOUR runs!","Racing away for FOUR!","Boundary! FOUR!"],OUT:["OUT!","He's OUT!","Gone! OUT!","That's OUT!"],BOWLED:["BOWLED!","BOWLED him!","Timber! BOWLED!","Cleaned up! BOWLED!"],CAUGHT:["CAUGHT!","Caught! He's gone!","Taken! CAUGHT!"]};
const LEADV={'1 RUN':['Just the one!','A single!','They pinch one!','One run!','Quick single!'],'2 RUNS':['Two runs!','They come back for two!','A couple!','Two more!','Hard running, two!'],'3 RUNS':['Three runs!','They run three!','Three!','All run, three!'],DOT:['No run!','Dot ball!','Nothing doing!','Well bowled!','Not a run!','Nothing there!'],BYE:['Byes!','A bye!'],'LEG BYE':['Leg bye!','Off the pads, leg bye!']};

const POS={4:['cover','mid-off','point','midwicket','square leg'],6:['long-on','long-off','deep midwicket','deep square leg','third man','fine leg','cow corner']};

export { CM, CH4, CH6, OUTL, PRON, MOM, FLV, CALLV, LEADV, POS };
