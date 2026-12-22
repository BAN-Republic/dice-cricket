/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 584, 600, 601, 602 */
import { TESTN } from './pools';

// Competitions. holder = most recent real-world winner, as of HOLDERS_VERIFIED.
// When you update any holder, update HOLDERS_VERIFIED too (shown on the Records page).
const HOLDERS_VERIFIED='December 2026';
const COMPS=[
{id:'wc',name:'ICC Cricket World Cup',pool:'intl',kind:'tour',teams:['IND','AUS','ENG','SA','NZ','PAK','SL','AFG','BAN','WI'],groups:1,adv:4,xi:'odi',c:'#1f5fbf',holder:'Australia (2023)',meta:'10 teams · league + semis'},
{id:'t20wc',name:"ICC Men's T20 World Cup",pool:'intl',kind:'tour',teams:['IND','AUS','ENG','SA','NZ','PAK','SL','WI','AFG','BAN','IRE','ZIM','NED','SCO','USA','NEP'],groups:4,adv:2,xi:'t20',c:'#e3263f',holder:'India (2026)',meta:'16 teams · 4 groups + QF'},
{id:'ct',name:'ICC Champions Trophy',pool:'intl',kind:'tour',teams:['IND','NZ','PAK','BAN','AUS','SA','ENG','AFG'],groups:2,adv:2,xi:'odi',c:'#b8975a',holder:'India (2025)',meta:'8 teams · 2 groups + semis'},
{id:'asia',name:'Asia Cup',pool:'intl',kind:'tour',teams:['IND','PAK','UAE','OMA','SL','BAN','AFG','HK'],groups:2,adv:2,xi:'t20',c:'#ff9933',holder:'India (2025)',meta:'8 teams · 2 groups + semis'},
{id:'wtc',name:'World Test Championship Final',pool:'intl',kind:'series',test:true,len:1,pick:TESTN,c:'#5a3fb8',holder:'South Africa (2025)',meta:'One-off Test · pick both finalists'},
{id:'ashes',name:'The Ashes',pool:'intl',kind:'series',test:true,pair:['ENG','AUS'],lens:[1,3,5],c:'#7a4a22',holder:'Australia (2025-26)',meta:'England v Australia · Tests'},
{id:'bgt',name:'Border-Gavaskar Trophy',pool:'intl',kind:'series',test:true,pair:['IND','AUS'],lens:[1,3,5],c:'#006a4e',holder:'Australia (2024-25)',meta:'India v Australia · Tests'},
{id:'bil',name:'Bilateral Series',pool:'intl',kind:'series',pick:null,lens:[1,3,5],anyFmt:true,c:'#169b62',holder:'',meta:'Any two nations · any format'},
{id:'ipl',name:'Indian Premier League',pool:'ipl',kind:'tour',groups:1,adv:4,xi:'t20',c:'#1d4e9e',holder:'Royal Challengers Bengaluru (2026)',meta:'10 franchises · league + playoffs'},
{id:'bbl',name:'Big Bash League',pool:'bbl',kind:'tour',groups:1,adv:4,xi:'t20',c:'#e6007e',holder:'',meta:'8 clubs · league + finals'},
{id:'psl',name:'Pakistan Super League',pool:'psl',kind:'tour',groups:1,adv:4,xi:'t20',c:'#00a651',holder:'',meta:'6 franchises · league + playoffs'},
{id:'sa20',name:'SA20',pool:'sa20',kind:'tour',groups:1,adv:4,xi:'t20',c:'#007749',holder:'',meta:'6 franchises · league + playoffs'},
{id:'hun',name:'The Hundred',pool:'hundred',kind:'tour',groups:1,adv:4,xi:'t20',c:'#00b5e2',holder:'',meta:'8 teams · league + knockouts'},
{id:'cpl',name:'Caribbean Premier League',pool:'cpl',kind:'tour',groups:1,adv:4,xi:'t20',c:'#7b0041',holder:'',meta:'6 franchises · league + playoffs'}
];
const FMTS=[{k:1,l:'1 Over'},{k:2,l:'2 Overs'},{k:5,l:'5 Overs'},{k:10,l:'10 Overs'},{k:'T',l:'Test match'}];
const TEST_OVERS=225;
 // 5 days x 45 overs
const FOLLOW_ON=100;

export { COMPS, FMTS, TEST_OVERS, FOLLOW_ON, HOLDERS_VERIFIED };
