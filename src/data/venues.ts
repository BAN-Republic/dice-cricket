/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 1209, 1222, 1223, 1224, 1225 */

// [name, city, country, boundary S/M/L, natural pitch, home code]
const VEN=[
['Wankhede Stadium','Mumbai','India','S','flat','IND'],['Eden Gardens','Kolkata','India','M','bal','IND'],['Narendra Modi Stadium','Ahmedabad','India','L','bal','IND'],['M. Chinnaswamy Stadium','Bengaluru','India','S','flat','IND'],['M. A. Chidambaram Stadium','Chennai','India','M','dust','IND'],['Arun Jaitley Stadium','Delhi','India','S','slow','IND'],
['Melbourne Cricket Ground','Melbourne','Australia','L','bal','AUS'],['Sydney Cricket Ground','Sydney','Australia','M','dust','AUS'],['Perth Stadium','Perth','Australia','L','green','AUS'],['Adelaide Oval','Adelaide','Australia','M','flat','AUS'],['The Gabba','Brisbane','Australia','M','green','AUS'],
["Lord's",'London','England','M','green','ENG'],['The Oval','London','England','M','bal','ENG'],['Headingley','Leeds','England','M','green','ENG'],['Old Trafford','Manchester','England','M','bal','ENG'],['Edgbaston','Birmingham','England','M','flat','ENG'],
['Newlands','Cape Town','South Africa','M','bal','SA'],['Wanderers Stadium','Johannesburg','South Africa','S','green','SA'],['Kingsmead','Durban','South Africa','M','green','SA'],['SuperSport Park','Centurion','South Africa','M','green','SA'],
['Basin Reserve','Wellington','New Zealand','S','green','NZ'],['Eden Park','Auckland','New Zealand','S','flat','NZ'],['Hagley Oval','Christchurch','New Zealand','M','green','NZ'],
['Gaddafi Stadium','Lahore','Pakistan','M','flat','PAK'],['National Stadium','Karachi','Pakistan','M','slow','PAK'],['Rawalpindi Cricket Stadium','Rawalpindi','Pakistan','M','flat','PAK'],
['R. Premadasa Stadium','Colombo','Sri Lanka','L','slow','SL'],['Galle International Stadium','Galle','Sri Lanka','M','dust','SL'],['Pallekele International Stadium','Kandy','Sri Lanka','M','bal','SL'],
['Sher-e-Bangla Stadium','Dhaka','Bangladesh','M','slow','BAN'],['Zahur Ahmed Chowdhury Stadium','Chattogram','Bangladesh','M','flat','BAN'],
['Kensington Oval','Bridgetown','Barbados','M','bal','WI'],["Queen's Park Oval",'Port of Spain','Trinidad and Tobago','M','slow','WI'],['Providence Stadium','Georgetown','Guyana','M','slow','WI'],
['Dubai International Stadium','Dubai','UAE','L','slow','UAE'],['Sharjah Cricket Stadium','Sharjah','UAE','S','flat','UAE'],['Zayed Cricket Stadium','Abu Dhabi','UAE','L','bal','UAE'],
['Harare Sports Club','Harare','Zimbabwe','M','bal','ZIM'],['Malahide','Dublin','Ireland','S','green','IRE'],['VRA Ground','Amstelveen','Netherlands','S','green','NED'],['The Grange','Edinburgh','Scotland','S','green','SCO'],
['Grand Prairie Stadium','Dallas','USA','M','flat','USA'],['Tribhuvan University Ground','Kirtipur','Nepal','S','slow','NEP'],['Al Amerat Stadium','Muscat','Oman','M','slow','OMA'],['Mission Road Ground','Hong Kong','Hong Kong','S','flat','HK']];
const HOME={AFG:'UAE',ipl:'IND',bbl:'AUS',psl:'PAK',sa20:'SA',hundred:'ENG',cpl:'WI'};
const PITCH={flat:{l:'Flat road',bat:.12,pace:-.02,spin:-.03,d:'Batting paradise, true bounce'},green:{l:'Green seamer',bat:-.05,pace:.16,spin:-.06,d:'Grass cover, seam and swing'},dust:{l:'Dusty turner',bat:-.05,pace:-.06,spin:.18,d:'Dry and cracked, big turn'},slow:{l:'Slow & two-paced',bat:-.09,pace:.02,spin:.07,d:'Ball stops on the batter'},bal:{l:'Balanced',bat:0,pace:.04,spin:.03,d:'Something for everyone'}};
const WXE={sunny:{l:'Sunny',bat:.03,pace:-.02,spin:.01,bnd:1.05},clear:{l:'Clear',bat:.02,pace:0,spin:0,bnd:1.03},cloudy:{l:'Cloudy',bat:0,pace:.05,spin:0,bnd:1},overcast:{l:'Overcast',bat:-.03,pace:.11,spin:-.01,bnd:.98},humid:{l:'Hot & humid',bat:.01,pace:.06,spin:-.02,bnd:1},rain:{l:'Drizzle',bat:-.06,pace:.07,spin:-.05,bnd:.85}};
const SZ={S:'Small boundaries',M:'Medium boundaries',L:'Big boundaries'};

export { VEN, HOME, PITCH, WXE, SZ };
