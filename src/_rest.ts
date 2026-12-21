/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */
// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.
/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;
 * only Math.random→rng, shared lets→st.*, and import/export lines were added.
 * Legacy lines: 487, 582, 584, 600, 601, 602, 613, 617, 618, 631, 632, 633, 634, 638, 649, 651, 652, 654, 658, 659, 664, 666, 670, 673, 674, 675, 676, 678, 681, 681, 682, 685, 690, 691, 692, 695, 698, 701, 702, 703, 706, 707, 708, 709, 710, 711, 717, 718, 720, 722, 749, 751, 757, 760, 767, 769, 778, 779, 780, 781, 786, 797, 798, 799, 800, 804, 805, 808, 809, 810, 811, 812, 813, 814, 815, 817, 830, 839, 840, 841, 842, 845, 847, 863, 867, 867, 868, 869, 870, 871, 872, 873, 874, 877, 904, 916, 917, 920, 921, 942, 943, 944, 945, 1001, 1003, 1011, 1023, 1026, 1029, 1030, 1045, 1046, 1047, 1048, 1063, 1064, 1067, 1070, 1076, 1081, 1094, 1104, 1116, 1117, 1118, 1119, 1124, 1129, 1152, 1176, 1183, 1206, 1207, 1209, 1222, 1223, 1224, 1225, 1226, 1227, 1228, 1229, 1230, 1231, 1232, 1250, 1251, 1261, 1263, 1264, 1265, 1266, 1267, 1268, 1269, 1271, 1272, 1281, 1283, 1284, 1285, 1289, 1299, 1305, 1348, 1352, 1362, 1383, 1384, 1388, 1389, 1390, 1391, 1392, 1393, 1398, 1399, 1400, 1405, 1406, 1412, 1424, 1425, 1427, 1442, 1444, 1449, 1451, 1452, 1454, 1460, 1464, 1469, 1473, 1474, 1475, 1476, 1477, 1478, 1480, 1493, 1494, 1495, 1500, 1501, 1510, 1514, 1515, 1521, 1524, 1526, 1527, 1533, 1534, 1538, 1548, 1551, 1552, 1553, 1556, 1564, 1571, 1576, 1585, 1600, 1610, 1611, 1612, 1620, 1625, 1626, 1627, 1629, 1631, 1633, 1638, 1646, 1651, 1655, 1670, 1676, 1680, 1684, 1698, 1700, 1724, 1739, 1743, 1761, 1762, 1772, 1773, 1777, 1791, 1792, 1793, 1794, 1805, 1810, 1811, 1813, 1814, 1853, 1859, 1864, 1903, 1906, 1908, 1914, 1915, 1916, 1917, 1920, 1927, 1928, 1937, 1938, 1939, 1940, 1941, 1947, 1948, 1949, 1951, 1952, 1972, 1973, 1975, 1980, 1984, 2012, 2017, 2017, 2019, 2020, 2024, 2025, 2030, 2031, 2032, 2035 */
import { rng } from './core/rng';
import { $, badge, esc } from './core/dom';
import { R, clamp, ordinal, ovs, pick, pl, sn, wpick } from './core/util';
import { store } from './core/storage';
import { REC, S, SET, saveRec, saveSet } from './state';

/* ================= DATA ================= */
// Player format: Name|Role[bat][/bowl]   role B=bat W=keeper A=all-rounder P=bowler  (*=captain)
// Team: [id, name, colour1, colour2, T20/limited XI, Test XI, ODI XI]
const POOLS={
intl:{name:'International',teams:[
['IND','India','#1f5fbf','#ff9933',`Abhishek Sharma|A90/45,Sanju Samson|W88,Ishan Kishan|B84,*Suryakumar Yadav|B88,Tilak Varma|B84,Hardik Pandya|A82/79,Shivam Dube|A80/55,Axar Patel|A74/84,Jasprit Bumrah|P97,Arshdeep Singh|P86,Varun Chakaravarthy|P88`,
 `Yashasvi Jaiswal|B89,KL Rahul|B84,Sai Sudharsan|B80,*Shubman Gill|B90,Rishabh Pant|W87,Ravindra Jadeja|A80/86,Washington Sundar|A72/80,Kuldeep Yadav|P86,Jasprit Bumrah|P98,Mohammed Siraj|P85,Prasidh Krishna|P80`,
 `Rohit Sharma|B88,*Shubman Gill|B89,Virat Kohli|B93,Shreyas Iyer|B85,KL Rahul|W84,Hardik Pandya|A80/78,Axar Patel|A72/82,Ravindra Jadeja|A74/85,Kuldeep Yadav|P89,Jasprit Bumrah|P97,Mohammed Siraj|P84`],
['AUS','Australia','#ffcd00','#006a4e',`Travis Head|B88,*Mitchell Marsh|A84/60,Josh Inglis|W82,Matthew Short|A78/60,Cameron Green|A82/72,Tim David|B84,Marcus Stoinis|A80/68,Xavier Bartlett|P80,Nathan Ellis|P82,Adam Zampa|P86,Josh Hazlewood|P88`,
 `Jake Weatherald|B76,Travis Head|B87,Marnus Labuschagne|B83,Steve Smith|B90,Cameron Green|A80/74,Beau Webster|A74/70,Alex Carey|W80,*Pat Cummins|P92,Mitchell Starc|P90,Nathan Lyon|P88,Josh Hazlewood|P91`,
 `Travis Head|B88,*Mitchell Marsh|A82/60,Marnus Labuschagne|B80,Cameron Green|A82/72,Josh Inglis|W82,Alex Carey|B78,Aaron Hardie|A72/70,Pat Cummins|P88,Mitchell Starc|P89,Adam Zampa|P86,Josh Hazlewood|P90`],
['ENG','England','#1c2c5b','#cf142b',`Phil Salt|B87,Jos Buttler|W88,Jacob Bethell|A80/62,*Harry Brook|B87,Tom Banton|B78,Sam Curran|A78/76,Will Jacks|A80/66,Jamie Overton|A74/76,Liam Dawson|A62/78,Jofra Archer|P89,Adil Rashid|P86`,
 `Zak Crawley|B78,Ben Duckett|B84,Ollie Pope|B80,*Joe Root|B93,Harry Brook|B89,Jacob Bethell|A78/62,Jamie Smith|W83,Gus Atkinson|P86,Brydon Carse|P82,Jofra Archer|P88,Shoaib Bashir|P76`,
 `Ben Duckett|B83,Jamie Smith|W82,Joe Root|B89,*Harry Brook|B86,Jacob Bethell|A80/62,Jos Buttler|B86,Will Jacks|A78/66,Brydon Carse|P80,Jofra Archer|P89,Adil Rashid|P85,Gus Atkinson|P82`],
['SA','South Africa','#007749','#ffb612',`Quinton de Kock|W84,Ryan Rickelton|B82,*Aiden Markram|A84/55,Dewald Brevis|B85,Tristan Stubbs|B82,David Miller|B83,Marco Jansen|A74/86,Corbin Bosch|A68/76,Kagiso Rabada|P90,Keshav Maharaj|P84,Lungi Ngidi|P82`,
 `Aiden Markram|B86,Ryan Rickelton|B80,Wiaan Mulder|A80/70,*Temba Bavuma|B85,Tristan Stubbs|B82,Kyle Verreynne|W78,Marco Jansen|A74/88,Simon Harmer|P84,Keshav Maharaj|P84,Kagiso Rabada|P93,Lungi Ngidi|P82`],
['NZ','New Zealand','#111111','#9aa5a0',`Tim Seifert|W82,Finn Allen|B84,Rachin Ravindra|A84/66,Glenn Phillips|A84/62,Mark Chapman|B80,Daryl Mitchell|B85,*Mitchell Santner|A72/86,Jimmy Neesham|A76/74,Matt Henry|P87,Lockie Ferguson|P85,Ish Sodhi|P80`,
 `*Tom Latham|B82,Devon Conway|B83,Will Young|B78,Rachin Ravindra|A84/62,Daryl Mitchell|B85,Glenn Phillips|A80/66,Tom Blundell|W78,Mitchell Santner|A70/80,Matt Henry|P89,Jacob Duffy|P82,Will O'Rourke|P84`],
['PAK','Pakistan','#01411c','#7fbf6a',`*Sahibzada Farhan|B84,Saim Ayub|A82/60,Fakhar Zaman|B82,Hasan Nawaz|B78,Khawaja Nafay|W74,Abdul Samad|B76,Shadab Khan|A72/82,Sufiyan Moqim|P80,Naseem Shah|P84,Abrar Ahmed|P84,Salman Mirza|P78`,
 `Abdullah Shafique|B78,Imam-ul-Haq|B78,*Shan Masood|B78,Babar Azam|B86,Saud Shakeel|B84,Mohammad Rizwan|W82,Salman Ali Agha|A78/64,Noman Ali|P84,Sajid Khan|P80,Shaheen Shah Afridi|P87,Khurram Shahzad|P78`,
 `Saim Ayub|A82/60,Fakhar Zaman|B82,Babar Azam|B87,Mohammad Rizwan|W84,Salman Ali Agha|A78/66,Hussain Talat|A70/62,Mohammad Nawaz|A68/78,*Shaheen Shah Afridi|P88,Naseem Shah|P85,Haris Rauf|P84,Abrar Ahmed|P84`],
['SL','Sri Lanka','#0b3d91','#ffbe29',`Pathum Nissanka|B86,*Kusal Mendis|W84,Kamil Mishara|B76,Kusal Perera|B80,Kamindu Mendis|A80/62,Charith Asalanka|B82,Dasun Shanaka|A76/64,Wanindu Hasaranga|A68/88,Maheesh Theekshana|P84,Dushmantha Chameera|P82,Matheesha Pathirana|P83`,
 `Pathum Nissanka|B84,Oshada Fernando|B74,Dinesh Chandimal|B80,Kamindu Mendis|A84/60,*Dhananjaya de Silva|A82/66,Kusal Mendis|W80,Milan Rathnayake|A66/72,Prabath Jayasuriya|P86,Asitha Fernando|P80,Vishwa Fernando|P78,Lahiru Kumara|P78`],
['WI','West Indies','#7b0041','#f9b200',`Brandon King|B80,Evin Lewis|B80,*Shai Hope|W84,Shimron Hetmyer|B82,Sherfane Rutherford|B80,Rovman Powell|B80,Jason Holder|A76/82,Romario Shepherd|A72/76,Akeal Hosein|P84,Gudakesh Motie|P78,Alzarri Joseph|P84`,
 `John Campbell|B76,Tagenarine Chanderpaul|B76,Keacy Carty|B74,Alick Athanaze|B74,Shai Hope|W80,*Roston Chase|A76/74,Justin Greaves|A72/68,Jomel Warrican|P78,Jayden Seales|P84,Alzarri Joseph|P84,Shamar Joseph|P85`],
['BAN','Bangladesh','#006a4e','#f42a41',`Tanzid Hasan|B78,Parvez Hossain Emon|B76,*Litton Das|W82,Towhid Hridoy|B80,Jaker Ali|B76,Shamim Hossain|A72/58,Mahedi Hasan|A66/78,Rishad Hossain|P80,Taskin Ahmed|P82,Mustafizur Rahman|P84,Tanzim Hasan Sakib|P78`,
 `Shadman Islam|B76,Mahmudul Hasan Joy|B74,Mominul Haque|B78,*Najmul Hossain Shanto|B80,Mushfiqur Rahim|B82,Litton Das|W80,Mehidy Hasan Miraz|A76/82,Taijul Islam|P84,Taskin Ahmed|P82,Nahid Rana|P80,Hasan Mahmud|P78`],
['AFG','Afghanistan','#0066b2','#d32011',`Rahmanullah Gurbaz|W84,Ibrahim Zadran|B84,Sediqullah Atal|B78,Azmatullah Omarzai|A80/80,Mohammad Nabi|A74/78,Gulbadin Naib|A70/68,Karim Janat|A70/66,*Rashid Khan|A70/95,Noor Ahmad|P87,Mujeeb Ur Rahman|P82,Fazalhaq Farooqi|P83`,
 `Ibrahim Zadran|B80,Sediqullah Atal|B74,Rahmat Shah|B78,*Hashmatullah Shahidi|B80,Afsar Zazai|W72,Ismat Alam|B70,Azmatullah Omarzai|A76/76,Rashid Khan|A70/90,Zia-ur-Rehman|P76,Naveed Zadran|P72,Yamin Ahmadzai|P74`],
['IRE','Ireland','#169b62','#ff883e',`*Paul Stirling|B82,Andrew Balbirnie|B76,Harry Tector|B82,Lorcan Tucker|W78,Curtis Campher|A76/72,George Dockrell|A72/70,Gareth Delany|A70/72,Mark Adair|A66/80,Barry McCarthy|P76,Josh Little|P82,Craig Young|P76`,
 `*Andrew Balbirnie|B76,Peter Moor|B70,Paul Stirling|B76,Harry Tector|B80,Lorcan Tucker|W78,Curtis Campher|A74/70,Andy McBrine|A70/78,Mark Adair|A66/78,Barry McCarthy|P76,Matthew Humphreys|P74,Craig Young|P76`],
['ZIM','Zimbabwe','#d40000','#ffd200',`Brian Bennett|B80,Tadiwanashe Marumani|B74,Sean Williams|A78/72,*Sikandar Raza|A84/82,Ryan Burl|A74/70,Clive Madande|W70,Tony Munyonga|B72,Wellington Masakadza|P76,Blessing Muzarabani|P82,Richard Ngarava|P80,Brad Evans|P76`,
 `Brian Bennett|B78,Ben Curran|B72,Nick Welch|B72,*Craig Ervine|B76,Sean Williams|A76/70,Sikandar Raza|A80/78,Tafadzwa Tsiga|W68,Wellington Masakadza|P76,Blessing Muzarabani|P82,Richard Ngarava|P78,Vincent Masekesa|P74`],
['NED','Netherlands','#ff6c00','#21468b',`Max O'Dowd|B78,Michael Levitt|B78,Vikramjit Singh|B76,Bas de Leede|A80/76,*Scott Edwards|W80,Teja Nidamanuru|B74,Logan van Beek|A70/78,Roelof van der Merwe|A68/78,Aryan Dutt|P76,Paul van Meekeren|P78,Fred Klaassen|P76`],
['SCO','Scotland','#0065bd','#9fd0ff',`George Munsey|B80,Michael Jones|B74,Brandon McMullen|A80/72,*Richie Berrington|B78,Matthew Cross|W74,Michael Leask|A74/74,Chris Greaves|A68/72,Mark Watt|P80,Brad Wheal|P76,Safyaan Sharif|P76,Brad Currie|P76`],
['USA','USA','#002868','#bf0a30',`*Monank Patel|W78,Andries Gous|B80,Aaron Jones|B78,Milind Kumar|B74,Shayan Jahangir|B72,Harmeet Singh|A66/80,Shadley van Schalkwyk|A66/76,Nosthush Kenjige|P78,Saurabh Netravalkar|P82,Ali Khan|P80,Jasdeep Singh|P74`],
['NEP','Nepal','#dc143c','#003893',`Kushal Bhurtel|B78,Aasif Sheikh|W76,*Rohit Paudel|B78,Dipendra Singh Airee|A80/74,Kushal Malla|A76/66,Gulsan Jha|A68/72,Aarif Sheikh|B72,Sompal Kami|P78,Karan KC|P76,Sandeep Lamichhane|P84,Lalit Rajbanshi|P76`],
['UAE','UAE','#00732f','#ef3340',`*Muhammad Waseem|B82,Alishan Sharafu|B76,Asif Khan|B74,Rahul Chopra|W72,Harshit Kaushik|A68/66,Dhruv Parashar|A68/72,Muhammad Jawadullah|P76,Haider Ali|P78,Junaid Siddique|P78,Muhammad Rohid|P72,Simranjeet Singh|P74`],
['OMA','Oman','#db161b','#008000',`Aamir Kaleem|A76/72,*Jatinder Singh|B76,Hammad Mirza|B74,Vinayak Shukla|W70,Wasim Ali|B70,Mohammad Nadeem|A68/72,Sufyan Mehmood|A66/70,Shakeel Ahmed|P76,Samay Shrivastava|P74,Hasnain Shah|P72,Faisal Shah|P72`],
['HK','Hong Kong','#de2910','#8a1010',`Zeeshan Ali|W72,Babar Hayat|B76,Nizakat Khan|B74,*Yasim Murtaza|A72/72,Kinchit Shah|A68/70,Aizaz Khan|A66/74,Anshuman Rath|B72,Ehsan Khan|P76,Ayush Shukla|P74,Ateeq Iqbal|P72,Haroon Arshad|P70`]
]},
ipl:{name:'IPL',teams:[
['CSK','Chennai Super Kings','#f9cd05','#1d4e9e',`*Ruturaj Gaikwad|B84,Sanju Samson|W87,Ayush Mhatre|B78,Dewald Brevis|B84,Shivam Dube|A80/55,MS Dhoni|W76,Jamie Overton|A72/76,Noor Ahmad|P87,Khaleel Ahmed|P80,Anshul Kamboj|P78,Matt Henry|P84`],
['MI','Mumbai Indians','#004ba0','#d1ab3e',`Rohit Sharma|B86,Ryan Rickelton|W82,Suryakumar Yadav|B88,Tilak Varma|B84,*Hardik Pandya|A82/78,Naman Dhir|A72/60,Mitchell Santner|A70/84,Shardul Thakur|A62/76,Deepak Chahar|P78,Trent Boult|P86,Jasprit Bumrah|P97`],
['RCB','Royal Challengers Bengaluru','#d71920','#1a1a1a',`Phil Salt|B87,Virat Kohli|B92,*Rajat Patidar|B82,Venkatesh Iyer|A78/55,Jitesh Sharma|W78,Tim David|B84,Krunal Pandya|A72/80,Bhuvneshwar Kumar|P85,Josh Hazlewood|P89,Rasikh Salam Dar|P78,Suyash Sharma|P78`],
['GT','Gujarat Titans','#1b2133','#b8975a',`*Shubman Gill|B89,Sai Sudharsan|B86,Jos Buttler|W88,Shahrukh Khan|B76,Rahul Tewatia|A74/56,Washington Sundar|A74/80,Rashid Khan|A70/94,Kagiso Rabada|P90,Mohammed Siraj|P84,Prasidh Krishna|P84,Sai Kishore|P78`],
['RR','Rajasthan Royals','#ea1a85','#254aa5',`Yashasvi Jaiswal|B88,Vaibhav Sooryavanshi|B90,Riyan Parag|A80/62,Dhruv Jurel|W78,Shimron Hetmyer|B82,Ravindra Jadeja|A76/84,Sam Curran|A76/78,Jofra Archer|P88,Ravi Bishnoi|P82,Sandeep Sharma|P78,Tushar Deshpande|P76`],
['KKR','Kolkata Knight Riders','#3a225d','#b3a123',`Sunil Narine|A74/88,Finn Allen|B82,*Ajinkya Rahane|B76,Angkrish Raghuvanshi|B76,Cameron Green|A82/72,Rinku Singh|B82,Rovman Powell|B78,Varun Chakaravarthy|P88,Harshit Rana|P80,Matheesha Pathirana|P83,Vaibhav Arora|P76`],
['SRH','Sunrisers Hyderabad','#f26522','#1a1a1a',`Travis Head|B88,Abhishek Sharma|A90/45,Ishan Kishan|W84,Heinrich Klaasen|B88,Nitish Kumar Reddy|A76/66,Liam Livingstone|A80/62,*Pat Cummins|P88,Harshal Patel|P82,Jaydev Unadkat|P76,Zeeshan Ansari|P74,Eshan Malinga|P76`],
['DC','Delhi Capitals','#17479e','#ef1b23',`KL Rahul|W86,Abishek Porel|B76,Nitish Rana|B78,Tristan Stubbs|B82,*Axar Patel|A74/84,David Miller|B82,Ashutosh Sharma|B76,Mitchell Starc|P88,Kuldeep Yadav|P88,T Natarajan|P80,Mukesh Kumar|P76`],
['PBKS','Punjab Kings','#dd1f2d','#a7a9ac',`Priyansh Arya|B80,Prabhsimran Singh|W80,*Shreyas Iyer|B87,Nehal Wadhera|B76,Shashank Singh|B78,Marcus Stoinis|A80/66,Marco Jansen|A72/84,Azmatullah Omarzai|A76/78,Arshdeep Singh|P86,Yuzvendra Chahal|P84,Lockie Ferguson|P82`],
['LSG','Lucknow Super Giants','#0057e2','#a72b2a',`Aiden Markram|A84/55,Mitchell Marsh|A84/58,Nicholas Pooran|B88,*Rishabh Pant|W84,Ayush Badoni|B76,Abdul Samad|B76,Shahbaz Ahmed|A68/72,Mohammed Shami|P84,Avesh Khan|P80,Digvesh Rathi|P78,Mayank Yadav|P80`]
]},
bbl:{name:'Big Bash',teams:[
['SIX','Sydney Sixers','#e6007e','#3a0a26',`Josh Philippe|W80,Babar Azam|B84,Steve Smith|B84,Moises Henriques|A74/60,Jordan Silk|B76,Jack Edwards|A72/70,Sean Abbott|A66/82,Ben Dwarshuis|A64/80,Mitchell Starc|P88,Todd Murphy|P76,Jafer Chohan|P74`],
['THU','Sydney Thunder','#8dc63f','#1f3a0a',`*David Warner|B86,Sam Konstas|B76,Sam Billings|W78,Oliver Davies|B76,Matthew Gilkes|B74,Shadab Khan|A72/82,Chris Green|A68/76,Daniel Sams|A68/78,Lockie Ferguson|P84,Tanveer Sangha|P80,Wes Agar|P74`],
['STA','Melbourne Stars','#00a651','#0b2b18',`Ben Duckett|B80,Joe Clarke|W78,Sam Harper|B74,Glenn Maxwell|A84/70,*Marcus Stoinis|A82/66,Hilton Cartwright|A72/62,Beau Webster|A74/70,Haris Rauf|P84,Mark Steketee|P76,Usama Mir|P78,Scott Boland|P80`],
['REN','Melbourne Renegades','#e2231a','#2a0505',`Jake Fraser-McGurk|B80,Mohammad Rizwan|W82,Tim Seifert|B80,Josh Brown|B76,*Will Sutherland|A74/78,Oliver Peake|B72,Hassan Khan|A70/72,Fergus O'Neill|P76,Tom Rogers|P78,Adam Zampa|P86,Gurinder Sandhu|P74`],
['HEA','Brisbane Heat','#00b5e2','#f68d2e',`*Usman Khawaja|B80,Colin Munro|B80,Matt Renshaw|A76/60,Nathan McSweeney|B74,Jimmy Peirson|W74,Max Bryant|B76,Michael Neser|A70/80,Xavier Bartlett|P82,Shaheen Shah Afridi|P86,Spencer Johnson|P80,Matthew Kuhnemann|P78`],
['PS','Perth Scorchers','#f47920','#2b1200',`Finn Allen|B82,Cooper Connolly|A78/70,Josh Inglis|W82,*Ashton Turner|B80,Aaron Hardie|A74/72,Laurie Evans|B78,Ashton Agar|A68/78,Jhye Richardson|P82,Lance Morris|P80,Jason Behrendorff|P82,Andrew Tye|P78`],
['STR','Adelaide Strikers','#009fe3','#062a3d',`*Matthew Short|A80/62,Chris Lynn|B80,Alex Ross|B74,Jason Sangha|B74,Alex Carey|W78,Jamie Overton|A72/76,Liam Scott|A68/70,Hasan Ali|P80,Cameron Boyce|P76,Lloyd Pope|P76,Henry Thornton|P76`],
['HUR','Hobart Hurricanes','#673ab7','#1e0f3a',`Mitchell Owen|A82/60,Caleb Jewell|B74,Ben McDermott|W78,Tim David|B84,Nikhil Chaudhary|A70/68,Mac Wright|B70,Chris Jordan|A66/78,*Nathan Ellis|P82,Riley Meredith|P80,Rishad Hossain|P78,Peter Hatzoglou|P76`]
]},
psl:{name:'PSL',teams:[
['LQ','Lahore Qalandars','#00a651','#e2231a',`Fakhar Zaman|B82,Abdullah Shafique|B76,Mohammad Naeem|B74,Sam Billings|W78,Sikandar Raza|A82/80,Asif Ali|B74,*Shaheen Shah Afridi|P87,Haris Rauf|P84,Zaman Khan|P78,Rishad Hossain|P78,Salman Mirza|P76`],
['IU','Islamabad United','#e2231a','#2a0505',`*Shadab Khan|A74/82,Andries Gous|W78,Sahibzada Farhan|B82,Colin Munro|B80,Haider Ali|B74,Imad Wasim|A70/78,Jason Holder|A72/82,Faheem Ashraf|A68/74,Naseem Shah|P84,Ben Dwarshuis|P78,Salman Irshad|P74`],
['KK','Karachi Kings','#0a74c2','#0b1f3a',`*David Warner|B86,James Vince|B80,Kane Williamson|B84,Khushdil Shah|A72/60,Saad Baig|W72,Tim Seifert|B78,Mohammad Nabi|A72/76,Hasan Ali|P80,Abbas Afridi|P80,Adam Milne|P80,Mir Hamza|P76`],
['MS','Multan Sultans','#00a99d','#f9a01b',`*Mohammad Rizwan|W84,Usman Khan|B78,Yasir Khan|B74,Kamran Ghulam|B76,Michael Bracewell|A74/74,Iftikhar Ahmed|A74/60,David Willey|A66/78,Usama Mir|P80,Akif Javed|P76,Ubaid Shah|P76,Shahid Aziz|P72`],
['PZ','Peshawar Zalmi','#ffcc00','#3a2c00',`*Babar Azam|B87,Saim Ayub|A82/60,Mohammad Haris|W76,Tom Kohler-Cadmore|B78,Hussain Talat|A72/64,Abdul Samad|B76,Alzarri Joseph|P84,Sufiyan Moqim|P80,Mohammad Ali|P74,Ahmed Daniyal|P74,Luke Wood|P78`],
['QG','Quetta Gladiators','#7b2a8c','#ffcc00',`*Saud Shakeel|B78,Finn Allen|B82,Rilee Rossouw|B80,Hasan Nawaz|B78,Kusal Mendis|W80,Mohammad Nawaz|A70/80,Avishka Fernando|B76,Mohammad Amir|P82,Abrar Ahmed|P84,Akeal Hosein|P82,Usman Tariq|P78`]
]},
sa20:{name:'SA20',teams:[
['MICT','MI Cape Town','#004ba0','#d1ab3e',`Ryan Rickelton|W82,Reeza Hendricks|B78,Rassie van der Dussen|B80,Connor Esterhuizen|B72,George Linde|A72/76,Corbin Bosch|A70/76,Azmatullah Omarzai|A76/78,*Rashid Khan|A70/94,Kagiso Rabada|P90,Trent Boult|P86,Nuwan Thushara|P78`],
['SEC','Sunrisers Eastern Cape','#f26522','#1a1a1a',`*Tristan Stubbs|B82,Jordan Hermann|B76,Matthew Breetzke|B80,Zak Crawley|B74,Marco Jansen|A74/86,Liam Dawson|A66/78,Patrick Kruger|A68/70,Ottniel Baartman|P78,Anrich Nortje|P84,Lutho Sipamla|P74,Richard Gleeson|P76`],
['JSK','Joburg Super Kings','#f9cd05','#1d4e9e',`*Faf du Plessis|B82,Devon Conway|W80,Leus du Plooy|B76,Donovan Ferreira|B78,Wiaan Mulder|A76/70,Moeen Ali|A74/74,Gerald Coetzee|P82,Maheesh Theekshana|P84,Nandre Burger|P80,Imran Tahir|P78,Hardus Viljoen|P74`],
['DSG',"Durban's Super Giants",'#0057e2','#a72b2a',`*Aiden Markram|A84/55,Quinton de Kock|W84,Heinrich Klaasen|B88,Kane Williamson|B82,Jon-Jon Smuts|A70/68,Eathan Bosch|A64/74,Noor Ahmad|P86,Keshav Maharaj|P84,Kwena Maphaka|P80,Prenelan Subrayen|P76,Chris Woakes|P80`],
['PC','Pretoria Capitals','#17479e','#ef1b23',`Rahmanullah Gurbaz|W82,Will Jacks|A80/66,Dewald Brevis|B85,Kyle Verreynne|B76,Sherfane Rutherford|B80,Andre Russell|A82/76,Senuran Muthusamy|A68/76,Keemo Paul|A66/74,Lungi Ngidi|P82,Daryn Dupavillon|P74,Migael Pretorius|P74`],
['PR','Paarl Royals','#ea1a85','#254aa5',`*David Miller|B83,Jos Buttler|W86,Lhuan-dre Pretorius|B78,Rubin Hermann|B74,Sikandar Raza|A80/78,Dunith Wellalage|A70/78,Andile Phehlukwayo|A66/74,Bjorn Fortuin|P78,Mujeeb Ur Rahman|P80,Dayyaan Galiem|P72,Codi Yusuf|P74`]
]},
hundred:{name:'The Hundred',teams:[
['MIL','MI London','#004ba0','#d1ab3e',`Will Jacks|A80/66,Jordan Cox|W78,*Sam Billings|B78,Donovan Ferreira|B78,Sam Curran|A78/78,Tom Curran|A66/76,Danny Lamb|A64/70,Rashid Khan|A70/94,Saqib Mahmood|P80,Gus Atkinson|P80,Nathan Sowter|P74`],
['SB','Southern Brave','#0b3d91','#fdd835',`*James Vince|B82,Finn Allen|B82,Laurie Evans|B78,Leus du Plooy|B76,Michael Bracewell|A74/74,Chris Jordan|A66/78,Craig Overton|A66/78,Rehan Ahmed|A66/76,Jofra Archer|P88,Tymal Mills|P80,Danny Briggs|P74`],
['WF','Welsh Fire','#e2231a','#2a0505',`Jonny Bairstow|W82,*Tom Abell|B76,Steve Eskinazi|B74,Tom Kohler-Cadmore|B78,Saif Zaib|A68/66,Paul Walter|A68/70,Chris Green|A68/76,Ben Dwarshuis|A64/80,David Payne|P78,Riley Meredith|P78,Mason Crane|P74`],
['LS','London Spirit','#004b87','#e30613',`Ollie Pope|B78,Jamie Smith|W82,Kane Williamson|B82,Ashton Turner|B80,Wayne Madsen|B74,Ryan Higgins|A68/70,Liam Dawson|A66/78,Daniel Worrall|P78,Olly Stone|P78,Luke Wood|P78,Jafer Chohan|P74`],
['TR','Trent Rockets','#ffd100','#3a3000',`Joe Root|B86,Tom Banton|W78,Rovman Powell|B80,Sam Hain|B76,Tom Alsop|B74,Lewis Gregory|A68/76,Imad Wasim|A70/78,Marchant de Lange|P78,Sam Cook|P76,John Turner|P76,Calvin Harrison|P74`],
['BP','Birmingham Phoenix','#f68d2e','#2b1200',`Ben Duckett|W80,Jacob Bethell|A80/62,Liam Livingstone|A80/62,*Moeen Ali|A74/74,Dan Mousley|A70/64,Chris Benjamin|B74,Benny Howell|A66/76,Tim Southee|P78,Adam Milne|P80,Tom Helm|P74,Henry Brookes|P74`],
['MSG','Manchester Super Giants','#3a225d','#b3a123',`Phil Salt|B86,Jos Buttler|W86,Heinrich Klaasen|B86,Max Holden|B74,Matt Hurst|B70,Jamie Overton|A72/76,Tom Hartley|P76,Noor Ahmad|P86,Josh Tongue|P80,Scott Currie|P74,Sonny Baker|P76`],
['SRL','Sunrisers Leeds','#f26522','#1a1a1a',`*Harry Brook|B87,Matthew Short|A80/62,Zak Crawley|B76,Graham Clark|B74,Michael Pepper|W72,Mitchell Santner|A70/84,David Willey|A66/78,Ben Raine|A66/72,Adil Rashid|P86,Reece Topley|P80,Matthew Potts|P78`]
]},
cpl:{name:'CPL',teams:[
['TKR','Trinbago Knight Riders','#3a225d','#b3a123',`Colin Munro|B80,Nicholas Pooran|W88,Keacy Carty|B74,*Kieron Pollard|A80/66,Andre Russell|A82/76,Sunil Narine|A74/88,Terrance Hinds|A66/72,Akeal Hosein|P84,Ali Khan|P80,Usman Tariq|P78,Waqar Salamkheil|P78`],
['GAW','Guyana Amazon Warriors','#1a8a3b','#f7941d',`Rahmanullah Gurbaz|B80,Shai Hope|W84,Shimron Hetmyer|B82,Ben McDermott|B76,Moeen Ali|A74/74,Romario Shepherd|A72/76,Dwaine Pretorius|A68/76,Keemo Paul|A66/74,*Imran Tahir|P80,Gudakesh Motie|P80,Shamar Joseph|P82`],
['BR','Barbados Royals','#ea1a85','#254aa5',`Brandon King|B80,Quinton de Kock|W84,Rassie van der Dussen|B78,*Rovman Powell|B80,Jason Holder|A76/82,Kadeem Alleyne|A68/66,Mujeeb Ur Rahman|P80,Maheesh Theekshana|P84,Obed McCoy|P78,Nathan Edward|P74,Jomel Warrican|P74`],
['SLK','Saint Lucia Kings','#1e3a8a','#ffd700',`Johnson Charles|W78,Tim Seifert|B78,Tim David|B84,Roston Chase|A74/74,Aaron Jones|B76,Akeem Auguste|B72,David Wiese|A70/72,Matthew Forde|A66/76,Khary Pierre|P76,Noor Ahmad|P86,Alzarri Joseph|P84`],
['SKN','St Kitts & Nevis Patriots','#d4145a','#2a0010',`Andre Fletcher|W76,Evin Lewis|B80,Kyle Mayers|A78/68,Sherfane Rutherford|B80,Mikyle Louis|B72,Corbin Bosch|A70/76,Odean Smith|A66/74,Ashmead Nedd|P74,Naseem Shah|P84,Fazalhaq Farooqi|P82,Anrich Nortje|P82`],
['ABF','Antigua & Barbuda Falcons','#222222','#f9b200',`Fakhar Zaman|B82,Andries Gous|W78,Jewel Andrew|B72,Karima Gore|B72,Sam Billings|B76,*Imad Wasim|A70/78,Fabian Allen|A70/72,Chris Green|A68/76,Shamar Springer|A66/76,Mohammad Amir|P82,Hayden Walsh|P76`]
]}
};
const TESTN=['IND','AUS','ENG','SA','NZ','PAK','SL','WI','BAN','AFG','IRE','ZIM'];
// Competitions. holder = most recent real-world winner (checked Dec 2026)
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

function parseXI(str){return str.split(',').map(s=>{const m=s.trim().match(/^(\*?)(.+)\|([BWAP])(\d+)?(?:\/(\d+))?$/);if(!m)return null;
 const r=m[3],x=m[4]?+m[4]:null,y=m[5]?+m[5]:null;let bat,bowl;
 if(r==='P'){bowl=x||76;bat=20}else if(r==='A'){bat=x||70;bowl=y||70}else{bat=x||74;bowl=r==='W'?5:18}
 return {n:m[2].trim(),r,bat,bowl,c:!!m[1]}}).filter(Boolean)}
function findTeam(pool,id){return POOLS[pool].teams.find(t=>t[0]===id)}
function teamObj(pool,id,xk,h){const t=findTeam(pool,id);let s=t[4];
 if(xk==='test'&&t[5])s=t[5];else if(xk==='odi'&&t[6])s=t[6];
 return {id:t[0],n:t[1],s:t[0],c1:t[2],c2:t[3],xi:parseXI(s),h:h||0,pool,xk}}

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
function crowdReact(x){fanfare(x>=1?'6':x>=.8?'w':'4')}

document.addEventListener('visibilitychange',()=>{if(document.hidden)bgStop();else if(S.scr==='match')bgStart()});

/* ================= CONFETTI ================= */
const cv=$('#cf'),cx=cv.getContext('2d');
let parts=[],raf=0;
function burst(n,cols){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;cv.width=innerWidth;cv.height=innerHeight;
 for(let i=0;i<n;i++)parts.push({x:innerWidth/2+(rng()-.5)*200,y:innerHeight*.45,vx:(rng()-.5)*14,vy:-rng()*14-4,s:rng()*8+4,c:pick(cols),r:rng()*6,vr:(rng()-.5)*.3,l:120});
 if(!raf)raf=requestAnimationFrame(tick)}
function tick(){cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.l-->0&&p.y<cv.height+20);
 for(const p of parts){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);cx.restore()}
 raf=parts.length?requestAnimationFrame(tick):0;if(!raf)cx.clearRect(0,0,cv.width,cv.height)}

/* ================= ENGINE ================= */
const cur=m=>m.inns[m.inns.length-1];
function mkMatch(tA,tB,cfg){return {t:[tA,tB],cfg,inns:[],res:null,tb:0,comm:[],pend:null,toss:null,timeUp:false,so:0}}
function newInn(m,bat,o){const T=m.t[bat];let order=T.xi.map((_,i)=>i);
 if(o.sup)order=order.slice().sort((a,b)=>T.xi[b].bat-T.xi[a].bat).slice(0,3);
 return {bat,bowl:1-bat,runs:0,wk:0,b:0,ov:o.ov||null,mw:o.sup?2:10,tg:o.tg||null,sup:!!o.sup,bats:order.map(i=>({i,r:0,b:0,f:0,s:0,out:false,how:'',cf:Math.round(Math.max(10,Math.min(65,30+(T.xi[i].bat-70)*.6+formFor(m,T.xi[i]).bat*14)))})),rv:o.sup?1:2,nx:2,st:0,ns:1,bw:{},cur:null,prev:null,over:[],last:[],fow:[],done:false,dec:false,six:0}}
function pitchReport(m){const c=m.cond;if(!c)return '';const k=pitchKey(c),V=VEN[c.v]||[],g=V[0]||'the ground';
 const R={green:"There's a lovely tinge of green out here, and the key goes in with a bit of give. The quicks will be licking their lips",dust:"Look at this! The key goes in and the top just crumbles. This is going to turn square, mark my words",flat:"The key barely goes in! Rock hard, an absolute belter. Bowlers, I'm sorry, you're in for a long day",slow:"The key goes in, but there's no pace in this at all. It's two-paced, the ball will stop on them",bal:"The key goes in nicely. A good, even surface, something in it for everyone"};
 return `Pitch report from ${g}: car keys into the surface. ${R[k]||R.bal}!`}
function startInn(m,bat,o){m.inns.push(newInn(m,bat,o));const I=cur(m);if(m.inns.length===1&&m.cond&&!o.sup)addC(m,pitchReport(m),'x');
 addC(m,`${I.sup?'SUPER OVER: ':''}${m.t[bat].n} begin ${I.sup?'':'their '+ordinal(m.inns.filter(x=>x.bat===bat&&!x.sup).length)+' '}innings${I.tg?` needing ${I.tg} to win`:''}.`,'x')}
function addC(m,t,k){t=String(t).replace(/([!?])\.(\s|$)/g,'$1$2');if(m._hl&&typeof hlText==='function')t=hlText(t,m._hl,k||'');m.comm.unshift({t,k:k||''});if(m.comm.length>80)m.comm.length=80}
function maxOvers(m){const I=cur(m);if(I.sup)return 1;if(m.cfg.test)return 999;return Math.max(1,Math.ceil(m.cfg.ov/5))}
function eligible(m){const I=cur(m),T=m.t[I.bowl],mx=maxOvers(m);
 let l=T.xi.map((p,i)=>({p,i,o:Math.floor(((I.bw[i]||{}).b||0)/6)})).filter(x=>x.i!==I.prev);
 let a=l.filter(x=>(x.p.r==='P'||x.p.r==='A')&&x.o<mx);if(!a.length)a=l.filter(x=>x.o<mx);if(!a.length)a=l;return a}
function aiBowler(m){const br=brainOf(m);if(br>=2)return smartBowler(m);if(br===0)return pick(eligible(m)).i;return aiBowler1(m)}
function aiBowler1(m){const e=eligible(m).sort((a,b)=>b.p.bowl-a.p.bowl),r=rng();return e[Math.min(e.length-1,r<.55?0:r<.85?1:2)].i}
function setBowler(m,i){const I=cur(m);I.cur=i;if(!I.bw[i])I.bw[i]={b:0,r:0,w:0,cf:Math.round(Math.max(25,Math.min(80,50+(m.t[I.bowl].xi[i].bowl-75)/2+formFor(m,m.t[I.bowl].xi[i]).bowl*14)))}}
const cfLab=v=>v>=75?'In the zone':v>=55?'Set':v>=35?'Settling':'Nervous',rhLab=v=>v>=75?'In rhythm':v>=55?'Settled':v>=35?'Steady':'Rattled',cfCls=v=>v>=75?'hot':v>=55?'set':v>=35?'mid':'cold';
function surv(bat,bw){return Math.max(.02,Math.min(.2,.05+(bat.bat-70)/200-(bw.bowl-75)/250))}
const CM={
1:['nudged into the gap for a single','dabbed to third man, one','pushed to mid-on, they scamper through','tucked off the pads for one'],
2:['driven into the gap, they come back for two','clipped wide of deep square, two runs','worked through midwicket, easy two'],
3:['placed into the deep, they run three','superb running, three taken','chased down just inside the rope, three'],
4:['FOUR! Crunched through the covers','FOUR! Pulled hard, one bounce over the rope','FOUR! Delicate late cut, beats third man','FOUR! Straight past the bowler'],
6:['SIX! Launched into the second tier','SIX! Muscled over long-on','SIX! Ramp shot, sails over fine leg','SIX! Out of the ground, the crowd is on its feet']};
function totals(m){const t=[0,0];m.inns.forEach(x=>{if(!x.sup)t[x.bat]+=x.runs});return t}
function aiDeclare(m){const I=cur(m),n=m.inns.length,t=totals(m),lead=t[I.bat]-t[1-I.bat];
 if((n===3&&lead>=200)||(n===1&&I.runs>=380)||(n===2&&lead>=250)){I.done=true;I.dec=true;addC(m,`${m.t[I.bat].n} declare at ${I.runs}/${I.wk}.`,'x')}}
function declare(m){const I=cur(m);I.done=true;I.dec=true;addC(m,`${m.t[I.bat].n} declare at ${I.runs}/${I.wk}.`,'x')}
// called when current innings is done. returns 'fo' if a follow-on decision is pending
function advance(m){const I=m.inns,n=I.length,L=I[n-1];
 if(!m.cfg.test){
  if(L.sup){const sups=I.filter(x=>x.sup);
   if(sups.length%2===1){startInn(m,1-L.bat,{ov:1,sup:true,tg:L.runs+1});return}
   const A=sups[sups.length-2];
   if(L.runs>=L.tg)return finish(m,L.bat,'won the Super Over');
   if(L.runs<A.runs)return finish(m,A.bat,'won the Super Over');
   m.so++;if(m.so>=3){const w=R(2);return finish(m,w,'won the bowl-out after three tied Super Overs!')}
   addC(m,'Super Over tied! Another one!','x');startInn(m,L.bat,{ov:1,sup:true});return}
  if(n===1){startInn(m,1-L.bat,{ov:m.cfg.ov,tg:L.runs+1});return}
  const A=I[0],B=I[1];
  if(B.runs>=B.tg){const left=B.ov*6-B.b;return finish(m,B.bat,`won by ${pl(10-B.wk,'wicket')}${left?` (${pl(left,'ball')} left)`:''}`)}
  if(B.runs<A.runs)return finish(m,A.bat,`won by ${pl(A.runs-B.runs,'run')}`);
  addC(m,'MATCH TIED! We go to a Super Over!','x');startInn(m,B.bat,{ov:1,sup:true});return}
 if(m.timeUp)return finish(m,null,'Match drawn — time ran out on day 5');
 const t=totals(m);
 if(n===1){startInn(m,1-L.bat,{});return}
 if(n===2){const f=I[0].bat,lead=t[f]-t[1-f];
  if(lead>=FOLLOW_ON&&!m.foDone){m.pend={k:'fo',team:f,lead};if(!m.t[f].h)return decideFO(m,true);return 'fo'}
  startInn(m,f,{});return}
 if(n===3){const a=L.bat,o=1-a,d=t[a]-t[o];
  if(d<0)return finish(m,o,`won by an innings and ${pl(-d,'run')}`);
  startInn(m,o,{tg:d+1});return}
 const o=1-L.bat;
 if(L.runs>=L.tg)return finish(m,L.bat,`won by ${pl(10-L.wk,'wicket')}`);
 if(L.runs===L.tg-1&&!L.dec)return finish(m,null,'Match TIED — only the third tied Test ever!');
 return finish(m,o,`won by ${pl(L.tg-1-L.runs,'run')}`)}
function decideFO(m,enf){const f=m.pend.team;m.foDone=true;m.pend=null;
 if(enf){addC(m,`${m.t[f].n} enforce the follow-on!`,'x');startInn(m,1-f,{})}else startInn(m,f,{})}
function finish(m,w,txt){m.res={w,txt:w==null?txt:`${m.t[w].n} ${txt}`};
 // player of the match
 let best=null;m.inns.forEach(I=>{const T=m.t[I.bat],B=m.t[I.bowl];
  I.bats.forEach(b=>{if(!b.b)return;const s=b.r+(b.r>=50?20:0)+(I.bat===w?10:0);const p=T.xi[b.i].n;if(!best||s>best.s)best={s,n:p,t:T.n,d:`${b.r}${b.out?'':'*'} (${b.b})`}});
  Object.entries(I.bw).forEach(([i,f])=>{const s=f.w*22-f.r*.4+(I.bowl===w?10:0);if(f.w&&(!best||s>best.s))best={s,n:B.xi[i].n,t:B.n,d:`${f.w}/${f.r}`}})});
 m.res.potm=best;addC(m,m.res.txt+'.','x');return 'end'}
function scoreStr(m,i){const ins=m.inns.filter(x=>x.bat===i&&!x.sup);if(!ins.length)return 'Yet to bat';
 return ins.map(x=>`${x.runs}${x.wk<10?'/'+x.wk:''}${x.dec?'d':''}`).join(' & ')+(m.cfg.test?'':` (${ovs(ins[0].b)})`)}
// instant simulation (AI everywhere)
function simToEnd(m,stopAtInnEnd){let guard=0;
 while(!m.res&&guard++<20000){const I=cur(m);
  if(I.done){if(stopAtInnEnd)return;const r=advance(m);if(r==='fo')decideFO(m,true);continue}
  if(I.cur==null)setBowler(m,aiBowler(m));
  autoBall(m)}}

/* ================= TOURNAMENTS ================= */
function rr(ids){const a=ids.slice();if(a.length%2)a.push(null);const n=a.length,rounds=[];
 for(let r=0;r<n-1;r++){const p=[];for(let i=0;i<n/2;i++){const x=a[i],y=a[n-1-i];if(x&&y)p.push(r%2?[y,x]:[x,y])}rounds.push(p);a.splice(1,0,a.pop())}return rounds}
function newTour(c,o){const T={cid:c.id,pool:c.pool,human:{},ov:o.ov,test:!!o.test,xk:o.test?'test':(c.xi||'t20'),fx:[],stage:'group',tab:{},groups:[],champ:null,kind:c.kind};
 o.mine.forEach((id,i)=>{if(id)T.human[id]=i+1});
 if(c.kind==='series'){T.ids=o.pair;T.stage='series';for(let i=0;i<o.len;i++)T.fx.push({a:o.pair[i%2],b:o.pair[(i+1)%2],st:o.len===1?(c.id==='wtc'?'Final':'One-off match'):`${ordinal(i+1)} ${T.test?'Test':'match'}`});return T}
 const ids=c.teams||POOLS[c.pool].teams.map(t=>t[0]);T.ids=ids;const g=c.groups;
 for(let k=0;k<g;k++)T.groups.push([]);
 ids.forEach((id,i)=>{const p=i%(2*g);T.groups[p<g?p:2*g-1-p].push(id);T.tab[id]={p:0,w:0,l:0,t:0,d:0,pts:0,rf:0,bf:0,ra:0,bb:0}});
 const rs=T.groups.map(gr=>rr(gr)),mx=Math.max(...rs.map(r=>r.length));
 for(let r=0;r<mx;r++)rs.forEach((gr,k)=>(gr[r]||[]).forEach(([a,b])=>T.fx.push({a,b,st:g>1?`Group ${'ABCD'[k]}`:'League',g:k})));
 T.adv=c.adv;return T}
const nrr=x=>x.bf&&x.bb?((x.rf/x.bf-x.ra/x.bb)*6):0;
function standings(T,k){return T.groups[k].slice().sort((a,b)=>T.tab[b].pts-T.tab[a].pts||nrr(T.tab[b])-nrr(T.tab[a]))}
function nextFx(T){return T.fx.find(f=>!f.res)}
function recordFx(T,f,m){recForm(T,m);const w=m.res.w;f.res={w:w==null?null:m.t[w].id,txt:m.res.txt,sa:`${m.t[0].s} ${scoreStr(m,0)}`,sb:`${m.t[1].s} ${scoreStr(m,1)}`,potm:m.res.potm};
 if(T.stage==='group'){const ins=m.inns.filter(x=>!x.sup);
  ins.forEach(I=>{const ta=T.tab[m.t[I.bat].id],tb=T.tab[m.t[I.bowl].id],balls=I.wk>=10?I.ov*6:I.b;ta.rf+=I.runs;ta.bf+=balls;tb.ra+=I.runs;tb.bb+=balls});
  [0,1].forEach(i=>{const x=T.tab[m.t[i].id];x.p++;if(w==null){x.d++;x.pts+=1}else if(w===i){x.w++;x.pts+=2}else x.l++})}
 progress(T)}
function progress(T){if(nextFx(T))return;const c=COMPS.find(x=>x.id===T.cid);
 if(T.stage==='series'){const w={};T.fx.forEach(f=>{if(f.res.w)w[f.res.w]=(w[f.res.w]||0)+1});const [a,b]=T.ids,wa=w[a]||0,wb=w[b]||0;
  T.stage='done';T.champ=wa>wb?a:wb>wa?b:null;T.sum=wa===wb?`Series drawn ${wa}-${wb}`:`${tname(T,T.champ)} win ${Math.max(wa,wb)}-${Math.min(wa,wb)}`;onChamp(T);return}
 if(T.stage==='group'){const q=T.groups.map((g,k)=>standings(T,k).slice(0,T.adv));let pairs;
  if(T.groups.length===1){const s=q[0];pairs=T.adv>=4?[[s[0],s[3]],[s[1],s[2]]]:[[s[0],s[1]]]}
  else if(T.groups.length===2)pairs=[[q[0][0],q[1][1]],[q[1][0],q[0][1]]];
  else pairs=[[q[0][0],q[1][1]],[q[1][0],q[0][1]],[q[2][0],q[3][1]],[q[3][0],q[2][1]]];
  T.stage='ko';addKO(T,pairs);return}
 if(T.stage==='ko'){const last=T.fx.filter(f=>f.ko===T.kr);const ws=last.map(f=>f.res.w||f.a);
  if(ws.length===1){T.stage='done';T.champ=ws[0];T.sum=`${tname(T,ws[0])} are champions!`;onChamp(T);return}
  const p=[];for(let i=0;i<ws.length;i+=2)p.push([ws[i],ws[i+1]]);addKO(T,p)}}
function addKO(T,pairs){T.kr=(T.kr||0)+1;const lab=pairs.length===1?'Final':pairs.length===2?'Semi-final':'Quarter-final';pairs.forEach((p,i)=>T.fx.push({a:p[0],b:p[1],st:`${lab}${pairs.length>1?' '+(i+1):''}`,ko:T.kr}))}
function onChamp(T){if(T.champ&&T.human[T.champ]){const c=COMPS.find(x=>x.id===T.cid);REC.trophies.unshift({c:c.name,t:tname(T,T.champ),d:new Date().toLocaleDateString()});REC.trophies=REC.trophies.slice(0,30);saveRec()}}
const tname=(T,id)=>findTeam(T.pool,id)[1];
function fxMatch(T,f){const ha=T.human[f.a]||0,hb=T.human[f.b]||0;
 const ts=[teamObj(T.pool,f.a,T.xk,ha),teamObj(T.pool,f.b,T.xk,hb)];
 ts.forEach(t=>{t.xi0=t.xi.map(p=>p.n);const sv=T.sel&&T.sel[t.id];if(sv){const sq=squadOf(t),xi=sv.map(n=>sq.find(p=>p.n===n)).filter(Boolean);if(xi.length===11)t.xi=xi;if(T.cap&&T.cap[t.id]&&t.xi.some(p=>p.n===T.cap[t.id]))setCap(t,T.cap[t.id])}});
 return mkMatch(ts[0],ts[1],{ov:T.test?null:T.ov,test:T.test,pro:SET.pro,diff:SET.diff,ko:!!f.ko,label:f.st,tour:true})}
function aiBest(m){[0,1].forEach(i=>{const t=m.t[i];if(t.h||m.cfg.diff==='easy')return;const B=bestXI(m,i),sq=squadOf(t);t.xi=B.xi.map(n=>sq.find(p=>p.n===n));if(!t.xi.some(p=>p.c)){const c=t.xi.slice().sort((a,b)=>valOf(m,b)-valOf(m,a))[0];setCap(t,c.n)}})}
function simFx(T,f){const m=fxMatch(T,f);m.cond=randCond(m);const pS=S.T;S.T=T;try{aiBest(m)}finally{S.T=pS}m.t[0].h=0;m.t[1].h=0;m.toss=R(2);startInn(m,R(2),{ov:m.cfg.ov});simToEnd(m);recordFx(T,f,m)}

/* ================= SCREENS ================= */
const app=$('#app');
let NAVH=[];
function setBack(){const b=$('#backb');if(b)b.hidden=S.scr==='home'||!S.scr}
function goBack(){const t=NAVH[NAVH.length-1]||'home';if(S.scr==='match'&&S.m&&!S.m.res&&!S.m.done)openConfirmLeave(t);else go(t)}
function go(s){if(NAVH[NAVH.length-1]===s)NAVH.pop();else if(S.scr&&S.scr!==s&&S.scr!=='match'){NAVH.push(S.scr);if(NAVH.length>20)NAVH.shift()}if(s!=='match')document.body.classList.remove('inmatch');if(s!=='match')hush();if(s!=='match')bgStop();S.scr=s;render();scrollTo(0,0)}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{if(S.scr==='match'&&S.m&&!S.m.res&&!S.m.done){openConfirmLeave(b.dataset.go)}else go(b.dataset.go)}));
$('#backb').addEventListener('click',goBack);
function render(){closeOv();setBack();({home:scrHome,quick:scrQuick,comps:scrComps,tsetup:scrTSetup,hub:scrHub,match:scrMatch,records:scrRecords,players:scrPlayers,how:scrHow}[S.scr]||scrHome)()}

const STADIUM=`<svg viewBox="0 0 500 410" aria-hidden="true"><defs>
<radialGradient id="gr" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#2f9a5c"/><stop offset=".7" stop-color="#1a6f3f"/><stop offset="1" stop-color="#0f4a2a"/></radialGradient>
<radialGradient id="lt" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<pattern id="cr" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.6" fill="#e9dfc6" opacity=".35"/><circle cx="7.5" cy="7" r="1.4" fill="#e3263f" opacity=".35"/></pattern></defs>
<ellipse cx="250" cy="230" rx="245" ry="175" fill="#0b2216"/><ellipse cx="250" cy="230" rx="245" ry="175" fill="url(#cr)"/>
<ellipse cx="250" cy="236" rx="205" ry="140" fill="url(#gr)" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="3 5"/>
${[0,1,2,3,4,5].map(i=>`<ellipse cx="250" cy="236" rx="${190-i*30}" ry="${130-i*20.5}" fill="none" stroke="#fff" stroke-opacity=".05" stroke-width="12"/>`).join('')}
<ellipse cx="250" cy="236" rx="85" ry="58" fill="none" stroke="#fff" stroke-opacity=".35" stroke-dasharray="4 5"/>
<rect x="232" y="186" width="36" height="100" rx="3" fill="#c9b27a"/><rect x="232" y="186" width="36" height="100" rx="3" fill="url(#cr)" opacity=".15"/>
<g stroke="#fff" stroke-width="2"><line x1="226" y1="200" x2="274" y2="200"/><line x1="226" y1="272" x2="274" y2="272"/></g>
<g fill="#f5f2e9"><rect x="244" y="190" width="2.5" height="10"/><rect x="249" y="190" width="2.5" height="10"/><rect x="254" y="190" width="2.5" height="10"/><rect x="244" y="272" width="2.5" height="10"/><rect x="249" y="272" width="2.5" height="10"/><rect x="254" y="272" width="2.5" height="10"/></g>
${[[40,40],[460,40],[30,380],[470,380]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="70" fill="url(#lt)" opacity=".35"/><rect x="${x-14}" y="${y-8}" width="28" height="14" rx="2" fill="#fffbe6"/>`).join('')}
</svg>`;
function HSTAD(){const fx=Array.from({length:34},()=>{const a=rng()*6.283,t=.8+rng()*.17;return `<circle class="hfx" cx="${(300+Math.cos(a)*300*t).toFixed(1)}" cy="${(200+Math.sin(a)*205*t).toFixed(1)}" r="1.6" fill="#fff" style="animation-delay:${(rng()*2.6).toFixed(2)}s"/>`}).join('');
 return `<svg class="hfld" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="hsg" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#66c98a"/><stop offset=".6" stop-color="#36985b"/><stop offset="1" stop-color="#1f6e40"/></radialGradient><linearGradient id="hsp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efdca6"/><stop offset="1" stop-color="#c2a462"/></linearGradient><pattern id="hcr" width="12" height="10" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.7" fill="#e3263f"/><circle cx="9" cy="2.5" r="1.6" fill="#f3c64d"/><circle cx="6" cy="7.5" r="1.7" fill="#58a9ea"/><circle cx="1" cy="8" r="1.5" fill="#f5f2e9"/><circle cx="11" cy="8" r="1.5" fill="#7dd3a0"/></pattern><radialGradient id="hlt" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect width="600" height="400" fill="url(#hsg)"/>


${[0,1,2,3,4,5].map(i=>`<ellipse cx="300" cy="200" rx="${300-i*44}" ry="${(200-i*30).toFixed(0)}" fill="none" stroke="#fff" stroke-opacity=".05" stroke-width="14"/>`).join('')}
<ellipse cx="300" cy="200" rx="286" ry="182" fill="none" stroke="#f5f2e9" stroke-opacity=".6" stroke-width="3"/><ellipse cx="300" cy="200" rx="132" ry="90" fill="none" stroke="#fff" stroke-opacity=".3" stroke-dasharray="3 6"/>
<rect x="286" y="138" width="28" height="124" rx="4" fill="url(#hsp)"/><g stroke="#fff" stroke-width="2" opacity=".9"><line x1="280" y1="152" x2="320" y2="152"/><line x1="280" y1="248" x2="320" y2="248"/></g><g fill="#f5f2e9"><rect x="294" y="143" width="3" height="3"/><rect x="299" y="143" width="3" height="3"/><rect x="304" y="143" width="3" height="3"/><rect x="294" y="254" width="3" height="3"/><rect x="299" y="254" width="3" height="3"/><rect x="304" y="254" width="3" height="3"/></g>
</svg>`}
const DL={1:'1 RUN',2:'2 RUNS',3:'3 RUNS',4:'FOUR',5:'DOT',6:'SIX'};
const flab=t=>`<span class="${t.length>5?'sm':''}">${t.replace(' ','<br>')}</span>`;
const DIE=()=>`<div class="tilt"><div class="die" id="die"><i class="core cx"></i><i class="core cy"></i><i class="core cz"></i>${[1,2,3,4,5,6].map(f=>`<div class="fc f${f}" data-f="${f}">${flab(DL[f])}</div>`).join('')}</div></div>`;
function resLabel(oc){const k=oc.kind;if(k==='out'){const h=oc.how||'';return [/^run out/.test(h)?'RUN OUT':/^st /.test(h)?'STUMPED':/^lbw/.test(h)?'LBW':/^b |^c & b/.test(h)?(/^c/.test(h)?'CAUGHT':'BOWLED'):'CAUGHT','k-out']}
 if(k==='runs')return oc.runs===6?['SIX','k-six']:oc.runs===4?['FOUR','k-four']:[`${oc.runs} RUN${oc.runs>1?'S':''}`,''];
 return ({dot:['DOT',''],wd:['WIDE','k-ext'],nb:['NO BALL','k-ext'],lb:['LEG BYE','k-ext'],b:['BYE','k-ext'],drop:['DROPPED','k-out'],fh:['FREE HIT','k-six']})[k]||['DOT','']}
function labelFace(f,t,cls,el){const d=el||$('#die');if(!d)return;d.querySelectorAll('.fc').forEach(e=>{const g=+e.dataset.f;if(g===f){e.className=`fc f${g} ${cls||''}`;e.innerHTML=flab(t);if(g===3||g===6)e.firstChild.style.transform='rotate(180deg)'}else if(e.className!==`fc f${g}`){e.className=`fc f${g}`;e.innerHTML=flab(DL[g])}})}

function scrHome(){clearInterval(homeTimer);const hon=COMPS.filter(c=>c.holder);
 app.innerHTML=`<section class="home1"><div class="hl">
  <span class="kick">Bat. Bowl. Bluff the toss.</span>
  <h1>Dice<br><b>Cricket</b></h1>
  <p class="lede">Real squads, real grounds. Plan the yorker, read the googly.</p>
  <div class="cta"><button class="btn red big" data-a="quick">Play a match<small>One over to a five-day Test</small></button><button class="btn big" data-a="comps">Tournaments<small>World Cups, Ashes, IPL &amp; more</small></button></div>
  <div class="links"><button id="setb">${TGI(TI.set)}Settings</button></div>
 </div><div class="drow" aria-hidden="true">${Array.from({length:9},()=>`<div class="hdice">${DIE().replace(' id="die"','')}</div>`).join('')}</div></section>
 <div class="ticker"><span>Holding the silverware</span><div class="shelf">${hon.map(c=>`<div class="tro"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.4M17 6h2.5a2.5 2.5 0 0 1-2.6 3.4M12 14v3M8.5 20h7l-1-3h-5z"/></svg><div><b>${esc(c.holder)}</b><i>${esc(c.name)}</i></div></div>`).join('')}</div></div>`;
 app.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>go(b.dataset.a));
 $('#setb').onclick=()=>{ov(`<h2>Settings</h2><p class="muted" style="margin-top:2px">Tweak it your way. We won't judge. Much.</p><div class="toggles" style="flex-direction:column;align-items:stretch">${tgl('band','Trumpet band')}${tgl('voice','Voice commentary')}${!TTS&&window.speechSynthesis&&BV.list.length?`<label class="vsel">Commentator voice <select id="vname">${BV.list.map(v=>`<option value="${esc(v.name)}" ${BV.v&&BV.v.name===v.name?'selected':''}>${esc(v.name.replace(/^Microsoft |^Google /,''))} (${esc(v.lang)})</option>`).join('')}</select></label>`:''}${tgl('snd','Sound effects')}${tgl('pro','Pro mode: the computer can use DRS too')}${tgl('auto','Auto-pick my bowlers (I trust the captain)')}${tgl('pure','Pure luck: ignore every stat')}</div><div style="margin-top:14px"><button class="btn red" id="setok">Done</button></div>`);
  $('#md').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;SET[k]=!SET[k];saveSet();if(k==='voice'){SET.voice?say('Voice commentary on.'):hush()}b.classList.toggle('on',SET[k]);b.setAttribute('aria-pressed',SET[k])});const vn=$('#vname');if(vn)vn.onchange=()=>{SET.vname=vn.value;saveSet();bvLoad();const o=SET.voice;SET.voice=true;say('Oh, what a shot! That is out of here!');SET.voice=o};$('#setok').onclick=closeOv};
 const KS=['six','bowled','four','caught','lbw','r2','stumped','wide','runout','dot','notout'],TT=POOLS.intl.teams;let i=0;
 const show=()=>{const ds=[...app.querySelectorAll('.drow .hdice')];if(S.scr!=='home'||!ds.length)return clearInterval(homeTimer);spinN++;
  ds.forEach((w,j)=>{const kk=KS[i++%KS.length],f=1+R(6),lb=KLAB[kk]||['DOT',''],d=w.querySelector('.die');
   setTimeout(()=>{if(!w.isConnected)return;labelFace(f,lb[0],lb[1],d);w.style.opacity=1;d.style.transform=faceT(f,spinN*3+j);if(!RM())try{w.animate([{transform:'translateY(-70px)',opacity:0},{opacity:1,offset:.2},{transform:'translateY(0)',offset:.6},{transform:'translateY(-12px)',offset:.8},{transform:'translateY(0)'}],{duration:1000,easing:'ease-out'})}catch(e){}},j*140)})};show();homeTimer=setInterval(show,3600)}
 function oldShow(){const HS=[[34,36],[64,34],[48,62],[28,66],[70,64],[50,28],[40,48],[62,50]];const ds=[],hr=app,W=0,H=0,sl=HS;
  ds.forEach((w,j)=>{const kk=KS[i++%KS.length],f=1+R(6),lb=KLAB[kk]||['DOT',''],d=w.querySelector('.die'),a=rng()*Math.PI*2,D=Math.max(W,H)*.9,dx=Math.cos(a)*D,dy=Math.sin(a)*D-H*.25;
   setTimeout(()=>{if(!w.isConnected)return;labelFace(f,lb[0],lb[1],d);w.style.left=sl[j][0]+'%';w.style.top=sl[j][1]+'%';w.style.opacity=1;d.style.transform=faceT(f,spinN*3+j);try{w.animate([{transform:`translate(${dx}px,${dy}px)`,opacity:0},{opacity:1,offset:.15},{transform:'translate(0,0)',offset:.62},{transform:`translate(${(-dx*.05).toFixed(1)}px,${(-dy*.05).toFixed(1)}px)`,offset:.8},{transform:'translate(0,0)'}],{duration:1100,easing:'cubic-bezier(.25,.7,.35,1)'})}catch(e){}if(!RM()){const rg=document.createElement('i');rg.className='hring';rg.style.left=sl[j][0]+'%';rg.style.top=`calc(${sl[j][1]}% + 16px)`;hr.appendChild(rg);setTimeout(()=>rg.remove(),1500)}},j*220)});if(!RM())setTimeout(()=>{if(hr.isConnected)try{hr.animate([{transform:'translate(0,0)'},{transform:'translate(-3px,2px)'},{transform:'translate(3px,-1px)'},{transform:'translate(-1px,1px)'},{transform:'translate(0,0)'}],{duration:300})}catch(e){}},2*220+690)}

let homeTimer=0;
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const TI={band:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',voice:'<path d="M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',snd:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',pro:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 21h8M12 16v5"/>',auto:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3-6.5 7-6.8M15 18l2 2 4-4"/>',pure:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/><circle cx="12" cy="12" r="1.2"/>',players:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.4M17 6h2.5a2.5 2.5 0 0 1-2.6 3.4M12 14v3M8.5 20h7l-1-3h-5z"/>',how:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',set:'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'};
const TGI=p=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function tgl(k,l){return `<button class="tg ${SET[k]?'on':''}" data-t="${k}" aria-pressed="${!!SET[k]}"><span class="sw"></span>${TI[k]?TGI(TI[k]):''}${l}</button>`}
function bindTgl(){app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;SET[k]=!SET[k];saveSet();if(k==='voice'){SET.voice?say('Voice commentary on.'):hush()}b.classList.toggle('on',SET[k]);b.setAttribute('aria-pressed',SET[k])})}
const ROT={1:[90,0],2:[180,0],3:[0,-90],4:[0,90],5:[0,0],6:[-90,0]};
let spinN=0;
function faceT(f,n){const [x,z]=ROT[f];return `rotateX(${x+720*n}deg) rotateY(${720*n+(n%2?360:0)}deg) rotateZ(${z}deg)`}

/* ---- quick match ---- */
function scrQuick(){const q=S.q,teams=POOLS[q.pool].teams.filter(t=>q.fmt!=='T'||q.pool!=='intl'||t[5]||true);
 const testOk=q.pool==='intl';if(q.fmt==='T'&&!testOk)q.fmt=5;
 const sl=(id,n)=>{if(!id)return `<span class="bd" style="--a:#24402f;--b:#24402f">?</span><div><b>${n===1?(q.mode==='ai'?'Your team':'Player 1'):(q.mode==='ai'?'AI opponent':'Player 2')}</b><div class="muted" style="font-size:13px">Tap a team above</div></div>`;const t=findTeam(q.pool,id);return `${badge(t)}<div><b>${esc(t[1])}</b><div class="muted" style="font-size:13px">${n===1?(q.mode==='ai'?'You':'Player 1'):(q.mode==='ai'?'Computer':'Player 2')}</div></div>`};
 const tsc=(app.querySelector('.qk .teams')||{}).scrollTop||0;
 const tcol=id=>{if(!id)return '';const t=findTeam(q.pool,id);return `--a:${t[2]};--b:${t[3]}`};
 app.innerHTML=`<section class="qk"><h2 class="sec">Pick your battle</h2>
 <div class="qset"><label class="qsel"><span>Players</span><select data-q="mode"><option value="ai" ${q.mode==='ai'?'selected':''}>1 Player vs AI</option><option value="2p" ${q.mode==='2p'?'selected':''}>2 Players</option></select></label><label class="qsel"><span>Difficulty</span><select data-q="df">${Object.entries(DIFF).map(([k,d])=>`<option value="${k}" ${SET.diff===k?'selected':''}>${esc(d.l)}</option>`).join('')}</select></label>
 <label class="qsel"><span>Format</span><select data-q="fmt">${FMTS.map(f=>`<option value="${f.k}" ${q.fmt===f.k?'selected':''} ${f.k==='T'&&!testOk?'disabled':''}>${esc(f.l)}${f.k==='T'&&!testOk?' (internationals only)':''}</option>`).join('')}</select></label>
 <label class="qsel"><span>Squads</span><select data-q="pool">${Object.entries(POOLS).map(([k,p])=>`<option value="${k}" ${q.pool===k?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label></div>
 <div class="qtl">${q.t1?'Now pick the opponent':'Pick your team'}</div>
 <div class="teams">${teams.map(t=>`<button class="tcard ${q.t1===t[0]?'s1':q.t2===t[0]?'s2':''}" data-id="${t[0]}" style="--a:${t[2]};--b:${t[3]}">${q.t1===t[0]?'<span class="pk">'+(q.mode==='ai'?'You':'P1')+'</span>':q.t2===t[0]?'<span class="pk">'+(q.mode==='ai'?'AI':'P2')+'</span>':''}${badge(t)}<span>${esc(t[1])}</span></button>`).join('')}</div>
 <div class="qbar"><div class="vs"><div class="slot${q.t1?' on':''}" style="${tcol(q.t1)}">${sl(q.t1,1)}</div><b class="v">VS</b><div class="slot r${q.t2?' on':''}" style="${tcol(q.t2)}">${sl(q.t2,2)}</div></div><div class="qbtn"><button class="btn red" id="qs" ${q.t1&&q.t2?'':'disabled'}>Next</button><button class="btn" id="qr">Surprise me</button></div></div></section>`;
 {const k=app.querySelector('.qk');k.style.setProperty('--qt',(k.getBoundingClientRect().top+scrollY)+'px');const tl=k.querySelector('.teams');if(tl)tl.scrollTop=tsc}
 app.querySelectorAll('select[data-q]').forEach(s=>s.onchange=()=>{const v=s.value,k=s.dataset.q;if(k==='mode')q.mode=v;else if(k==='df'){SET.diff=v;saveSet()}else if(k==='fmt')q.fmt=v==='T'?'T':+v;else{q.pool=v;q.t1=q.t2=null}scrQuick()});app.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{SET.diff=b.dataset.df;saveSet();scrQuick()});
 app.querySelectorAll('[data-fmt]').forEach(b=>b.onclick=()=>{if(b.disabled)return;q.fmt=b.dataset.fmt==='T'?'T':+b.dataset.fmt;scrQuick()});
 app.querySelectorAll('[data-pool]').forEach(b=>b.onclick=()=>{q.pool=b.dataset.pool;q.t1=q.t2=null;scrQuick()});
 const paint=()=>{app.querySelectorAll('.tcard[data-id]').forEach(c=>{const id=c.dataset.id,a=q.t1===id,b2=q.t2===id;c.classList.toggle('s1',a);c.classList.toggle('s2',b2);const p=c.querySelector('.pk');if(p)p.remove();if(a||b2)c.insertAdjacentHTML('afterbegin',`<span class="pk">${a?(q.mode==='ai'?'You':'P1'):(q.mode==='ai'?'AI':'P2')}</span>`)});
  const tl=app.querySelector('.qtl');if(tl)tl.textContent=q.t1&&q.t2?'Ready. Tap Next':q.t1?'Now pick the opponent':'Pick your team';
  const vs=app.querySelector('.qbar .vs');if(vs)vs.innerHTML=`<div class="slot${q.t1?' on':''}" style="${tcol(q.t1)}">${sl(q.t1,1)}</div><b class="v">VS</b><div class="slot r${q.t2?' on':''}" style="${tcol(q.t2)}">${sl(q.t2,2)}</div>`;
  $('#qs').disabled=!(q.t1&&q.t2)};
 app.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const id=b.dataset.id;if(q.t1===id)q.t1=null;else if(q.t2===id)q.t2=null;else if(!q.t1)q.t1=id;else q.t2=id;paint()});
 $('#qr').onclick=()=>{const ids=POOLS[q.pool].teams.map(t=>t[0]);q.t1=pick(ids);do{q.t2=pick(ids)}while(q.t2===q.t1);paint()};
 $('#qs').onclick=()=>{const test=q.fmt==='T',xk=test?'test':'t20';
  const m=mkMatch(teamObj(q.pool,q.t1,xk,1),teamObj(q.pool,q.t2,xk,q.mode==='2p'?2:0),{ov:test?null:q.fmt,test,pro:SET.pro,diff:SET.diff,label:test?'Test match':`${q.fmt}-over match`});
  S.m=m;S.ctx='quick';preMatch()}}

/* ---- toss ---- */
function tossFlow(){const m=S.m,[A,B]=m.t;const caller=A.h?0:B.h?1:0;const who=m.t[caller];
 const isHuman=!!who.h;
 ov(`<h2>The toss</h2><p class="muted">${esc(m.cfg.label)} · ${esc(A.n)} vs ${esc(B.n)}${m.cfg.pro?' · Pro mode':''} · ${esc(DF(m).l)} difficulty</p>
 <div class="cstage"><div class="ctilt"><div class="coin3" id="coin">${Array.from({length:9},(_,i)=>`<div class="ce" style="transform:translateZ(${i-4}px)"></div>`).join('')}<div class="cf ch" style="transform:translateZ(5px)"><svg viewBox="0 0 100 100"><g fill="#8a6510" stroke="#fff3c4" stroke-width="1.2"><path d="M22 58 L28 30 L40 46 L50 24 L60 46 L72 30 L78 58 Z"/><rect x="22" y="60" width="56" height="9" rx="2"/></g><circle cx="50" cy="20" r="4" fill="#8a6510"/><text x="50" y="88" text-anchor="middle" font-family="Teko,sans-serif" font-size="17" font-weight="700" fill="#7a5a0c">HEADS</text></svg></div><div class="cf ct" style="transform:rotateX(180deg) translateZ(5px)"><svg viewBox="0 0 100 100"><g fill="#8a6510" stroke="#fff3c4" stroke-width="1.2"><g transform="rotate(-35 50 46)"><rect x="45" y="14" width="10" height="44" rx="5"/><rect x="47.5" y="56" width="5" height="16" rx="2"/></g><g transform="rotate(35 50 46)"><rect x="45" y="14" width="10" height="44" rx="5"/><rect x="47.5" y="56" width="5" height="16" rx="2"/></g></g><circle cx="50" cy="30" r="7" fill="#b3263a" stroke="#fff3c4" stroke-width="1.2"/><text x="50" y="92" text-anchor="middle" font-family="Teko,sans-serif" font-size="17" font-weight="700" fill="#7a5a0c">TAILS</text></svg></div></div></div><div class="cshadow" id="cshad"></div></div><div class="tres" id="tres"></div>
 <p style="text-align:center" id="tmsg">${isHuman?`${esc(pname(who))}, heads or tails? No pressure. Only the whole match.`:`${esc(who.n)} are calling it…`}</p>
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap" id="tbtn">${isHuman?`<button class="btn gold" data-c="H">Heads</button><button class="btn gold" data-c="T">Tails</button>`:`<button class="btn gold" data-c="${pick(['H','T'])}">Flip the coin</button>`}</div>`);
 $('#md').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const call=b.dataset.c,res=pick(['H','T']);$('#tbtn').innerHTML='';const c=$('#coin');SFX.coin();{const fin=(res==='H'?0:180)+360*5,ez='cubic-bezier(.25,.7,.35,1)';try{c.animate([{transform:'translateY(0) rotateX(0deg)'},{transform:`translateY(-130px) rotateX(${fin*.55}deg)`,offset:.45},{transform:`translateY(0) rotateX(${fin}deg)`,offset:.82},{transform:`translateY(-14px) rotateX(${fin}deg)`,offset:.9},{transform:`translateY(0) rotateX(${fin}deg)`}],{duration:1700,easing:ez,fill:'forwards'});$('#cshad').animate([{transform:'scale(1)',opacity:1},{transform:'scale(.45)',opacity:.35,offset:.45},{transform:'scale(1)',opacity:1,offset:.82},{transform:'scale(.85)',offset:.9},{transform:'scale(1)',opacity:1}],{duration:1700,fill:'forwards'})}catch(e){c.style.transform=`rotateX(${fin}deg)`}}
  setTimeout(()=>{{const tr=$('#tres');if(tr)tr.textContent=res==='H'?'Heads!':'Tails!'}const win=call===res?caller:1-caller,W=m.t[win];m.toss=win;
   if(W.h){$('#tmsg').innerHTML=`<b>${esc(W.n)}</b> (${esc(pname(W))}) won the toss!`;$('#tbtn').innerHTML=`<button class="btn red" data-b="bat">Bat first</button><button class="btn" data-b="bowl">Bowl first</button>`;
    $('#md').querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>startMatch(x.dataset.b==='bat'?win:1-win,`${W.n} won the toss and chose to ${x.dataset.b}.`))}
   else{const ch=m.cfg.test?(rng()<.7?'bat':'bowl'):(rng()<.6?'bowl':'bat');$('#tmsg').innerHTML=`<b>${esc(W.n)}</b> won the toss and will <b>${ch}</b> first.`;
    $('#tbtn').innerHTML=`<button class="btn red" id="tgo">Play ball!</button>`;$('#tgo').onclick=()=>startMatch(ch==='bat'?win:1-win,`${W.n} won the toss and chose to ${ch}.`)}},1800)})}
const pname=t=>t.h===1?(S.m&&S.m.t.some(x=>x.h===2)?'Player 1':'You'):t.h===2?'Player 2':'Computer';
function startMatch(bat,msg){const m=S.m;addC(m,msg,'x');startInn(m,bat,{ov:m.cfg.ov});if(S.scr&&S.scr!=='match'&&NAVH[NAVH.length-1]!==S.scr)NAVH.push(S.scr);S.scr='match';setBack();closeOv();scrMatch()}

/* ---- match screen ---- */
let busy=false;
function scrMatch(){const m=S.m;if(!m)return go('home');setTimeout(()=>{if(S.m===m&&$('#mom')&&!$('#mom').innerHTML)showMoment('ready',m.t[cur(m).bat])},0);document.body.classList.add('inmatch');if(cur(m))cur(m).hold=false;
 app.innerHTML=`<section class="mt"><div class="bug" id="bug"></div>
 <div class="arena">
  <svg class="fld" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><radialGradient id="g2" cx="45%" cy="32%" r="70%"><stop offset="0" stop-color="#66c98a"/><stop offset=".6" stop-color="#36985b"/><stop offset="1" stop-color="#1f6e40"/></radialGradient><filter id="cly" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="2.5" stdDeviation="2" flood-color="#021a0e" flood-opacity=".55"/></filter><linearGradient id="pch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efdca6"/><stop offset="1" stop-color="#c2a462"/></linearGradient><radialGradient id="l2" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <rect width="800" height="400" fill="#0b2418"/><ellipse cx="400" cy="214" rx="392" ry="232" fill="#0e4a2a"/><ellipse cx="400" cy="200" rx="390" ry="230" fill="url(#g2)"/><ellipse cx="400" cy="196" rx="380" ry="222" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="8"/>
  ${[0,1,2,3,4,5,6].map(i=>`<ellipse cx="400" cy="200" rx="${370-i*50}" ry="${215-i*30}" fill="none" stroke="#fff" stroke-opacity=".045" stroke-width="22"/>`).join('')}
  <ellipse cx="400" cy="200" rx="372" ry="214" fill="none" stroke="#f5f2e9" stroke-opacity=".6" stroke-width="5" filter="url(#cly)"/>
  <rect x="300" y="178" width="200" height="44" rx="12" fill="url(#pch)" filter="url(#cly)"/>
  <g stroke="#fff" stroke-width="2.5" opacity=".9"><line x1="322" y1="172" x2="322" y2="228"/><line x1="478" y1="172" x2="478" y2="228"/></g>
  <g fill="#f5f2e9"><rect x="306" y="191" width="8" height="3"/><rect x="306" y="198" width="8" height="3"/><rect x="306" y="205" width="8" height="3"/><rect x="486" y="191" width="8" height="3"/><rect x="486" y="198" width="8" height="3"/><rect x="486" y="205" width="8" height="3"/></g>
  <circle cx="60" cy="30" r="120" fill="url(#l2)" opacity=".4"/><circle cx="740" cy="30" r="120" fill="url(#l2)" opacity=".4"/><ellipse cx="400" cy="200" rx="205" ry="120" fill="none" stroke="#fff" stroke-opacity=".3" stroke-dasharray="3 6"/><circle id="pmark" r="4.5" fill="#ff5a6e" opacity="0"/><g id="trk"></g><g id="fldg"></g><circle id="ballp" r="4.5" fill="#d8262f" stroke="#fff" stroke-width="1.3" opacity="0"/>
  <text x="400" y="380" text-anchor="middle" fill="#fff" opacity=".2" font-family="Teko,Arial Narrow,sans-serif" font-size="34">${esc(m.cfg.label||'')}</text></svg>
  <div class="shadow"></div><div class="dicewrap">${DIE()}</div>
  <div class="flash" id="flash"></div>
  <div class="info" id="info" style="display:none"></div>
  <div class="tvs" id="tvs"></div>
 </div>
 <div class="lastb" id="lastb"></div><div class="deck" id="deck"></div><div class="ctrl" id="ctrl"></div></section>
 <aside class="drawer" id="drawer" aria-label="Match details"><div class="dhd"><h3 style="font-size:28px">Match details</h3><button class="btn" id="dclose">Close</button></div><div class="panel" id="now"></div><div class="panel"><h3 style="font-size:24px;margin-bottom:8px">Commentary</h3><div class="comm" id="comm"></div></div></aside>`;$('#dclose').onclick=()=>$('#drawer').classList.remove('on');
 const d=$('#die');d.style.transition='none';d.style.transform=faceT(1,spinN);d.offsetHeight;d.style.transition='';
 bgStart();upd();if(cur(m).done&&!m.res)innBreak();else if(m.res)showResult()}
const CI={skip:'<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>',back:'<path d="M15 5l-7 7 7 7"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',aover:'<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>',ainn:'<path d="M5 6l9 6-9 6zM18 6v12"/>',dec:'<path d="M5 21V4h11l-2 4 2 4H5"/>',card:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',dets:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',voice:'<path d="M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',band:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',voice0:'<path d="M4 9h4l5-4v14l-5-4H4zM17 9.5l5 5M22 9.5l-5 5"/>',band0:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M3 3l18 18"/>'};
const CS={aover:'Auto',ainn:'Sim',card:'Score',dets:'Info'};
const cb=(id,l,cls,ex,ic)=>`<button class="btn ib ${cls||''}" id="${id}" aria-label="${l}" title="${l}"${ex||''}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CI[ic||id]}</svg><span class="cl">${l}</span><span class="cs" aria-hidden="true">${CS[id]||l}</span></button>`;
function upd(){const m=S.m,I=cur(m),[A,B]=m.t;autoDeliver(m);
 const sideH=(i,r)=>{const T=m.t[i],bat=I.bat===i&&!m.res;return `<div class="side ${r?'r':''} ${bat?'bat':'idle'}">${badge(T,'lg')}<div><div class="nm">${esc(T.n)} <span class="muted" style="font-weight:500;font-size:12px">${pname(T)}</span></div><div class="sc ${m.inns.some(x=>x.bat===i&&!x.sup)?'':'yb'}">${esc(scoreStr(m,i))}</div></div></div>`};
 let mid='';
 if(m.res)mid=`<b>Result</b>${esc(m.res.txt)}`;
 else if(I.sup)mid=`<b>Super Over</b>${esc(m.t[I.bat].s)} ${I.runs}/${I.wk} (${ovs(I.b)})${I.tg?` · need ${Math.max(0,I.tg-I.runs)} off ${6-I.b}`:''}`;
 else if(I.tg){const need=I.tg-I.runs,left=I.ov?I.ov*6-I.b:null;mid=`<b>Need ${Math.max(0,need)}${left!=null?` off ${left}`:''}</b>${m.cfg.test?`${pl(10-I.wk,'wicket')} left · Day ${day(m)}`:`RRR ${left?(need*6/left).toFixed(2):'-'} · CRR ${I.b?(I.runs*6/I.b).toFixed(2):'0.00'}`}`}
 else if(m.cfg.test){const t=totals(m),o=1-I.bat;const diff=t[I.bat]-t[o];mid=`<b>Day ${day(m)} · ${ordinal(m.inns.length)} inns</b>${m.inns.length>1?(diff>=0?`${esc(m.t[I.bat].s)} lead by ${diff}`:`${esc(m.t[I.bat].s)} trail by ${-diff}`):`${esc(m.t[I.bat].s)} batting`}`}
 else mid=`<b>${ovs(I.b)} / ${I.ov} ov</b>CRR ${I.b?(I.runs*6/I.b).toFixed(2):'0.00'} · ${esc(m.cfg.label)}`;
 $('#bug').innerHTML=sideH(0,0)+`<div class="mid">${mid}</div>`+sideH(1,1);
 if(0){const c=m.cond;$('#info').innerHTML=c?`<span>${esc(VEN[c.v][0])} · ${esc(PITCH[pitchKey(c)].l)} · ${c.dn==='night'?'Lights':'Day'} · ${esc(WXE[c.wx.condition].l)}${c.wx.tempC!=null?' '+esc(Math.round(c.wx.tempC))+'°C':''}</span>`:''}
 {const tv=$('#tvs');if(tv){const TB=m.t[I.bat],BB=m.t[I.bowl],sx=I.bats[I.st],nx=I.bats[I.ns],bi=I.cur!=null?I.cur:I.prev,bw=bi!=null?I.bw[bi]:null;
  const br=(b,s)=>b&&!b.out?`<div class="tr${s?' on':''}"><span>${esc(sn(TB.xi[b.i].n))}${s?' *':''} <em class="cf ${cfCls(b.cf??45)}">${cfLab(b.cf??45)}</em></span><b>${b.r} <small>(${b.b})</small></b></div>`:'';
  tv.innerHTML=`<div class="ts">${badge(TB,'sm')}<div><b>${I.runs}/${I.wk}</b><small>${ovs(I.b)} ov${I.tg&&!m.res?` · need ${Math.max(0,I.tg-I.runs)}`:''}</small></div></div><div class="tb">${br(sx,1)}${br(nx,0)}${bw?`<div class="tr bw"><span>${esc(sn(BB.xi[bi].n))} <em class="cf ${cfCls(bw.cf??50)}">${rhLab(bw.cf??50)}</em></span><b>${ovs(bw.b)}-${bw.r}-${bw.w}</b></div>`:''}</div>`}}
 // now panel
 const T=m.t[I.bat],Bw=m.t[I.bowl];const st=I.bats[I.st],ns=I.bats[I.ns];
 const brow=(b,s)=>b?`<div class="n">${esc(T.xi[b.i].n)}${s?' <em>*</em>':''}${T.xi[b.i].c?' (c)':''}</div><div class="num">${b.r}</div><div class="num muted">${b.b}</div><div class="num muted">${b.f}/${b.s}</div><div class="num muted">${b.b?(b.r*100/b.b).toFixed(0):'-'}</div>`:'';
 const bwI=I.cur!=null?I.cur:I.prev,bf=bwI!=null?I.bw[bwI]:null;
 const showBalls=I.over.length?I.over:I.last;
 $('#now').innerHTML=`<h3 style="font-size:26px">${esc(T.n)} batting</h3>
 <div class="bt" style="margin-top:8px"><div class="h">Batter</div><div class="h num">R</div><div class="h num">B</div><div class="h num">4s/6s</div><div class="h num">SR</div>
 ${(!st.out&&!I.done)||m.res?brow(st,1):''}${!ns.out?brow(ns,0):''}</div>
 <div class="bt" style="margin-top:14px"><div class="h">Bowler${I.cur==null&&!I.done&&!m.res?' — new over':''}</div><div class="h num">O</div><div class="h num">R</div><div class="h num">W</div><div class="h num">Econ</div>
 ${bf?`<div class="n">${esc(Bw.xi[bwI].n)}</div><div class="num">${ovs(bf.b)}</div><div class="num">${bf.r}</div><div class="num">${bf.w}</div><div class="num muted">${bf.b?(bf.r*6/bf.b).toFixed(1):'-'}</div>`:'<div class="muted" style="grid-column:1/-1">Choose a bowler to start</div>'}</div>
 <div class="h muted" style="font-size:12px;margin-top:14px">${I.over.length?'This over':'Last over'}</div>
 <div class="balls">${showBalls.map(x=>`<span class="bl ${x==='4'?'b4':x==='6'?'b6':x==='W'?'bw':['wd','nb','lb','b','D'].includes(x)?'bx':''} ${I.over.length?'':'old'}">${x}</span>`).join('')||'<span class="muted" style="font-size:13px">—</span>'}</div>
 ${I.fow.length?`<div class="muted" style="font-size:12px;margin-top:12px">Last wicket: ${esc(I.fow[I.fow.length-1])}</div>`:''}`;
 {const nw=$('#now');if(nw&&!I.done&&!m.res){const o=odds(m),f=curField(m);nw.insertAdjacentHTML('beforeend',`<div class="odds"><div class="muted" style="font-size:12px">Matchup · ${esc(o.bat.n)} (bat ${o.bat.bat}${o.bat.st?' · live':''}) v ${esc(o.bowl.n)} (${o.ty==='none'?'part-timer':o.ty} ${o.bowl.bowl}${o.bowl.st?' · live':''})</div>
  <div class="ol" style="margin-top:6px">${Object.entries(SHOTS).map(([k,x])=>{const y=shotOdds(m,k);return `<span>${x.l}: out ${Math.round(y.out*100)}% · boundary ${Math.round(y.bnd*100)}%</span>`}).join('')}</div>
  <div class="muted" style="font-size:12px;margin-top:6px">Field: <b style="color:var(--ink)">${FIELDS[f].l}</b> — ${FIELDS[f].d}${inPP(m)?' · powerplay':''}${I.fh?' · <b style="color:var(--gold)">FREE HIT</b>':''}</div></div>`);nw.insertAdjacentHTML('beforeend',`<div class="why" id="why"><h4>Why these odds</h4><p class="muted">The same formula is used for every team. Positive numbers favour the batter, negative the bowler.</p>${o.parts.map(x=>`<div><span>${esc(x[0])}</span><b class="${x[1]>=0?'pos':'neg'}">${x[1]>=0?'+':''}${Math.round(x[1]*100)}</b></div>`).join('')}<div class="tot"><span>Overall edge</span><b class="${o.edge>=0?'pos':'neg'}">${o.edge>=0?'+':''}${Math.round(o.edge*100)}</b></div><p class="muted">Field: ${FIELDS[f].l}. Delivery and shot choices then change these odds, as shown on the buttons.</p></div>`)}}

 {const lb=$('#lastb');if(lb){const c=m.comm[0];lb.innerHTML=c?hlr(c.t):''}}
 $('#comm').innerHTML=m.comm.slice(0,40).map(c=>{const mt=c.t.match(/^(\d+\.\d) (.*)$/);return `<div class="k${c.k}">${mt?`<b>${mt[1]}</b>${hlr(mt[2])}`:hlr(c.t)}</div>`}).join('');
 // controls
 const humanBat=!!T.h,canDec=m.cfg.test&&humanBat&&!I.done&&!m.res&&m.inns.length<4;
 if(!m.res&&!I.done&&I.cur==null&&m.t[I.bowl].h&&SET.auto)setBowler(m,aiBowler(m));
 const bp=I.cur!=null?Bw.xi[I.cur]:null,bb=I.ball;let deck='';
 const card=b=>`<div class="bcard ${b.ok?'':'bad'}"><span class="bh">${esc(sn(b.bowler))} bowls</span><b>${esc(b.type)}${b.sp?' ★':''}</b><span>${esc(b.ok?b.lenL:b.failL)} · ${esc(b.lineL)} · ${b.kmh} km/h · ${esc(b.spdL)}</span>${b.ok?'':`<span class="warn">Missed the plan!</span>`}${b.nb?'<span class="warn">NO BALL</span>':''}</div>`;
 if(!m.res&&!I.done){
  if(bb){deck=card(bb)+(bb.wd||bb.nb?`<div class="dwait">${bb.wd?'Wide called':'No ball'} — extra run coming…</div>`:T.h?`<div class="hint"></div><div class="shots">${Object.entries(SHOTS).map(([k,x])=>{const o=ballOdds(m,bb,k);return `<button class="btn shot s-${k}" data-shot="${k}"><b>${x.l}</b><small>${Math.round(o.out*100)}% risk · ${Math.round(o.bnd*100)}% boundary</small></button>`}).join('')}</div>`:`<div class="dwait">${esc(sn(T.xi[I.bats[I.st].i].n))} is thinking it over. Hopefully…</div>`)}
  else if(Bw.h){if(I.cur==null)deck=`<button class="btn gold" id="pickb">${esc(pname(Bw))}: pick your bowler</button>`;
   else{const menu=dlMenu(bp);if(!I.sel||!menu.includes(I.sel.dk))I.sel={dk:menu[0],len:'good',line:'off',spd:'norm'};const sl=I.sel,D=dlDef(bp,sl.dk),fx=fixedLen(D),LM=lenMenu(bp),od=selOdds(m,sl);
    const row=(lab,key,obj,cur0,dis)=>`<div class="brow"><span>${lab}</span>${Object.entries(obj).map(([k,v])=>`<button class="chip ${cur0===k?'on':''}" data-${key}="${k}" ${dis?'disabled':''}>${esc(typeof v==='string'?v:(key==='spd'&&btype(bp)!=='pace'?v.sl:v.l))}</button>`).join('')}</div>`;
    const types={};menu.forEach(k=>types[k]=tyName(bp,k)+(k.startsWith('sp:')?' ★':''));
    deck=`<div class="bowlpad"><div class="bph">${esc(pname(Bw))} · ${esc(sn(bp.n))} (${btype(bp)==='none'?'part-timer':btype(bp)})</div>
     ${row('Type','dk',types,sl.dk)}${row('Length','len',fx?{[fx]:LENS[fx]}:LM,fx||sl.len,!!fx)}${SET.ft?row('Line','line',LINES,sl.line)+row('Speed','spd',SPEEDS,sl.spd):''}<button class="lnk ftb" id="ftb">${SET.ft?'Fewer options':'Fine-tune line & speed'}</button>
     <div class="bsum"><button class="btn red bowlb" id="bowl">BOWL<small>Space</small></button><span>Wicket <b>${Math.round(od.out*100)}%</b> · boundary <b>${Math.round(od.bnd*100)}%</b></span></div></div>`}}}
 $('#deck').innerHTML=deck;
 {const wb=$('#whyb');if(wb)wb.onclick=()=>{$('#drawer').classList.add('on');setTimeout(()=>{const w=$('#why');if(w)w.scrollIntoView({block:'start'})},260)}}
 {const d=$('#deck');d.querySelectorAll('[data-shot]').forEach(x=>x.onclick=()=>roll(x.dataset.shot));const sl=I.sel;['dk','len','line','spd'].forEach(k=>d.querySelectorAll(`[data-${k}]`).forEach(x=>x.onclick=()=>{sl[k]=x.dataset[k];upd()}));const bw=$('#bowl');if(bw)bw.onclick=bowlNow;const ft=$('#ftb');if(ft)ft.onclick=()=>{SET.ft=!SET.ft;saveSet();upd()};const pb=$('#pickb');if(pb)pb.onclick=()=>needBowlerThen(()=>upd())}
 drawField(m);drawTrack(m);
 $('#ctrl').innerHTML=m.res?`<button class="btn red" id="cres">See result</button>`:I.done?`<button class="btn red" id="cbrk">Continue</button>`:
 `${m.t[I.bowl].h?`<div class="fldc"><span class="muted" style="font-size:13px;font-weight:700">${esc(pname(m.t[I.bowl]))} field${inPP(m)?' · powerplay':''}:</span>${Object.entries(FIELDS).map(([k,f])=>`<button class="chip ${curField(m)===k?'on':''}" data-fld="${k}" ${fieldOK(m,k)?'':'disabled'} title="${esc(fieldOK(m,k)?f.d:'Powerplay: only 2 fielders allowed outside the circle')}">${f.l}</button>`).join('')}</div>`:''}
 ${cb('back','Back')}${cb('skip','Skip')}${canDec?cb('dec','Declare','gold'):''}${cb('card','Scorecard')}${cb('dets','Details')}<span class="sp"></span>${cb('voice','Voice','tgb '+(SET.voice?'on':''),` aria-pressed="${!!SET.voice}"`,SET.voice?'voice':'voice0')}${cb('band','Music','tgb '+(SET.band?'on':''),` aria-pressed="${!!SET.band}"`,SET.band?'band':'band0')}`;
 const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
 $('#ctrl').querySelectorAll('[data-fld]').forEach(b=>{if(fhLock(m)){b.disabled=true;b.title="Field can't be changed for a free hit"}b.onclick=()=>{if(fhLock(m))return;m.fld=m.fld||{};m.fld[I.bowl]=b.dataset.fld;upd()}});
  {const ar=document.querySelector('.mt .arena');if(ar){let fb=ar.querySelector('.fhb');const onF=!!(I.fh&&!I.done);if(onF&&!fb){fb=document.createElement('div');fb.className='fhb';fb.innerHTML='<b>FREE HIT</b><span>Only a run-out can get the batter</span>';ar.appendChild(fb)}else if(!onF&&fb)fb.remove()}}on('skip',()=>{ov(`<h2>Skip ahead</h2><p class="muted">Let the computer play for you for a bit.</p><div class="skl"><button class="btn" id="sk1">Play this over for me</button><button class="btn" id="sk2">Simulate the rest of the innings</button><button class="btn ghost" id="sk0">Cancel</button></div>`);$('#sk1').onclick=()=>{closeOv();autoOver()};$('#sk2').onclick=()=>{closeOv();simInn()};$('#sk0').onclick=closeOv});on('dec',()=>{declare(S.m);upd();innBreak()});on('card',showCard);on('cres',showResult);on('cbrk',innBreak);on('back',goBack);on('menu',()=>{const d=S.ctx==='tour'?'hub':'home';if(S.m&&!S.m.res)openConfirmLeave(d);else go(d)});on('dets',()=>$('#drawer').classList.toggle('on'));on('voice',()=>{SET.voice=!SET.voice;saveSet();if(SET.voice)say('Voice commentary on.');else hush();upd()});on('band',()=>{SET.band=!SET.band;saveSet();SET.band?bgStart():bgStop();upd()})}
const day=m=>Math.min(5,Math.floor(m.tb/(45*6))+1);

function needBowlerThen(fn){const m=S.m,I=cur(m);if(I.cur!=null)return fn();const Bw=m.t[I.bowl];
 if(!Bw.h||SET.auto||fn.auto){setBowler(m,aiBowler(m));upd();return fn()}
 const el=eligible(m);
 ov(`<h2>${esc(pname(Bw))}: pick a bowler</h2><p class="muted">${esc(Bw.n)} · over ${Math.floor(I.b/6)+1}${I.sup?' (Super Over)':''}${m.cfg.test?'':` · max ${maxOvers(m)} over${maxOvers(m)>1?'s':''} each`}</p>
 <div class="plist">${el.sort((a,b)=>b.p.bowl-a.p.bowl).map(x=>{const f=I.bw[x.i];return `<button class="prow" data-b="${x.i}"><span class="tag">${x.p.r==='P'?'BOWL':x.p.r==='A'?'AR':'PT'}</span><b>${esc(x.p.n)}</b><span class="bar"><i style="width:${x.p.bowl}%"></i></span><span class="rt">${f?`${ovs(f.b)}-${f.r}-${f.w}`:'fresh'} · ${x.p.bowl}</span></button>`}).join('')}</div>
 <div style="margin-top:12px"><button class="btn" id="bauto">Auto-pick</button></div>`);
 $('#md').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{setBowler(m,+b.dataset.b);closeOv();upd();fn()});
 $('#bauto').onclick=()=>{setBowler(m,aiBowler(m));closeOv();upd();fn()}}
function roll(shot,fast){if(busy)return;const m=S.m;if(!m||m.res||cur(m).done)return;
 needBowlerThen(()=>{const I=cur(m),T=m.t[I.bat],Bw=m.t[I.bowl];let b=I.ball;I.ball=null;if(!b)b=deliver(m,aiDelivery(m));busy=true;
  const sh=b.wd||b.nb?'def':(T.h&&!fast?(shot||'att'):aiShot(m,b));
  const oc=resolve(m,sh,curField(m),b),d=$('#die');{const [t,c]=resLabel(oc);labelFace(oc.face,t,c)}const ln=fast?'':liveLine(m,oc),call=fast?'':resultCall(oc,ln);let bu='';if(!fast){const bt=T.xi[I.bats[I.st].i];bu=buildUp(m,I,b,bt,sh);const lb=$('#lastb');if(lb)lb.textContent=bu}
  const after=ev=>{busy=false;if(!ev)return;if(ev.rep)say(`Not out! ${sn(ev.bat)} survives on review!`);showMoment(momentKind(ev),T);if(!fast)animHit(m,oc);fx(ev,fast);upd();if(!fast&&ev.cel&&ev.cel.length)setTimeout(()=>celebrate(ev.cel),700);if(ev.oe&&!cur(m).done&&cur(m)===I){const cont=()=>{I.hold=false;if(S.m!==m)return;if(Bw.h&&!SET.auto&&cur(m).cur==null)needBowlerThen(()=>upd());else upd()};setTimeout(()=>{if(S.m===m&&S.scr==='match'&&!busy&&!$('#ov').classList.contains('on'))overSummary(m,cont);else cont()},fast?500:1400)}
   if(cur(m).done){if(!fast)setTimeout(innBreak,900);else innBreak()}
   if(fast&&autoTask)autoTask()};
  const settle=()=>{if(oc.kind==='out'&&!oc.ro&&!/^b /.test(oc.how||'')&&!fast&&T.h&&(I.rv??2)>0&&!I.done)return drsPrompt(m,oc,after);after(bowlBall(m,oc))};
  if(fast){spinN++;rollDie(oc.face,true);setTimeout(settle,320);return}
  spinN++;showMoment('ready',T);const tb=dieTumble();const t0=Date.now();
  const land=()=>{if(S.m!==m){busy=false;return}if(call)say(call);if(tb)tb.land(oc.face);else rollDie(oc.face,false);setTimeout(()=>{if(S.m===m)settle();else busy=false},tb?560:900)};
  sayWait(bu).then(()=>{const wait=Math.max(0,(SET.voice?700:1100)-(Date.now()-t0));setTimeout(land,wait)})})}
function bowlNow(){const m=S.m;if(!m||busy||m.res)return;const I=cur(m);if(I.done||I.ball||I.cur==null)return;const T=m.t[I.bat];
 const b=deliver(m,I.sel||aiDelivery(m));I.ball=b;animBall(b);upd();
 if(b.wd||b.nb||!T.h)setTimeout(()=>{if(S.m===m&&cur(m).ball===b)roll(null)},b.wd||b.nb?1200:1500)}
function autoDeliver(m){const I=cur(m),T=m.t[I.bat],Bw=m.t[I.bowl];if(m.res||I.done||busy||I.ball||I.hold||!T.h||Bw.h||S.scr!=='match')return;
 if(I.cur==null)setBowler(m,aiBowler(m));const b=deliver(m,aiDelivery(m));I.ball=b;setTimeout(()=>animBall(b),60);
 if(b.wd||b.nb)setTimeout(()=>{if(S.m===m&&cur(m).ball===b)roll(null)},1300)}
function spaceAct(){const m=S.m;if(!m||m.res)return;const I=cur(m);if(I.done)return;const T=m.t[I.bat],Bw=m.t[I.bowl];if(I.ball&&T.h&&!I.ball.wd&&!I.ball.nb)return roll('att');if(!I.ball&&Bw.h){if(I.cur==null)return needBowlerThen(()=>upd());return bowlNow()}}
function drsPrompt(m,oc,after){const I=cur(m),a=document.querySelector('.arena');if(!a)return after(bowlBall(m,oc));
 SFX.out();const left=I.rv??2,el=document.createElement('div');el.className='drs';
 el.innerHTML=`<div class="drsb" role="dialog" aria-label="DRS review"><h3>Given OUT!</h3><p style="color:var(--ink);margin-bottom:4px">${esc((oc.txt||'').split('!')[0])}!</p><p>Review it? <b id="drsn">10</b>s · ${pl(left,'review')} left</p><div class="drst"><i></i></div><div class="row"><button class="btn gold" id="drsy">Review (DRS)</button><button class="btn" id="drsw">Walk off</button></div></div>`;
 a.appendChild(el);let n=10,gone=false;const nEl=el.querySelector('#drsn');
 const iv=setInterval(()=>{n--;if(nEl)nEl.textContent=n;if(n<=0)end(false)},1000);
 const apply=dr=>{el.remove();if(S.m!==m){busy=false;return}const ev=bowlBall(m,oc,dr);if(S.scr==='match'&&$('#bug'))after(ev);else busy=false};
 function end(rev){if(gone)return;gone=true;clearInterval(iv);
  if(!rev)return apply({ok:false});
  const sb=I.bats[I.st],bat=m.t[I.bat].xi[sb.i],bp=m.t[I.bowl].xi[I.cur],ok=rng()<surv(bat,bp);if(!ok)I.rv=left-1;
  const kd=/^lbw/.test(oc.how||'')?'lbw':/^c /.test(oc.how||'')?'c':/^st /.test(oc.how||'')?'st':'b';
  el.querySelector('.drsb').classList.add('wide');el.querySelector('.drsb').innerHTML=`<p class="muted" style="margin:0 0 4px;font-size:13px">Third umpire is checking the replay…</p>${drsReplay(kd,ok,oc)}<div class="tu" id="tu"></div>`;
  setTimeout(()=>{const tu=el.querySelector('#tu');if(tu){tu.innerHTML=`<span>Third umpire</span><b class="${ok?'no':'yes'}">${ok?'NOT OUT':'OUT'}</b>`;tu.classList.add('on')}},3300);
  setTimeout(()=>apply({ok,rev:true}),5400)}
 el.querySelector('#drsy').onclick=()=>end(true);el.querySelector('#drsw').onclick=()=>end(false);
 el.querySelector('#drsy').focus({preventScroll:true})}
const CH4=['Cracking shot! The crowd roars','Races away to the rope!','Pure timing, what a stroke!','Pierced the gap beautifully!'];
const CH6=['Into the stands! The crowd is up!','Massive! That has gone miles!','Out of the park! The band strikes up!','Huge hit, what a strike!'];
const OUTL=['Big breakthrough!','The bowler is pumped!','Walking back to the pavilion','The crowd goes silent'];
function fx(ev,fast){const f=$('#flash');if(!f)return;let t='',c='',sub='';
 if(ev.out){c='w';SFX.out();const h=ev.how||'';t=/^run out/.test(h)?'RUN OUT!':/^st /.test(h)?'STUMPED!':/^lbw/.test(h)?'LBW!':/^b /.test(h)?'BOWLED!':/^c & b/.test(h)?'CAUGHT & BOWLED!':'CAUGHT!';sub=`${sn(ev.bat)} ${ev.sr??''}${ev.sb!=null?` (${ev.sb})`:''} · ${pick(OUTL)}`}
 else if(ev.rep){labelFace(ev.face,'NOT OUT','k-four');t='NOT OUT!';c='f';sub='Saved by DRS!'}
 else if(ev.kind==='wd'){t='WIDE';c='f';sub=ev.runs>1?'5 wides!':'One extra run'}
 else if(ev.kind==='nb'){t='NO BALL!';c='s';sub=S.m&&S.m.cfg.test?'One extra run':'FREE HIT next ball!'}
 else if(ev.kind==='drop'){t='DROPPED!';c='w';sub=`A life for ${sn(ev.bat)}`;SFX.out()}
 else if(ev.kind==='fh'){t='FREE HIT!';c='s';sub=`Not out — ${sn(ev.bat)} survives`}
 else if(ev.kind==='lb'||ev.kind==='b'){t=`${ev.runs===4?'FOUR ':''}${ev.kind==='lb'?'LEG BYE':'BYE'}${ev.runs===4?'S':''}`;c='f'}
 else if(ev.kind==='dot'){if(!fast){t='DOT';c=''}}
 else if(ev.runs===6){t='SIX!';c='s';sub=pick(CH6);SFX.six();if(!fast)burst(60,['#f3c64d','#fff','#e3263f'])}
 else if(ev.runs===4){t='FOUR!';c='f';sub=pick(CH4);SFX.four()}
 else if(!fast){t=String(ev.runs);c='';tone(500+ev.runs*90,.06,'triangle',.08)}
 if(ev.dl&&t)sub=sub?`${ev.dl} · ${sub}`:ev.dl;
 f.className='flash';f.offsetWidth;if(t){f.innerHTML=`<span class="ft">${t}</span>${sub?`<span class="fs">${esc(sub)}</span>`:''}`;f.className=`flash go ${c}`}
 const ar=document.querySelector('.arena');if(ar&&(ev.out||ev.runs>=4)){ar.classList.remove('glow','gw','gs','gf');ar.offsetWidth;ar.classList.add('glow','g'+c)}}
let autoTask=null;
function autoOver(){if(busy)return;const m=S.m,I=cur(m);const startOv=Math.floor(I.b/6);
 const step=()=>{const J=cur(S.m);if(S.scr!=='match'||J!==I||J.done||S.m.res||(Math.floor(J.b/6)!==startOv)){autoTask=null;return}roll(null,true)};
 autoTask=step;const f=()=>{autoTask=step;roll(null,true)};f.auto=true;needBowlerThen(f)}
function simInn(){if(busy)return;const m=S.m,I=cur(m);I.ball=null;
 while(!I.done&&!m.res){if(I.cur==null)setBowler(m,aiBowler(m));autoBall(m)}
 upd();innBreak()}
function innBreak(){const m=S.m;if(m.res)return showResult();const I=cur(m);if(!I.done)return;
 const r=advance(m);
 if(r==='end'){upd();return setTimeout(showResult,400)}
 if(r==='fo'){const p=m.pend;ov(`<h2>Follow-on?</h2><p>${esc(m.t[p.team].n)} lead by <b>${p.lead}</b>. ${esc(pname(m.t[p.team]))}, enforce the follow-on?</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn red" id="fy">Enforce follow-on</button><button class="btn" id="fn">Bat again</button></div>`);
  $('#fy').onclick=()=>{decideFO(m,true);closeOv();brk2()};$('#fn').onclick=()=>{decideFO(m,false);closeOv();brk2()};return}
 brk2()}
function brk2(){const m=S.m,N=cur(m),prev=m.inns[m.inns.length-2];say(`${prev.sup?'':'End of the innings. '}${m.t[prev.bat].n} ${prev.runs} for ${prev.wk}. ${m.t[N.bat].n} to bat${N.tg?`, needing ${N.tg} to win`:''}.`);
 ov(`<h2>${N.sup?'Super Over!':'Innings break. Chai is served.'}</h2>
 <p>${esc(m.t[prev.bat].n)} ${prev.runs}/${prev.wk}${prev.dec?' declared':''} (${ovs(prev.b)} ov)</p>
 <p style="font-size:20px"><b>${esc(m.t[N.bat].n)}</b> to bat${N.tg?` — target <b style="color:var(--gold)">${N.tg}</b>${N.ov?` from ${N.ov*6} balls`:''}`:''}${m.cfg.test&&!N.tg?` (${ordinal(m.inns.length)} innings)`:''}</p>
 <button class="btn red" id="nx">Let's go</button>`);$('#nx').onclick=()=>{closeOv();upd()};upd()}
function showResult(){const m=S.m;if(!m.res)return;closeOv();if(!m.said){m.said=1;say(`${m.res.txt}.${m.res.potm?` Player of the match, ${m.res.potm.n}.`:''}`)}
 if(!m.recd){m.recd=true;afterMatch(m)}
 const w=m.res.w,W=w!=null?m.t[w]:null,p=m.res.potm;
 if(W){SFX.win();burst(160,[W.c1,W.c2,'#fff','#f3c64d'])}
 const ctx=S.ctx;
 ov(`<div style="text-align:center">${W?badge(W,'lg'):''}<h2 style="margin-top:10px">${W?esc(W.n)+' win!':'Honours even'}</h2>
 <p style="font-size:18px">${esc(m.res.txt)}</p>
 <p class="muted">${esc(m.t[0].n)} ${esc(scoreStr(m,0))} · ${esc(m.t[1].n)} ${esc(scoreStr(m,1))}</p>
 ${p?`<div class="panel" style="display:inline-block;margin:6px 0 14px"><div class="muted" style="font-size:12px">Player of the match</div><b style="font-family:var(--disp);font-size:30px">${esc(p.n)}</b><div class="muted">${esc(p.t)} · ${esc(p.d)}</div></div>`:''}
 <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${ctx==='tour'?`<button class="btn red" id="rb">Back to ${esc(COMPS.find(c=>c.id===S.T.cid).name)}</button>`:`<button class="btn red" id="rr">Rematch</button><button class="btn" id="rn">New match</button>`}<button class="btn" id="rc">Full scorecard</button></div></div>`,true);
 const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
 on('rb',()=>{S.m=null;go('hub')});on('rn',()=>{S.m=null;go('quick')});on('rc',()=>showCard(true));
 on('rr',()=>{const o=S.m;const m2=mkMatch(Object.assign({},o.t[0]),Object.assign({},o.t[1]),Object.assign({},o.cfg,{pro:SET.pro}));m2.cond=o.cond;m2.h2h=o.h2h;m2.live=o.live;S.m=m2;tossFlow()})}
function afterMatch(m){const hum=m.t.filter(t=>t.h);
 if(S.ctx==='tour'){const T=S.T,f=T.fx[S.fxi];if(f&&!f.res)recordFx(T,f,m)}
 if(!hum.length)return;REC.played++;recPlayers(m);
 if(hum.length===1){const hi=m.t.indexOf(hum[0]);if(m.res.w===hi)REC.wins++;else if(m.res.w!=null)REC.losses++}
 m.inns.forEach(I=>{const T=m.t[I.bat],B=m.t[I.bowl],fmt=m.cfg.test?'Test':`${m.cfg.ov} ov`;if(I.sup)return;
  if(!REC.tot||I.runs>REC.tot.v)REC.tot={v:I.runs,d:`${T.n} ${I.runs}/${I.wk} v ${B.n} (${fmt})`};
  if(!REC.six||I.six>REC.six.v)REC.six={v:I.six,d:`${T.n} v ${B.n} (${fmt})`};
  I.bats.forEach(b=>{if(b.b&&(!REC.bat||b.r>REC.bat.v))REC.bat={v:b.r,d:`${T.xi[b.i].n} ${b.r}${b.out?'':'*'} (${b.b}) for ${T.n} (${fmt})`}});
  Object.entries(I.bw).forEach(([i,f])=>{if(f.w&&(!REC.bowl||f.w>REC.bowl.w||(f.w===REC.bowl.w&&f.r<REC.bowl.r)))REC.bowl={w:f.w,r:f.r,d:`${B.xi[i].n} ${f.w}/${f.r} for ${B.n} (${fmt})`}})});
 saveRec()}
function showCard(back){const m=S.m;let k=m.inns.length-1;
 const draw=()=>{const I=m.inns[k],T=m.t[I.bat],B=m.t[I.bowl];
  $('#cardb').innerHTML=`<div class="scroll"><table><thead><tr><th>Batter</th><th></th><th class="num">R</th><th class="num">B</th><th class="num">4s</th><th class="num">6s</th></tr></thead><tbody>
  ${I.bats.map((b,j)=>{const inb=j<I.nx||b.b;return `<tr><td><b>${esc(T.xi[b.i].n)}</b>${T.xi[b.i].c?' (c)':''}${T.xi[b.i].r==='W'?' †':''}</td><td class="muted" style="font-size:13px">${b.out?esc(b.how):inb?'not out':'yet to bat'}</td><td class="num"><b>${inb?b.r:''}</b></td><td class="num">${inb?b.b:''}</td><td class="num">${inb?b.f:''}</td><td class="num">${inb?b.s:''}</td></tr>`}).join('')}
  <tr><td>Extras</td><td class="muted">${I.ext?`wd ${I.ext.wd}, nb ${I.ext.nb}, lb ${I.ext.lb}, b ${I.ext.b}`:''}</td><td class="num">${I.ext?I.ext.wd+I.ext.nb+I.ext.lb+I.ext.b:0}</td><td colspan="3"></td></tr><tr><td><b>Total</b></td><td class="muted">${ovs(I.b)} ov${I.dec?' · declared':''}</td><td class="num"><b>${I.runs}/${I.wk}</b></td><td colspan="3"></td></tr></tbody></table></div>
  ${I.fow.length?`<p class="muted" style="font-size:13px">Fall of wickets: ${esc(I.fow.join(', '))}</p>`:''}
  <div class="scroll"><table><thead><tr><th>Bowler</th><th class="num">O</th><th class="num">R</th><th class="num">W</th><th class="num">Econ</th></tr></thead><tbody>
  ${Object.entries(I.bw).map(([i,f])=>`<tr><td><b>${esc(B.xi[i].n)}</b></td><td class="num">${ovs(f.b)}</td><td class="num">${f.r}</td><td class="num">${f.w}</td><td class="num">${f.b?(f.r*6/f.b).toFixed(2):'-'}</td></tr>`).join('')}</tbody></table></div>`;
  $('#md').querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',+b.dataset.k===k))};
 ov(`<h2>Scorecard</h2><div class="tabs">${m.inns.map((I,i)=>`<button class="chip" data-k="${i}">${esc(m.t[I.bat].s)} ${I.sup?'Super Over':ordinal(m.inns.slice(0,i+1).filter(x=>x.bat===I.bat&&!x.sup).length)+' inns'}</button>`).join('')}</div><div id="cardb"></div><div style="margin-top:14px"><button class="btn red" id="cclose">${back&&m.res?'Back to result':'Close'}</button></div>`,true);
 $('#md').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{k=+b.dataset.k;draw()});draw();
 $('#cclose').onclick=()=>{if(back&&m.res)showResult();else closeOv()}}
function ov(h,wide){$('#md').className='modal'+(wide?' wide':'');$('#md').innerHTML=h;$('#ov').classList.add('on');const f=$('#md').querySelector('button');if(f)f.focus({preventScroll:true})}
function closeOv(){$('#ov').classList.remove('on')}
function openConfirmLeave(dest){ov(`<h2>Leave this match?</h2><p class="muted">Your match stays saved here until you start another one.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="lst">Keep playing</button><button class="btn red" id="lgo">Leave</button></div>`);$('#lst').onclick=closeOv;$('#lgo').onclick=()=>{closeOv();go(dest)}}
addEventListener('keydown',e=>{if(S.scr==='match'&&!$('#ov').classList.contains('on')&&S.m&&!S.m.res&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){const k={KeyD:'def',KeyA:'att',KeyL:'loft'}[e.code],I0=cur(S.m);if(k&&S.m.t[I0.bat].h&&I0.ball&&!I0.ball.wd&&!I0.ball.nb){e.preventDefault();roll(k);return}}
if(e.code==='Space'&&S.scr==='match'&&!$('#ov').classList.contains('on')&&!/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)){e.preventDefault();spaceAct()}else if(e.code==='Space'&&S.scr==='match'&&document.activeElement.id==='roll'){/* button handles */}
 if(e.key==='Escape'&&$('#ov').classList.contains('on')&&$('#cclose'))$('#cclose').click()});

/* ---- competitions ---- */
function scrComps(){const g=[['ICC & international',['wc','t20wc','ct','asia']],['Test cricket & series',['wtc','ashes','bgt','bil']],['Franchise leagues',['ipl','bbl','psl','sa20','hun','cpl']]];
 app.innerHTML=(S.T&&S.T.stage!=='done'?`<div class="panel" style="margin-top:8px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><b>In progress:</b> ${esc(COMPS.find(c=>c.id===S.T.cid).name)}<button class="btn red" id="resume" style="margin-left:auto">Resume</button></div>`:'')+
 g.map(([h,ids])=>`<h2 class="sec">${h}</h2><div class="comps">${ids.map(id=>{const c=COMPS.find(x=>x.id===id);return `<button class="comp" style="--c:${c.c}" data-c="${id}"><h3>${esc(c.name)}</h3><div class="meta">${esc(c.meta)}</div>${c.holder?`<div class="hold">Holders: ${esc(c.holder)}</div>`:''}</button>`}).join('')}</div>`).join('');
 app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const c=COMPS.find(x=>x.id===b.dataset.c);S.ts={cid:c.id,mode:'ai',ov:c.test?'T':5,len:c.len||3,mine:[null,null],pair:c.pair?c.pair.slice():[null,null]};go('tsetup')});
 const r=$('#resume');if(r)r.onclick=()=>go('hub')}
function scrTSetup(){const s=S.ts,c=COMPS.find(x=>x.id===s.cid),series=c.kind==='series';
 let pool=POOLS[c.pool].teams;if(c.teams)pool=c.teams.map(id=>findTeam(c.pool,id));if(c.pick)pool=c.pick.map(id=>findTeam(c.pool,id));
 const fixedPair=!!c.pair;
 if(series&&c.test)s.ov='T';
 app.innerHTML=`<h2 class="sec" style="margin-top:8px">${esc(c.name)}</h2>
 <div class="panel"><div class="lbl" style="margin-top:0">Players</div><div class="chips"><button class="chip ${s.mode==='ai'?'on':''}" data-m="ai">1 Player vs AI</button><button class="chip ${s.mode==='2p'?'on':''}" data-m="2p">2 Players</button></div><div class="lbl">Difficulty</div><div class="chips">${Object.entries(DIFF).map(([k,d])=>`<button class="chip ${SET.diff===k?'on':''}" data-df="${k}">${d.l}</button>`).join('')}</div><p class="muted" style="font-size:13px;margin:6px 0 0">${esc(DIFF[SET.diff].d)}</p>
 ${!(series&&c.test)?`<div class="lbl">Match format</div><div class="chips">${FMTS.filter(f=>f.k!=='T'||c.anyFmt).map(f=>`<button class="chip ${s.ov===f.k?'on':''}" data-f="${f.k}">${f.l}</button>`).join('')}</div>`:''}
 ${c.lens?`<div class="lbl">Series length</div><div class="chips">${c.lens.map(n=>`<button class="chip ${s.len===n?'on':''}" data-l="${n}">${n===1?'One-off':n+' matches'}</button>`).join('')}</div>`:''}
 <p class="muted" style="font-size:14px;margin:14px 0 0">${series?(fixedPair?'Pick which side you control':'Pick the two teams — first pick is yours'):'Pick your team'}${s.mode==='2p'?' — then Player 2\'s team':''}. ${series?'':'Every other team is run by the computer.'}</p>
 <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap"><button class="btn red" id="tgo" ${ready()?'':'disabled'}>Start ${series?'series':'tournament'}</button></div></div>
 <div class="teams" style="margin-top:14px">${(fixedPair?s.pair.map(id=>findTeam(c.pool,id)):pool).map(t=>{const i=s.mine.indexOf(t[0]),ip=!fixedPair&&series?s.pair.indexOf(t[0]):-1;const lab=i===0?(s.mode==='ai'?'You':'P1'):i===1?'P2':ip>=0?'AI':'';return `<button class="tcard ${i===0?'s1':i===1||ip>=0?'s2':''}" data-id="${t[0]}">${lab?`<span class="pk">${lab}</span>`:''}${badge(t)}<span>${esc(t[1])}</span></button>`}).join('')}</div>`;
 function ready(){const need=s.mode==='2p'?2:1;if(series&&!fixedPair)return s.pair[0]&&s.pair[1]&&s.mine.filter(Boolean).length>=Math.min(need,2);return s.mine.filter(Boolean).length>=need}
 app.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{SET.diff=b.dataset.df;saveSet();scrTSetup()});app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{s.mode=b.dataset.m;s.mine=[s.mine[0],null];if(series&&!fixedPair)s.pair=[s.mine[0],null];scrTSetup()});
 app.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{s.ov=b.dataset.f==='T'?'T':+b.dataset.f;scrTSetup()});
 app.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{s.len=+b.dataset.l;scrTSetup()});
 app.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const id=b.dataset.id;
  if(series&&!fixedPair){ // choose two teams: first = P1, second = P2 or AI
   if(s.pair.includes(id)){s.pair=s.pair.map(x=>x===id?null:x);s.mine=s.mine.map(x=>x===id?null:x)}
   else if(!s.pair[0]){s.pair[0]=id;s.mine[0]=id}else if(!s.pair[1]){s.pair[1]=id;if(s.mode==='2p')s.mine[1]=id}
  }else{const i=s.mine.indexOf(id);if(i>=0)s.mine[i]=null;else if(!s.mine[0])s.mine[0]=id;else if(s.mode==='2p'&&!s.mine[1])s.mine[1]=id;else s.mine[s.mode==='2p'?1:0]=id}
  scrTSetup()});
 $('#tgo').onclick=()=>{const test=s.ov==='T'||(series&&c.test);
  S.T=newTour(c,{mine:s.mine.filter(Boolean),ov:test?null:s.ov,test,len:c.len||s.len,pair:fixedPair?s.pair:s.pair});go('hub')}}
function scrHub(){const T=S.T;if(!T)return go('comps');const c=COMPS.find(x=>x.id===T.cid),nf=nextFx(T);
 const tn=id=>findTeam(T.pool,id),you=id=>T.human[id]?`<span class="youtag">${T.human[id]===1?(Object.keys(T.human).length>1?'P1':'YOU'):'P2'}</span>`:'';
 const mineNext=nf&&(T.human[nf.a]||T.human[nf.b]);
 const fxH=f=>{const a=tn(f.a),b=tn(f.b),me=T.human[f.a]||T.human[f.b];return `<div class="fx ${f===nf?'next':''} ${me&&f!==nf?'me':''}"><div class="st">${esc(f.st)}</div>${badge(a,'sm')}<b>${esc(a[1])}</b>${you(f.a)}<span class="muted">v</span>${badge(b,'sm')}<b>${esc(b[1])}</b>${you(f.b)}${f.res?`<div class="rs">${esc(f.res.sa)} · ${esc(f.res.sb)} — <b style="color:var(--ink)">${esc(f.res.txt)}</b></div>`:''}</div>`};
 const done=T.fx.filter(f=>f.res),up=T.fx.filter(f=>!f.res);
 let side='';
 if(T.groups.length)side=T.groups.map((g,k)=>`<h3 style="font-size:26px;margin:4px 0 8px">${T.groups.length>1?'Group '+'ABCD'[k]:'Points table'}</h3><div class="scroll"><table><thead><tr><th>#</th><th>Team</th><th class="num">P</th><th class="num">W</th><th class="num">L</th><th class="num">Pts</th><th class="num">NRR</th></tr></thead><tbody>${standings(T,k).map((id,i)=>{const x=T.tab[id];return `<tr style="${i<T.adv?'':'opacity:.7'}"><td>${i+1}</td><td><span style="display:inline-flex;gap:8px;align-items:center">${badge(tn(id),'sm')}<b>${esc(tn(id)[1])}</b>${you(id)}</span></td><td class="num">${x.p}</td><td class="num">${x.w}</td><td class="num">${x.l}</td><td class="num"><b>${x.pts}</b></td><td class="num">${nrr(x).toFixed(2)}</td></tr>`}).join('')}</tbody></table></div><p class="muted" style="font-size:12px">Top ${T.adv} go through.</p>`).join('');
 else{const w={};done.forEach(f=>{if(f.res.w)w[f.res.w]=(w[f.res.w]||0)+1});side=`<h3 style="font-size:26px">Series score</h3><div style="display:flex;gap:14px;align-items:center;margin-top:10px">${T.ids.map(id=>`<div style="text-align:center">${badge(tn(id),'lg')}<div style="font-family:var(--disp);font-size:48px;line-height:1">${w[id]||0}</div><div class="muted" style="font-size:13px">${esc(tn(id)[1])}</div></div>`).join('<b style="font-family:var(--disp);font-size:30px">–</b>')}</div><p class="muted">${done.filter(f=>!f.res.w).length} drawn</p>`}
 app.innerHTML=`<div style="display:flex;align-items:end;gap:12px;flex-wrap:wrap;margin-top:8px"><div><h2 class="sec" style="margin:0">${esc(c.name)}</h2><div class="muted">${T.test?'Test matches':T.ov+'-over matches'} · ${esc(T.stage==='done'?'Complete':T.stage==='ko'?'Knockouts':T.stage==='series'?'Series':'Group stage')}</div></div>
 <div style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap">${T.stage==='done'?`<button class="btn red" id="hnew">New tournament</button>`:`${mineNext?`<button class="btn red" id="hplay">Play your match</button><button class="btn" id="hsim1">Simulate it</button>`:`<button class="btn red" id="hnext">Simulate next</button>${Object.keys(T.human).length?`<button class="btn" id="hto">Simulate to my match</button>`:''}`}`}<button class="btn" id="hquit">Quit</button></div></div>
 ${T.stage==='done'?`<div class="panel" style="margin-top:16px;text-align:center"><div class="trophy">CHAMPIONS</div>${T.champ?badge(tn(T.champ),'lg'):''}<h2 style="font-size:44px;margin-top:8px">${esc(T.sum)}</h2>${T.champ&&T.human[T.champ]?'<p style="color:var(--gold);font-weight:700">Added to your trophy cabinet!</p>':''}</div>`:''}
 <div class="hub" style="margin-top:16px"><div class="panel"><h3 style="font-size:26px;margin-bottom:8px">Fixtures</h3><div class="grid">${up.slice(0,6).map(fxH).join('')||'<p class="muted">All done.</p>'}</div>
 ${done.length?`<h3 style="font-size:26px;margin:18px 0 8px">Results</h3><div class="grid">${done.slice().reverse().slice(0,12).map(fxH).join('')}</div>`:''}</div>
 <div class="panel">${side}</div></div>`;
 if(T.stage==='done'&&T.champ&&T.human[T.champ]){SFX.win();burst(200,['#f3c64d','#fff','#e3263f'])}
 const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
 on('hnext',()=>{simFx(T,nf);scrHub()});
 on('hto',()=>{let f;while((f=nextFx(T))&&!(T.human[f.a]||T.human[f.b]))simFx(T,f);scrHub()});
 on('hsim1',()=>{const m=fxMatch(T,nf);m.cond=randCond(m);m.t.forEach(t=>t.h=0);m.toss=R(2);startInn(m,R(2),{ov:m.cfg.ov});simToEnd(m);
  const hi=m.t.findIndex(t=>T.human[t.id]);recordFx(T,nf,m);ov(`<h2>Simulated</h2><p>${esc(nf.res.sa)} · ${esc(nf.res.sb)}</p><p><b>${esc(nf.res.txt)}</b></p><button class="btn red" id="ok">OK</button>`);$('#ok').onclick=()=>{closeOv();scrHub()}});
 on('hplay',()=>{S.m=fxMatch(T,nf);S.ctx='tour';S.fxi=T.fx.indexOf(nf);preMatch()});
 on('hnew',()=>{S.T=null;go('comps')});on('hquit',()=>{ov(`<h2>Quit ${esc(c.name)}?</h2><p class="muted">Progress in this tournament will be lost.</p><div style="display:flex;gap:10px"><button class="btn" id="qn">Keep playing</button><button class="btn red" id="qy">Quit</button></div>`);$('#qn').onclick=closeOv;$('#qy').onclick=()=>{S.T=null;closeOv();go('comps')}})}

/* ---- records & how ---- */
function scrRecords(){const r=REC,c=(v,l,d)=>`<div class="rc"><span>${l}</span><b>${v}</b><span>${esc(d||'Play a match to set one')}</span></div>`;
 app.innerHTML=`<h2 class="sec" style="margin-top:8px">Your records</h2><p class="muted" style="margin-top:-6px">Saved in this browser, from matches you play (not simulated).</p>
 <div class="rec">${c(r.played,'Matches played',`${r.wins} won · ${r.losses} lost vs AI`)}${c(r.tot?r.tot.v:'—','Highest team total',r.tot&&r.tot.d)}${c(r.bat?r.bat.v:'—','Best individual score',r.bat&&r.bat.d)}${c(r.bowl?`${r.bowl.w}/${r.bowl.r}`:'—','Best bowling',r.bowl&&r.bowl.d)}${c(r.six?r.six.v:'—','Most sixes in an innings',r.six&&r.six.d)}${c(r.trophies.length,'Trophies won','')}</div>
 <h2 class="sec">Trophy cabinet</h2>${r.trophies.length?`<div class="grid">${r.trophies.map(t=>`<div class="fx"><b style="color:var(--gold)">${esc(t.c)}</b><span>${esc(t.t)}</span><span class="muted" style="margin-left:auto">${esc(t.d)}</span></div>`).join('')}</div>`:'<p class="muted">Empty for now. Trophies don\'t win themselves.</p>'}
 <h2 class="sec">Real-world holders</h2><div class="rec">${COMPS.filter(x=>x.holder).map(x=>`<div class="rc"><span>${esc(x.name)}</span><b style="font-size:28px">${esc(x.holder)}</b></div>`).join('')}</div>
 <p style="margin-top:20px"><button class="btn" id="rclr">Reset my records</button></p>`;
 $('#rclr').onclick=()=>{ov(`<h2>Reset records?</h2><p class="muted">This clears your bests and trophy cabinet in this browser.</p><div style="display:flex;gap:10px"><button class="btn" id="cn">Cancel</button><button class="btn red" id="cy">Reset</button></div>`);$('#cn').onclick=closeOv;$('#cy').onclick=()=>{Object.assign(REC,{tot:null,bat:null,bowl:null,six:null,played:0,wins:0,losses:0,trophies:[]});saveRec();closeOv();scrRecords()}}}
function scrHow(){app.innerHTML=`<h2 class="sec" style="margin-top:8px">How to play</h2>
 <div class="how"><div><b>1·2·3</b>runs<br><small>5% run out / LBW</small></div><div><b>4</b>FOUR<br><small>30% caught, bowled, stumped, LBW</small></div><div class="o"><b>5</b>dot, wide, no-ball or bye</div><div><b>6</b>SIX<br><small>50% caught, bowled, stumped</small></div></div>
 <div class="panel"><ul style="margin:0;padding-left:20px;line-height:1.9">
 <li><b>Each ball</b>: the batting side picks a shot — <b>Defensive</b> (few boundaries, rarely out), <b>Attacking</b> or <b>Lofted</b> (sixes, but caught often). Keys D, A and L. The die then lands; the face on top is the result. The risk on each face shrinks or grows with the matchup, the field and the conditions. Face 5 is a dot ball or an extra in real-world proportions (in T20s about 84% dots, 8.5% wides, 6% leg byes, 1% no-balls, 1% byes; Tests have fewer wides). A no-ball gives a <b>free hit</b> in white-ball games. Catches can be dropped — better fielding sides drop fewer.</li>
 <li><b>Every ball, step by step</b>: the bowler plans the delivery — type (seam up, swing, slower ball, spin variations and signature balls ★), length (yorker, full, good, short, bouncer), line (wide outside off, off stump, at the stumps, on the pads) and speed. You see the ball arrive, with its length, line and km/h, and where it pitched, before choosing your shot; the shot buttons show the odds against that exact ball. Then the die lands. A ball that misses the plan becomes a full toss, half-volley, long hop or wide. The fielders on the ground move to match the field setting and bowler type.</li>
 <li><b>Deliveries</b>: the bowling side picks every ball. Quicks choose good length, yorker, bouncer, slower ball, outswinger or inswinger; spinners choose stock ball, flighted, quicker one or flat and tight, and leg-spinners add the googly. Some players have signature deliveries (★), such as Bumrah's toe-crushing yorker, Narine's doosra and carrom ball, or Rashid's rapid googly. Each delivery changes the odds against each shot — a yorker kills lofted hitting, a bouncer invites the hook, a googly beats the attacking drive — but harder balls can go wrong and become a full toss, half-volley, long hop or wide. Swing works better under cloud and with the new ball, spin on dry pitches. Only one bouncer an over is allowed in white-ball games (two in Tests).</li>
 <li><b>Fair play</b>: every team plays under exactly the same rules and formula. Team names, countries, home grounds and past head-to-head records never change a ball; the toss is a true 50/50; every fielding side is rated the same; and the computer gets no hidden bonus on any difficulty (only Easy gives you a small assist, and it is shown on screen). Players differ only by their ratings (built-in estimates from career records, replaced by live stats when loaded — see the Players page). Tap <b>Why these odds?</b> during a match for the full breakdown of the next ball.</li>
 <li><b>Difficulty</b>: Easy, Medium, Hard or Extreme, chosen before each match or tournament. On Hard and Extreme the computer captains by confidence: it brings on the bowler most likely to break a batter who is in the zone, rests a rattled bowler, crowds a nervous batter with catchers, spreads the field against a set one, plans each delivery to exploit the matchup, and bats by weighing risk against the run rate. Extreme is closest to real cricket: fewer boundaries, more dot balls, dot-ball pressure and double-strength confidence swings.</li>
 <li><b>Field</b>: the bowling side chooses Attacking (more edges carried, gaps for boundaries), Balanced, or Defensive (sweepers cut fours to twos and catch lofted hits, singles come easy). In the powerplay (first 30% of overs) only two fielders may be outside the circle, so Defensive is unavailable.</li>
 <li><b>Squads</b>: before each match, pick your XI from the full squad and set the batting order.</li>
 <li><b>Stats-driven dice</b>: every ball the die is weighted by the batter against the bowler — their latest career stats (looked up live before the match when available), the bowler's type, the ground's boundary size, the pitch, day or night (dew, pink ball), the weather and the head-to-head record. The odds bar under the batters shows the chances for the next ball. Turn on <b>Pure dice</b> on the home screen for plain 1-in-6 rolls.</li>
 <li>Odd runs swap the strike, and batters change ends after every over.</li>
 <li><b>Limited overs</b> (1, 2, 5 or 10 overs): 10 wickets, highest score wins. Bowlers may bowl at most one-fifth of the overs and never two in a row. A tie goes to a <b>Super Over</b> (top three batters, two wickets).</li>
 <li><b>Test match</b>: two innings each, five days of 45 overs (Auto over and Sim innings keep it quick). Declare whenever you like. A lead of ${FOLLOW_ON}+ lets you enforce the follow-on. Run out of time and it's a draw.</li>
 <li><b>Pro mode</b>: when a 5 comes up, the batter may survive on DRS. Better batters against weaker bowlers survive more often (up to 20%).</li>
 <li><b>DRS</b>: when your batter is given out, you have 10 seconds to review. Each innings gets two reviews (one in a Super Over); a failed review uses one up.</li>
 <li><b>2 Players</b>: pass the device — the bug at the top shows whose turn it is to roll and to pick bowlers.</li>
 <li><b>Space</b> rolls. <b>Auto over</b> plays out the over; <b>Sim innings</b> finishes the innings instantly.</li></ul>
 <p class="muted" style="font-size:13px;margin-bottom:0">Squads reflect the most recent selections and franchise seasons up to December 2026; built-in ratings are game ratings, replaced by live career stats when they load. Live weather, stats and player records are looked up with Claude's web search and can be imperfect.</p></div>
 <p><button class="btn red" id="hq">Start a quick match</button></p>`;$('#hq').onclick=()=>go('quick')}
const SPIN=new Set(`Varun Chakaravarthy,Axar Patel,Kuldeep Yadav,Ravindra Jadeja,Washington Sundar,Adam Zampa,Nathan Lyon,Adil Rashid,Liam Dawson,Shoaib Bashir,Keshav Maharaj,Simon Harmer,Mitchell Santner,Ish Sodhi,Rachin Ravindra,Glenn Phillips,Shadab Khan,Sufiyan Moqim,Abrar Ahmed,Noman Ali,Sajid Khan,Mohammad Nawaz,Saim Ayub,Salman Ali Agha,Wanindu Hasaranga,Maheesh Theekshana,Prabath Jayasuriya,Dunith Wellalage,Kamindu Mendis,Dhananjaya de Silva,Akeal Hosein,Gudakesh Motie,Roston Chase,Jomel Warrican,Rishad Hossain,Mahedi Hasan,Taijul Islam,Mehidy Hasan Miraz,Rashid Khan,Noor Ahmad,Mujeeb Ur Rahman,Mohammad Nabi,Zia-ur-Rehman,George Dockrell,Andy McBrine,Sikandar Raza,Sean Williams,Wellington Masakadza,Ryan Burl,Roelof van der Merwe,Aryan Dutt,Mark Watt,Michael Leask,Harmeet Singh,Nosthush Kenjige,Sandeep Lamichhane,Lalit Rajbanshi,Ehsan Khan,Aizaz Khan,Ravi Bishnoi,Yuzvendra Chahal,Sunil Narine,Krunal Pandya,Suyash Sharma,Sai Kishore,Digvesh Rathi,Shahbaz Ahmed,Zeeshan Ansari,Todd Murphy,Tanveer Sangha,Usama Mir,Matthew Kuhnemann,Ashton Agar,Lloyd Pope,Cameron Boyce,Peter Hatzoglou,Chris Green,Imad Wasim,Usman Tariq,Imran Tahir,Bjorn Fortuin,George Linde,Senuran Muthusamy,Prenelan Subrayen,Tom Hartley,Mason Crane,Rehan Ahmed,Danny Briggs,Nathan Sowter,Moeen Ali,Hayden Walsh,Khary Pierre,Waqar Salamkheil,Will Jacks,Hassan Khan,Jafer Chohan,Mohammad Nabi,Shakeel Ahmed,Ayush Shukla,Dhruv Parashar,Gulsan Jha,Kinchit Shah,Matthew Humphreys,Vincent Masekesa,Ismat Alam,Dayyaan Galiem,Codi Yusuf,Riyan Parag,Abhishek Sharma,Travis Head,Jacob Bethell,Ashmead Nedd,Terrance Hinds`.split(','));
const btype=p=>p.ty||(SPIN.has(p.n)?'spin':(p.r==='P'||p.r==='A')?'pace':'none');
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
const today=()=>new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
function homeCode(t){return HOME[t.pool]||HOME[t.id]||t.id}
function defVenue(m){const h=homeCode(m.t[0]),list=VEN.map((v,i)=>i).filter(i=>VEN[i][5]===h);return list.length?pick(list):R(VEN.length)}
function pitchKey(c){return c.pitch==='nat'?VEN[c.v][4]:c.pitch}
function randCond(m){const v=defVenue(m);return {v,pitch:'nat',dn:rng()<.4?'night':'day',wx:{condition:pick(['sunny','sunny','cloudy','overcast','humid','clear'])}}}
function fmtKey(m){return m.cfg.test?'test':(m.t[0].pool==='intl'&&S.T&&S.T.xk==='odi'&&S.ctx==='tour')?'odi':'t20'}
function odds(m){const I=cur(m),T=m.t[I.bat],B=m.t[I.bowl],sb=I.bats[I.st],p=T.xi[sb.i],bp=B.xi[I.cur!=null?I.cur:(I.prev!=null?I.prev:0)],c=m.cond||{v:0,pitch:'bal',dn:'day',wx:{condition:'sunny'}};
 const test=m.cfg.test,ty=btype(bp),P=PITCH[pitchKey(c)]||PITCH.bal,W=WXE[(c.wx&&c.wx.condition)||'sunny']||WXE.sunny;
 const parts=[],add=(l,v)=>{if(Math.abs(v)>=.004)parts.push([l,v])},k=m.inns.filter(x=>!x.sup).length;
 add(`Ratings: ${sn(p.n)} bats ${p.bat}${p.st?' (live stats)':''}, ${sn(bp.n)} bowls ${bp.bowl}${bp.st?' (live stats)':''}`,(p.bat-bp.bowl)/100);
 add(`Pitch: ${P.l} vs ${ty==='none'?'part-timer':ty}`,P.bat-(ty==='pace'?P.pace:ty==='spin'?P.spin:0));
 add(`Weather: ${W.l} vs ${ty==='none'?'part-timer':ty}`,W.bat-(ty==='pace'?W.pace:ty==='spin'?W.spin:0));
 if(c.dn==='night'){if(!test&&k===2)add('Dew under lights (chasing side)',ty==='spin'?.09:.03);if(test&&ty==='pace')add('Pink ball under lights',-.06)}
 if(test){if(ty==='spin')add(`Pitch wear, innings ${k}`,-.035*(k-1));if(sb.b<5)add('New batter at the crease',-.04)}
 const bwf=I.bw[I.cur!=null?I.cur:I.prev]||{},DD=DF(m),hl=(T.h&&!B.h)?DD.help:(B.h&&!T.h)?-DD.help:0,prs=DD.press?Math.min(.15,.025*(sb.ds||0)):0;
 add(`${sn(p.n)}'s confidence: ${cfLab(sb.cf??45)}`,((sb.cf??45)-50)/250*DD.cfk);add(`${sn(bp.n)}'s rhythm: ${rhLab(bwf.cf??50)}`,-((bwf.cf??50)-50)/300*DD.cfk);
 add(`Dot-ball pressure (${sb.ds||0} in a row)`,-prs);add(`${DD.l} difficulty assist for you`,hl);
 const edge=parts.reduce((a,x)=>a+x[1],0),base=test?.095:.15;
 const pOut=clamp(base*Math.exp(-edge*1.8),.035,.4);
 const sz=VEN[c.v]?VEN[c.v][3]:'M',s6=sz==='S'?1.3:sz==='L'?.78:1,s4=sz==='S'?1.08:sz==='L'?.95:1;
 const sr=p.st&&p.st.bat&&p.st.bat.sr;let agg=0;if(sr)agg=test?(sr-55)/60:(sr-(fmtKey(m)==='odi'?90:135))/90;
 const bm=Math.exp(edge+agg*.6),wb=test?{1:.40,2:.24,3:.08,4:.22,6:.06}:{1:.24,2:.18,3:.06,4:.27,6:.25};
 const w={1:wb[1]/Math.sqrt(bm),2:wb[2],3:wb[3],4:wb[4]*Math.pow(bm,.8)*s4*W.bnd,6:wb[6]*Math.pow(bm,1.2)*s6*W.bnd},tot=w[1]+w[2]+w[3]+w[4]+w[6];
 const o={5:pOut};[1,2,3,4,6].forEach(x=>o[x]=w[x]/tot*(1-pOut));o.ty=ty;o.edge=edge;o.parts=parts;o.s4=s4;o.s6=s6;o.bnd=W.bnd;o.bat=p;o.bowl=bp;return o}
function statFace(m){if(SET.pure)return 1+R(6);const o=odds(m);let r=rng(),a=0;for(const k of [1,2,3,4,5,6]){a+=o[k];if(r<a)return k}return 1}
function rateFrom(p,st,fmt){const b=st.bat||{},w=st.bowl||{};
 if(b.avg!=null&&(b.inns||0)>=5){let r;if(fmt==='test')r=20+b.avg*1.4;else if(fmt==='odi')r=30+b.avg*1.05+((b.sr||85)-85)*.4;else r=28+b.avg+((b.sr||125)-125)*.4;p.bat=clamp(Math.round(r),12,99)}
 if((w.wkts||0)>=5&&w.avg!=null){let r;if(fmt==='test')r=100-(w.avg-20)*1.5;else if(fmt==='odi')r=96-((w.econ||5.5)-4.8)*14-(w.avg-25)*.5;else r=96-((w.econ||8)-6.5)*9-(w.avg-20)*.5;p.bowl=clamp(Math.round(r),20,99)}
 if(st.type==='pace'||st.type==='spin')p.ty=st.type;p.st=st}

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

/* ---- conditions screen ---- */
function condFlow(next){const m=S.m;next=next||tossFlow;const hasH=m.t.some(t=>t.h);if(!m.cond)m.cond={v:defVenue(m),pitch:'nat',dn:'day',wx:{condition:'sunny'},wxMode:'live'};const c=m.cond;
 let ac=null,busyW=false,busyS=false,adv=false;
 const draw=()=>{const V=VEN[c.v],pk=pitchKey(c),P=PITCH[pk];
  const grp={};VEN.forEach((v,i)=>{(grp[v[2]]=grp[v[2]]||[]).push(i)});if(!c.cty||!grp[c.cty])c.cty=V[2];
  ov(`<h2>Match conditions</h2><p class="muted" style="margin-top:2px">${esc(m.t[0].n)} v ${esc(m.t[1].n)} · ${esc(m.cfg.label||'')}</p>
  <div class="csum"><div><b>${esc(V[0])}</b><span>${esc(V[1])} · ${esc(P.l)} · ${c.dn==='night'?'Day-night':'Day'} · ${esc((WXE[c.wx.condition]||WXE.sunny).l)}${c.wx.tempC!=null?' '+esc(Math.round(c.wx.tempC))+'°C':''}</span>${busyW||busyS?'<span class="muted">Loading live data…</span>':''}</div>
   <div class="cact"><button class="btn" id="cadv" aria-expanded="${adv}">${adv?'Hide options':'Change'}</button><button class="btn red" id="cgo" ${busyW||busyS?'disabled':''}>${busyW||busyS?'Loading…':hasH?'Next: pick your XI':'Next: the toss'}</button>${busyW||busyS?'<button class="btn" id="cskip">Skip</button>':''}</div></div>
  <div class="cadv" ${adv?'':'hidden'}>
  <div class="lbl">Ground</div><div class="gcty" id="gcty">${Object.keys(grp).map(g=>`<button class="chip ${g===c.cty?'on':''}" data-cty="${esc(g)}">${esc(g)}</button>`).join('')}</div>
  <div class="gcards" id="cv">${(grp[c.cty]||[]).map(i=>{const G=VEN[i],rx={S:17,M:21,L:26}[G[3]];return `<button class="gcard ${i===c.v?'on':''}" data-v="${i}" aria-pressed="${i===c.v}"><svg viewBox="0 0 56 38" aria-hidden="true"><ellipse cx="28" cy="19" rx="${rx}" ry="${rx*.68}" fill="#1b6b44" stroke="rgba(255,255,255,.75)" stroke-width="1.2"/><rect x="26.5" y="13" width="3" height="12" rx="1" fill="#d9c58f"/></svg><b>${esc(G[0])}</b><span>${esc(G[1])}</span><span class="tags"><span class="tag">${SZ[G[3]]}</span><span class="tag">${esc(PITCH[G[4]].l)}</span></span></button>`}).join('')}</div>
  <div class="lbl">Pitch</div><div class="chips">${[['nat',`Natural (${PITCH[V[4]].l})`],...Object.entries(PITCH).map(([k,x])=>[k,x.l])].map(([k,l])=>`<button class="chip ${c.pitch===k?'on':''}" data-p="${k}">${esc(l)}</button>`).join('')}</div>
  <p class="muted" style="font-size:13px;margin:6px 0 0">${esc(P.d)}</p>
  <div class="lbl">Start time</div><div class="chips"><button class="chip ${c.dn==='day'?'on':''}" data-d="day">Day</button><button class="chip ${c.dn==='night'?'on':''}" data-d="night">Day-night (lights${m.cfg.test?', pink ball':', dew later'})</button></div>
  <div class="lbl">Weather</div><div class="chips"><button class="chip ${c.wxMode==='live'?'on':''}" data-w="live">Live in ${esc(V[1])}</button>${Object.entries(WXE).map(([k,x])=>`<button class="chip ${c.wxMode===k?'on':''}" data-w="${k}">${x.l}</button>`).join('')}</div>
  <p id="wxs" style="font-size:14px;margin:8px 0 0">${wxLine()}</p>
  <div class="lbl">Player data</div><p id="sts" style="font-size:14px;margin:0">${stLine()}</p></div>`,true);
  $('#cadv').onclick=()=>{adv=!adv;draw()};
  $('#md').querySelectorAll('[data-cty]').forEach(b=>b.onclick=()=>{c.cty=b.dataset.cty;if(!grp[c.cty].includes(c.v)){c.v=grp[c.cty][0];if(c.wxMode==='live')getW()}draw()});
  $('#md').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;if(v===c.v)return;c.v=v;if(c.wxMode==='live')getW();draw()});
  if(adv)[['#gcty','.chip.on'],['#cv','.gcard.on']].forEach(([w,s])=>{const box=$(w),el=box&&box.querySelector(s);if(el)box.scrollLeft=el.offsetLeft-(box.clientWidth-el.offsetWidth)/2});
  $('#md').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{c.pitch=b.dataset.p;draw()});
  $('#md').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{c.dn=b.dataset.d;draw()});
  $('#md').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{c.wxMode=b.dataset.w;if(c.wxMode==='live')getW();else c.wx={condition:c.wxMode};draw()});
  const sb=$('#stb');if(sb)sb.onclick=getS;
  const sk=$('#cskip');if(sk)sk.onclick=()=>{if(ac)ac.abort();busyW=busyS=false;if(c.wxMode==='live'&&!c.wx.live){c.wxMode='sunny';c.wx={condition:'sunny'}}draw()};
  $('#cgo').onclick=()=>{if(c.dn==='night'&&c.wx.condition==='sunny')c.wx.condition='clear';next()}};
 const wxLine=()=>{if(c.wxMode!=='live')return `<span class="muted">Set manually: ${WXE[c.wxMode].l}</span>`;if(busyW)return `<span class="muted">Checking live weather in ${esc(VEN[c.v][1])}…</span>`;
  const w=c.wx;if(w.live)return `<b>${esc(VEN[c.v][1])} now:</b> ${w.tempC!=null?esc(Math.round(w.tempC))+'°C, ':''}${esc(WXE[w.condition].l)}${w.humidity!=null?`, ${esc(w.humidity)}% humidity`:''}${w.summary?` — ${esc(w.summary)}`:''} <span class="muted" style="font-size:12px">${srcLinks(w.sources)}</span>`;
  return `<span class="muted">${esc(w.err||'Live weather isn\'t available right now.')} Using ${WXE[w.condition].l}.</span>`};
 const stLine=()=>{if(SET.pure)return `<span class="muted">Pure dice is on, so stats don't affect rolls.</span>`;if(busyS)return `<span class="muted">Looking up the latest career stats for both squads${m.cfg.test?'':' and the head-to-head record'}… this can take a minute.</span>`;
  if(m.live)return `<b>Latest stats loaded</b> for ${m.live.n} players (as of ${esc(m.live.asOf)})${m.h2h?` · head-to-head ${esc(m.t[0].s)} ${m.h2h.a}–${m.h2h.b} ${esc(m.t[1].s)} (for information only — it never affects a ball)`:''} <span class="muted" style="font-size:12px">${srcLinks(m.live.src)}</span>`;
  return canStats()?`<span class="muted">${m.stErr?esc(m.stErr)+' ':''}Using built-in ratings.</span> <button class="btn" id="stb" style="min-height:36px;padding:6px 12px">Load latest stats</button>`:`<span class="muted">Using built-in ratings. To get live player stats on your own website, set up the stats helper (SETUP.md).</span>`};
 async function getW(){busyW=true;ac=ac||new AbortController();draw();
  try{const r=await liveWeather(c.v,ac.signal);c.wx=Object.assign({live:true},r)}catch(e){c.wx={condition:'sunny',err:e&&e.code==='rate_limited'?'Weather lookup is rate-limited right now.':'Couldn\'t get live weather.'}}
  busyW=false;if($('#cv'))draw()}
 async function getS(){if(!canStats()||SET.pure)return;busyS=true;ac=ac||new AbortController();draw();
  try{applyStats(m,await liveStats(m,ac.signal));m.stErr=null}catch(e){m.stErr=e&&e.code==='rate_limited'?'Stats lookup is rate-limited right now.':'Couldn\'t load live stats.'}
  busyS=false;if($('#cv'))draw()}
 draw();
 // SMP resolves asynchronously; give it a moment before deciding
 setTimeout(()=>{if(!$('#cv')&&!$('#cgo'))return;if(c.wxMode==='live'&&!c.wx.live)getW();if(canStats()&&!m.live&&!SET.pure)getS();else draw()},SMP?0:1500)}

/* ---- player records ---- */
function recPlayers(m){if(!REC.pl)REC.pl={};const fmt=m.cfg.test?'Test':'LO';
 m.t.forEach((T,ti)=>T.xi.forEach((p,pi)=>{const key=p.n;const R0=REC.pl[key]||(REC.pl[key]={m:0,i:0,r:0,b:0,no:0,hs:0,hsno:false,f:0,s:0,h50:0,h100:0,w:0,bb:0,rc:0,best:null,t:T.n});R0.m++;R0.t=T.n;
  m.inns.forEach(I=>{if(I.sup)return;if(I.bat===ti){const b=I.bats.find(x=>x.i===pi);if(b&&b.b){R0.i++;R0.r+=b.r;R0.b+=b.b;R0.f+=b.f;R0.s+=b.s;if(!b.out)R0.no++;if(b.r>R0.hs||(b.r===R0.hs&&!b.out)){R0.hs=b.r;R0.hsno=!b.out}if(b.r>=100)R0.h100++;else if(b.r>=50)R0.h50++}}
   if(I.bowl===ti){const f=I.bw[pi];if(f){R0.w+=f.w;R0.bb+=f.b;R0.rc+=f.r;if(f.w&&(!R0.best||f.w>R0.best.w||(f.w===R0.best.w&&f.r<R0.best.r)))R0.best={w:f.w,r:f.r}}}})}))}
function scrPlayers(){const st=S.pp||(S.pp={pool:'intl',team:'IND'});const pool=POOLS[st.pool];if(!findTeam(st.pool,st.team))st.team=pool.teams[0][0];
 const t=findTeam(st.pool,st.team),xis=[['T20',t[4]],['Test',t[5]],['ODI',t[6]]].filter(x=>x[1]);const seen=new Set(),pls=[];
 xis.forEach(([f,s])=>parseXI(s).forEach(p=>{if(!seen.has(p.n)){seen.add(p.n);pls.push(p)}}));const P=REC.pl||{};
 app.innerHTML=`<h2 class="sec" style="margin-top:8px">Players</h2><p class="muted" style="margin-top:-6px">Tap a player for game ratings, their career record in this game, and their latest real-world record.</p>
 <div class="chips">${Object.entries(POOLS).map(([k,p])=>`<button class="chip ${st.pool===k?'on':''}" data-pool="${k}">${p.name}</button>`).join('')}</div>
 <div class="chips" style="margin-top:10px">${pool.teams.map(x=>`<button class="chip ${st.team===x[0]?'on':''}" data-tm="${x[0]}">${esc(x[1])}</button>`).join('')}</div>
 <div class="plist" style="margin-top:16px">${pls.map((p,i)=>{const r=P[p.n];return `<button class="prow" data-pi="${i}"><span class="tag">${p.r==='P'?'BOWL':p.r==='A'?'AR':p.r==='W'?'WK':'BAT'}</span><b>${esc(p.n)}${p.c?' (c)':''}</b><span class="muted" style="font-size:12px">${btype(p)==='none'?'':btype(p)}</span><span class="rt">${r?`${r.r} runs · ${r.w} wkts in ${r.m} games · `:''}bat ${p.bat} · bowl ${p.bowl}</span></button>`}).join('')}</div>`;
 app.querySelectorAll('[data-pool]').forEach(b=>b.onclick=()=>{st.pool=b.dataset.pool;st.team=POOLS[st.pool].teams[0][0];scrPlayers()});
 app.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{st.team=b.dataset.tm;scrPlayers()});
 app.querySelectorAll('[data-pi]').forEach(b=>b.onclick=()=>playerCard(pls[+b.dataset.pi],t[1]))}
function playerCard(p,team){const r=(REC.pl||{})[p.n],key='pc2:'+p.n;let busy=false,err='';
 const real=()=>{const d=lcGet(key,72);if(busy)return `<p class="muted">Looking up ${esc(p.n)}'s latest record…</p>`;
  if(d&&Array.isArray(d.formats)){const n=v=>v==null||v===''?'–':esc(v);return `<p style="margin:4px 0">${d.role?esc(d.role):''}${d.battingStyle?' · '+esc(d.battingStyle):''}${d.bowlingStyle?' · '+esc(d.bowlingStyle):''}</p>
   <div class="scroll"><table><thead><tr><th>Format</th><th class="num">M</th><th class="num">Runs</th><th class="num">Avg</th><th class="num">SR</th><th class="num">HS</th><th class="num">100/50</th><th class="num">Wkts</th><th class="num">Bowl avg</th><th class="num">Econ</th><th class="num">Best</th></tr></thead><tbody>
   ${d.formats.map(f=>`<tr><td><b>${n(f.format)}</b></td><td class="num">${n(f.matches)}</td><td class="num">${n(f.runs)}</td><td class="num">${n(f.batAvg)}</td><td class="num">${n(f.strikeRate)}</td><td class="num">${n(f.highest)}</td><td class="num">${n(f.hundreds)}/${n(f.fifties)}</td><td class="num">${n(f.wickets)}</td><td class="num">${n(f.bowlAvg)}</td><td class="num">${n(f.economy)}</td><td class="num">${n(f.bestBowling)}</td></tr>`).join('')}</tbody></table></div>
   ${Array.isArray(d.notable)&&d.notable.length?`<ul style="font-size:14px;margin:8px 0">${d.notable.slice(0,4).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
   <p class="muted" style="font-size:12px">As of ${esc(d.asOf||'today')} · ${srcLinks(d.sources)}</p>`}
  return SMP?`${err?`<p class="muted">${esc(err)}</p>`:''}<button class="btn" id="pcl">Load latest real record</button>`:`<p class="muted">Real career records are looked up live with Claude's web search, which isn't available in this view.</p>`};
 const draw=()=>{ov(`<h2>${esc(p.n)}</h2><p class="muted" style="margin-top:2px">${esc(team)} · ${p.r==='P'?'Bowler':p.r==='A'?'All-rounder':p.r==='W'?'Wicketkeeper-batter':'Batter'}${btype(p)!=='none'?' · '+btype(p):''}</p>
  <div style="display:flex;gap:16px;flex-wrap:wrap;margin:10px 0"><div>Batting <b>${p.bat}</b><div class="bar" style="width:140px"><i style="width:${p.bat}%"></i></div></div><div>Bowling <b>${p.bowl}</b><div class="bar" style="width:140px"><i style="width:${p.bowl}%"></i></div></div></div>
  ${(()=>{const sp=SPEC[p.n]||[],v=[...(WRIST.has(p.n)?['Googly']:[]),...sp.map(x=>x[1])];return v.length?`<p style="margin:4px 0"><b style="color:var(--gold)">Signature deliveries:</b> ${esc(v.join(', '))}</p>`:''})()}<h3 style="font-size:26px;margin-top:14px">In this game</h3>${r?`<div class="scroll"><table><thead><tr><th class="num">M</th><th class="num">Inns</th><th class="num">Runs</th><th class="num">Avg</th><th class="num">SR</th><th class="num">HS</th><th class="num">100/50</th><th class="num">4s/6s</th><th class="num">Wkts</th><th class="num">Econ</th><th class="num">Best</th></tr></thead><tbody><tr><td class="num">${r.m}</td><td class="num">${r.i}</td><td class="num">${r.r}</td><td class="num">${r.i-r.no?(r.r/(r.i-r.no)).toFixed(1):'–'}</td><td class="num">${r.b?(r.r*100/r.b).toFixed(1):'–'}</td><td class="num">${r.hs}${r.hsno?'*':''}</td><td class="num">${r.h100}/${r.h50}</td><td class="num">${r.f}/${r.s}</td><td class="num">${r.w}</td><td class="num">${r.bb?(r.rc*6/r.bb).toFixed(2):'–'}</td><td class="num">${r.best?r.best.w+'/'+r.best.r:'–'}</td></tr></tbody></table></div>`:'<p class="muted">No matches played yet.</p>'}
  <h3 style="font-size:26px;margin-top:14px">Real-world record</h3><div id="pcr">${real()}</div>
  <div style="margin-top:14px"><button class="btn red" id="cclose">Close</button></div>`,true);
  $('#cclose').onclick=closeOv;const b=$('#pcl');if(b)b.onclick=load};
 async function load(){busy=true;draw();
  try{const d=await ask(`Use web search for the latest career statistics of ${p.n}, the ${team} cricketer (today is ${today()}). Reply with JSON only, no prose: {"role":"","battingStyle":"","bowlingStyle":"","formats":[{"format":"Test"|"ODI"|"T20I"|"IPL"|"T20s","matches":number,"runs":number,"batAvg":number,"strikeRate":number,"highest":"string","hundreds":number,"fifties":number,"wickets":number,"bowlAvg":number,"economy":number,"bestBowling":"string"}],"notable":["up to 3 short career highlights or records"],"asOf":"date","sources":[{"title":"","url":""}]}. Include only formats the player has played. Use null for anything you cannot find; never invent figures.`);
   if(!d||!Array.isArray(d.formats))throw {code:'bad'};lcSet(key,d)}catch(e){err=e&&e.code==='rate_limited'?'Lookups are rate-limited right now; try again shortly.':'Couldn\'t load the record. Try again.'}
  busy=false;if($('#pcr'))draw()}
 draw()}

/* ================= SHOTS, FIELDS & BALL OUTCOMES ================= */
const SHOTS={def:{l:'Defensive',k:'D',w:{1:.30,2:.17,3:.04,4:.07,5:.39,6:.03}},att:{l:'Attacking',k:'A',w:{1:.20,2:.17,3:.06,4:.30,5:.18,6:.09}},loft:{l:'Lofted',k:'L',w:{1:.10,2:.10,3:.05,4:.20,5:.15,6:.40}}};
const FIELDS={att:{l:'Attacking',d:'Slips, gully & close catchers; gaps in the ring',o13:1.6,o4:1.2,o6:.85,cut4:0,gap1:.2,dot1:0},
 bal:{l:'Balanced',d:'Standard ring with a couple of men out',o13:1,o4:1,o6:1,cut4:.1,gap1:.05,dot1:.1},
 def:{l:'Defensive',d:'Sweepers on the rope, singles given away',o13:.7,o4:.9,o6:1.25,cut4:.35,gap1:0,dot1:.3}};
// fielding quality (game rating; higher = fewer drops and misfields)
const FQ={AUS:88,SA:88,NZ:87,ENG:84,IND:84,AFG:79,SL:77,WI:76,PAK:75,BAN:75,IRE:78,ZIM:74,NED:78,SCO:77,USA:74,NEP:76,UAE:72,OMA:72,HK:70};
const fq=T=>80;
 // every side fields to the same standard: no team bias
function inPP(m){const I=cur(m);if(m.cfg.test)return false;const pp=I.sup?1:Math.max(1,Math.round(I.ov*.3));return Math.floor(I.b/6)<pp}
function fieldOK(m,f){return f!=='def'||!inPP(m)}
function aiField(m){const br=brainOf(m);if(br>=2)return smartField(m);if(br===0)return pick(['att','bal','bal','def']);return aiField1(m)}
function aiField1(m){const I=cur(m),sb=I.bats[I.st];
 if(m.cfg.test)return sb.b<12||I.wk>=7?'att':rng()<.3?'att':'bal';
 if(inPP(m))return I.sup||rng()<.5?'att':'bal';
 const ph=I.b/(I.ov*6);if(I.tg){const need=(I.tg-I.runs)/Math.max(1,I.ov*6-I.b);if(need>1.8)return 'att';if(need>1)return 'def'}
 return ph>.7?'def':sb.b<6?'att':'bal'}
function curField(m){const I=cur(m),B=m.t[I.bowl];let f;if(B.h)f=(m.fld&&m.fld[I.bowl])||'bal';else{const o=Math.floor(I.b/6)+':'+I.st;if(I.afo!==o){const nf=aiField(m);if(I.af&&nf!==I.af&&brainOf(m)>=2)addC(m,fieldMsg(m,nf),'x');I.af=nf;I.afo=o}f=I.af}if(!fieldOK(m,f))f='bal';if(fhLock(m))return I.fhF;return f}
function fhLock(m){const I=cur(m);return !!(I&&I.fh&&I.fhF&&I.bats[I.st]&&I.bats[I.st].i===I.fhSt)}
function faceW(m,shot){const o=odds(m),S0=SHOTS[shot].w;
 if(SET.pure){const w={};[1,2,3,4,5,6].forEach(k=>w[k]=1/6);return {w,o,k:1}}
 const e=o.edge+.06,w={1:S0[1],2:S0[2],3:S0[3],4:S0[4]*Math.exp(e*.9)*o.s4*o.bnd,5:S0[5]*Math.exp(-e*.8),6:S0[6]*Math.exp(e*1.1)*o.s6*o.bnd};
 if(m.cfg.test){w[5]*=2;w[6]*=.6}{const DD=DF(m);w[4]*=DD.bnd;w[6]*=DD.bnd;w[5]*=DD.dot}
 const t=w[1]+w[2]+w[3]+w[4]+w[5]+w[6];for(const k in w)w[k]/=t;return {w,o,k:DF(m).out*(m.cfg.test?.55:1)*Math.exp(-e*(m.cfg.test?1:1.2))}}
function outP(face,k,F){return face<=3?clamp(.05*F.o13*k,.01,.2):face===4?clamp(.30*F.o4*k,.08,.6):face===6?clamp(.50*F.o6*k,.15,.85):0}
function shotOdds(m,shot){const {w,k}=faceW(m,shot),F=FIELDS[curField(m)];let out=0,bnd=0,dot=w[5]*.84*(1-F.dot1);
 [1,2,3,4,6].forEach(f=>{const p=outP(f,k,F);out+=w[f]*p;if(f===4)bnd+=w[f]*(1-p)*(1-F.cut4);if(f===6)bnd+=w[f]*(1-p);if(f===1)bnd+=w[f]*(1-p)*F.gap1});
 return {out,bnd,dot}}
/* ---- deliveries ---- */
// e: per shot [boundary multiplier, wicket multiplier, dot multiplier]; f: what a badly executed one becomes
const DLV={
 len:{l:'Good length',d:.1,e:{def:[1,1,1],att:[1,1,1],loft:[1,1,1]},f:'half'},
 yorker:{l:'Yorker',d:.45,e:{def:[.5,1.3,1.2],att:[.55,1.25,1.1],loft:[.6,1.5,1]},bias:'bl',f:'ft'},
 bounce:{l:'Bouncer',d:.3,e:{def:[.4,.8,1.5],att:[1.1,1.2,1],loft:[1.5,1.5,.8]},bias:'c',f:'wd'},
 slower:{l:'Slower ball',d:.35,e:{def:[.8,1,1.1],att:[.6,1.4,1.1],loft:[.7,1.6,1]},bias:'c',f:'half',read:1},
 out:{l:'Outswinger',d:.3,e:{def:[.9,1.2,1],att:[1.1,1.5,1],loft:[1,1.1,1]},bias:'cb',f:'half',swing:1},
 in:{l:'Inswinger',d:.3,e:{def:[.8,1.4,1],att:[.9,1.3,1],loft:[1.1,1,1]},bias:'bl',f:'half',swing:1},
 stock:{l:'Stock ball',d:.1,e:{def:[1,1,1],att:[1,1,1],loft:[1,1,1]},f:'ft',spin:1},
 flight:{l:'Flighted',d:.2,e:{def:[.9,1.1,1],att:[1.2,1.2,1],loft:[1.5,1.4,.9]},bias:'st',f:'ft',spin:1},
 quick:{l:'Quicker one',d:.2,e:{def:[.7,1.2,1.1],att:[.8,1.2,1],loft:[.9,1.1,1]},bias:'bl',f:'lh',spin:1},
 dart:{l:'Flat & tight',d:.1,e:{def:[.6,.7,1.3],att:[.7,.8,1.1],loft:[.8,.9,1]},f:'lh',spin:1},
 googly:{l:'Googly',d:.4,e:{def:[.8,1.4,1],att:[.8,1.6,1],loft:[.9,1.5,1]},bias:'bl',f:'lh',read:1,spin:1}};
const FAIL={half:{l:'Half-volley',e:[1.9,.6,.6]},ft:{l:'Full toss',e:[2,.5,.5]},lh:{l:'Long hop',e:[1.9,.55,.6]},wd:{l:'Too high — wide',wd:1}};
const WRIST=new Set(`Adam Zampa,Adil Rashid,Ish Sodhi,Shadab Khan,Wanindu Hasaranga,Rashid Khan,Noor Ahmad,Kuldeep Yadav,Yuzvendra Chahal,Ravi Bishnoi,Sandeep Lamichhane,Usama Mir,Tanveer Sangha,Lloyd Pope,Cameron Boyce,Imran Tahir,Rehan Ahmed,Mason Crane,Hayden Walsh,Rishad Hossain,Suyash Sharma,Zeeshan Ansari,Peter Hatzoglou,Digvesh Rathi,Jafer Chohan,Waqar Salamkheil,Varun Chakaravarthy,Abrar Ahmed,Zia-ur-Rehman`.split(','));
// signature deliveries: [key, name, base delivery, wicket boost, execution bonus]
const SPEC={
'Jasprit Bumrah':[['toe','Toe-crushing yorker','yorker',1.35,.25],['dip','Dipping slower ball','slower',1.3,.2]],
'Mitchell Starc':[['iny','Inswinging yorker','yorker',1.3,.15]],'Shaheen Shah Afridi':[['iny','Inswinging yorker','yorker',1.3,.15]],
'Jofra Archer':[['exp','Express bouncer','bounce',1.35,.15]],'Lockie Ferguson':[['exp','Express bouncer','bounce',1.3,.15]],'Haris Rauf':[['exp','Express bouncer','bounce',1.3,.1]],'Anrich Nortje':[['exp','Express bouncer','bounce',1.3,.1]],
'Kagiso Rabada':[['hard','Hard-length seamer','out',1.3,.2]],'Trent Boult':[['late','Late inswinger','in',1.35,.15]],'Bhuvneshwar Kumar':[['swing','Prodigious swing','out',1.35,.2]],
'Josh Hazlewood':[['metro','Metronome length','len',1.25,.25]],'Scott Boland':[['metro','Metronome length','len',1.3,.25]],
'Pat Cummins':[['wob','Wobble seam','out',1.3,.15]],'Mohammed Siraj':[['wob','Wobble seam','out',1.25,.15]],'Matt Henry':[['seam','Seam on a length','out',1.25,.2]],'Jason Holder':[['seam','Seam on a length','out',1.2,.2]],
'Matheesha Pathirana':[['sling','Slingy yorker','yorker',1.3,.1]],'Shamar Joseph':[['xy','Express yorker','yorker',1.3,.05]],'Arshdeep Singh':[['wy','Wide yorker','yorker',1.2,.15]],
'Naseem Shah':[['rev','Reverse swing','in',1.35,.1]],'Mustafizur Rahman':[['cut','Off-cutter','slower',1.4,.25]],'Marco Jansen':[['steep','Steep bounce','bounce',1.25,.15]],
'Sunil Narine':[['carrom','Carrom ball','googly',1.35,.2],['doosra','Doosra','googly',1.35,.15]],'Usman Tariq':[['doosra','Doosra','googly',1.3,.1]],
'Varun Chakaravarthy':[['carrom','Carrom ball','googly',1.35,.2]],'Maheesh Theekshana':[['carrom','Carrom ball','googly',1.3,.2]],'Mujeeb Ur Rahman':[['carrom','Carrom ball','googly',1.3,.15]],'Abrar Ahmed':[['myst','Mystery ball','googly',1.35,.15]],
'Rashid Khan':[['rapid','Rapid googly','googly',1.45,.25]],'Wanindu Hasaranga':[['skid','Skidding wrong\'un','googly',1.3,.2]],'Kuldeep Yadav':[['drift','Drifting wrong\'un','googly',1.35,.2]],'Noor Ahmad':[['qw','Quick wrong\'un','googly',1.3,.15]],'Adil Rashid':[['wr','Wrong\'un','googly',1.3,.15]],
'Adam Zampa':[['slider','Slider','quick',1.3,.2]],'Yuzvendra Chahal':[['flip','Flipper','quick',1.35,.1]],
'Nathan Lyon':[['dd','Drift and dip','flight',1.35,.25]],'Keshav Maharaj':[['dd','Drift and dip','flight',1.25,.2]],'Prabath Jayasuriya':[['dd','Drift and dip','flight',1.3,.2]],
'Ravindra Jadeja':[['arm','Skidding arm ball','quick',1.3,.25]],'Axar Patel':[['arm','Skidding arm ball','quick',1.3,.2]],'Mitchell Santner':[['arm','Arm ball','quick',1.25,.2]],'Shoaib Bashir':[['over','Overspin bounce','flight',1.2,.1]]};
function dlDef(bp,k){if(k&&k.startsWith('sp:')){const s=(SPEC[bp.n]||[]).find(x=>x[0]===k.slice(3));if(s)return Object.assign({},DLV[s[2]],{l:s[1],boost:s[3],bonus:s[4],sp:1,base:s[2]});k=null}
 if(!k||!DLV[k])k=btype(bp)==='pace'?'len':'stock';return Object.assign({base:k},DLV[k])}
function execP(m,bp,D){const c=m.cond&&m.cond.v!=null?m.cond:{v:0,pitch:'bal',wx:{condition:'sunny'}},wx=(c.wx&&c.wx.condition)||'sunny',pk=pitchKey(c),I=cur(m);
 let p=.74+(bp.bowl-75)/60-D.d*.5+(D.bonus||0)+(!m.t[I.bowl].h?DF(m).ae:0)+(((I.bw[I.cur]||{}).cf??50)-50)/600;
 if(D.swing&&/overcast|humid|cloudy/.test(wx))p+=.1;if(D.swing&&(inPP(m)||(m.cfg.test&&I.b<90)))p+=.06;
 if(D.spin&&(pk==='dust'||pk==='slow'))p+=.08;if(D.spin&&c.dn==='night'&&!m.cfg.test&&m.inns.filter(x=>!x.sup).length===2)p-=.1;
 if(D.base==='bounce'&&pk==='green')p+=.05;if(btype(bp)==='none')p-=.15;return clamp(p,.25,.97)}
function dlEff(m,D,shot,bat){const e=D.e[shot].slice(),c=m.cond||{},wx=(c.wx&&c.wx.condition)||'sunny';if(D.boost)e[1]*=D.boost;
 if(D.swing&&/overcast|humid|cloudy/.test(wx))e[1]*=1.15;if(D.read&&bat){e[1]*=1-clamp((bat.bat-70)/150,0,.25);e[0]*=1+clamp((bat.bat-70)/200,0,.15)}return e}
function effApply(w0,k0,e){const w=Object.assign({},w0);w[4]*=e[0];w[6]*=e[0];w[5]*=e[2];const t=w[1]+w[2]+w[3]+w[4]+w[5]+w[6];for(const x in w)w[x]/=t;return {w,k:k0*e[1]}}
function distOf(r,F){let out=0,bnd=0;[1,2,3,4,6].forEach(f=>{const p=outP(f,r.k,F);out+=r.w[f]*p;if(f===4)bnd+=r.w[f]*(1-p)*(1-F.cut4);if(f===6)bnd+=r.w[f]*(1-p);if(f===1)bnd+=r.w[f]*(1-p)*F.gap1});return {out,bnd}}
/* ================= THE DELIVERY: type, length, line, speed ================= */
const LENS={
 yorker:{l:'Yorker',d:.45,e:{def:[.5,1.3,1.2],att:[.55,1.25,1.1],loft:[.6,1.5,1]},bias:'bl',f:'ft',x:335},
 full:{l:'Full',d:.08,e:{def:[1,1,1],att:[1.2,1.1,.9],loft:[1.25,1.1,1]},bias:'bl',f:'half',x:355},
 good:{l:'Good length',d:.04,e:{def:[1,1,1.05],att:[1,1,1],loft:[.95,1.05,1]},f:'half',x:385},
 short:{l:'Short',d:.1,e:{def:[.8,.9,1.2],att:[1.15,1,1],loft:[1.3,1.2,1]},bias:'c',f:'lh',x:420},
 bouncer:{l:'Bouncer',d:.3,e:{def:[.4,.8,1.5],att:[1.1,1.2,1],loft:[1.5,1.5,.8]},bias:'c',f:'wd',x:445}};
const SLENS={
 full:{l:'Tossed up',d:.12,e:{def:[1,1.05,1],att:[1.2,1.15,1],loft:[1.4,1.3,.9]},bias:'st',f:'ft',x:355},
 good:{l:'Good length',d:.04,e:{def:[1,1,1.05],att:[1,1,1],loft:[.95,1.05,1]},f:'ft',x:380},
 short:{l:'Flat, back of a length',d:.1,e:{def:[.9,.9,1.1],att:[1.1,.9,1],loft:[1.1,1,1]},f:'lh',x:410}};
const LINES={
 wide:{l:'Wide outside off',d:.06,e:{def:[.9,.75,1.35],att:[1.05,1.25,1],loft:[1,1.1,1]},bias:'cb',y:214,wd:.25},
 off:{l:'Off stump',d:.02,e:{def:[1,1.1,1],att:[1,1.15,1],loft:[1,1.05,1]},bias:'cb',y:207},
 stumps:{l:'At the stumps',d:.02,e:{def:[.9,1.1,1],att:[.95,1.1,1],loft:[1,1.15,1]},bias:'bl',y:200},
 leg:{l:'On the pads',d:.06,e:{def:[1.1,.9,1],att:[1.3,.9,1],loft:[1.2,1,1]},bias:'bl',y:192,wd:.3}};
const SPEEDS={
 fast:{l:'Full pace',sl:'Quick and flat',d:.06,e:{def:[1,1.1,1],att:[1.08,1.12,1],loft:[1.1,1.15,1]},kmh:6,skmh:8},
 norm:{l:'Stock pace',sl:'Stock pace',d:0,e:{def:[1,1,1],att:[1,1,1],loft:[1,1,1]},kmh:0,skmh:0},
 slow:{l:'Pace off',sl:'Slow and loopy',d:-.04,e:{def:[1,1,1.05],att:[.9,1.05,1],loft:[.9,1.12,1]},kmh:-14,skmh:-8}};
const EXPRESS=new Set(`Jofra Archer,Lockie Ferguson,Haris Rauf,Anrich Nortje,Shamar Joseph,Matheesha Pathirana,Mayank Yadav,Spencer Johnson,Naseem Shah,Mitchell Starc,Gerald Coetzee,Kwena Maphaka,Nahid Rana,Umran Malik`.split(','));
function dlMenu(bp){const ty=btype(bp),ks=ty==='pace'?['len','out','in','slower']:['stock','quick','dart'];if(ty!=='pace'&&WRIST.has(bp.n))ks.push('googly');(SPEC[bp.n]||[]).forEach(s=>ks.push('sp:'+s[0]));return ks}
const tyName=(bp,k)=>{const D=dlDef(bp,k);return D.base==='len'&&!D.sp?'Seam up':D.l};
function lenMenu(bp){return btype(bp)==='pace'?LENS:SLENS}
function fixedLen(D){return D.base==='yorker'?'yorker':D.base==='bounce'?'bouncer':null}
function mph(bp,spd,ty,D){const S0=SPEEDS[spd||'norm'];if(ty!=='pace')return Math.round(84+(bp.bowl-70)*.25+S0.skmh+(D.base==='quick'||D.base==='dart'?6:0)+R(4));
 let v=133+(bp.bowl-70)*.35+(EXPRESS.has(bp.n)?9:0)+S0.kmh+R(4);if(D.base==='slower')v-=22;return Math.round(v)}
function deliver(m,sel){const I=cur(m),bp=m.t[I.bowl].xi[I.cur],ty=btype(bp),D=dlDef(bp,sel.dk),LM=lenMenu(bp);
 const len=fixedLen(D)||(LM[sel.len]?sel.len:'good'),L=ty==='pace'?(LENS[len]||LENS.good):(SLENS[len]||SLENS.good),line=LINES[sel.line]?sel.line:'off',Ln=LINES[line],spd=SPEEDS[sel.spd]?sel.spd:'norm',Sp=SPEEDS[spd];
 const b={sel:{dk:sel.dk,len,line,spd},type:D.base==='len'&&!D.sp?'Seam up':D.l,sp:!!D.sp,lenL:L.l,lineL:Ln.l,spdL:D.base==='slower'?'Pace off':ty==='pace'?Sp.l:Sp.sl,kmh:mph(bp,spd,ty,D),ok:true,bowler:bp.n,ty,px:L.x+R(9)-4,py:Ln.y+R(5)-2,len};
 if(len==='bouncer'||D.base==='bounce'){I.bc=(I.bc||0)+1;if(I.bc>(m.cfg.test?2:1)){b.nb=true;b.note='Second bouncer of the over: NO BALL'}}
 const c=m.cond||{},wx=(c.wx&&c.wx.condition)||'sunny';
 let p=execP(m,bp,Object.assign({},D,{d:Math.max(D.d,0)*.6+L.d+Ln.d+Sp.d}));
 if(D.swing&&/overcast|humid|cloudy/.test(wx))p+=0; // already in execP
 if(rng()>p){b.ok=false;const fk=(L.d>=D.d?L.f:D.f)||'half',Fl=FAIL[fk];b.fail=fk;b.failL=Fl.l;
  if(Fl.wd||(Ln.wd&&rng()<Ln.wd*2)){b.wd=true;b.failL=Fl.wd?'Too high, wide':line==='leg'?'Down the leg side, wide':'Too wide, wide'}
  if(fk==='ft'){b.px=332}else if(fk==='lh'){b.px=432}else if(fk==='half'){b.px=350}}
 // effects for each shot when it lands as planned
 b.eff={};['def','att','loft'].forEach(s=>{let e=[1,1,1];[D.e?D.e[s]:null,L.e[s],Ln.e[s],Sp.e[s]].forEach(x=>{if(x){e[0]*=x[0];e[1]*=x[1];e[2]*=x[2]}});if(D.boost)e[1]*=D.boost;if(D.swing&&/overcast|humid|cloudy/.test(wx))e[1]*=1.15;b.eff[s]=e});
 b.bias=D.bias||L.bias||Ln.bias||null;b.read=!!D.read;return b}
function ballEff(m,b,shot,bat){if(!b.ok)return FAIL[b.fail].e||[1.9,.6,.6];const e=b.eff[shot].slice();if(b.read&&bat){e[1]*=1-clamp((bat.bat-70)/150,0,.25);e[0]*=1+clamp((bat.bat-70)/200,0,.15)}return e}
function ballOdds(m,b,shot){if(b.wd||b.nb)return {out:0,bnd:0};const fw=faceW(m,shot);return distOf(effApply(fw.w,fw.k,ballEff(m,b,shot,fw.o.bat)),FIELDS[curField(m)])}
function selOdds(m,sel){const I=cur(m),bp=m.t[I.bowl].xi[I.cur],D=dlDef(bp,sel.dk),ty=btype(bp),len=fixedLen(D)||sel.len,L=(ty==='pace'?LENS:SLENS)[len]||LENS.good,Ln=LINES[sel.line]||LINES.off,Sp=SPEEDS[sel.spd]||SPEEDS.norm;
 const p=execP(m,bp,Object.assign({},D,{d:Math.max(D.d,0)*.6+L.d+Ln.d+Sp.d})),sw=shotW(m),tot=sw.def+sw.att+sw.loft,F=FIELDS[curField(m)],fk=(L.d>=D.d?L.f:D.f)||'half';let out=0,bnd=0;
 ['def','att','loft'].forEach(s=>{const q=sw[s]/tot;if(!q)return;const fw=faceW(m,s);let e=[1,1,1];[D.e?D.e[s]:null,L.e[s],Ln.e[s],Sp.e[s]].forEach(x=>{if(x){e[0]*=x[0];e[1]*=x[1];e[2]*=x[2]}});if(D.boost)e[1]*=D.boost;
  const a=distOf(effApply(fw.w,fw.k,e),F),bb=FAIL[fk].wd?{out:0,bnd:0}:distOf(effApply(fw.w,fw.k,FAIL[fk].e),F);out+=q*(p*a.out+(1-p)*bb.out);bnd+=q*(p*a.bnd+(1-p)*bb.bnd)});
 return {out,bnd,p}}
function aiDelivery(m){const br=brainOf(m);if(br>=2)return smartDelivery(m);if(br===0){const I=cur(m),bp=m.t[I.bowl].xi[I.cur];return {dk:pick(dlMenu(bp)),len:pick(Object.keys(lenMenu(bp)).filter(k=>k!=='bouncer')),line:pick(Object.keys(LINES)),spd:pick(Object.keys(SPEEDS))}}return aiDelivery1(m)}
function aiDelivery1(m){const I=cur(m),bp=m.t[I.bowl].xi[I.cur],test=m.cfg.test,ph=test?0:I.b/(I.ov*6),sb=I.bats[I.st],wx=((m.cond||{}).wx||{}).condition||'sunny',ty=btype(bp),w={};
 dlMenu(bp).forEach(k=>{const D=dlDef(bp,k);let x=(D.base==='len'||D.base==='stock')?3:1;if(D.sp)x=1.6;
  if(!test&&ph>.7&&(D.base==='yorker'||D.base==='slower'))x*=2.5;if(D.swing&&(inPP(m)||/overcast|humid|cloudy/.test(wx)))x*=1.8;if(test&&D.swing)x*=1.5;if(test&&D.base==='yorker')x*=.4;
  if(D.base==='bounce'&&sb.b<6)x*=1.4;if(D.base==='dart'&&!test&&ph>.5)x*=1.8;if(D.base==='googly'&&sb.b<8)x*=1.5;w[k]=x});
 const dk=wpick(w);let len,line,spd;
 if(ty==='pace'){len=wpick(test?{good:60,full:20,short:14,bouncer:5,yorker:1}:ph>.7?{yorker:40,full:10,good:20,short:15,bouncer:15}:{good:50,full:28,short:10,bouncer:10,yorker:2});
  line=wpick(!test&&ph>.7?{stumps:50,wide:30,off:20}:{off:60,stumps:25,wide:10,leg:5});spd=wpick({norm:70,fast:23,slow:7})}
 else{len=wpick(test?{good:60,full:28,short:12}:{good:55,full:20,short:25});line=wpick({stumps:50,off:40,leg:10});spd=wpick(test?{norm:60,slow:28,fast:12}:{norm:55,fast:30,slow:15})}
 return {dk,len,line,spd}}
function shotW(m){const I=cur(m),sb=I.bats[I.st],p=m.t[I.bat].xi[sb.i];
 if(m.cfg.test){if(I.tg&&I.tg-I.runs<25)return {def:.4,att:.6,loft:.05};const t=totals(m),lead=t[I.bat]-t[1-I.bat];if(m.inns.length===3&&lead>120)return {def:.2,att:.45,loft:.35};return sb.b<15||p.bat<45?{def:.8,att:.2,loft:.02}:{def:.6,att:.4,loft:.05}}
 const left=I.ov*6-I.b;if(I.tg){const rrr=(I.tg-I.runs)/Math.max(1,left);if(rrr>2.2)return {def:.05,att:.25,loft:.7};if(rrr>1.5)return {def:.05,att:.45,loft:.5};if(rrr<.8)return {def:.6,att:.35,loft:.05};return {def:.1,att:.7,loft:.2}}
 if(10-I.wk<=2)return {def:.5,att:.45,loft:.05};if(I.b/(I.ov*6)>.7||I.ov<=2)return {def:.05,att:.35,loft:.6};if(p.bat<40)return {def:.45,att:.5,loft:.05};return {def:.1,att:.65,loft:.25}}
function aiShot(m,b){const br=brainOf(m);if(br>=2&&b&&!b.wd&&!b.nb)return smartShot(m,b);if(br===0)return wpick({def:1,att:1.4,loft:1});return aiShot1(m,b)}
function aiShot1(m,b){const w=shotW(m);if(cur(m).fh){w.loft*=3;w.att*=1.3;w.def*=.25}if(b&&!b.wd&&!b.nb){const L=b.len;
 if(!b.ok){w.loft*=3;w.att*=1.6;w.def*=.25}else if(L==='yorker'){w.def*=2.5;w.loft*=.35}else if(L==='bouncer'){if(m.cfg.test){w.def*=3;w.loft*=.3}else{w.loft*=1.6;w.att*=.6}}else if(L==='short'){w.att*=1.4;w.loft*=1.3;w.def*=.7}else if(L==='full'){w.att*=1.3}
 if(b.line==='wide'){w.def*=m.cfg.test?2.2:1;w.loft*=.8}if(b.line==='leg'){w.att*=1.4;w.def*=.7}}
 ['def','att','loft'].forEach(k=>w[k]=Math.max(w[k],.01));return wpick(w)}

/* ---- field placings drawn on the ground ---- */
const FP={k:[296,200,'Wicketkeeper'],s1:[289,214,'First slip'],s2:[285,227,'Second slip'],s3:[281,240,'Third slip'],gu:[302,260,'Gully'],sp:[340,224,'Silly point'],sl:[340,177,'Short leg'],
 pt:[352,292,'Point'],co:[432,302,'Cover'],mo:[522,258,'Mid-off'],mn:[522,142,'Mid-on'],mw:[432,98,'Midwicket'],sq:[352,108,'Square leg'],
 dp:[330,385,'Deep point'],sw:[480,385,'Sweeper cover'],lo:[675,292,'Long-off'],ln:[675,108,'Long-on'],dm:[480,22,'Deep midwicket'],ds:[330,24,'Deep square leg'],fl:[115,112,'Fine leg'],tm:[115,290,'Third man']};
const FSET={pace:{att:['s1','s2','s3','gu','pt','co','mo','mn','sq'],bal:['s1','pt','co','mo','mn','mw','sq','tm','fl'],def:['pt','dp','sw','lo','ln','dm','ds','fl','tm']},
 spin:{att:['s1','sp','sl','pt','co','mo','mn','mw','sq'],bal:['s1','pt','co','mo','mn','mw','sq','dm','ln'],def:['pt','co','mw','sw','lo','ln','dm','ds','fl']}};
function fieldSpots(m){const I=cur(m),bp=m.t[I.bowl].xi[I.cur!=null?I.cur:(I.prev!=null?I.prev:0)],t=btype(bp)==='pace'?'pace':'spin';return FSET[t][curField(m)]}
function drawField(m){const g=$('#fldg');if(!g)return;const I=cur(m),B=m.t[I.bowl],T=m.t[I.bat],spots=['k',...fieldSpots(m)];
 if(!g.dataset.init){g.dataset.init=1;g.innerHTML=Array.from({length:10},(_,i)=>`<g class="fp" data-i="${i}"><ellipse cx="1" cy="8" rx="8" ry="3.2" fill="#000" opacity=".3"/><circle class="b" r="8" filter="url(#cly)"/><circle cx="-2.6" cy="-3" r="3" fill="#fff" opacity=".45"/><title></title></g>`).join('')+`<g class="fp bwl"><ellipse cx="1" cy="8" rx="8" ry="3.2" fill="#000" opacity=".3"/><circle class="b" r="8" filter="url(#cly)"/><circle cx="-2.6" cy="-3" r="3" fill="#fff" opacity=".45"/><title>Bowler</title></g><g class="bt st"><ellipse cx="1" cy="7" rx="7" ry="2.8" fill="#000" opacity=".3"/><circle class="b" r="7" filter="url(#cly)"/><circle cx="-2.2" cy="-2.6" r="2.6" fill="#fff" opacity=".6"/></g><g class="bt ns"><ellipse cx="1" cy="7" rx="7" ry="2.8" fill="#000" opacity=".3"/><circle class="b" r="7" filter="url(#cly)"/><circle cx="-2.2" cy="-2.6" r="2.6" fill="#fff" opacity=".6"/></g>`}
 g.querySelectorAll('.fp[data-i]').forEach((el,i)=>{const s=FP[spots[i]]||FP.co;el.style.transform=`translate(${s[0]}px,${s[1]}px)`;el.querySelector('title').textContent=s[2]});
 g.querySelectorAll('.fp circle.b').forEach(c=>{c.setAttribute('fill',B.c1);c.setAttribute('stroke',B.c2==='#111111'?'#fff':B.c2)});
 g.querySelector('.bwl').style.transform='translate(505px,206px)';g.querySelector('.st').style.transform='translate(330px,200px)';g.querySelector('.ns').style.transform='translate(474px,192px)';
 g.querySelectorAll('.bt circle.b').forEach(c=>{c.setAttribute('fill','#f5f2e9');c.setAttribute('stroke',T.c1)})}
let anim=0;
function animBall(b){const bl=$('#ballp'),pm=$('#pmark');if(!bl)return;cancelAnimationFrame(anim);const t0=performance.now(),D=680,sx=470,sy=197,ex=332,ey=200,bx=b.px,by=b.py,bounceH=b.len==='bouncer'?26:b.len==='short'?12:6,ft=b.fail==='ft';
 pm.setAttribute('cx',bx);pm.setAttribute('cy',by);pm.style.opacity=ft||b.wd?0:.9;bl.style.opacity=1;
 const step=t=>{let u=Math.min(1,(t-t0)/D),x,y;if(ft){x=sx+(ex-sx)*u;y=sy+(by-sy)*u-Math.sin(u*Math.PI)*6}else{const s=(sx-bx)/(sx-ex);if(u<s){const v=u/s;x=sx+(bx-sx)*v;y=sy+(by-sy)*v}else{const v=(u-s)/(1-s);x=bx+(ex-bx)*v;y=by+((b.wd?(b.sel.line==='leg'?178:226):ey)-by)*v-Math.sin(v*Math.PI)*bounceH}}
  bl.setAttribute('cx',x);bl.setAttribute('cy',y);if(u<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
function animHit(m,oc){const bl=$('#ballp');if(!bl||!oc)return;cancelAnimationFrame(anim);const k=oc.kind;if(k==='wd'||k==='nb'||k==='dot'||k==='fh'||k==='lb'||k==='b'){if(k==='dot'||k==='fh'){bl.setAttribute('cx',300);bl.setAttribute('cy',200)}return}
 const line=(oc.ball&&oc.ball.sel.line)||'off',side=line==='leg'?-1:line==='stumps'?(rng()<.5?-1:1)*.4:1,ang=side*(25+R(80))*Math.PI/180,r=oc.runs;
 let rad=r>=6?1.08:r===4?.98:r===0?.5:.55+r*.08,tx=400+Math.cos(ang)*372*rad*(oc.shot==='def'?.6:1),ty=200+Math.sin(ang)*214*rad*(oc.shot==='def'?.6:1);
 if(oc.wg){const q=wxy(oc.wg,400,200,372,214);tx=q[0];ty=q[1]}
 if(k==='out'&&/^c /.test(oc.how||'')&&!/†/.test(oc.how)){let best=null,bd=1e9;fieldSpots(m).forEach(s=>{const p=FP[s],d=(p[0]-tx)**2+(p[1]-ty)**2;if(d<bd){bd=d;best=p}});if(best){tx=best[0];ty=best[1]}}
 if(k==='out'&&/†/.test(oc.how||'')){tx=296;ty=200}if(k==='out'&&/^b |^lbw/.test(oc.how||'')){tx=322;ty=200}
 const t0=performance.now(),D=r>=4?900:650,sx=332,sy=200,H=r===6?60:k==='out'&&/^c /.test(oc.how||'')?40:8;
 const step=t=>{const u=Math.min(1,(t-t0)/D),e=1-(1-u)**2;bl.setAttribute('cx',sx+(tx-sx)*e);bl.setAttribute('cy',sy+(ty-sy)*e-Math.sin(u*Math.PI)*H);if(u<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}

/* ---- ball tracking: pitch map, wagon wheel, over summary, DRS replay ---- */
function wagonOf(oc){const k=oc.kind;if(!(k==='runs'||k==='drop'||(k==='out'&&/^c /.test(oc.how||'')&&!/†|c & b/.test(oc.how))))return null;
 const line=(oc.ball&&oc.ball.sel.line)||'off',side=line==='leg'?-1:line==='stumps'?(rng()<.5?-1:1)*.5:1;let a=side*(oc.shot==='def'?40+R(110):20+R(90));
 const r=oc.runs;let d=k==='out'?.85:r>=6?1.08:r===4?.98:.42+r*.12;if(oc.shot==='def'&&r<4)d*=.75;return {a,d}}
const wxy=(w,cx,cy,rx,ry)=>[cx+Math.cos(w.a*Math.PI/180)*rx*w.d,cy+Math.sin(w.a*Math.PI/180)*ry*w.d];
const rcol=e=>e.w?'#ff5a6e':e.r===6?'#f3c64d':e.r===4?'#58a9ea':e.k==='wd'||e.k==='nb'?'#b3a6f0':e.r>0?'#f5f2e9':'#8aa595';
function drawTrack(m){const g=$('#trk');if(!g)return;const I=cur(m),L=(I.ol&&I.ol.length?I.ol:(I.lastOl?I.lastOl.balls:[]))||[];
 g.innerHTML=L.map((e,i)=>{const op=.35+.65*(i+1)/L.length;let s='';if(e.px!=null)s+=`<circle cx="${e.px}" cy="${e.py}" r="3.4" fill="${rcol(e)}" opacity="${op}"/>`;
  if(e.wg){const [x,y]=wxy(e.wg,400,200,372,214);const h=e.w?40:e.r===6?70:e.r===4?16:8;s+=`<line x1="332" y1="200" x2="${x}" y2="${y}" stroke="#000" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round" opacity="${op}"/><path d="M332 200 Q${(332+x)/2} ${(200+y)/2-2*h} ${x} ${y}" fill="none" stroke="${rcol(e)}" stroke-width="2.4" stroke-linecap="round" opacity="${op*.9}" ${e.w?'stroke-dasharray="5 4"':''}/>`}return s}).join('')}
function pitchMapSVG(balls){const Y=px=>30+(470-px)/(470-332)*240,X=py=>100+(py-200)*3.6;
 return `<svg viewBox="0 0 200 300" class="hk" role="img" aria-label="Hawk-Eye pitch map"><rect x="0" y="0" width="200" height="300" fill="#0f3a26"/>
 <rect x="62" y="14" width="76" height="276" fill="#c9b27a" opacity=".9"/><rect x="62" y="150" width="76" height="70" fill="#fff" opacity=".07"/>
 <text x="144" y="120" fill="#cfe3d6" font-size="9">short</text><text x="144" y="188" fill="#cfe3d6" font-size="9">good</text><text x="144" y="250" fill="#cfe3d6" font-size="9">full</text>
 <line x1="62" y1="268" x2="138" y2="268" stroke="#fff" stroke-width="1.5"/><line x1="62" y1="34" x2="138" y2="34" stroke="#fff" stroke-width="1.5"/>
 <rect x="93" y="272" width="14" height="6" fill="#f5f2e9"/><rect x="93" y="22" width="14" height="6" fill="#f5f2e9"/>
 <text x="8" y="292" fill="#cfe3d6" font-size="9">LEG</text><text x="168" y="292" fill="#cfe3d6" font-size="9">OFF</text>
 ${balls.filter(e=>e.px!=null).map(e=>{const x=X(e.py),y=e.ft?268:Y(e.px),ex=100+(e.py-200)*1.2;return `<path d="M100 26 L${x} ${y} L${ex} 276" fill="none" stroke="${rcol(e)}" stroke-width="1.4" opacity=".55"/><circle cx="${x}" cy="${y}" r="5" fill="${rcol(e)}" stroke="#0b2418" stroke-width="1.5"/>`}).join('')}</svg>`}
function wagonSVG(balls){const pts=balls.filter(e=>e.wg),cy=92,rx=100,ry=62,sy=cy+6;
 return `<svg viewBox="0 0 220 190" class="hk" role="img" aria-label="Wagon wheel"><defs><radialGradient id="wwg" cx="45%" cy="32%" r="70%"><stop offset="0" stop-color="#66c98a"/><stop offset=".6" stop-color="#36985b"/><stop offset="1" stop-color="#1f6e40"/></radialGradient><filter id="wws" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="1.5" flood-color="#021a0e" flood-opacity=".55"/></filter></defs>
 <ellipse cx="110" cy="${cy+12}" rx="${rx+2}" ry="${ry+3}" fill="#0b3a22"/><ellipse cx="110" cy="${cy+7}" rx="${rx}" ry="${ry}" fill="#17603a"/><ellipse cx="110" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#wwg)"/>
 <ellipse cx="110" cy="${cy}" rx="${rx-4}" ry="${ry-3}" fill="none" stroke="#f5f2e9" stroke-opacity=".55" stroke-width="2.5" filter="url(#wws)"/><ellipse cx="110" cy="${cy}" rx="56" ry="35" fill="none" stroke="#fff" stroke-opacity=".3" stroke-dasharray="3 4"/>
 <rect x="106" y="${cy-10}" width="8" height="18" rx="3" fill="#e6d197" filter="url(#wws)"/><text x="4" y="${cy+4}" fill="#cfe3d6" font-size="10">LEG</text><text x="190" y="${cy+4}" fill="#cfe3d6" font-size="10">OFF</text>
 ${pts.map(e=>{const a=e.wg.a*Math.PI/180,dd=Math.min(1.04,e.wg.d),x=110+Math.sin(a)*(rx-4)*dd,y=sy-Math.cos(a)*(ry-3)*dd,h=e.w?26:e.r===6?44:e.r===4?10:5;return `<line x1="110" y1="${sy}" x2="${x}" y2="${y}" stroke="#000" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/><path d="M110 ${sy} Q${(110+x)/2} ${(sy+y)/2-2*h} ${x} ${y}" fill="none" stroke="${rcol(e)}" stroke-width="3" stroke-linecap="round" filter="url(#wws)" ${e.w?'stroke-dasharray="5 4"':''}/><circle cx="${x}" cy="${y}" r="3.8" fill="${rcol(e)}" filter="url(#wws)"/>`}).join('')}
 ${pts.length?'':`<text x="110" y="${cy+ry+22}" text-anchor="middle" fill="#cfe3d6" font-size="11">No scoring shots</text>`}</svg>`}
function wagonSVGflat(balls){const pts=balls.filter(e=>e.wg);
 return `<svg viewBox="0 0 220 220" class="hk" role="img" aria-label="Wagon wheel"><circle cx="110" cy="110" r="104" fill="#16653a"/><circle cx="110" cy="110" r="58" fill="none" stroke="#fff" stroke-opacity=".3" stroke-dasharray="3 4"/>
 <rect x="106" y="96" width="8" height="28" fill="#c9b27a"/><text x="6" y="114" fill="#cfe3d6" font-size="10">LEG</text><text x="186" y="114" fill="#cfe3d6" font-size="10">OFF</text>
 ${pts.map(e=>{const a=e.wg.a*Math.PI/180,x=110+Math.sin(a)*100*Math.min(1.04,e.wg.d),y=118-Math.cos(a)*100*Math.min(1.04,e.wg.d);return `<line x1="110" y1="118" x2="${x}" y2="${y}" stroke="${rcol(e)}" stroke-width="3" stroke-linecap="round" ${e.w?'stroke-dasharray="5 4"':''}/><circle cx="${x}" cy="${y}" r="3.5" fill="${rcol(e)}"/>`}).join('')}
 ${pts.length?'':'<text x="110" y="200" text-anchor="middle" fill="#cfe3d6" font-size="11">No scoring shots</text>'}</svg>`}
function overSummary(m,next){const I=cur(m),O=I.lastOl;if(!O)return next();
 const T=m.t[I.bat],chips=O.balls.map(e=>`<span class="bl ${e.w?'bw':e.r===6&&e.k==='runs'?'b6':e.r===4&&e.k==='runs'?'b4':e.k!=='runs'&&e.k!=='dot'&&e.k!=='drop'?'bx':''}">${e.w?'W':e.k==='runs'||e.k==='drop'?e.r:e.k==='dot'||e.k==='fh'?'•':e.k}</span>`).join('');
 const st=I.bats[I.st],ns=I.bats[I.ns],bl=b=>b&&!b.out?`${esc(sn(T.xi[b.i].n))} ${b.r} (${b.b})`:'';
 ov(`<div class="osum"><div class="osh"><div><span class="muted" style="font-size:13px;font-weight:700">End of over ${O.n}</span><h2 style="font-size:34px">${esc(sn(O.bw))}: ${O.runs} run${O.runs===1?'':'s'}${O.w?`, ${pl(O.w,'wicket')}`:''}</h2></div><div class="balls">${chips}</div></div>
 <div class="osg"><figure><figcaption>Hawk-Eye · where each ball pitched</figcaption>${pitchMapSVG(O.balls)}</figure><figure><figcaption>Wagon wheel · where each shot went</figcaption>${wagonSVG(O.balls)}</figure></div>
 <p class="muted" style="margin:6px 0 0;font-size:14px">${esc(T.n)} ${I.runs}/${I.wk} after ${ovs(I.b)} ov · ${[bl(st),bl(ns)].filter(Boolean).join(' · ')}${I.tg?` · need ${Math.max(0,I.tg-I.runs)}${I.ov?` from ${I.ov*6-I.b}`:''}`:''}</p>
 <div class="osf"><div class="drst"><i style="animation-duration:8s"></i></div><button class="btn red" id="osgo">Next over</button></div></div>`,true);
 let done=false;const fin=()=>{if(done)return;done=true;clearTimeout(tm);closeOv();next()},tm=setTimeout(()=>{if($('#osgo'))fin()},8000);
 $('#osgo').onclick=fin}
function drsReplay(kind,ok,oc){const line=(oc.ball&&oc.ball.sel.line)||'stumps';
 if(kind==='lbw'){const why=ok?pick(['pitch','impact','miss']):null,px=why==='pitch'?62:line==='wide'?136:line==='leg'?92:112,ix=why==='impact'?150:118,ex=why==='miss'?(rng()<.5?86:152):120;
  const rows=[['Pitching',why==='pitch'?'Outside leg':'In line',why==='pitch'],['Impact',why==='impact'?'Outside off':'In line',why==='impact'],['Wickets',why==='miss'?'Missing':why?'—':'Hitting',why==='miss']];
  return `<h3 style="color:var(--gold)">Hawk-Eye</h3><svg viewBox="0 0 240 200" class="rp"><polygon points="90,10 150,10 210,195 30,195" fill="#c9b27a" opacity=".85"/><line x1="40" y1="175" x2="200" y2="175" stroke="#fff"/>
   <g fill="#f5f2e9"><rect x="110" y="150" width="4" height="40"/><rect x="118" y="150" width="4" height="40"/><rect x="126" y="150" width="4" height="40"/></g>
   <path class="trk1" d="M120 14 L${px} 110 L${ix} 150" fill="none" stroke="#e3263f" stroke-width="5" stroke-linecap="round"/><path class="trk2" d="M${ix} 150 L${ex} 172" fill="none" stroke="#e3263f" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 5" opacity=".8"/>
   <circle cx="${px}" cy="110" r="5" fill="#fff" class="pt1"/><circle cx="${ix}" cy="150" r="5" fill="#ffd54d" class="pt2"/></svg>
   <div class="drr">${rows.map((r,i)=>`<div style="animation-delay:${.9+i*.7}s"><span>${r[0]}</span><b class="${r[2]?'no':'yes'}">${r[1]}</b></div>`).join('')}</div>`}
 if(kind==='c'||kind==='st'&&false){const pts=Array.from({length:60},(_,i)=>{let y=40+Math.sin(i*1.7)*3*rng();if(!ok&&i>=30&&i<=33)y=40-(i===31?32:i===32?26:14)*(rng()*.4+.8);return `${i*4},${y.toFixed(1)}`}).join(' ');
  return `<h3 style="color:var(--gold)">UltraEdge</h3><svg viewBox="0 0 240 80" class="rp ue"><line x1="120" y1="0" x2="120" y2="80" stroke="#ffd54d" stroke-dasharray="3 3"/><polyline class="uel" points="${pts}" fill="none" stroke="#58ffa0" stroke-width="2"/><text x="124" y="12" fill="#ffd54d" font-size="9">ball passes bat</text></svg>
   <div class="drr"><div style="animation-delay:1.6s"><span>Edge</span><b class="${ok?'no':'yes'}">${ok?'No spike — no bat involved':'Spike — clear edge'}</b></div><div style="animation-delay:2.2s"><span>Catch</span><b class="${ok?'no':'yes'}">${ok?'—':'Taken cleanly'}</b></div></div>`}
 if(kind==='st')return `<h3 style="color:var(--gold)">Front-on replay</h3><div class="drr"><div style="animation-delay:.6s"><span>Bails off</span><b class="yes">Yes</b></div><div style="animation-delay:1.4s"><span>Back foot</span><b class="${ok?'no':'yes'}">${ok?'Grounded behind the line':'In the air'}</b></div></div>`;
 return `<h3 style="color:var(--gold)">Replay</h3><div class="drr"><div style="animation-delay:.6s"><span>Ball hits stumps</span><b class="${ok?'no':'yes'}">${ok?'Off the keeper\'s gloves — not the ball':'Yes, bails off'}</b></div></div>`}

/* ---- milestones & celebrations ---- */
function milestones(m,I,sb,bf,bat,bp,kind,oc,r0){const c=[],T=m.t[I.bat],hum=m.t.some(t=>t.h);
 if((kind==='runs'||kind==='drop')&&!sb.out)[50,100,150,200].forEach(x=>{if(r0<x&&sb.r>=x)c.push({k:x>=100?'100':'50',t:x===50?'FIFTY!':x===100?'CENTURY!':x===150?'150 UP!':'DOUBLE CENTURY!',sub:`${sn(bat.n)} · ${sb.r} off ${sb.b} balls · ${sb.f} fours, ${sb.s} sixes`})});
 if(kind!=='wd'&&kind!=='nb'){if(kind==='out'&&oc.cred){bf.ht=(bf.ht||0)+1;if(bf.ht===2)c.push({k:'on',t:'ON A HAT-TRICK!',sub:`${sn(bp.n)} has two in two`});if(bf.ht===3){c.push({k:'ht',t:'HAT-TRICK!',sub:`${sn(bp.n)} — three wickets in three balls!`});addC(m,`HAT-TRICK for ${bp.n}!`,'x')}}else bf.ht=0}
 if(kind==='out'&&oc.cred&&bf.w===5){c.push({k:'5w',t:'FIVE-WICKET HAUL!',sub:`${sn(bp.n)} · ${bf.w}/${bf.r} in ${ovs(bf.b)} overs`});addC(m,`Five-wicket haul for ${bp.n}: ${bf.w}/${bf.r}.`,'x')}
 if(hum&&!I.sup){const rec=(t,s)=>{c.push({k:'rec',t,sub:s});addC(m,`${t} ${s}.`,'x')};
  if(REC.tot&&!I.rt&&I.runs>REC.tot.v){I.rt=1;rec('NEW RECORD!',`Highest team total: ${T.n} ${I.runs}`)}
  if(REC.bat&&!sb.rb&&!sb.out&&sb.r>REC.bat.v){sb.rb=1;rec('RECORD BROKEN!',`Highest individual score: ${sn(bat.n)} ${sb.r}*`)}
  if(REC.six&&REC.six.v>0&&!I.rs&&I.six>REC.six.v){I.rs=1;rec('SIX RECORD!',`Most sixes in an innings: ${I.six}`)}
  if(REC.bowl&&!bf.rb&&kind==='out'&&bf.w>=3&&(bf.w>REC.bowl.w||(bf.w===REC.bowl.w&&bf.r<REC.bowl.r))){bf.rb=1;rec('BEST FIGURES EVER!',`${sn(bp.n)} ${bf.w}/${bf.r}`)}}
 return c}
let celQ=[],celOn=false;
function celebrate(list){if(!list||!list.length)return;celQ.push(...list);if(!celOn)nextCel()}
function nextCel(){const a=document.querySelector('.arena'),c=celQ.shift();if(!c||!a){celOn=false;celQ=[];return}celOn=true;
 const lab={50:'Milestone',100:'Milestone',on:'Hat-trick ball next',ht:'Bowling',['5w']:'Bowling',rec:'Record'}[c.k]||'';
 const el=document.createElement('div');el.className='cel k'+c.k;el.innerHTML=`<div class="rays"></div><div class="cb"><span class="ck">${lab}</span><b>${esc(c.t)}</b><span class="cs">${esc(c.sub)}</span><small>Tap to continue</small></div>`;a.appendChild(el);
 if(c.k!=='on'){burst(c.k==='100'||c.k==='ht'?240:150,['#f3c64d','#fff','#e3263f','#58a9ea']);fanfare(c.k==='50'?'6':'win')}
 say(`${c.t.replace(/!/g,'')}. ${c.sub}`);
 const done=()=>{if(!el.isConnected)return;el.classList.add('out');setTimeout(()=>{el.remove();nextCel()},350)};el.onclick=done;setTimeout(done,c.k==='on'?1900:3400)}

/* ================= DIFFICULTY & CONFIDENCE-AWARE CAPTAINCY ================= */
const DIFF={
 easy:{l:'Easy',d:'Net-session vibes. The computer is generous and a little sleepy, and you get a small, openly shown assist (+8 edge) every ball.',help:.08,ae:-.06,cfk:.6,press:0,bnd:1,dot:1,out:1,brain:0},
 med:{l:'Medium',d:'A fair fight. May the better side win, and the other side blame the pitch.',help:0,ae:0,cfk:1,press:0,bnd:1,dot:1,out:1,brain:1},
 hard:{l:'Hard',d:'The computer reads body language. Nervous batter? Catchers everywhere. Dot balls pile on the pressure, for both sides.',help:0,ae:0,cfk:1.4,press:1,bnd:1,dot:1,out:1,brain:2},
 ext:{l:'Extreme',d:'Basically real cricket. Boundaries are earned, dots hurt, confidence swings double, and the computer captains like it\'s a World Cup final. Same rules for both sides.',help:0,ae:0,cfk:2,press:1,bnd:.85,dot:1.25,out:.85,brain:3}};
const DF=m=>DIFF[(m&&m.cfg&&m.cfg.diff)||SET.diff]||DIFF.med;
const brainOf=m=>m.t.every(t=>!t.h)?1:DF(m).brain;
function lamWkt(m){const I=cur(m),wl=10-I.wk;if(m.cfg.test)return 45;const left=I.ov*6-I.b,ph=I.b/(I.ov*6);let l=wl<=2?40:wl<=4?28:18;
 if(I.tg){const rrr=(I.tg-I.runs)/Math.max(1,left);l/=Math.max(.6,rrr*.9)}else l*=1-ph*.6;return l}
function evShot(m,b,s){const fw=faceW(m,s),r=effApply(fw.w,fw.k,ballEff(m,b,s,fw.o.bat)),F=FIELDS[curField(m)],w=r.w,k=r.k,p13=outP(1,k,F),p4=outP(4,k,F),p6=outP(6,k,F);
 return {er:w[1]*(1-p13)*(1+F.gap1*3)+w[2]*(1-p13)*2+w[3]*(1-p13)*3+w[4]*(1-p4)*(4-2*F.cut4)+w[6]*(1-p6)*6+w[5]*.84*F.dot1,out:(w[1]+w[2]+w[3])*p13+w[4]*p4+w[6]*p6}}
function smartShot(m,b){const I=cur(m),sb=I.bats[I.st],cf=sb.cf??45,temp=brainOf(m)>=3?.1:.3,lam=I.fh?0:lamWkt(m)*(cf<35?1.25:cf>=75?.85:1),v={};
 ['def','att','loft'].forEach(s=>{const e=evShot(m,b,s);v[s]=e.er-lam*e.out});const mx=Math.max(v.def,v.att,v.loft),w={};for(const s in v)w[s]=Math.exp((v[s]-mx)/temp);return wpick(w)}
function smartDelivery(m){const I=cur(m),bp=m.t[I.bowl].xi[I.cur],sb=I.bats[I.st],menu=dlMenu(bp),LM=Object.keys(lenMenu(bp)).filter(k=>k!=='bouncer'||(I.bc||0)<(m.cfg.test?2:1)),LN=Object.keys(LINES),SP=Object.keys(SPEEDS),ext=brainOf(m)>=3;
 const cf=sb.cf??45,ph=m.cfg.test?0:I.b/(I.ov*6);let W=1,Bc=m.cfg.test?.25:.55;if(cf>=70)Bc*=1.6;if(cf<35)W*=1.5;if(!m.cfg.test&&ph>.7)Bc*=1.4;
 if(I.tg&&I.ov){const need=(I.tg-I.runs)/Math.max(1,I.ov*6-I.b);if(need>1.6)Bc*=.7;if(need<.9)W*=1.4}
 const c=[aiDelivery1(m)];for(let i=0;i<(ext?70:40);i++)c.push({dk:pick(menu),len:pick(LM),line:pick(LN),spd:pick(SP)});
 const sc=c.map(x=>{const o=selOdds(m,x);return [W*o.out-Bc*o.bnd,x]}).sort((a,b)=>b[0]-a[0]);return ext?sc[0][1]:pick(sc.slice(0,4))[1]}
function smartBowler(m){const I=cur(m),sb=I.bats[I.st],bat=m.t[I.bat].xi[sb.i],el=eligible(m),pk=pitchKey(m.cond||{v:0,pitch:'bal'}),ph=m.cfg.test?0:I.b/(I.ov*6),cfB=sb.cf??45,mx=maxOvers(m),pv=I.prev!=null?I.bw[I.prev]:null;
 let best=null,bv=-1e9,why='';el.forEach(x=>{const f=I.bw[x.i]||{},ty=btype(x.p);let v=x.p.bowl+((f.cf??50)-50)*.5,r='';
  if(ty==='spin'&&(pk==='dust'||pk==='slow')){v+=8;r=' to exploit the turning pitch'}if(ty==='pace'&&pk==='green'){v+=8;r=' to use the green surface'}
  if(!m.cfg.test&&ph>.75&&ty==='pace')v+=5;if(!m.cfg.test&&inPP(m)&&ty==='pace')v+=4;
  if(f.b&&f.r/f.b*6>(m.cfg.test?4.5:10))v-=8;if((f.cf??50)<35)v-=15;if(cfB>=70){v+=(x.p.bowl-75)*.6;r=` to try and break ${sn(bat.n)}'s rhythm`}if(cfB<35&&(f.cf??50)>=60){v+=6;r=` to keep the pressure on a nervous ${sn(bat.n)}`}
  if(!m.cfg.test&&ph<.5&&x.o>=mx-1&&mx>1&&x.p.bowl>=85)v-=6;v+=rng()*(brainOf(m)>=3?2:6);if(v>bv){bv=v;best=x;why=r}});
 if(pv&&(pv.cf??50)<35)why+=` — ${sn(m.t[I.bowl].xi[I.prev].n)} looked rattled`;
 if(why&&!m.t.every(t=>!t.h)&&(!(I.bw[best.i]||{}).b||/rhythm|nervous|rattled/.test(why)))addC(m,`Captain's call: ${best.p.n} into the attack${why}.`,'x');return best.i}
function smartField(m){const I=cur(m),sb=I.bats[I.st],cf=sb.cf??45,bcf=((I.bw[I.cur]||{}).cf)??50;
 if(m.cfg.test)return cf<40||sb.b<12||bcf>=72?'att':'bal';
 if(inPP(m))return cf>=70?'bal':'att';const ph=I.b/(I.ov*6);
 if(I.tg){const need=(I.tg-I.runs)/Math.max(1,I.ov*6-I.b);if(need<.85)return cf<45?'att':'bal';if(need>1.5)return 'def'}
 if(cf>=70||ph>.75)return 'def';if(cf<35&&bcf>=50)return 'att';return 'bal'}
function fieldMsg(m,f){const I=cur(m),b=m.t[I.bat].xi[I.bats[I.st].i],c=cfLab(I.bats[I.st].cf??45).toLowerCase();
 return f==='att'?`Field change: catchers in around ${sn(b.n)}, who looks ${c}.`:f==='def'?`Field change: sweepers out to cut off ${sn(b.n)} (${c}).`:`Field change: back to a balanced set-up.`}

/* ---- shot-appropriate commentary & pronunciation ---- */
function bndText(r,b,shot,ty){const L=b?(b.ok?b.len:b.fail==='ft'?'ft':b.fail==='lh'?'short':'full'):'good',ln=b?b.sel.line:'off',sp=ty==='spin';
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
function bowledText(b,ty){const L=b&&b.ok?b.len:'good',D=(b&&b.type)||'';
 if(/googly|wrong|doosra|carrom|mystery/i.test(D))return `BOWLED! Didn't pick the ${D.toLowerCase()}, through the gate`;
 if(L==='yorker')return 'BOWLED! Yorker crashes into the base of the stumps';
 if(ty==='spin')return pick(['BOWLED! Turns past the outside edge and clips off stump','BOWLED! Skids through and hits middle stump']);
 return pick(['BOWLED! Nips back through the gate','BOWLED! Plays on, the ball cannons onto the stumps','BOWLED! Plays all around it, off stump out of the ground'])}
// how names and terms should sound when read aloud
const PRON={Bumrah:'Boom-rah',Kohli:'Koe-lee',Jaiswal:'Jais-waal',Pant:'Punt',Jadeja:'Ja-day-ja',Siraj:'Si-raaj',Chakaravarthy:'Chuck-ruh-varthy',Abhishek:'Ab-hi-shek',Suryakumar:'Soorya-kumar',Arshdeep:'Arsh-deep',Gaikwad:'Gaik-waad',Sooryavanshi:'Soorya-vun-shee',Sudharsan:'Su-dar-shun',
 Rabada:'Ra-baa-da',Maharaj:'Maha-raj',Markram:'Mark-rum',Jansen:'Yan-sen',Bavuma:'Ba-voo-ma',Ngidi:'N-gee-dee',Nissanka:'Nis-sun-ka',Hasaranga:'Ha-sa-run-ga',Theekshana:'Teek-sha-na',Pathirana:'Pa-thi-ra-na',Asalanka:'A-sa-lun-ka',Kamindu:'Ka-min-du',Chameera:'Cha-mee-ra',Shanaka:'Sha-na-ka',Jayasuriya:'Jaya-soo-riya',
 Babar:'Baa-bur',Rizwan:'Riz-waan',Shaheen:'Sha-heen',Naseem:'Na-seem',Abrar:'Ab-raar',Farhan:'Far-haan',Gurbaz:'Gur-baaz',Zadran:'Zad-raan',Omarzai:'O-mar-zai',Mujeeb:'Mu-jeeb',Farooqi:'Fa-roo-qi',Mehidy:'Meh-di',Mushfiqur:'Mush-fi-kur',Mustafizur:'Mus-ta-fi-zur',
 Labuschagne:'Laa-boo-shane',Hazlewood:'Hazel-wood',Bethell:'Beth-ul',Bashir:'Ba-sheer',Hetmyer:'Het-myer',Hosein:'Ho-sain',Sikandar:'Si-kun-dar',Muzarabani:'Mu-za-ra-baa-ni',Lamichhane:'La-mi-chaa-nay',Paudel:'Pau-del',Netravalkar:'Net-ra-val-kar',Doosra:'Doos-ra'};
function pron(t){return t.replace(/\bhat[- ]?tricks?\b/gi,w=>/s$/i.test(w)?'hattricks':'hattrick').replace(/\b[A-Z][a-z]+\b/g,w=>PRON[w]||w).replace(/km\/h/g,'kilometres per hour').replace(/\bODI\b/g,'O D I').replace(/\bT20I?\b/g,'T twenty').replace(/\b(\d+)\*/g,'$1 not out')}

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
function momentKind(ev){if(!ev)return 'ready';if(ev.rep)return 'notout';if(ev.out){const h=ev.how||'';return /^b /.test(h)?'bowled':/^lbw/.test(h)?'lbw':/^run out/.test(h)?'runout':/^st /.test(h)?'stumped':'caught'}
 return {drop:'drop',fh:'freehit',wd:'wide',nb:'noball',lb:'legbye',b:'bye',dot:'dot'}[ev.kind]||(ev.runs>=6?'six':ev.runs===4?'four':ev.runs>=3?'r3':ev.runs===2?'r2':ev.runs===1?'r1':'dot')}
function momentSVG(k,c1,c2){const kit=c1||'#1f5fbf',k2=c2||'#ffb612';
 const bat=(x,y,sw)=>`<g transform="translate(${x} ${y})"><circle cx="0" cy="-34" r="7" fill="${kit}"/><rect x="-6" y="-40" width="12" height="4" rx="2" fill="${k2}"/><rect x="-7" y="-27" width="14" height="22" rx="5" fill="#f5f2e9"/><rect x="-6" y="-5" width="5" height="18" rx="2" fill="#f5f2e9"/><rect x="1" y="-5" width="5" height="18" rx="2" fill="#f5f2e9"/><g class="${sw||''}" style="transform-origin:4px -18px"><rect x="3" y="-20" width="4" height="10" fill="#7a5a2c"/><rect x="1.5" y="-12" width="7" height="26" rx="2" fill="#e9d4a0" transform="rotate(${sw==='swing'?-60:20} 4 -12)"/></g></g>`;
 const ump=(x,y,arms)=>`<g transform="translate(${x} ${y})"><circle cx="0" cy="-36" r="7" fill="#e8c49a"/><ellipse cx="0" cy="-41" rx="10" ry="3" fill="#f5f2e9"/><rect x="-6" y="-46" width="12" height="6" rx="3" fill="#f5f2e9"/><rect x="-8" y="-28" width="16" height="24" rx="5" fill="#f5f2e9"/><rect x="-7" y="-4" width="6" height="18" fill="#2a2a2a"/><rect x="1" y="-4" width="6" height="18" fill="#2a2a2a"/>${arms}</g>`;
 const stumps=(x,y,cls)=>`<g transform="translate(${x} ${y})"><rect x="-8" y="-26" width="3" height="26" fill="#f5f2e9" class="${cls==='fly'?'s1':''}"/><rect x="-1.5" y="-26" width="3" height="26" fill="#f5f2e9" class="${cls==='fly'?'s2':''}"/><rect x="5" y="-26" width="3" height="26" fill="#f5f2e9" class="${cls==='fly'?'s3':''}"/><rect x="-8" y="-28" width="7" height="2" fill="#e3c27a" class="${cls?'bl1':''}"/><rect x="1" y="-28" width="7" height="2" fill="#e3c27a" class="${cls?'bl2':''}"/></g>`;
 const ball=(cls,x,y)=>`<circle class="${cls}" cx="${x}" cy="${y}" r="4.5" fill="#d8262f" stroke="#fff" stroke-width="1"/>`;
 const g=`<rect width="160" height="120" fill="url(#mg)"/><ellipse cx="80" cy="128" rx="120" ry="40" fill="#2a8a52"/>`;
 let s='';switch(k){
  case 'six':s=bat(46,100,'swing')+`<path d="M58 78 Q100 -10 160 10" fill="none" stroke="#fff" stroke-dasharray="3 4" opacity=".6"/>`+ball('m-six',58,78)+`<text x="150" text-anchor="end" y="44" class="m-pop" fill="#f3c64d" font-family="Teko,Arial Narrow,sans-serif" font-size="26" font-weight="700">SIX</text>`;break;
  case 'four':s=bat(40,100,'swing')+`<line x1="150" y1="82" x2="150" y2="118" stroke="#fff" stroke-width="3"/><g class="m-lines" stroke="#fff" opacity=".5"><line x1="70" y1="96" x2="88" y2="96"/><line x1="76" y1="102" x2="98" y2="102"/></g>`+ball('m-four',60,100)+`<text x="150" text-anchor="end" y="44" class="m-pop" fill="#58a9ea" font-family="Teko,Arial Narrow,sans-serif" font-size="26" font-weight="700">FOUR</text>`;break;
  case 'bowled':s=stumps(80,104,'fly')+ball('m-hit',40,98);break;
  case 'caught':s=`<g class="m-dive" transform="translate(82 92)"><ellipse cx="0" cy="0" rx="22" ry="8" fill="#f5f2e9"/><circle cx="24" cy="-4" r="7" fill="#e8c49a"/><rect x="26" y="-16" width="12" height="7" rx="3" fill="#f5f2e9"/></g>`+ball('m-catch',120,20);break;
  case 'lbw':s=ump(80,104,`<rect class="m-finger" x="6" y="-44" width="4" height="20" rx="2" fill="#e8c49a" style="transform-origin:8px -26px"/><rect x="-12" y="-24" width="5" height="14" rx="2" fill="#f5f2e9"/>`);break;
  case 'runout':s=stumps(112,104,'fly')+bat(62,104,'')+`<line x1="160" y1="40" x2="114" y2="78" stroke="#fff" stroke-dasharray="3 3" class="m-throw"/>`+ball('m-hit2',150,44);break;
  case 'stumped':s=stumps(70,104,'off')+`<g class="m-glove"><rect x="80" y="74" width="16" height="12" rx="5" fill="${k2}"/></g>`+bat(112,104,'');break;
  case 'wide':s=ump(80,104,`<rect x="8" y="-26" width="26" height="5" rx="2" fill="#f5f2e9" class="m-armR"/><rect x="-34" y="-26" width="26" height="5" rx="2" fill="#f5f2e9" class="m-armL"/>`);break;
  case 'noball':case 'freehit':s=ump(80,104,`<rect x="8" y="-26" width="28" height="5" rx="2" fill="#f5f2e9" class="m-armR"/>`)+(k==='freehit'?`<text x="10" y="30" fill="#f3c64d" font-family="Teko,Arial Narrow,sans-serif" font-size="20" font-weight="700" class="m-pop">FREE HIT</text>`:'');break;
  case 'legbye':s=ump(80,104,`<rect x="6" y="-14" width="14" height="5" rx="2" fill="#f5f2e9" class="m-armR"/>`);break;
  case 'bye':s=ump(80,104,`<rect x="6" y="-50" width="5" height="24" rx="2" fill="#f5f2e9" class="m-finger" style="transform-origin:8px -26px"/>`);break;
  case 'drop':s=`<g transform="translate(80 92)"><ellipse cx="0" cy="0" rx="22" ry="8" fill="#f5f2e9"/><circle cx="24" cy="-4" r="7" fill="#e8c49a"/></g>`+ball('m-drop',96,70);break;
  case 'notout':s=ump(80,104,`<rect x="-16" y="-24" width="32" height="5" rx="2" fill="#f5f2e9" transform="rotate(30)"/><rect x="-16" y="-24" width="32" height="5" rx="2" fill="#f5f2e9" transform="rotate(-30)"/>`)+`<text x="12" y="28" fill="#58ffa0" font-family="Teko,Arial Narrow,sans-serif" font-size="20" font-weight="700" class="m-pop">NOT OUT</text>`;break;
  case 'dot':s=bat(70,104,'')+ball('m-dead',110,60);break;
  case 'r1':case 'r2':case 'r3':s=bat(44,104,'')+`<g class="m-run">${bat(0,0,'')}</g>`.replace('<g class="m-run">',`<g class="m-run" style="--rx:110px">`)+`<text x="104" y="40" class="m-pop" fill="#f5f2e9" font-family="Teko,Arial Narrow,sans-serif" font-size="28" font-weight="700">${k.slice(1)}</text>`;break;
  default:s=bat(70,104,'')+ball('m-in',150,60)}
 return `<svg viewBox="0 0 160 120" aria-hidden="true"><defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173f2b"/><stop offset="1" stop-color="#0d2c1d"/></linearGradient></defs>${g}${s}</svg>`}
function rollDie(face,fast){const d=$('#die');if(!d)return;const w=d.closest('.dicewrap');d.classList.toggle('fast',!!fast);
 if(fast||!w||!w.animate||RM()){d.style.transition='';d.style.transform=faceT(face,spinN);return}
 const D=1300,ar=w.offsetParent||w.parentElement,cx=w.offsetLeft+w.offsetWidth/2+'px',cy=w.offsetTop+w.offsetHeight/2+'px',sh=ar&&ar.querySelector('.shadow'),tl=w.querySelector('.tilt');SFX.roll();
 // one clock for travel and tumble: the faces turn exactly as far as the die travels, then it rests
 d.style.transition=`transform ${Math.round(D*.86)}ms cubic-bezier(.2,.62,.3,1)`;d.style.transform=faceT(face,spinN);
 clearTimeout(rollDie.t);rollDie.t=setTimeout(()=>{d.style.transition=''},D);
 const K=[[-210,-70,.78,0],[-150,0,1,.2],[-112,-22,1,.3],[-80,0,1,.4],[-58,-8,1,.47],[-40,0,1,.54],[-6,0,1,.84],[0,0,1,1]];
 const ez=['cubic-bezier(.45,0,.9,.6)','cubic-bezier(.15,.6,.45,1)','cubic-bezier(.55,0,.9,.6)','cubic-bezier(.15,.6,.45,1)','cubic-bezier(.55,0,.9,.6)','cubic-bezier(.2,.55,.35,1)','ease-out','linear'];
 try{w.animate(K.map(([x,y,s,o],i)=>({transform:`translate(${x}px,${y}px) scale(${s})`,opacity:i?1:0,offset:o,easing:ez[i]})),{duration:D});
  if(sh)sh.animate(K.map(([x,y,s,o],i)=>({transform:`translate(${x}px,0) scale(${(1+y/90).toFixed(2)})`,opacity:i?(1+y/110):0,offset:o,easing:ez[i]})),{duration:D});
  // soft landings: dust puffs where it touches down, then a short scuff as it rolls to a stop
  [[.2,-150],[.4,-80],[.54,-40]].forEach(([t,x],j)=>setTimeout(()=>{if(!w.isConnected)return;const p=document.createElement('i');p.className='dpuff';p.style.left=cx;p.style.top=cy;p.style.setProperty('--x',x+'px');p.style.setProperty('--s',(1-j*.25).toFixed(2));ar.appendChild(p);setTimeout(()=>p.remove(),900)},D*t));
  setTimeout(()=>{if(!w.isConnected)return;const k=document.createElement('i');k.className='dscuff';k.style.left=cx;k.style.top=cy;ar.appendChild(k);setTimeout(()=>k.remove(),1500)},D*.56);
  if(tl){const ts=matchMedia('(max-width:600px)').matches?' scale(.7)':'';tl.animate([{transform:'rotateX(-34deg) rotateY(14deg) rotateZ(0)'+ts},{transform:'rotateX(-37deg) rotateY(14deg) rotateZ(-4deg)'+ts,offset:.35},{transform:'rotateX(-33deg) rotateY(14deg) rotateZ(1.5deg)'+ts,offset:.7},{transform:'rotateX(-34deg) rotateY(14deg) rotateZ(0)'+ts}],{duration:420,delay:D*.82,easing:'ease-out'})}}catch(e){}}
/* ---- die tumbles while the commentator builds up, then lands on the call ---- */
function sayWait(x){return new Promise(res=>{if(!SET.voice||!x)return res();const t=spoken(x).slice(0,280),est=Math.min(4200,Math.max(700,t.split(/\s+/).length*300+250));let ended=false,floor=false;
 const fin=()=>{if(ended&&floor){res();ended=floor=null}};setTimeout(()=>{floor=true;fin()},est*.8);setTimeout(()=>{ended=true;floor=true;fin()},est*1.7+700);
 if(TTS){try{TTS.stop()}catch(e){}TTS.speak(t,{voice:'rounded',rate:1.08,language:'en'}).then(()=>{ended=true;fin()},e=>{if(e&&e.code==='not_granted')TTS=null;ended=true;fin()});return}
 bsay(t,false,()=>{ended=true;fin()})})}
function dieTumble(){const d=$('#die');if(!d)return null;const w=d.closest('.dicewrap');if(!w||!w.animate||RM())return null;SFX.roll();
 const tl=w.querySelector('.tilt');d.style.transition='none';
 const inA=w.animate([{transform:'translate(-210px,-70px) scale(.78)',opacity:0,easing:'cubic-bezier(.45,0,.9,.6)'},{transform:'translate(-120px,0) scale(1)',opacity:1,offset:.55,easing:'cubic-bezier(.15,.6,.45,1)'},{transform:'translate(-70px,-18px)',offset:.8,easing:'cubic-bezier(.55,0,.9,.6)'},{transform:'translate(-40px,0)'}],{duration:620,fill:'forwards'});
 // then it keeps rolling round its spot in little hops until the call comes
 const pts=[[-40,0],[-26,-12],[-10,0],[6,-10],[20,0],[8,-12],[-8,0],[-24,-10],[-40,0]];
 let loop=null;const t0=setTimeout(()=>{if(!w.isConnected)return;loop=w.animate(pts.map(([x,y],i)=>({transform:`translate(${x}px,${y}px)`,offset:i/(pts.length-1),easing:y?'cubic-bezier(.55,0,.9,.6)':'cubic-bezier(.15,.6,.45,1)'})),{duration:1150,iterations:Infinity})},600);
 const spin=d.animate([{transform:'rotateX(0deg) rotateY(0deg) rotateZ(0deg)'},{transform:'rotateX(360deg) rotateY(720deg) rotateZ(180deg)'}],{duration:720,iterations:Infinity});
 return {land(face,cb){clearTimeout(t0);let cw='translate(-40px,0)';try{cw=getComputedStyle(w).transform;if(cw==='none')cw='translate(0,0)'}catch(e){}
  let cd='none';try{cd=getComputedStyle(d).transform}catch(e){}
  [inA,loop,spin].forEach(a=>{try{a&&a.cancel()}catch(e){}});
  d.style.transition='none';d.style.transform=cd==='none'?'':cd;d.offsetHeight;d.style.transition='transform 560ms cubic-bezier(.2,.7,.3,1)';d.style.transform=faceT(face,spinN);
  setTimeout(()=>{d.style.transition='';d.querySelectorAll('.fc').forEach(e=>{const g=+e.dataset.f;if(g!==face){e.className=`fc f${g} blank`;e.innerHTML=''}})},600);
  try{w.animate([{transform:cw},{transform:'translate(-6px,-14px)',offset:.45,easing:'cubic-bezier(.55,0,.9,.6)'},{transform:'translate(0,0)'}],{duration:520,easing:'cubic-bezier(.2,.6,.35,1)'});
   const ar=w.offsetParent||w.parentElement,cx=w.offsetLeft+w.offsetWidth/2+'px',cy=w.offsetTop+w.offsetHeight/2+'px';
   setTimeout(()=>{if(!w.isConnected)return;const p=document.createElement('i');p.className='dpuff';p.style.left=cx;p.style.top=cy;p.style.setProperty('--x','0px');p.style.setProperty('--s','1');ar.appendChild(p);setTimeout(()=>p.remove(),900);const k=document.createElement('i');k.className='dscuff';k.style.left=cx;k.style.top=cy;ar.appendChild(k);setTimeout(()=>k.remove(),1500)},500);
   if(tl){const ts=matchMedia('(max-width:600px)').matches?' scale(.7)':'';tl.animate([{transform:'rotateX(-34deg) rotateY(14deg) rotateZ(0)'+ts},{transform:'rotateX(-37deg) rotateY(14deg) rotateZ(-4deg)'+ts,offset:.35},{transform:'rotateX(-33deg) rotateY(14deg) rotateZ(1.5deg)'+ts,offset:.7},{transform:'rotateX(-34deg) rotateY(14deg) rotateZ(0)'+ts}],{duration:420,delay:480,easing:'ease-out'})}}catch(e){}
  if(cb)cb()}}}
// the spoken result starts with the result itself, so "Six!" is said as the six shows
const FLV={SIX:['What a hit!','Into the crowd!','Massive!','Huge!','Gone all the way!'],FOUR:['Shot!','Lovely!','Beautifully timed!','Cracking shot!'],OUT:['Big wicket!','The crowd erupts!','What a moment!','He has to go!'],DROP:['Oh, that is a let-off!','He will be kicking himself!']};
function resultCall(oc,ln){let t=String(oc.txt||'').replace(/\s+/g,' ').trim(),head='',k='';
 const mm=t.match(/^(SIX|FOUR|OUT|BOWLED|CAUGHT|LBW|STUMPED|RUN OUT|WIDE|NO BALL|DROPPED|FREE HIT)!\s*/);
 if(mm){head=CALLV[mm[1]]?pkNR(CALLV[mm[1]]):mm[1]+'!';t=t.slice(mm[0].length);k=mm[1]==='SIX'||mm[1]==='FOUR'?mm[1]:mm[1]==='DROPPED'?'DROP':/^(WIDE|NO BALL|FREE HIT)$/.test(mm[1])?'':'OUT'}
 else{const [l]=resLabel(oc),v=LEADV[l];head=v?pkNR(v):l.charAt(0)+l.slice(1).toLowerCase()+'!'}
 // one short clause: first sentence, no repeated run count, trimmed at a comma if it runs long
 let body=(t.split(/(?<=[.!?])\s/)[0]||'').replace(/,?\s*\d+ runs?\.?$/i,'').replace(/[.!]$/,'').trim();
 if(body.length>64){const c=body.indexOf(',',24);if(c>0)body=body.slice(0,c)}
 if(body)body=body.charAt(0).toUpperCase()+body.slice(1)+'.';
 const fl=k&&FLV[k]&&rng()<.5?' '+pkNR(FLV[k]):'';
 return `${head}${body?' '+body:''}${fl}`}
const KLAB={six:['SIX','k-six'],four:['FOUR','k-four'],bowled:['BOWLED','k-out'],caught:['CAUGHT','k-out'],lbw:['LBW','k-out'],r1:['1 RUN',''],r2:['2 RUNS',''],r3:['3 RUNS',''],stumped:['STUMPED','k-out'],wide:['WIDE','k-ext'],noball:['NO BALL','k-ext'],runout:['RUN OUT','k-out'],dot:['DOT',''],notout:['NOT OUT','k-four'],drop:['DROPPED','k-out'],legbye:['LEG BYE','k-ext'],bye:['BYE','k-ext'],freehit:['FREE HIT','k-six']};
function showMoment(k,T,cap){const el=$('#mom');if(!el)return;el.className='moment'+(el.classList.contains('big')?' big':'')+' k-'+k;el.innerHTML=momentSVG(k,T&&T.c1,T&&T.c2)+`<p>${esc(cap||pick(MOM[k]||MOM.ready))}</p>`}

/* ---- commentary energy & name highlighting ---- */
/* ---- varied build-up calls: never the same opener twice running ---- */
function buildUp(m,I,b,bt,sh){const B=sn(b.bowler),P=sn(bt.n),bp=m.t[I.bowl].xi.find(p=>p.n===b.bowler)||{},sp=btype(bp)==='spin',bi=I.b%6,sb=I.bats[I.st]||{},tgt=I.tg,need=tgt?tgt-I.runs:0,left=I.ov?I.ov*6-I.b:0;
 if(b.wd||b.nb)return pkNR([`${B} in… oh, that's gone astray… and…`,`${B} loses his radar here… and…`,`Oh, ${B} has sprayed that one… and…`,`${B}, and he's lost his line… and…`,`That's wayward from ${B}… and…`]);
 const ru=sp?[`${B} flights it to ${P}…`,`${B} tosses this one up…`,`In comes ${B}, a little tweak of the fingers…`,`${B} gives it a rip…`,`${B}, round the wicket to ${P}…`,`Here's ${B}, loop and drift…`,`${B} to ${P}, slower through the air…`]
  :[`${B} runs in to ${P}…`,`${B} steams in…`,`Here comes ${B}, charging in…`,`${B} from over the wicket…`,`${B} hits the crease…`,`In comes ${B}, full of menace…`,`${B} to ${P}…`,`${B} with a big leap at the crease…`,`Up comes ${B}, ${P} waiting…`];
 const ctx=[];if(bi===0)ctx.push(`New over, ${B} to begin…`,`${B} starts the over…`);if(bi===5)ctx.push(`Last ball of the over, ${B}…`,`${B} to finish the over…`);
 if(tgt&&left&&left<=12&&need>0)ctx.push(`${need} needed off ${left}… ${B} runs in…`,`The tension is unbearable… ${B} to ${P}…`,`Here we go, ${need} to get… ${B}…`);
 if(sb.r>=45&&sb.r<50)ctx.push(`${P} on ${sb.r}, eyeing fifty… ${B} in…`);if(sb.r>=93&&sb.r<100)ctx.push(`${P} in the nineties… ${B} runs in…`,`The nervous nineties for ${P}… here's ${B}…`);
 if((sb.ds||0)>=3)ctx.push(`${P} is tied down… ${B} again…`,`Dot after dot… ${B} to ${P}…`);
 if(I.fh)return pkNR([`Free hit… ${B} runs in…`,`It's a free hit, ${P} can swing away… and…`,`Free hit coming up… ${B} to ${P}… and…`]);
 const pre=pkNR(ctx.length&&rng()<.55?ctx:ru);
 const mid={def:[`${P} gets right behind it…`,`${P} plays it with soft hands…`,`watchful from ${P}…`,`${P} shows the full face…`,`${P} stays leg-side of nothing…`],
  att:[`${P} goes after it…`,`${P} shapes to drive…`,`${P} has a go…`,`he's looking for runs…`,`${P} opens the face…`,`${P} swings hard…`],
  loft:[`${P} goes for the big one…`,`${P} dances down the track…`,`he's giving it everything…`,`${P} clears the front leg…`,`up and over, he's going…`,`${P} is going aerial…`]}[sh]||[`${P} plays…`,`${P} is ready…`];
 return rng()<.35?`${(x=>x.charAt(0).toUpperCase()+x.slice(1))(pkNR(mid))} and…`:`${pre} ${pick(['and…','and…',"it's…"])}`}
const CALLV={SIX:["SIX!","It's a SIX!","That's SIX!","SIX, and it's huge!","Maximum! SIX!"],FOUR:["FOUR!","That's FOUR!","FOUR runs!","Racing away for FOUR!","Boundary! FOUR!"],OUT:["OUT!","He's OUT!","Gone! OUT!","That's OUT!"],BOWLED:["BOWLED!","BOWLED him!","Timber! BOWLED!","Cleaned up! BOWLED!"],CAUGHT:["CAUGHT!","Caught! He's gone!","Taken! CAUGHT!"]};
const LEADV={'1 RUN':['Just the one!','A single!','They pinch one!','One run!','Quick single!'],'2 RUNS':['Two runs!','They come back for two!','A couple!','Two more!','Hard running, two!'],'3 RUNS':['Three runs!','They run three!','Three!','All run, three!'],DOT:['No run!','Dot ball!','Nothing doing!','Well bowled!','Not a run!','Nothing there!'],BYE:['Byes!','A bye!'],'LEG BYE':['Leg bye!','Off the pads, leg bye!']};
const pkNR=a=>{let x,n=0;do x=pick(a);while(a.length>2&&(pkNR.h||[]).includes(x)&&n++<12);pkNR.h=[x,...(pkNR.h||[])].slice(0,40);return x};
function energize(m,oc){const I=cur(m);if(!I||I.cur==null)return oc.txt;const sb=I.bats[I.st],bat=sn(m.t[I.bat].xi[sb.i].n),bp=sn(m.t[I.bowl].xi[I.cur].n),k=oc.kind,r=oc.runs||0;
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
function hlText(t,h,k){const mk=(s,n,c)=>{if(!n)return s;for(const x of [n,sn(n)]){if(x&&x.length>1&&s.includes(x))return s.split(x).join(`⟦${c}|${x}⟧`)}return s};
 if(k==='w'){if(h.ro&&h.fld){t=mk(t,h.fld,'f');t=mk(t,h.bat,'o')}else{t=mk(t,h.bowl,'w');if(h.fld&&h.fld!==h.bowl)t=mk(t,h.fld,'f');t=mk(t,h.bat,'o')}}
 else if(h.k==='runs'||h.k==='drop')t=mk(t,h.bat,'b');
 else if(h.k==='dot')t=mk(t,h.bowl,'w');
 return t}
const hlr=s=>esc(s).replace(/⟦(\w)\|([^⟧]+)⟧/g,'<b class="h$1">$2</b>');
const unhl=s=>String(s).replace(/⟦\w\|([^⟧]+)⟧/g,'$1');

const POS={4:['cover','mid-off','point','midwicket','square leg'],6:['long-on','long-off','deep midwicket','deep square leg','third man','fine leg','cow corner']};
function resolve(m,shot,field,b){const I=cur(m),B=m.t[I.bowl],F0=faceW(m,shot),o=F0.o,F=FIELDS[field]||FIELDS.bal,ty=o.ty,bp=o.bowl,bat=o.bat,q=fq(B);let w=F0.w,k=F0.k,bias=null,dlab='';
 if(b){dlab=b.ok?(b.type.toLowerCase().includes(b.lenL.toLowerCase())?b.type:`${b.type}, ${b.lenL.toLowerCase()}`):`${b.type} gone wrong, ${b.failL.toLowerCase()}`;
  if(b.nb)return {face:5,shot,field,dl:dlab,ball:b,kind:'nb',runs:1,txt:`NO BALL! Second bouncer of the over${m.cfg.test?'':' — FREE HIT next ball'}`};
  if(b.wd)return {face:5,shot,field,dl:dlab,ball:b,kind:'wd',runs:1,txt:`${b.failL.replace(', wide','')}, called WIDE`};
  const r=effApply(w,k,ballEff(m,b,shot,bat));w=r.w;k=r.k;if(b.ok)bias=b.bias}
 const face=+wpick(w),kp=B.xi.find(p=>p.r==='W'),fl=()=>{const c=B.xi.filter((p,i)=>i!==I.cur&&p!==kp);return (c.length?pick(c):bp).n};
 const pk=pitchKey(m.cond||{v:0,pitch:'bal'}),oc={face,shot,field,dl:dlab,ball:b,kind:'runs',runs:0,txt:''};
 const bw=o=>{if(bias==='bl'){if(o.b)o.b*=2;if(o.lbw)o.lbw*=2}else if(bias==='c'){if(o.c)o.c*=1.8}else if(bias==='cb'){if(o.c)o.c*=1.5}else if(bias==='st'){if(o.st)o.st*=2.5}return o};
 const S1={def:['soft hands, worked into the gap','dabbed down to third man','nudged off the pads'],att:['driven firmly to long-off','punched off the back foot','flicked through square'],loft:['top-edged but safe','chipped over the infield','skied, lands in no-man\'s land']};
 const mkOut=(type)=>{oc.kind='out';const c=rng()<.08;
  if(type==='ro'){const f=fl();oc.fld=f;oc.how=`run out (${f})`;oc.cred=false;oc.ro=true;oc.txt=pick([`RUN OUT! Mix-up in the middle, ${f} hits direct`,`RUN OUT! Going for a tight one, ${f} throws down the stumps`])}
  else if(type==='lbw'){oc.how=`lbw b ${bp.n}`;oc.txt=pick([`LBW! ${ty==='spin'?'Skids on with the arm':'Nips back'} and traps him in front`,'LBW! Plumb in front, the finger goes up'])}
  else if(type==='b'){oc.how=`b ${bp.n}`;oc.txt=bowledText(b,ty)}
  else if(type==='st'&&kp){oc.how=`st †${kp.n} b ${bp.n}`;oc.txt=`STUMPED! Down the track, beaten in flight, ${kp.n} whips the bails off`}
  else{ // caught
   let who,wh;if(face===4&&ty==='pace'&&kp&&rng()<(field==='att'?.6:.4)+(bias==='cb'?.3:0)){if(rng()<.55){who='†'+kp.n;wh='edged, taken by the keeper'}else{who=fl();wh=`edged to ${field==='att'?'second slip':'slip'}, ${who} holds on`}}
   else if(c){who='&';wh='caught and bowled! Straight back to the bowler'}
   else{who=fl();wh=`caught at ${pick(POS[face===6?6:face===4?4:6])} by ${who}`}
   if(rng()<(100-q)/300&&who!=='&'){oc.kind='drop';oc.runs=face===6?1:face===4?2:0;oc.txt=`DROPPED! ${who.replace('†','')} spills a chance. ${oc.runs?'They scramble '+pl(oc.runs,'run'):'No run'}`;return}
   oc.how=who==='&'?`c & b ${bp.n}`:`c ${who} b ${bp.n}`;if(who!=='&')oc.fld=who.replace('†','');oc.txt=`OUT! ${shot==='loft'?'Goes for the big one':'Plays the shot'}, ${wh}`}
  oc.cred=oc.cred!==false};
 if(face===5){let e=m.cfg.test?{dot:94,wd:1.3,nb:2,lb:2,b:1.3}:{dot:84,wd:8.5,lb:5.7,nb:.9,b:.9};
  if(ty==='pace'){e.wd*=1.3;e.nb*=1.4}else if(ty==='spin'){e.wd*=.6;e.nb*=.3;e.b*=1.5}if(shot==='def')e.lb*=1.3;if(shot==='loft')e.wd*=1.2;
  const x=wpick(e);oc.kind=x;
  if(x==='dot'){if(rng()<F.dot1){oc.kind='runs';oc.runs=1;oc.txt='Dropped at his feet and an easy single to the sweeper'}else oc.txt=pick(shot==='def'?['Solid forward defence, dot ball','Left alone outside off','Blocked back to the bowler']:shot==='loft'?['Swing and a miss! Beaten all ends up','Mistimed, straight to the fielder','Goes big, gets nothing']:['Beaten outside off','Straight to cover, no run','Good length, played to the infield'])}
  else if(x==='wd'){oc.runs=rng()<.03?5:1;oc.txt=oc.runs===5?'WIDE, and it races past the keeper — 5 wides!':pick(['Wide called, too far outside off','Wide down the leg side'])}
  else if(x==='nb'){oc.runs=1;oc.txt=`NO BALL! ${ty==='pace'?'Overstepped':'Front foot over the line'}${m.cfg.test?'':' — FREE HIT next ball'}`}
  else{oc.runs=rng()<.08?4:1;oc.txt=x==='lb'?(oc.runs===4?'Off the pads to fine leg, four leg byes':'Off the pad, leg bye'):(oc.runs===4?'Beats bat and keeper, four byes':'Keeper fumbles, a bye')}}
 else if(face<=3){if(rng()<outP(face,k,F))mkOut(rng()<(bias==='bl'?.25:.55)?'ro':'lbw');
  else{oc.runs=face;const LS=b&&b.ok&&(b.len==='short'||b.len==='bouncer')?{def:['fended down off the chest','dropped at his feet off the back foot'],att:['pulled in front of square','cut hard off the back foot'],loft:['hooked, top edge falls safe','swatted over midwicket on the bounce']}:b&&b.ok&&b.len==='yorker'?{def:['dug out at the last moment','jammed out towards mid-on'],att:['squeezed out past the bowler','drilled back past the stumps'],loft:['scooped fine','backs away and slaps it to cover']}:null;oc.txt=pick((LS||S1)[shot]);if(face===1&&rng()<F.gap1){oc.runs=4;oc.txt='FOUR! Finds the gap in the attacking field'}else if(face<3&&rng()<(100-q)/400){oc.runs++;oc.txt+=`, misfield — ${pl(oc.runs,'run')}`}else oc.txt+=`, ${pl(oc.runs,'run')}`}}
 else if(face===4){if(rng()<outP(4,k,F)){const t=wpick(bw(shot==='def'?{b:35,lbw:35,c:20,st:10}:shot==='loft'?{c:60,b:20,st:15,lbw:5}:{c:45,b:25,lbw:20,st:10}));mkOut(t==='st'&&!(ty==='spin'&&kp)?'c':t==='st'?'st':t)}
  else if(rng()<F.cut4){oc.runs=2;oc.txt='Hit well, but the sweeper cuts it off, two'}else{oc.runs=4;oc.txt=bndText(4,b,shot,ty)}}
 else{if(rng()<outP(6,k,F)){const t=wpick(bw({c:72,b:16,st:12}));mkOut(t==='st'&&!(ty==='spin'&&kp)?'c':t)}else{oc.runs=6;oc.txt=bndText(6,b,shot,ty)}}
 if(I.fh&&oc.kind==='out'&&!oc.ro){const h=oc.how||'';oc.how=null;oc.fld=null;
   if(/^c/.test(h)&&rng()<.5){oc.kind='runs';oc.runs=1;oc.txt="FREE HIT! Caught, but it doesn't count, and they've crossed for one"}
   else if(/^b /.test(h)&&rng()<.2){oc.kind='b';oc.runs=1;oc.txt="FREE HIT! Clean bowled, but not out, and they scamper a bye"}
   else{oc.kind='fh';oc.runs=0;oc.txt=`FREE HIT! ${/^b /.test(h)?'Clean bowled, but not out':/^lbw/.test(h)?'Plumb in front, but not out':/^st/.test(h)?'Stumped, but not out':"Caught, but it doesn't count"}`}}
 oc.wg=wagonOf(oc);oc.txt=energize(m,oc);return oc}
function intro(bp,bat,oc,first){const B=sn(bp.n),b=sn(bat.n),ty=btype(bp),r=rng();
 if(first&&r<.7)return pick(ty==='spin'?[`${B} to start the over, tossed up to ${b}... `,`${B} wheels away from round the wicket... `,`New over, ${B} gives it a rip... `]:[`${B} charges in to begin the over... `,`${B} steams in, ${b} waiting... `,`Fresh over, ${B} at the top of his mark... `]);
 if(r<.2)return `${B} to ${b}, `;
 if(r<.45)return pick(oc.shot==='def'?[`${b} gets right behind this one... `,`${b} plays it with soft hands... `,`${b} presses forward... `]:oc.shot==='loft'?[`${b} dances down the track... `,`${b} clears the front leg... `,`${b} gives it the charge... `]:[`${b} looks to go through the line... `,`${b} shapes to drive... `,`${b} rocks back... `]);
 if(r<.7&&!oc.dl)return pick(ty==='spin'?[`Flighted by ${B}... `,`Quicker one from ${B}... `,`${B} pushes it through... `,`Big turn from ${B}... `]:ty==='pace'?[`Full and fast from ${B}... `,`Short of a length from ${B}... `,`${B} goes wide of the crease... `,`Good length, ${B} hits the deck... `]:[`${B} rolls the arm over... `,`Gentle stuff from ${B}... `]);
 return ''}
function liveLine(m,oc){const I=cur(m);if(I.cur==null)return oc.txt;const sb=I.bats[I.st],bat=m.t[I.bat].xi[sb.i],bp=m.t[I.bowl].xi[I.cur],b=sn(bat.n);
 let t=(oc.dl?`${sn(bp.n)}, ${oc.dl}. `:'')+intro(bp,bat,oc,I.over.length===0)+(oc.txt||'');
 if(oc.kind==='runs'||oc.kind==='drop'){const r=sb.r+oc.runs;if(sb.r<50&&r>=50&&r<100)t+=`. That's fifty for ${b}!`;else if(sb.r<100&&r>=100)t+=`. A hundred for ${b}! What a knock!`;if(I.tg&&I.ov){const need=I.tg-I.runs-oc.runs,left=I.ov*6-I.b-1;if(need>0&&left>0&&rng()<.4)t+=`. ${need} needed from ${left}.`}}
 else if(oc.kind==='out'&&!m.t[I.bat].h)t+=`. ${b} is gone for ${sb.r}.`;
 return t}
function bowlBall(m,oc,dr){const I=cur(m);if(I.done||I.cur==null||!oc)return null;
 const T=m.t[I.bat],B=m.t[I.bowl],sb=I.bats[I.st],bat=T.xi[sb.i],bp=B.xi[I.cur],bf=I.bw[I.cur],r0=sb.r;m._hl={bat:bat.n,bowl:bp.n,fld:oc.fld||null,ro:!!oc.ro,k:oc.kind};I.ext=I.ext||{wd:0,nb:0,lb:0,b:0};
 const legal=oc.kind!=='wd'&&oc.kind!=='nb',ball=`${Math.floor(I.b/6)}.${I.b%6+1}`;
 const first=I.over.length===0;if(first){I.last=[];I.ol=[]}
 if(oc.kind!=='wd')sb.b++;if(legal){bf.b++;I.b++;m.tb++}
 const ev={face:oc.face,kind:oc.kind,ball,runs:oc.runs,out:false,rep:false,bat:bat.n,bowl:bp.n,shot:oc.shot,dl:oc.dl};
 const lead=intro(bp,bat,oc,first),pre=`${ball} ${oc.dl?`[${oc.dl}] `:''}${lead}`,tx=t=>lead.endsWith(', ')?t:t.charAt(0).toUpperCase()+t.slice(1),bn=sn(bat.n);
 const gone=()=>{const r=sb.r,n=sb.b;return r===0?pick([`${bn} goes for a duck!`,`Nought for ${bn}, a long walk back`]):r>=50?pick([`What an innings from ${bn}, ${r} off ${n}. The crowd stand to applaud`,`${bn} departs for a superb ${r} (${n})`]):pick([`${bn} has to go for ${r} off ${n}`,`${bn} walks back, ${r} (${n})`,`${bn} is gone, ${r} off ${n}`])};
 const mile=r=>{const pr=sb.r-r,tp=I.runs-r;let x='';if(pr<50&&sb.r>=50&&sb.r<100)x=` FIFTY for ${bn}! Bat raised to every corner of the ground.`;else if(pr<100&&sb.r>=100)x=` HUNDRED! What a knock from ${bn}, the whole ground is on its feet!`;else if(I.runs>=50&&Math.floor(tp/50)<Math.floor(I.runs/50))x=` That brings up ${I.runs} for ${T.s}.`;else if(I.tg&&I.ov&&I.runs<I.tg&&rng()<.35){const left=I.ov*6-I.b;if(left>0)x=` ${I.tg-I.runs} needed from ${left}.`}if(x&&m.comm[0])m.comm[0].t+=x};
 const swap=r=>{if(r%2===1){const t=I.st;I.st=I.ns;I.ns=t}};
 let kind=oc.kind;
 if(kind==='out'&&!oc.ro&&!dr&&m.cfg.pro&&!T.h&&rng()<surv(bat,bp))dr={ok:true,rev:true};
 if(kind==='out'&&dr&&dr.ok){kind='dot';ev.kind='dot';ev.rep=true;I.over.push('·');addC(m,`${pre}${tx(oc.txt.split('!')[0])}! Reviewed... NOT OUT! ${bn} survives on DRS.`,'')}
 else if(kind==='out'){ev.out=true;sb.out=true;sb.how=oc.how;I.wk++;if(oc.cred)bf.w++;I.over.push('W');I.fow.push(`${I.runs}-${I.wk} (${bat.n}, ${ovs(I.b)})`);
  addC(m,`${pre}${dr&&dr.rev?'Reviewed... decision stands! '+oc.txt:tx(oc.txt)}. ${gone()}`,'w');ev.how=oc.how;ev.sr=sb.r;ev.sb=sb.b;
  if(I.wk<I.mw&&I.nx<I.bats.length)I.st=I.nx++}
 else if(kind==='runs'||kind==='drop'){const r=oc.runs;sb.r+=r;bf.r+=r;I.runs+=r;if(r===4)sb.f++;if(r===6){sb.s++;I.six++}I.over.push(kind==='drop'?'D':String(r));addC(m,`${pre}${tx(oc.txt)}.`,r===4?'4':r===6?'6':'');mile(r);swap(r)}
 else if(kind==='dot'||kind==='fh'){I.over.push('•');addC(m,`${pre}${tx(oc.txt)}.`,kind==='fh'?'x':'')}
 else if(kind==='wd'||kind==='nb'){I.runs+=oc.runs;bf.r+=oc.runs;I.ext[kind]+=oc.runs;I.over.push(kind);addC(m,`${pre}${tx(oc.txt)}.`,'')}
 else{I.runs+=oc.runs;I.ext[kind]+=oc.runs;I.over.push(kind);addC(m,`${pre}${tx(oc.txt)}.`,oc.runs===4?'4':'');swap(oc.runs)}
 I.ol=I.ol||[];I.ol.push({px:oc.ball&&!oc.ball.wd?oc.ball.px:null,py:oc.ball?oc.ball.py:null,ft:!!(oc.ball&&oc.ball.fail==='ft'),k:kind,r:oc.runs||0,w:kind==='out',wg:kind==='dot'?null:oc.wg||null});
 if(kind==='dot')sb.ds=(sb.ds||0)+1;else if(kind==='runs'||kind==='drop')sb.ds=0;
{const c0=sb.cf??45,b0=bf.cf??50,adj=(o,d)=>{o.cf=Math.max(0,Math.min(100,(o.cf??50)+d))};
  if(kind==='out'){adj(bf,14);const ns=I.bats[I.ns];if(ns&&!ns.out)adj(ns,-4)}
  else{if(legal&&sb.b<=25)adj(sb,.6);
   if(kind==='runs')adj(sb,{1:2,2:3,3:3,4:8,5:3,6:10}[oc.runs]||2);else if(kind==='dot')adj(sb,oc.shot==='def'?-1:-3);else if(kind==='drop'){adj(sb,-3);adj(bf,-5)}else if(ev.rep)adj(sb,-4);
   if(kind==='runs')adj(bf,oc.runs>=6?-9:oc.runs>=4?-6:-.6*oc.runs);else if(kind==='dot')adj(bf,2);else if(kind==='wd'||kind==='nb')adj(bf,-6)}
  const bn=sn(bat.n),pn=sn(bp.n);
  if(!sb.out&&c0<75&&sb.cf>=75)addC(m,`${bn} is in the zone now — seeing it like a football.`,'x');else if(!sb.out&&c0>=35&&sb.cf<35&&sb.b>3)addC(m,`${bn} looks nervous out there, the bowler is on top.`,'x');
  if(b0<75&&bf.cf>=75)addC(m,`${pn} has found his rhythm.`,'x');else if(b0>=35&&bf.cf<35)addC(m,`${pn} is rattled — his length has gone.`,'x')}
 if(kind==='nb'){const was=I.fh&&I.fhSt===I.bats[I.st].i?I.fhF:null;I.fh=!m.cfg.test;if(I.fh){I.fhSt=I.bats[I.st].i;I.fhF=was||curField(m)}}else if(legal)I.fh=false;
 if(I.tg&&I.runs>=I.tg)I.done=true;
 if(I.wk>=I.mw)I.done=true;
 if(I.ov&&I.b>=I.ov*6)I.done=true;
 if(m.cfg.test&&m.tb>=TEST_OVERS*6&&!I.done){I.done=true;m.timeUp=true}
 if(legal&&I.b%6===0){ev.oe=true;I.bc=0;I.lastOl={n:I.b/6,bw:bp.n,balls:I.ol||[],runs:(I.ol||[]).reduce((a,e)=>a+e.r,0),w:(I.ol||[]).filter(e=>e.w).length};I.ol=[];I.hold=!!SET.osum;I.last=I.over;I.over=[];const t=I.st;I.st=I.ns;I.ns=t;I.prev=I.cur;I.cur=null;
  if(!I.done&&m.cfg.test&&!m.t[I.bat].h)aiDeclare(m)}
 ev.cel=milestones(m,I,sb,bf,bat,bp,kind,oc,r0);m._hl=null;
 return ev}
const autoBall=m=>{const b=deliver(m,aiDelivery(m));return bowlBall(m,resolve(m,aiShot(m,b),curField(m),b))};

/* ---- squad selection ---- */
const RES={IND:`Rinku Singh|B80,Harshit Rana|P78,Nitish Kumar Reddy|A74/66,Dhruv Jurel|W78`,AUS:`Scott Boland|P86,Sean Abbott|A66/80,Jake Fraser-McGurk|B78,Matthew Kuhnemann|P78`,ENG:`Rehan Ahmed|A66/76,Matthew Potts|P80,Josh Tongue|P82,Dan Lawrence|B76`,SA:`Kwena Maphaka|P80,Anrich Nortje|P84,George Linde|A72/76,Tony de Zorzi|B76`,NZ:`Michael Bracewell|A74/74,Kyle Jamieson|P84,Henry Nicholls|B76,Ajaz Patel|P80`,PAK:`Hasan Ali|P80,Mohammad Haris|W74,Faheem Ashraf|A68/74`,SL:`Dunith Wellalage|A70/78,Nuwan Thushara|P78,Avishka Fernando|B76,Lahiru Udara|W72`,WI:`Kyle Mayers|A78/68,Matthew Forde|A66/76,Johnson Charles|W76`,BAN:`Soumya Sarkar|A74/58,Nasum Ahmed|P78,Shoriful Islam|P78`,AFG:`Darwish Rasooli|B72,Naveen-ul-Haq|P80,Fareed Ahmad|P76`};
// league benches (approximate current squads) so every franchise has players to rotate
const LRES={CSK:`Kartik Sharma|W74,Prashant Veer|A68/72,Rahul Chahar|P78,Mukesh Choudhary|P74`,MI:`Will Jacks|A80/66,Quinton de Kock|W82,Corbin Bosch|A68/76,Mayank Markande|P74`,RCB:`Devdutt Padikkal|B78,Romario Shepherd|A72/76,Yash Dayal|P76,Jacob Duffy|P78`,GT:`Glenn Phillips|A84/62,Jason Holder|A72/80,Ishant Sharma|P76,Kumar Kushagra|W72`,RR:`Shubham Dubey|B74,Donovan Ferreira|B78,Kwena Maphaka|P78,Yudhvir Singh|P72`,KKR:`Tim Seifert|W78,Manish Pandey|B74,Ramandeep Singh|A70/60,Umran Malik|P76`,SRH:`Aniket Verma|B74,Kamindu Mendis|A76/62,Brydon Carse|A68/78,Simarjeet Singh|P72`,DC:`Sameer Rizvi|B74,Karun Nair|B76,Vipraj Nigam|A64/74,Dushmantha Chameera|P80`,PBKS:`Cooper Connolly|A78/70,Harpreet Brar|A62/76,Xavier Bartlett|P80,Vijaykumar Vyshak|P74`,LSG:`Josh Inglis|W82,Wanindu Hasaranga|A68/86,Mohsin Khan|P78,Arjun Tendulkar|A62/72`,
SIX:`Kurtis Patterson|B76,Lachlan Shaw|B72,Hayden Kerr|A66/76,Ben Manenti|A64/74`,THU:`Cameron Bancroft|B76,Blake Nikitaras|B70,Nathan McAndrew|A64/76,Tom Andrews|A62/72`,STA:`Tom Curran|A68/78,Campbell Kellaway|B70,Jonathan Merlo|B70,Joel Paris|P76`,REN:`Mackenzie Harvey|B72,Harry Dixon|B70,Jack Prestwidge|A64/72,Kane Richardson|P78`,HEA:`Paul Walter|A68/70,Hugh Weibgen|B70,Jack Wildermuth|A66/74,Mitchell Swepson|P76`,PS:`Mitchell Marsh|A84/60,Sam Fanning|B70,Matthew Kelly|P76,Mahli Beardman|P74`,STR:`D'Arcy Short|A74/62,Harry Nielsen|W72,Brendan Doggett|P76,Jordan Buckingham|P72`,HUR:`Charlie Wakim|B70,Jake Doran|W70,Billy Stanlake|P76,Iain Carlisle|P70`,
LQ:`Daryl Mitchell|B84,Kusal Perera|B78,Tayyab Tahir|B72,Asif Afridi|P74`,IU:`Alex Hales|B80,Azam Khan|W72,Rumman Raees|P74,Hunain Shah|P72`,KK:`Shan Masood|B76,Irfan Khan Niazi|B72,Aamer Jamal|A68/76,Zahid Mahmood|P74`,MS:`Chris Jordan|A66/78,Josh Little|P80,Faisal Akram|P72,Mohammad Hasnain|P74`,PZ:`Max Bryant|B74,Mehran Mumtaz|P72,Arif Yaqoob|P72,Nahid Rana|P78`,QG:`Mark Chapman|B80,Khawaja Nafay|W74,Sean Abbott|A66/80,Khurram Shahzad|P76`,
MICT:`Kieron Pollard|A80/66,Jason Smith|B70,Delano Potgieter|A66/72,Kwena Maphaka|P78`,SEC:`David Bedingham|B76,Beyers Swanepoel|A64/74,Andile Simelane|A64/72,Eathan Bosch|P74`,JSK:`Jonny Bairstow|W80,Sibonelo Makhanya|B70,Evan Jones|A64/70,Tabraiz Shamsi|P78`,PC:`Rilee Rossouw|B78,Will Smeed|B74,Wayne Parnell|A64/76,Tiaan van Vuuren|P72`,PR:`Joe Root|B84,Mitchell Van Buuren|B70,Nqaba Peter|P74,Keith Dudgeon|P72`,
MIL:`Adam Rossington|W74,Ian Holland|A64/72,Jordan Thompson|A64/72,Josh Hull|P72`,SB:`Joe Weatherley|B72,James Fuller|A64/72,Akeal Hosein|P82,Chris Wood|P72`,WF:`Joe Clarke|B76,David Wiese|A70/72,Michael Neser|A70/80,Tom Bailey|A62/72`,LS:`Daniel Lawrence|B76,Matt Critchley|A64/72,Richard Gleeson|P74,Nathan Ellis|P82`,TR:`Tom Moores|W72,Adam Hose|B72,Jake Ball|P74,Matthew Carter|P72`,BP:`Will Smeed|B74,Kiran Carlson|B72,Pat Brown|P72,Ish Sodhi|P80`,MSG:`Jack Haynes|B70,Laurie Evans|B78,Fazalhaq Farooqi|P80,Tom Aspinwall|P70`,SRL:`Adam Lyth|B74,Jordan Clark|A62/72,Ben Coad|P74,Dan Moriarty|P72`,
TKR:`Darren Bravo|B74,Yannic Cariah|A64/70,Jayden Seales|P78,McKenny Clarke|P70`,GAW:`Kevlon Anderson|B72,Iftikhar Ahmed|A74/60,Kevin Sinclair|A64/74,Ronsford Beaton|P72`,BR:`David Miller|B82,Alick Athanaze|B72,Shamarh Brooks|B72,Ramon Simmonds|P72`,SLK:`Faf du Plessis|B80,Micah McKenzie|B68,Shadrack Descarte|A62/68,Tabraiz Shamsi|P78`,SKN:`Joshua Da Silva|W72,Dominic Drakes|A64/74,Navin Bidaisee|A62/70,Jeremiah Louis|P72`,ABF:`Kofi James|B68,Justin Greaves|A68/70,Rahkeem Cornwall|A70/74,Salman Irshad|P74`};
['Rahul Chahar','Prashant Veer','Mayank Markande','Vipraj Nigam','Harpreet Brar','Ben Manenti','Tom Andrews','Mitchell Swepson','Mehran Mumtaz','Arif Yaqoob','Zahid Mahmood','Faisal Akram','Tabraiz Shamsi','Nqaba Peter','Matt Critchley','Dan Moriarty','Kevin Sinclair','Navin Bidaisee','Rahkeem Cornwall','Yannic Cariah','Shadrack Descarte'].forEach(n=>SPIN.add(n));
['Rahul Chahar','Mayank Markande','Vipraj Nigam','Mitchell Swepson','Zahid Mahmood','Arif Yaqoob','Tabraiz Shamsi','Nqaba Peter','Matt Critchley','Yannic Cariah','Navin Bidaisee'].forEach(n=>WRIST.add(n));
const RETD={t20:new Set(['Virat Kohli','Rohit Sharma','Ravindra Jadeja','Mitchell Starc','Heinrich Klaasen','Nicholas Pooran']),odi:new Set(['Steve Smith','Glenn Maxwell','Marcus Stoinis','Heinrich Klaasen','Nicholas Pooran']),test:new Set(['Virat Kohli','Rohit Sharma','Heinrich Klaasen'])};
function squadOf(t){if(t._sq)return t._sq;const T=findTeam(t.pool,t.id),seen=new Set(t.xi.map(p=>p.n).concat(t.pool==='intl'?[...(RETD[t.xk==='test'?'test':t.xk==='odi'?'odi':'t20']||[])]:[])),out=t.xi.slice();
 [T[4],T[5],T[6],t.pool==='intl'?RES[t.id]:LRES[t.id]].filter(Boolean).forEach(s=>parseXI(s).forEach(p=>{if(!seen.has(p.n)){seen.add(p.n);out.push(p)}}));Object.defineProperty(t,'_sq',{value:out,writable:true,enumerable:false});return out}
/* ---- tournament form: built from this tournament's own scorecards ---- */
function recForm(T,m){if(!T.ps)T.ps={};
 m.t.forEach((tm,ti)=>tm.xi.forEach((p,pi)=>{let bt=null,bw=null;
  m.inns.forEach(I=>{if(I.sup)return;if(I.bat===ti){const b=I.bats.find(x=>x.i===pi);if(b&&(b.b||b.out)){bt=bt||[0,0,1];bt[0]+=b.r;bt[1]+=b.b;bt[2]=bt[2]&&b.out?1:0}}
   if(I.bowl===ti){const f=I.bw[pi];if(f&&f.b){bw=bw||[0,0,0];bw[0]+=f.w;bw[1]+=f.r;bw[2]+=f.b}}});
  const R0=T.ps[p.n]||(T.ps[p.n]={t:tm.id,role:p.r,m:0,i:0,r:0,b:0,no:0,hs:0,w:0,rc:0,bb:0,rec:[]});R0.m++;
  if(bt){R0.i++;R0.r+=bt[0];R0.b+=bt[1];if(!bt[2])R0.no++;R0.hs=Math.max(R0.hs,bt[0])}if(bw){R0.w+=bw[0];R0.rc+=bw[1];R0.bb+=bw[2]}
  R0.rec.unshift({bt,bw});R0.rec.length=Math.min(R0.rec.length,5)}))}
function tourOf(m){return m&&m.cfg&&m.cfg.tour&&S.T?S.T:null}
function formOf(T,n){const R0=T&&T.ps&&T.ps[n];if(!R0||!R0.m)return null;const te=T.test,ov=T.ov||20;
 const eR=te?30:Math.max(6,Math.min(30,ov*1.6)),eSR=te?0:ov>=40?90:130,eW=te?2:ov<=5?.6:1,eE=te?3.2:ov>=40?5.5:ov<=10?9:8,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 let sb=0,wb=0,sw=0,ww=0;R0.rec.slice(0,3).forEach((x,k)=>{const wt=[3,2,1][k];
  if(x.bt){const [r,b,out]=x.bt;let v=out&&r<=2?-.8:(r-eR)/eR;if(eSR&&b>=5)v+=(r/b*100-eSR)/eSR*.5;sb+=cl(v,-1,1.2)*wt;wb+=wt}
  if(x.bw&&x.bw[2]>=6){const [w,rc,bb]=x.bw;let v=(w-eW)*.45;if(!te)v+=(eE-rc/bb*6)/eE;sw+=cl(v,-1,1.2)*wt;ww+=wt}});
 const r0=(R0.role)||'B',bat=wb&&r0!=='P'?cl(sb/wb,-1,1):0,bowl=ww?cl(sw/ww,-1,1):0,main=r0==='P'?bowl:r0==='A'?(wb&&ww?(bat+bowl)/2:ww?bowl:bat):bat;
 const lab=main>=.35?'Red-hot':main>=.12?'In form':main<=-.35?'Out of form':main<=-.12?'Scratchy':'Steady';
 const last=R0.rec.slice(0,3).map(x=>[x.bt?`${x.bt[0]}${x.bt[2]?'':'*'}`:'',x.bw&&x.bw[2]?`${x.bw[0]}/${x.bw[1]}`:''].filter(Boolean).join(' & ')||'dnb');
 return {bat,bowl,main,lab,cls:main>=.12?'up':main<=-.12?'dn':'',last,R0}}
function formFor(m,p){const f=formOf(tourOf(m),p.n);return f||{bat:0,bowl:0,main:0}}
const fmB=(m,p)=>p.bat+Math.round(formFor(m,p).bat*12),fmW=(m,p)=>p.bowl+Math.round(formFor(m,p).bowl*12);
const POWER=new Set(`Abhishek Sharma,Suryakumar Yadav,Travis Head,Glenn Maxwell,Heinrich Klaasen,Nicholas Pooran,Phil Salt,Jos Buttler,Tim David,Andre Russell,Liam Livingstone,Hardik Pandya,Rinku Singh,Shivam Dube,Finn Allen,Fakhar Zaman,Rovman Powell,Shimron Hetmyer,Jake Fraser-McGurk,Harry Brook,Sanju Samson,Ishan Kishan,Rahmanullah Gurbaz,Mitchell Marsh,Tilak Varma,Will Jacks,David Miller,Tristan Stubbs,Dewald Brevis,Marcus Stoinis,Glenn Phillips,Kusal Perera,Kusal Mendis,Pathum Nissanka,Sherfane Rutherford,Romario Shepherd,Jitesh Sharma,Saim Ayub,Sahibzada Farhan,Hasan Nawaz,Tim Seifert,Josh Inglis,Ryan Rickelton,Ben Duckett,Yashasvi Jaiswal,Rishabh Pant,Shai Hope,Evin Lewis,Azmatullah Omarzai,Mohammad Nabi,Litton Das,Towhid Hridoy,Daryl Mitchell,Kieron Pollard,Tom Banton`.split(','));
const roleL=p=>p.r==='P'?'Bowler':p.r==='A'?'All-rounder':p.r==='W'?'Wicketkeeper':'Batter';
function specOf(p){const ty=btype(p),sp=SPEC[p.n],st=p.st&&p.st.bat||{};
 if(p.r==='P')return sp?sp[0][1]:ty==='spin'?(WRIST.has(p.n)?'Wrist spinner':'Finger spinner'):p.bowl>=88?'Strike fast bowler':p.bowl>=82?'Seam & swing':'Workhorse seamer';
 const hit=POWER.has(p.n)||(st.sr&&st.inns>=5&&st.sr>=(fmtKey(S.m)==='t20'?150:fmtKey(S.m)==='odi'?105:80));
 if(p.r==='A')return (p.bat>=p.bowl?'Batting':'Bowling')+' all-rounder · '+(ty==='spin'?(WRIST.has(p.n)?'wrist spin':'finger spin'):'seam')+(sp?'':hit?' · big hitter':'');
 if(p.r==='W')return hit?'Attacking keeper-batter':'Keeper-batter';
 return hit?'Power hitter':p.bat>=89?'Run machine':p.bat>=84?'Top-order anchor':'Middle-order batter'}
function condMods(m){const c=m.cond||{v:0,pitch:'bal',wx:{condition:'sunny'}},P=PITCH[pitchKey(c)]||PITCH.bal,W=WXE[(c.wx&&c.wx.condition)||'sunny']||WXE.sunny;return {P,W,pk:pitchKey(c)}}
function fitOf(m,p){if(p.r!=='P'&&p.r!=='A')return 0;const {P,W}=condMods(m),ty=btype(p);return ty==='pace'?P.pace+W.pace:ty==='spin'?P.spin+W.spin:0}
function valOf(m,p){const f=1+fitOf(m,p),fk=fmtKey(m);p={...p,bat:fmB(m,p),bowl:fmW(m,p)};
 if(p.r==='P')return Math.round(p.bowl*f+(p.bat-20)*.1);if(p.r==='A')return Math.round(Math.max(p.bat,p.bowl*f)+Math.min(p.bat,p.bowl*f)*(fk==='t20'?.22:.15));return p.bat}
const avgTop=(a,k)=>{a=a.slice().sort((x,y)=>y-x).slice(0,k);return a.reduce((s,x)=>s+x,0)/Math.max(1,a.length)};
function bestXI(m,ti){const t=m.t[ti],o=m.t[1-ti],sq=squadOf(t),{P,W,pk}=condMods(m),fk=fmtKey(m),why=[];
 const bm=p=>fmW(m,p)*(1+fitOf(m,p))+(p.r==='A'?fmB(m,p)*.12:0),oBat=avgTop(o.xi.map(p=>fmB(m,p)),7),oBowl=avgTop(o.xi.map(p=>fmW(m,p)),5);
 const nb=fk!=='test'&&oBat>=84?6:5,used=new Set(),take=p=>{used.add(p.n);return p};
 why.push(`${P.l}${W.l!=='Sunny'?', '+W.l.toLowerCase():''}`);
 const wk=sq.filter(p=>p.r==='W').sort((a,b)=>fmB(m,b)-fmB(m,a))[0];if(wk)take(wk);
 const bowlers=sq.filter(p=>p.r==='P'||p.r==='A');const best=ty=>bowlers.filter(p=>!used.has(p.n)&&btype(p)===ty).sort((a,b)=>bm(b)-bm(a));
 const minSp=pk==='dust'?(fk==='test'?2:3):pk==='slow'?2:1,minPc=pk==='green'?(fk==='test'?4:3):2;
 const bw=[];best('spin').slice(0,minSp).forEach(p=>bw.push(take(p)));best('pace').slice(0,minPc).forEach(p=>bw.push(take(p)));
 bowlers.filter(p=>!used.has(p.n)).sort((a,b)=>bm(b)-bm(a)).forEach(p=>{if(bw.length<nb)bw.push(take(p))});
 const sp=bw.filter(p=>btype(p)==='spin').length;why.push(`${sp} spinner${sp===1?'':'s'}, ${bw.length-sp} seamer${bw.length-sp===1?'':'s'}`);
 why.push(nb===6?`${o.n}'s top seven average ${Math.round(oBat)} with the bat, so a sixth bowling option`:`five bowling options`);
 const room=11-used.size,bt=sq.filter(p=>!used.has(p.n)&&p.r!=='P').sort((a,b)=>(fmB(m,b)+(b.r==='A'?fmW(m,b)*(oBowl>=84?.2:.12):0))-(fmB(m,a)+(a.r==='A'?fmW(m,a)*(oBowl>=84?.2:.12):0)));
 bt.slice(0,room).forEach(take);if(used.size<11)sq.filter(p=>!used.has(p.n)).sort((a,b)=>valOf(m,b)-valOf(m,a)).slice(0,11-used.size).forEach(take);
 if(oBowl>=84)why.push(`${o.n}'s attack averages ${Math.round(oBowl)}, so batting depth counts`);
 // batting order: keep the real order for regulars, slot newcomers by batting rating
 const pickd=sq.filter(p=>used.has(p.n)),def=t.xi0||t.xi.map(p=>p.n),ord=pickd.filter(p=>def.includes(p.n)).sort((a,b)=>def.indexOf(a.n)-def.indexOf(b.n));
 pickd.filter(p=>!def.includes(p.n)).sort((a,b)=>fmB(m,b)-fmB(m,a)).forEach(p=>{let i=ord.findIndex(q=>p.r!=='P'?(q.r==='P'||fmB(m,q)<fmB(m,p)):(q.r==='P'&&fmB(m,q)<fmB(m,p)));if(i<0)i=ord.length;ord.splice(i,0,p)});
 const TT=tourOf(m);if(TT){const dr=(t.xi0||[]).filter(n=>!used.has(n)).filter(n=>{const x=formOf(TT,n);return x&&x.main<=-.12}),inn=[...used].filter(n=>!(t.xi0||[]).includes(n)).filter(n=>{const x=formOf(TT,n);return x&&x.main>=.12});
  if(dr.length)why.push(`dropped on form: ${dr.map(sn).join(', ')}`);if(inn.length)why.push(`in on form: ${inn.map(sn).join(', ')}`);if(!dr.length&&!inn.length)why.push('form counted from this tournament')}
 return {xi:ord.map(p=>p.n),why}}
function setCap(t,n){squadOf(t).forEach(p=>p.c=p.n===n)}
function avatar(p,T){let h=0;for(const ch of p.n)h=(h*31+ch.charCodeAt(0))>>>0;const skin=['#f1c9a5','#e0ac7f','#c68b5e','#a8714a','#8a5a3b','#6e4630'][h%6],c1=T.c1||'#1f5fbf',c2=T.c2||'#ffb612',ini=p.n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(),cap=p.r==='P';
 return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#163a28"/><path d="M8 66c2-15 12-21 24-21s22 6 24 21z" fill="${c1}"/><path d="M25 45h14l-7 7z" fill="${c2}"/><text x="32" y="61" text-anchor="middle" font-size="8" font-weight="800" fill="#fff" font-family="Inter,sans-serif">${esc(ini)}</text><circle cx="32" cy="29" r="11.5" fill="${skin}"/>${cap?`<path d="M20 26a12 12 0 0 1 24 0z" fill="${c1}"/><rect x="36" y="24" width="12" height="3.2" rx="1.6" fill="${c1}"/><circle cx="32" cy="15.5" r="1.6" fill="${c2}"/>`:`<path d="M19.5 28a12.5 12.5 0 0 1 25 0v1h-25z" fill="${c1}"/><rect x="19" y="27.5" width="26" height="2.6" rx="1.3" fill="${c2}"/><g stroke="#cfd6d2" stroke-width="1.3"><line x1="22" y1="32" x2="42" y2="32"/><line x1="23" y1="35.5" x2="41" y2="35.5"/><line x1="32" y1="30" x2="32" y2="40"/></g>`}${p.r==='W'?`<circle cx="50" cy="50" r="8" fill="${c2}"/><path d="M46 48h8v6a4 4 0 0 1-8 0z" fill="#fff"/>`:''}</svg>`}
function perfLines(m,p){const fk=fmtKey(m),fl=fk==='test'?'Test':fk==='odi'?'ODI':m.t[0].pool==='intl'?'T20I':'T20',out=[];const f1=x=>x==null?'–':(+x).toFixed(1).replace(/\.0$/,''),n0=x=>x==null?'–':Math.round(x).toLocaleString('en-GB');
 const s=p.st;if(s){const b=s.bat||{},w=s.bowl||{};const a=[];if(b.runs!=null||b.avg!=null)a.push(`${n0(b.runs)} runs @ ${f1(b.avg)}${b.sr!=null?', SR '+f1(b.sr):''}`);if(w.wkts)a.push(`${n0(w.wkts)} wkts @ ${f1(w.avg)}${w.econ!=null?', econ '+f1(w.econ):''}`);if(a.length)out.push(`<b>${fl} career</b> ${esc(a.join(' · '))}`)}
 else out.push(`<span class="muted">Built-in ratings. Live career stats load on the conditions screen when web access is available.</span>`);
 const R0=REC.pl&&REC.pl[p.n];if(R0&&R0.m){const a=[`${R0.m} match${R0.m>1?'es':''}`];if(R0.i)a.push(`${R0.r} runs @ ${f1(R0.r/Math.max(1,R0.i-R0.no))}, HS ${R0.hs}${R0.hsno?'*':''}`);if(R0.w)a.push(`${R0.w} wkts`);out.push(`<b>In your games</b> ${esc(a.join(' · '))}`)}
 return out.join('<br>')}
function tourLine(m,p){const T=tourOf(m),fo=formOf(T,p.n);if(!fo)return `<b>This tournament</b> <span class="muted">No games yet, so ${esc(sn(p.n))} starts on normal confidence.</span>`;
 const R0=fo.R0,f1=x=>(+x).toFixed(1).replace(/\.0$/,''),a=[`${R0.m} m`];if(R0.i)a.push(`${R0.r} runs @ ${R0.i>R0.no?f1(R0.r/(R0.i-R0.no)):'–'}${!T.test&&R0.b?', SR '+Math.round(R0.r/R0.b*100):''}`);if(R0.bb)a.push(`${R0.w} wkts${!T.test?', econ '+f1(R0.rc/R0.bb*6):''}`);
 const cb=Math.round(fo.bat*14),cw=Math.round(fo.bowl*14),eff=[p.r!=='P'&&R0.i?`batting confidence ${cb>=0?'+':''}${cb}`:'',(p.r==='P'||p.r==='A')&&R0.bb?`bowling rhythm ${cw>=0?'+':''}${cw}`:''].filter(Boolean).join(', ');
 return `<b>This tournament</b> ${esc(a.join(' · '))} · last ${R0.rec.slice(0,3).length}: ${esc(fo.last.join(' · '))} · <span class="fit ${fo.cls}">${fo.lab}${eff?` (starts with ${eff})`:''}</span>`}
function squadFlow(ti,next){const m=S.m,t=m.t[ti],o=m.t[1-ti],sq=squadOf(t),TT=tourOf(m);if(!t.xi0)t.xi0=t.xi.map(p=>p.n);
 let sel=t.xi.map(p=>p.n),pickI=-1,foc=sel[0],cap=(sq.find(p=>p.c)||{}).n;const B=bestXI(m,ti),bestSet=new Set(B.xi);let note='';
 const by=n=>sq.find(p=>p.n===n);
 const draw=()=>{const bowl=sel.filter(n=>{const p=by(n);return p.r==='P'||p.r==='A'}).length,kp=sel.some(n=>by(n).r==='W'),capIn=sel.includes(cap);
  const warn=[bowl<5?`only ${bowl} bowlers (you need 5)`:'',kp?'':'no wicketkeeper',capIn?'':'no captain'].filter(Boolean).join(' · ');
  const {P}=condMods(m),fp=by(foc),fit=fp?fitOf(m,fp):0,isBest=sel.length===11&&B.xi.every(n=>sel.includes(n));
  ov(`<div class="sqm"><div class="sqh"><div><h2>${t.h===2?'Player 2: pick your XI':t.h===1&&m.t.some(x=>x.h===2)?'Player 1: pick your XI':'Pick your XI'}</h2><p class="muted">${esc(t.n)} v ${esc(o.n)} · ${esc(P.l)} · tap a player for their profile, the corner button to pick or drop</p></div>
   <div class="sqc"><b class="${sel.length===11?'ok':'bad'}">${sel.length}/11</b><span class="${warn?'bad':'muted'}">${warn||`${bowl} bowling options · keeper and captain sorted`}</span></div>
   <div class="sqb"><button class="btn ${isBest?'':'gold'}" id="sqbest" title="Best XI for this pitch, weather and opponent">${isBest?'✓ Best XI':'★ Best XI'}</button><button class="btn" id="sqre">Reset</button><button class="btn red" id="sqok" ${sel.length===11?'':'disabled'}>Lock in the XI</button></div></div>
   ${note?`<div class="sqnote">${note}</div>`:''}
   <div class="xi">${Array.from({length:11},(_,i)=>{const p=sel[i]?by(sel[i]):null;return p?`<button class="xs ${pickI===i?'sel':''}" data-x="${i}" title="${esc(p.n)}" aria-label="Batting at ${i+1}: ${esc(p.n)}">${avatar(p,t)}<i>${i+1}</i>${p.n===cap?'<i class="xc">C</i>':''}<span>${esc(sn(p.n))}</span></button>`:`<div class="xs empty"><i>${i+1}</i></div>`}).join('')}</div>
   <div class="sqg">${sq.map(p=>{const i=sel.indexOf(p.n),f=fitOf(m,p);return `<div class="pc ${i>=0?'on':''} ${p.n===foc?'foc':''}" data-f="${esc(p.n)}" role="button" tabindex="0" aria-label="${esc(p.n)} profile"><button class="tg" data-t="${esc(p.n)}" aria-pressed="${i>=0}" aria-label="${i>=0?'Drop':'Pick'} ${esc(p.n)}">${i>=0?i+1:'+'}</button>${p.n===cap?'<i class="cp">C</i>':''}<span class="av ${bestSet.has(p.n)?'best':''}">${avatar(p,t)}${(fo=>fo?`<i class="fmb ${fo.cls}" title="${fo.lab}">${fo.main>=.35?'🔥':fo.main>=.12?'▲':fo.main<=-.12?'▼':'•'}</i>`:'')(formOf(TT,p.n))}</span><b>${esc(sn(p.n))}</b><small class="spc">${esc(specOf(p))}</small>${TT?(fo=>`<small class="lst ${fo?fo.cls:''}">${fo?esc(fo.last.join(' · ')):'No games yet'}</small>`)(formOf(TT,p.n)):''}<span class="rt2"><em>BAT ${p.bat}</em>${p.r==='P'||p.r==='A'?`<em class="${f>=.08?'up':f<=-.04?'dn':''}">BOWL ${p.bowl}${f>=.08?' ▲':f<=-.04?' ▼':''}</em>`:''}</span></div>`}).join('')}</div>
   ${fp?`<div class="sqi"><span class="av ${bestSet.has(fp.n)?'best':''}">${avatar(fp,t)}</span><div class="sqid"><div><b>${esc(fp.n)}</b>${fp.n===cap?' <span class="tagc">Captain</span>':''}${bestSet.has(fp.n)?' <span class="tagb">In the best XI</span>':''}</div>
    <div class="muted">${roleL(fp)}${btype(fp)!=='none'&&fp.r!=='B'&&fp.r!=='W'?' · '+btype(fp):''} · <span class="hi">${esc(specOf(fp))}</span>${SPEC[fp.n]&&SPEC[fp.n].length>1?'<span class="also"> · also '+esc(SPEC[fp.n].slice(1).map(x=>x[1]).join(', '))+'</span>':''}</div>
    <div class="bars"><span>BAT</span><i style="--v:${fp.bat}%"></i><em>${fp.bat}</em><span>BOWL</span><i style="--v:${fp.bowl}%"></i><em>${fp.bowl}</em>${fp.r==='P'||fp.r==='A'?`<span class="fit ${fit>=.08?'up':fit<=-.04?'dn':''}">${fit>=.08?'Loves':fit<=-.04?'Not suited to':'Neutral on'} this ${esc(P.l.toLowerCase())} (${fit>=0?'+':''}${Math.round(fit*100)}%)</span>`:''}</div>
    ${TT?`<div class="pf tf">${tourLine(m,fp)}</div>`:''}<div class="pf">${perfLines(m,fp)}</div></div>
    <div class="sqia"><button class="btn" id="fpick">${sel.includes(fp.n)?'Drop':'Pick'}</button><button class="btn" id="fcap" ${sel.includes(fp.n)&&fp.n!==cap?'':'disabled'}>${fp.n===cap?'Captain':'Make captain'}</button></div></div>`:''}</div>`,true);
  const tog=n=>{if(sel.includes(n))sel=sel.filter(x=>x!==n);else if(sel.length<11)sel.push(n);pickI=-1;note=''};
  $('#md').querySelectorAll('[data-t]').forEach(b=>b.onclick=e=>{e.stopPropagation();foc=b.dataset.t;tog(b.dataset.t);draw()});
  $('#md').querySelectorAll('[data-f]').forEach(b=>{b.onclick=()=>{foc=b.dataset.f;draw()};b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();foc=b.dataset.f;draw()}}});
  $('#md').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const i=+b.dataset.x;foc=sel[i];if(pickI<0)pickI=i;else if(pickI===i)pickI=-1;else{[sel[pickI],sel[i]]=[sel[i],sel[pickI]];pickI=-1}draw()});
  const fpk=$('#fpick');if(fpk)fpk.onclick=()=>{tog(foc);draw()};
  const fc=$('#fcap');if(fc)fc.onclick=()=>{cap=foc;note='';draw()};
  $('#sqbest').onclick=()=>{sel=B.xi.slice();pickI=-1;if(!sel.includes(cap))cap=sel.slice().sort((a,b)=>valOf(m,by(b))-valOf(m,by(a)))[0];note=`<b>Best XI:</b> ${B.why.map(esc).join(' · ')}`;draw()};
  $('#sqre').onclick=()=>{sel=t.xi0.slice();cap=(sq.find(p=>p.c0)||sq.find(p=>p.c)||{}).n;pickI=-1;note='';draw()};
  $('#sqok').onclick=()=>{if(!sel.includes(cap))cap=sel.slice().sort((a,b)=>valOf(m,by(b))-valOf(m,by(a)))[0];setCap(t,cap);t.xi=sel.map(n=>by(n));if(TT){TT.sel=TT.sel||{};TT.sel[t.id]=sel.slice();TT.cap=TT.cap||{};TT.cap[t.id]=cap}next()}};
 sq.forEach(p=>{if(p.c0==null)p.c0=!!p.c});draw()}

function preMatch(){const m=S.m,hs=[0,1].filter(i=>m.t[i].h);
 const step=j=>j<hs.length?squadFlow(hs[j],()=>step(j+1)):tossFlow();
 condFlow(()=>{if(hs.length)aiBest(m);step(0)})}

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

export { POOLS, TESTN, COMPS, FMTS, TEST_OVERS, FOLLOW_ON, parseXI, findTeam, teamObj, AC, ac, tone, noise, SFX, BG, TR, E8, C5, TUNE, TLEN, tNote, tDrum, tTick, bgStart, bgStop, FAN, fanfare, crowdReact, cv, cx, parts, raf, burst, tick, cur, mkMatch, newInn, pitchReport, startInn, addC, maxOvers, eligible, aiBowler, aiBowler1, setBowler, cfLab, rhLab, cfCls, surv, CM, totals, aiDeclare, declare, advance, decideFO, finish, scoreStr, simToEnd, rr, newTour, nrr, standings, nextFx, recordFx, progress, addKO, onChamp, tname, fxMatch, aiBest, simFx, app, NAVH, setBack, goBack, go, render, STADIUM, HSTAD, DL, flab, DIE, resLabel, labelFace, scrHome, oldShow, homeTimer, RM, TI, TGI, tgl, bindTgl, ROT, spinN, faceT, scrQuick, tossFlow, pname, startMatch, busy, scrMatch, CI, CS, cb, upd, day, needBowlerThen, roll, bowlNow, autoDeliver, spaceAct, drsPrompt, CH4, CH6, OUTL, fx, autoTask, autoOver, simInn, innBreak, brk2, showResult, afterMatch, showCard, ov, closeOv, openConfirmLeave, scrComps, scrTSetup, scrHub, scrRecords, scrHow, SPIN, btype, VEN, HOME, PITCH, WXE, SZ, today, homeCode, defVenue, pitchKey, randCond, fmtKey, odds, statFace, rateFrom, SITE, SMP, SMPws, LC, lcGet, lcSet, ask, canStats, CTRY, omWeather, siteStats, safeUrl, srcLinks, liveWeather, liveStats, applyStats, condFlow, recPlayers, scrPlayers, playerCard, SHOTS, FIELDS, FQ, fq, inPP, fieldOK, aiField, aiField1, curField, fhLock, faceW, outP, shotOdds, DLV, FAIL, WRIST, SPEC, dlDef, execP, dlEff, effApply, distOf, LENS, SLENS, LINES, SPEEDS, EXPRESS, dlMenu, tyName, lenMenu, fixedLen, mph, deliver, ballEff, ballOdds, selOdds, aiDelivery, aiDelivery1, shotW, aiShot, aiShot1, FP, FSET, fieldSpots, drawField, anim, animBall, animHit, wagonOf, wxy, rcol, drawTrack, pitchMapSVG, wagonSVG, wagonSVGflat, overSummary, drsReplay, milestones, celQ, celOn, celebrate, nextCel, DIFF, DF, brainOf, lamWkt, evShot, smartShot, smartDelivery, smartBowler, smartField, fieldMsg, bndText, bowledText, PRON, pron, MOM, momentKind, momentSVG, rollDie, sayWait, dieTumble, FLV, resultCall, KLAB, showMoment, buildUp, CALLV, LEADV, pkNR, energize, hlText, hlr, unhl, POS, resolve, intro, liveLine, bowlBall, autoBall, RES, LRES, RETD, squadOf, recForm, tourOf, formOf, formFor, fmB, fmW, POWER, roleL, specOf, condMods, fitOf, valOf, avgTop, bestXI, setCap, avatar, perfLines, tourLine, squadFlow, preMatch, TTS, BV, bvLoad, bsay, isHot, spoken, say, hush };
