// Teams, starters and colours. Everything here is plain text: edit a name, a number or a colour and reload.
// Order matters: the first two play in Arcade (2-on-2), the first one plays 1-on-1.
// Colours checked 24 December 2026. Minnesota's and the Clippers' are close matches: no exact codes were published.
// Line-ups checked 23 December 2026. Each player: name, number, height in metres, [three-point, inside, defence] out of 99.
const T=(id,city,name,c1,c2,c3,...p)=>({id,city,name,c1,c2,c3,players:p.map(([n,num,h,s])=>({name:n,num,h,s}))});
export const TEAMS=[
T('GSW','Golden State','Warriors','#1d428a','#ffc72c','#ffffff',['Stephen Curry',30,1.88,[99,82,68]],['Draymond Green',23,1.98,[66,72,92]],['Brandin Podziemski',2,1.93,[82,74,74]],['Yaxel Lendeborg',1,2.06,[74,80,78]],['Al Horford',20,2.03,[78,70,82]]),
T('ATL','Atlanta','Hawks','#c8102e','#fdb927','#ffffff',['Jalen Johnson',1,2.03,[74,88,80]],['Dyson Daniels',5,2.01,[68,78,94]],['Nickeil Alexander-Walker',7,1.96,[84,76,82]],['Onyeka Okongwu',17,2.08,[70,84,82]],['Kingston Flemings',4,1.93,[76,80,74]]),
T('BOS','Boston','Celtics','#007a33','#ffffff','#ba9653',['Jayson Tatum',0,2.03,[88,90,82]],['Derrick White',9,1.93,[88,76,90]],['Paul George',13,2.03,[86,80,82]],['Payton Pritchard',11,1.85,[90,76,70]],['Neemias Queta',88,2.13,[40,84,82]]),
T('BKN','Brooklyn','Nets','#000000','#ffffff','#777d84',['Trey Murphy III',7,2.03,[91,82,76]],['Julius Randle',30,2.03,[74,86,70]],['Mikel Brown Jr.',0,1.93,[82,78,66]],['Danny Wolf',2,2.11,[74,76,72]],["Day'Ron Sharpe",20,2.08,[44,80,76]]),
T('CHA','Charlotte','Hornets','#00788c','#1d1160','#ffffff',['Kon Knueppel',7,1.98,[92,78,72]],['Brandon Miller',24,2.01,[86,82,76]],['Coby White',3,1.96,[87,80,66]],['Naz Reid',0,2.06,[84,82,76]],['Moussa Diabaté',14,2.08,[36,80,82]]),
T('CHI','Chicago','Bulls','#ce1141','#000000','#ffffff',['Josh Giddey',3,2.03,[78,80,72]],['Matas Buzelis',14,2.03,[78,84,78]],['Norman Powell',24,1.91,[90,82,70]],['Caleb Wilson',8,2.08,[66,84,80]],['Jalen Smith',25,2.03,[78,76,74]]),
T('CLE','Cleveland','Cavaliers','#860038','#fdbb30','#041e42',['Donovan Mitchell',45,1.91,[88,90,76]],['Evan Mobley',4,2.11,[74,88,95]],['James Harden',1,1.96,[86,82,64]],['Jarrett Allen',31,2.06,[34,88,86]],['Sam Merrill',5,1.93,[92,68,70]]),
T('DAL','Dallas','Mavericks','#00538c','#b8c4ca','#002b5e',['Cooper Flagg',32,2.06,[80,88,90]],['Kyrie Irving',11,1.88,[91,90,68]],['P.J. Washington',25,2.01,[80,80,82]],['Daniel Gafford',21,2.08,[30,86,82]],['Caleb Martin',16,1.96,[78,74,78]]),
T('DEN','Denver','Nuggets','#0e2240','#fec524','#8b2131',['Nikola Jokić',15,2.11,[86,95,76]],['Jamal Murray',27,1.93,[89,84,70]],['Cameron Johnson',23,2.03,[89,76,74]],['Christian Braun',0,1.98,[74,80,82]],['Rui Hachimura',8,2.03,[86,80,70]]),
T('DET','Detroit','Pistons','#1d42ba','#c8102e','#ffffff',['Cade Cunningham',2,1.98,[82,90,78]],['Ausar Thompson',9,1.98,[50,84,94]],['Jalen Duren',0,2.08,[34,92,80]],['Duncan Robinson',55,2.01,[92,64,62]],['John Collins',20,2.06,[80,82,72]]),
T('HOU','Houston','Rockets','#ce1141','#fdb927','#ffffff',['Kevin Durant',7,2.11,[92,90,78]],['Alperen Şengün',28,2.11,[66,91,76]],['Amen Thompson',1,2.01,[50,90,94]],['Jabari Smith Jr.',10,2.11,[82,78,82]],['Fred VanVleet',5,1.83,[84,68,80]]),
T('IND','Indiana','Pacers','#002d62','#fdbb30','#ffffff',['Pascal Siakam',43,2.03,[78,88,78]],['Tyrese Haliburton',0,1.96,[90,80,70]],['Andrew Nembhard',2,1.93,[78,78,84]],['Aaron Nesmith',23,1.96,[86,76,82]],['Ivica Zubac',40,2.13,[30,90,84]]),
T('LAC','Los Angeles','Clippers','#0c2340','#c8102e','#6cace4',['Darius Garland',10,1.85,[88,82,62]],['Brandon Ingram',7,2.03,[82,84,68]],['Aaron Gordon',32,2.03,[80,88,82]],['Max Strus',31,1.96,[86,70,74]],['Brook Lopez',11,2.16,[82,74,86]]),
T('LAL','Los Angeles','Lakers','#552583','#fdb927','#ffffff',['Luka Dončić',77,2.01,[88,92,66]],['Austin Reaves',15,1.96,[86,84,66]],['Walker Kessler',14,2.16,[38,86,92]],['Jake LaRavia',12,2.01,[78,74,76]],['Matisse Thybulle',4,1.96,[76,64,92]]),
T('MEM','Memphis','Grizzlies','#12173f','#5d76a9','#f5b112',['Zach Edey',14,2.24,[50,90,82]],['Cameron Boozer',27,2.06,[80,86,74]],['Cedric Coward',23,1.98,[82,80,78]],['Ty Jerome',2,1.96,[88,78,66]],['Jaylen Wells',0,2.01,[82,74,80]]),
T('MIA','Miami','Heat','#98002e','#f9a01b','#ffffff',['Giannis Antetokounmpo',7,2.11,[56,97,90]],['Bam Adebayo',13,2.06,[72,84,92]],['Klay Thompson',11,1.98,[91,68,70]],['Davion Mitchell',2,1.83,[76,74,88]],['Pelle Larsson',9,1.96,[80,76,76]]),
T('MIL','Milwaukee','Bucks','#00471b','#eee1c6','#ffffff',['Tyler Herro',11,1.96,[89,80,60]],['Myles Turner',3,2.11,[82,80,88]],['Jaime Jaquez Jr.',24,1.98,[70,84,74]],['Kyle Kuzma',18,2.06,[74,80,70]],['Brayden Burries',0,1.93,[80,80,74]]),
T('MIN','Minnesota','Timberwolves','#1d50a2','#2fa84f','#ffffff',['Anthony Edwards',5,1.93,[90,92,80]],['LaMelo Ball',1,2.01,[86,80,62]],['Rudy Gobert',27,2.16,[20,84,94]],['Jaden McDaniels',3,2.06,[80,78,92]],['Jonathan Kuminga',24,2.01,[72,86,72]]),
T('NOP','New Orleans','Pelicans','#0c2340','#c8102e','#85714d',['Zion Williamson',1,1.98,[46,95,66]],['Michael Porter Jr.',5,2.08,[91,80,66]],['Jalen Green',4,1.93,[82,86,62]],['Jeremiah Fears',0,1.91,[74,80,66]],['Yves Missi',21,2.11,[20,82,82]]),
T('NYK','New York','Knicks','#006bb6','#f58426','#ffffff',['Jalen Brunson',11,1.88,[88,90,62]],['Karl-Anthony Towns',32,2.13,[90,88,70]],['OG Anunoby',8,2.01,[84,78,92]],['Mikal Bridges',25,1.98,[82,78,86]],['Josh Hart',3,1.96,[78,80,82]]),
T('OKC','Oklahoma City','Thunder','#007ac1','#ef3b24','#fdbb30',['Shai Gilgeous-Alexander',2,1.98,[84,96,86]],['Chet Holmgren',6,2.16,[82,84,95]],['Jalen Williams',8,1.96,[80,88,86]],['Jared McCain',3,1.88,[88,74,66]],['Alex Caruso',9,1.96,[80,68,95]]),
T('ORL','Orlando','Magic','#0077c0','#c4ced4','#000000',['Paolo Banchero',5,2.08,[74,90,76]],['Desmond Bane',3,1.96,[90,80,76]],['Franz Wagner',22,2.08,[76,87,82]],['Jalen Suggs',4,1.96,[78,76,92]],['Wendell Carter Jr.',34,2.08,[72,80,80]]),
T('PHI','Philadelphia','76ers','#006bb6','#ed174c','#ffffff',['Tyrese Maxey',0,1.88,[90,89,70]],['LeBron James',23,2.06,[82,90,74]],['Jaylen Brown',7,1.98,[80,90,82]],['Joel Embiid',21,2.13,[78,92,80]],['VJ Edgecombe',77,1.93,[82,82,82]]),
T('PHX','Phoenix','Suns','#1d1160','#e56020','#ffffff',['Devin Booker',15,1.96,[87,88,68]],['Dillon Brooks',3,1.98,[80,74,88]],['Dejounte Murray',4,1.96,[76,80,80]],['Miles Bridges',22,2.01,[78,84,70]],['Khaman Maluach',10,2.16,[40,82,84]]),
T('POR','Portland','Trail Blazers','#e03a3e','#000000','#ffffff',['Damian Lillard',0,1.88,[93,84,58]],['Deni Avdija',8,2.03,[82,88,78]],['Ja Morant',1,1.88,[72,90,62]],['Toumani Camara',33,2.01,[80,76,92]],['Donovan Clingan',23,2.18,[44,84,90]]),
T('SAC','Sacramento','Kings','#5a2d81','#63727a','#ffffff',['Domantas Sabonis',11,2.08,[72,90,70]],['Zach LaVine',8,1.96,[90,84,60]],['Darius Acuff Jr.',5,1.91,[82,82,64]],['Keegan Murray',13,2.03,[82,76,84]],["De'Andre Hunter",15,2.01,[82,78,76]]),
T('SAS','San Antonio','Spurs','#000000','#c4ced4','#ffffff',['Victor Wembanyama',1,2.24,[82,93,99]],["De'Aaron Fox",4,1.91,[80,88,76]],['Stephon Castle',5,1.98,[70,84,88]],['Dylan Harper',2,1.96,[76,86,76]],['Devin Vassell',24,1.96,[88,78,78]]),
T('TOR','Toronto','Raptors','#ce1141','#000000','#ffffff',['Scottie Barnes',4,2.03,[72,87,90]],['Kawhi Leonard',2,2.01,[89,88,86]],['RJ Barrett',9,1.98,[78,85,70]],['Immanuel Quickley',5,1.88,[88,76,70]],['Jakob Poeltl',19,2.13,[20,84,80]]),
T('UTA','Utah','Jazz','#4e008e','#79a3dc','#ffffff',['Lauri Markkanen',23,2.16,[90,88,70]],['Keyonte George',3,1.93,[86,82,62]],['Darryn Peterson',22,1.98,[86,86,74]],['Jaren Jackson Jr.',20,2.08,[82,84,92]],['Jusuf Nurkić',30,2.11,[60,80,76]]),
T('WAS','Washington','Wizards','#002b5c','#e31837','#c4ced4',['Trae Young',3,1.88,[88,84,54]],['Anthony Davis',23,2.08,[70,91,92]],['AJ Dybantsa',4,2.06,[80,88,78]],['Alex Sarr',20,2.13,[74,82,90]],['Kyshawn George',18,2.03,[82,76,76]]),
];
// Home jerseys. A team not listed here wears its first colour with its second as trim. Away jerseys are white for everyone.
// Those are lettered in the second colour too.
// [jersey, trim, thin stripe, lettering, lettering outline]
export const KITS={
BKN:['#000000','#ffffff','#777d84','#ffffff','#000000'],
BOS:['#007a33','#ffffff','#ffffff','#ffffff','#007a33'],
CHA:['#00788c','#1d1160','#ffffff','#ffffff','#1d1160'],
CHI:['#ce1141','#000000','#ffffff','#000000','#ffffff'],
DET:['#1d42ba','#c8102e','#ffffff','#ffffff','#c8102e'],
LAC:['#0c2340','#c8102e','#6cace4','#ffffff','#c8102e'],
LAL:['#fdb927','#552583','#ffffff','#552583','#ffffff'],
MEM:['#12173f','#5d76a9','#f5b112','#ffffff','#5d76a9'],
MIA:['#000000','#98002e','#f9a01b','#ffffff','#98002e'],
MIN:['#1d50a2','#2fa84f','#ffffff','#ffffff','#2fa84f'],
NOP:['#0c2340','#c8102e','#85714d','#ffffff','#c8102e'],
OKC:['#007ac1','#ef3b24','#fdbb30','#ffffff','#ef3b24'],
PHI:['#006bb6','#ed174c','#ffffff','#ffffff','#ed174c'],
PHX:['#1d1160','#e56020','#ffffff','#ffffff','#e56020'],
POR:['#000000','#e03a3e','#ffffff','#ffffff','#e03a3e'],
SAC:['#000000','#5a2d81','#63727a','#ffffff','#5a2d81'],
TOR:['#ce1141','#000000','#ffffff','#ffffff','#000000'],
WAS:['#e31837','#002b5c','#ffffff','#ffffff','#002b5c'],
};
// The official team logos, for everyone who plays. To change one, replace its file in the logos folder.
// If a file is missing or fails to load, the logo drawn in logos.js is used instead.
export const PICTURES=Object.fromEntries(TEAMS.map(t=>[t.id,`logos/${t.id}.webp`]));
export const team=id=>TEAMS.find(t=>t.id===id)||TEAMS[0];
export const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
