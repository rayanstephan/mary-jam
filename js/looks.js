// What each player looks like: broad features only, so they stay game characters and not copies of real faces. Plain text: edit and reload.
// skin: 0 palest to 10 darkest. lb: about their listed weight in pounds (heights are in teams.js).
// hair: bald buzz fade curls afro hightop twists locs cornrows short side messy long. hs: how much of it (1 is usual). rec: receding, 0 to 1.
//   tail: braids at the back, 0 to 1. up: locs tied up. col: black dark brown light blond red grey (bcol for a beard of another colour).
// beard: none stubble moustache goatee short full big. bs: how much of it.
// face: long wide jaw chin nose (length) nosew (width) lips brow cheeks eyes ears fore mouth, each about -1 to 1; age 0 to 1.
// on: band, sleeveL, sleeveR, legs, glasses (each a colour); ink: tattooed arms, 0 to 2.
export const LOOKS={
// Golden State
'Stephen Curry':{lb:185,skin:3.6,hair:'fade',beard:'short',col:'dark',face:{long:.2,jaw:-.5,nose:.1,nosew:-.4,eyes:.2,lips:-.1,ears:.2},on:{ink:.5}},
'Draymond Green':{lb:230,skin:7.6,hair:'fade',beard:'full',hs:1.2,face:{wide:.4,jaw:.4,nosew:.5,lips:.4,brow:.3}},
'Brandin Podziemski':{lb:205,skin:1.8,hair:'messy',beard:'stubble',col:'brown',face:{nose:.2,jaw:-.1},hs:.8},
'Yaxel Lendeborg':{lb:240,skin:4.8,hair:'curls',beard:'goatee',hs:1.5,face:{long:.3,jaw:-.2,eyes:.2},on:{ink:1}},
'Al Horford':{lb:240,skin:6,hair:'buzz',beard:'none',face:{long:.4,jaw:.4,nosew:.2,ears:.5,age:.6}},
// Atlanta
'Jalen Johnson':{lb:219,skin:4.4,hair:'afro',beard:'none',hs:.75,face:{long:.4,jaw:-.2,nosew:.2,lips:.3}},
'Dyson Daniels':{lb:200,skin:4.6,hair:'curls',beard:'none',hs:1.7,col:'brown',face:{long:.1,cheeks:.4,lips:.4,jaw:.1}},
'Nickeil Alexander-Walker':{lb:205,skin:6.2,hair:'cornrows',beard:'full',face:{long:.2,cheeks:.2},on:{ink:1}},
'Onyeka Okongwu':{lb:240,skin:8.4,hair:'twists',beard:'none',face:{nosew:.3,lips:.3,wide:.1},on:{ink:.6}},
'Kingston Flemings':{lb:185,skin:6.6,hair:'twists',beard:'none',face:{jaw:-.2}},
// Boston
'Jayson Tatum':{lb:210,skin:5.4,hair:'fade',beard:'full',hs:1.3,face:{long:.3,jaw:-.1,nosew:.2,eyes:-.2},on:{ink:1,sleeveL:'#111111'}},
'Derrick White':{lb:190,skin:4.8,hair:'bald',beard:'full',face:{ears:.3,cheeks:.1}},
'Paul George':{lb:220,skin:6,hair:'curls',beard:'full',hs:.9,face:{long:.3,nosew:.1},on:{ink:1}},
'Payton Pritchard':{lb:195,skin:1.8,hair:'buzz',beard:'none',col:'brown',face:{jaw:.3,brow:.3,nose:.2}},
'Neemias Queta':{lb:248,skin:8.4,hair:'curls',beard:'full',hs:1.5,face:{wide:.4,nosew:.5,cheeks:.3},on:{band:'#f4f4f4'}},
// Brooklyn
'Trey Murphy III':{lb:206,skin:6.6,hair:'curls',beard:'goatee',face:{long:.4}},
'Julius Randle':{lb:250,skin:8.2,hair:'hightop',beard:'short',hs:.6,face:{wide:.4,jaw:.4,nosew:.4,lips:.3},on:{ink:.6}},
'Mikel Brown Jr.':{lb:190,skin:6.4,hair:'twists',beard:'none',face:{jaw:-.3}},
'Danny Wolf':{lb:250,skin:.8,hair:'messy',beard:'none',col:'blond',face:{long:.4,nose:.4}},
"Day'Ron Sharpe":{lb:265,skin:7.8,hair:'locs',beard:'none',face:{wide:.6,nosew:.5,lips:.5,cheeks:.2,age:-.4},on:{band:'#111111'}},
// Charlotte
'Kon Knueppel':{lb:219,skin:1,hair:'short',beard:'none',col:'light',face:{jaw:.4,wide:.3,age:-.2}},
'Brandon Miller':{lb:200,skin:7,hair:'curls',beard:'goatee',face:{long:.5,jaw:-.3,nosew:.1},on:{ink:.6}},
'Coby White':{lb:195,skin:6.2,hair:'curls',beard:'full',hs:1.5,face:{nosew:.4,lips:.3,jaw:.1}},
'Naz Reid':{lb:264,skin:7,hair:'locs',beard:'full',hs:.8,face:{wide:.2,nosew:.3,eyes:-.2},on:{ink:1.4}},
'Moussa Diabaté':{lb:210,skin:8.8,hair:'twists',beard:'none',hs:.7,face:{long:.4,jaw:-.2,cheeks:.3}},
// Chicago
'Josh Giddey':{lb:216,skin:1.8,hair:'long',beard:'none',col:'dark',face:{long:.3,jaw:.2,brow:.2,nose:.2}},
'Matas Buzelis':{lb:209,skin:1.4,hair:'long',beard:'none',col:'blond',hs:.85,face:{long:.4,nose:.3,jaw:-.1}},
'Norman Powell':{lb:215,skin:5.8,hair:'fade',beard:'short',face:{wide:.1,cheeks:.3,nosew:.2}},
'Caleb Wilson':{lb:215,skin:7,hair:'curls',beard:'none',face:{long:.3,age:-.3}},
'Jalen Smith':{lb:215,skin:8.6,hair:'curls',beard:'none',face:{long:.2,lips:.4,nosew:.3},on:{glasses:'#111111'}},
// Cleveland
'Donovan Mitchell':{lb:215,skin:7,hair:'twists',beard:'full',hs:1.2,face:{nosew:.3,wide:.1},on:{ink:.4}},
'Evan Mobley':{lb:215,skin:6.8,hair:'curls',beard:'short',hs:.8,face:{long:.3,jaw:-.2,nosew:.3}},
'James Harden':{lb:220,skin:7,hair:'hightop',beard:'big',hs:.8,face:{wide:.2,nosew:.3,eyes:.1},on:{band:'#111111'}},
'Jarrett Allen':{lb:243,skin:6.6,hair:'afro',beard:'short',hs:1.6,face:{long:.3,jaw:-.2,cheeks:.3},on:{band:'#f4f4f4'}},
'Sam Merrill':{lb:205,skin:1.4,hair:'short',beard:'none',col:'brown',face:{nose:.3,long:.2}},
// Dallas
'Cooper Flagg':{lb:205,skin:1.2,hair:'side',beard:'none',col:'light',face:{long:.2,jaw:.1,brow:.3,age:-.4}},
'Kyrie Irving':{lb:195,skin:6.2,hair:'afro',beard:'full',hs:.65,face:{nosew:.3,cheeks:.3,wide:.1},on:{ink:1.4,band:'#111111'}},
'P.J. Washington':{lb:230,skin:5.4,hair:'curls',beard:'goatee',face:{wide:.3,lips:.3,jaw:.1},on:{ink:1.8}},
'Daniel Gafford':{lb:265,skin:5.6,hair:'curls',beard:'goatee',hs:.8,face:{long:.5,nose:.2,jaw:-.2},on:{ink:.6}},
'Caleb Martin':{lb:205,skin:4.8,hair:'cornrows',beard:'full',face:{nosew:.1,wide:.1},on:{ink:1}},
// Denver
'Nikola Jokić':{lb:284,skin:1.4,hair:'short',beard:'stubble',col:'brown',hs:.7,face:{long:.3,wide:.3,jaw:.3,nose:.4,nosew:.1,eyes:-.2,cheeks:-.3}},
'Jamal Murray':{lb:215,skin:5.6,hair:'curls',beard:'goatee',hs:1.5,face:{jaw:-.1,nosew:.3,brow:.1},on:{ink:1}},
'Cameron Johnson':{lb:210,skin:4.2,hair:'afro',beard:'short',hs:.9,col:'brown',face:{long:.3,jaw:.1}},
'Christian Braun':{lb:220,skin:1.4,hair:'short',beard:'none',col:'brown',face:{jaw:.3,nose:.2}},
'Rui Hachimura':{lb:230,skin:6.2,hair:'curls',beard:'goatee',hs:.9,face:{wide:.3,cheeks:.5,jaw:.2,nosew:.3}},
// Detroit
'Cade Cunningham':{lb:220,skin:5.6,hair:'afro',beard:'full',hs:.75,face:{wide:.1,nosew:.2,lips:.2},on:{ink:.6}},
'Ausar Thompson':{lb:205,skin:7.2,hair:'cornrows',beard:'none',tail:.5,face:{wide:.2,cheeks:.4,nosew:.3,lips:.2}},
'Jalen Duren':{lb:250,skin:7.8,hair:'fade',beard:'goatee',face:{long:.3,jaw:.3,nosew:.4,lips:.4}},
'Duncan Robinson':{lb:215,skin:.9,hair:'short',beard:'none',col:'brown',face:{long:.4,jaw:.1,nose:.3,eyes:-.2}},
'John Collins':{lb:226,skin:7.2,hair:'curls',beard:'goatee',hs:1.2,face:{long:.4,cheeks:.3,ears:.2}},
// Houston
'Kevin Durant':{lb:240,skin:8.2,hair:'buzz',beard:'goatee',hs:1.3,face:{long:.6,jaw:-.2,nosew:.4,lips:.4,chin:.2,age:.4},on:{ink:.5}},
'Alperen Şengün':{lb:243,skin:2.2,hair:'messy',beard:'short',col:'dark',hs:.9,face:{long:.3,brow:.3,nose:.3}},
'Amen Thompson':{lb:200,skin:7.2,hair:'afro',beard:'none',hs:.85,face:{wide:.2,cheeks:.4,nosew:.3,lips:.2}},
'Jabari Smith Jr.':{lb:220,skin:7,hair:'fade',beard:'none',face:{long:.3,jaw:-.1,ears:.3,lips:.3,age:-.2}},
'Fred VanVleet':{lb:197,skin:5.2,hair:'fade',beard:'full',hs:1.2,face:{wide:.3,nosew:.2,jaw:.2}},
// Indiana
'Pascal Siakam':{lb:245,skin:9,hair:'curls',beard:'goatee',hs:.8,face:{long:.4,cheeks:.5,nosew:.3,lips:.3},on:{band:'#f4f4f4'}},
'Tyrese Haliburton':{lb:185,skin:5.6,hair:'curls',beard:'goatee',face:{long:.3,jaw:-.3,nose:.2}},
'Andrew Nembhard':{lb:191,skin:5.4,hair:'curls',beard:'goatee',hs:1.7,face:{long:.2,jaw:-.2}},
'Aaron Nesmith':{lb:215,skin:8,hair:'twists',beard:'goatee',hs:1.2,face:{lips:.3,nosew:.3}},
'Ivica Zubac':{lb:240,skin:1.6,hair:'buzz',beard:'short',col:'dark',hs:1.3,face:{long:.4,jaw:.3,nose:.3,brow:.3,ears:.2}},
// LA Clippers
'Darius Garland':{lb:192,skin:7,hair:'locs',beard:'full',hs:.8,face:{jaw:-.2,nosew:.2}},
'Brandon Ingram':{lb:190,skin:6.8,hair:'cornrows',beard:'full',tail:.4,face:{long:.5,jaw:-.3,eyes:-.2},on:{band:'#f4f4f4',ink:1.6}},
'Aaron Gordon':{lb:235,skin:4.8,hair:'buzz',beard:'none',hs:1.4,face:{wide:.3,jaw:.4,nosew:.2},on:{band:'#111111',sleeveL:'#111111'}},
'Max Strus':{lb:215,skin:2,hair:'short',beard:'short',col:'dark',hs:1.4,face:{long:.3,nose:.4,brow:.2}},
'Brook Lopez':{lb:282,skin:4,hair:'curls',beard:'none',hs:.7,face:{long:.4,jaw:.5,brow:.6,nosew:.2,age:.5}},
// LA Lakers
'Luka Dončić':{lb:230,skin:1.7,hair:'short',beard:'stubble',col:'brown',hs:1.3,face:{wide:.4,jaw:.1,cheeks:-.3,nose:.1,age:-.1},on:{ink:.4}},
'Austin Reaves':{lb:197,skin:1.2,hair:'side',beard:'none',col:'brown',hs:1.2,face:{long:.3,jaw:-.2,nose:.2}},
'Walker Kessler':{lb:245,skin:1.4,hair:'messy',beard:'none',col:'brown',hs:.8,face:{long:.3,nose:.3,jaw:.2}},
'Jake LaRavia':{lb:227,skin:1.4,hair:'messy',beard:'none',col:'dark',face:{long:.4,jaw:.2}},
'Matisse Thybulle':{lb:200,skin:5.6,hair:'curls',beard:'none',hs:1.3,face:{wide:.1,cheeks:.3,jaw:.2,ears:.2}},
// Memphis
'Zach Edey':{lb:305,skin:2,hair:'short',beard:'none',col:'black',hs:1.2,face:{wide:.4,long:.4,jaw:.4,cheeks:.4,eyes:-.4}},
'Cameron Boozer':{lb:250,skin:5,hair:'afro',beard:'short',hs:.8,face:{wide:.2,jaw:.4,brow:.3}},
'Cedric Coward':{lb:206,skin:7,hair:'curls',beard:'goatee',face:{long:.3}},
'Ty Jerome':{lb:195,skin:2,hair:'short',beard:'short',col:'dark',hs:1,face:{long:.4,nose:.4}},
'Jaylen Wells':{lb:206,skin:6,hair:'afro',beard:'none',hs:1,face:{wide:.1,cheeks:.4,age:-.2}},
// Miami
'Giannis Antetokounmpo':{lb:243,skin:7,hair:'hightop',beard:'short',hs:.9,face:{long:.5,cheeks:.4,nosew:.4,lips:.3,jaw:.2}},
'Bam Adebayo':{lb:255,skin:7.4,hair:'fade',beard:'goatee',hs:1,face:{long:.5,cheeks:.4,nose:.2,jaw:.1}},
'Klay Thompson':{lb:220,skin:4.4,hair:'fade',beard:'goatee',hs:1.3,face:{long:.3,jaw:.3,nose:.1,brow:.2,age:.3},on:{band:'#111111'}},
'Davion Mitchell':{lb:202,skin:7.4,hair:'twists',beard:'goatee',hs:1.4,face:{wide:.3,nosew:.4,lips:.3}},
'Pelle Larsson':{lb:215,skin:1.4,hair:'messy',beard:'none',col:'light',hs:1,face:{long:.2,nose:.4,jaw:.1}},
// Milwaukee
'Tyler Herro':{lb:195,skin:1.4,hair:'short',beard:'stubble',col:'brown',hs:1.2,face:{long:.4,nose:.4,jaw:-.2},on:{ink:1.2}},
'Myles Turner':{lb:250,skin:8.2,hair:'locs',beard:'goatee',hs:.6,face:{long:.2,nosew:.3,lips:.4},on:{band:'#1d2a4a'}},
'Jaime Jaquez Jr.':{lb:225,skin:2.8,hair:'long',beard:'goatee',col:'black',hs:.8,face:{long:.5,jaw:-.4,nose:.2},on:{band:'#f4f4f4'}},
'Kyle Kuzma':{lb:221,skin:4.6,hair:'fade',beard:'none',hs:1,face:{long:.3,jaw:-.1,nosew:.2},on:{ink:1.8,sleeveL:'#f4f4f4'}},
'Brayden Burries':{lb:205,skin:5,hair:'afro',beard:'none',hs:.9,face:{jaw:.1,nosew:.2,age:-.3}},
// Minnesota
'Anthony Edwards':{lb:225,skin:7.8,hair:'fade',beard:'goatee',hs:1.2,face:{wide:.4,nosew:.5,cheeks:.3,lips:.3}},
'LaMelo Ball':{lb:180,skin:5.2,hair:'twists',beard:'goatee',hs:2,col:'brown',face:{long:.4,jaw:-.4,nose:.2},on:{ink:1.8}},
'Rudy Gobert':{lb:258,skin:5,hair:'curls',beard:'full',hs:.7,face:{long:.4,nose:.3,jaw:.1}},
'Jaden McDaniels':{lb:185,skin:7.6,hair:'afro',beard:'none',hs:.7,face:{long:.4,jaw:-.2,lips:.3}},
'Jonathan Kuminga':{lb:225,skin:7.8,hair:'twists',beard:'none',hs:1.3,face:{cheeks:.3,nosew:.3,lips:.3},on:{sleeveL:'#111111'}},
// New Orleans
'Zion Williamson':{lb:284,skin:8.2,hair:'hightop',beard:'short',hs:.8,face:{wide:.7,nosew:.6,cheeks:.2,lips:.4}},
'Michael Porter Jr.':{lb:218,skin:3.8,hair:'fade',beard:'none',hs:1.2,face:{long:.4,jaw:.1,nose:.2,brow:.3}},
'Jalen Green':{lb:186,skin:6.4,hair:'cornrows',beard:'none',tail:1,face:{long:.3,jaw:-.2,cheeks:.2},on:{ink:1}},
'Jeremiah Fears':{lb:190,skin:5.8,hair:'curls',beard:'none',hs:.8,face:{jaw:-.2,ears:.4,age:-.4}},
'Yves Missi':{lb:235,skin:8.6,hair:'curls',beard:'none',hs:1.4,face:{wide:.2,nosew:.4,lips:.3,ears:.2}},
// New York
'Jalen Brunson':{lb:190,skin:5.8,hair:'locs',beard:'full',hs:.9,face:{wide:.3,nosew:.2,ears:.2}},
'Karl-Anthony Towns':{lb:248,skin:6,hair:'curls',beard:'full',hs:1.4,face:{long:.2,nosew:.3,lips:.2},on:{ink:.6}},
'OG Anunoby':{lb:240,skin:8.4,hair:'twists',beard:'none',hs:1.3,face:{wide:.2,jaw:.2,nosew:.3,lips:.3}},
'Mikal Bridges':{lb:209,skin:7,hair:'buzz',beard:'full',hs:1.4,face:{long:.3,ears:.2}},
'Josh Hart':{lb:215,skin:5.6,hair:'cornrows',beard:'short',tail:0,face:{wide:.1,nosew:.2,ears:.4},on:{band:'#f4f4f4'}},
// Oklahoma City
'Shai Gilgeous-Alexander':{lb:195,skin:7.2,hair:'cornrows',beard:'goatee',tail:.8,face:{long:.4,cheeks:.5,lips:.4,nosew:.3,ears:.3},on:{band:'#111111',ink:.6}},
'Chet Holmgren':{lb:208,skin:1.6,hair:'short',beard:'stubble',col:'dark',hs:1.8,face:{long:.6,jaw:-.3,nose:.4,wide:-.3}},
'Jalen Williams':{lb:211,skin:7.8,hair:'cornrows',beard:'short',tail:.3,face:{long:.3,nosew:.3,lips:.3}},
'Jared McCain':{lb:200,skin:5,hair:'afro',beard:'stubble',hs:.9,face:{cheeks:.3,jaw:-.1,ears:.2}},
'Alex Caruso':{lb:186,skin:1.4,hair:'bald',beard:'short',col:'light',face:{long:.4,nose:.4,jaw:.1,age:.5},on:{band:'#111111'}},
// Orlando
'Paolo Banchero':{lb:250,skin:5.6,hair:'curls',beard:'goatee',hs:.8,face:{long:.2,jaw:.2,nosew:.3,lips:.3},on:{ink:1}},
'Desmond Bane':{lb:225,skin:5.6,hair:'fade',beard:'goatee',hs:.8,rec:.5,face:{wide:.2,cheeks:.4,ears:.3}},
'Franz Wagner':{lb:220,skin:1.4,hair:'messy',beard:'none',col:'brown',hs:1.1,face:{long:.2,jaw:.1,nose:.3}},
'Jalen Suggs':{lb:205,skin:4.8,hair:'bald',beard:'goatee',face:{long:.3,nose:.2,ears:.2},on:{ink:.6}},
'Wendell Carter Jr.':{lb:270,skin:7,hair:'hightop',beard:'short',hs:1.3,col:'brown',face:{wide:.2,nosew:.3,lips:.3,brow:.2}},
// Philadelphia
'Tyrese Maxey':{lb:200,skin:7,hair:'cornrows',beard:'goatee',tail:.4,face:{long:.2,eyes:.4,jaw:-.2,ears:.2}},
'LeBron James':{lb:250,skin:6.8,hair:'buzz',beard:'full',hs:1.2,bs:1.3,rec:.7,face:{wide:.3,jaw:.4,brow:.4,nosew:.4,lips:.2,age:.6},on:{ink:1.4,sleeveR:'#111111'}},
'Jaylen Brown':{lb:223,skin:7.4,hair:'cornrows',beard:'full',tail:.3,rec:.4,face:{long:.3,jaw:.3,nosew:.2}},
'Joel Embiid':{lb:280,skin:8.6,hair:'afro',beard:'full',hs:.6,face:{wide:.3,nosew:.5,lips:.4,ears:.2},on:{legs:'#111111'}},
'VJ Edgecombe':{lb:193,skin:8.2,hair:'curls',beard:'none',hs:.9,face:{long:.2,jaw:-.2,lips:.3,age:-.3}},
// Phoenix
'Devin Booker':{lb:206,skin:3.8,hair:'curls',beard:'short',hs:.9,face:{long:.2,nosew:.1,jaw:.1},on:{ink:1,band:'#f4f4f4'}},
'Dillon Brooks':{lb:225,skin:4.4,hair:'cornrows',beard:'goatee',tail:0,face:{wide:.2,jaw:.3,brow:.3}},
'Dejounte Murray':{lb:180,skin:6.4,hair:'fade',beard:'goatee',hs:1.1,face:{long:.3,nose:.1,cheeks:.2},on:{ink:1.8}},
'Miles Bridges':{lb:225,skin:6,hair:'fade',beard:'full',hs:1,face:{wide:.4,nosew:.4},on:{ink:1.2}},
'Khaman Maluach':{lb:250,skin:10,hair:'buzz',beard:'none',hs:1.3,face:{long:.4,cheeks:.4,nosew:.3,ears:.2,age:-.2}},
// Portland
'Damian Lillard':{lb:195,skin:6.6,hair:'fade',beard:'goatee',hs:.8,face:{long:.2,nosew:.2,jaw:.1},on:{ink:2}},
'Deni Avdija':{lb:210,skin:2.2,hair:'messy',beard:'short',col:'dark',hs:1.1,face:{long:.4,nose:.4,brow:.2},on:{band:'#f4f4f4'}},
'Ja Morant':{lb:174,skin:6.6,hair:'locs',beard:'goatee',hs:1.2,up:1,face:{long:.3,jaw:-.3,cheeks:.2},on:{ink:1.6}},
'Toumani Camara':{lb:229,skin:5.2,hair:'afro',beard:'short',hs:1.1,face:{long:.3,jaw:-.2,ears:.2}},
'Donovan Clingan':{lb:280,skin:1,hair:'messy',beard:'none',col:'dark',hs:.6,face:{wide:.4,jaw:.4,ears:.4}},
// Sacramento
'Domantas Sabonis':{lb:240,skin:1.6,hair:'side',beard:'full',col:'light',hs:1.2,bcol:'brown',face:{long:.4,nose:.3,brow:.2}},
'Zach LaVine':{lb:200,skin:4,hair:'fade',beard:'full',hs:.8,face:{jaw:.3,wide:.1},on:{ink:.8}},
'Darius Acuff Jr.':{lb:190,skin:5,hair:'cornrows',beard:'goatee',tail:.3,face:{wide:.2,jaw:.1,age:-.3}},
'Keegan Murray':{lb:225,skin:4.6,hair:'fade',beard:'none',hs:1.2,face:{long:.2,ears:.4,nosew:.2}},
"De'Andre Hunter":{lb:221,skin:8.2,hair:'hightop',beard:'none',hs:1.1,face:{long:.4,jaw:-.1,cheeks:.3,lips:.4}},
// San Antonio
'Victor Wembanyama':{lb:235,skin:5,hair:'curls',beard:'goatee',hs:1.5,face:{long:.5,jaw:-.1,brow:.3,nosew:.2,wide:-.1}},
"De'Aaron Fox":{lb:185,skin:7.2,hair:'fade',beard:'goatee',hs:1,face:{long:.4,jaw:-.3,cheeks:.2}},
'Stephon Castle':{lb:215,skin:6.8,hair:'locs',beard:'goatee',hs:1.2,up:1,face:{long:.2,cheeks:.2},on:{band:'#111111'}},
'Dylan Harper':{lb:215,skin:6.8,hair:'afro',beard:'goatee',hs:.8,face:{long:.2,brow:.2}},
'Devin Vassell':{lb:200,skin:6.2,hair:'locs',beard:'goatee',hs:.9,face:{long:.4,jaw:-.2},on:{ink:1.4}},
// Toronto
'Scottie Barnes':{lb:237,skin:6.2,hair:'twists',beard:'none',hs:1.6,face:{wide:.2,nosew:.4,cheeks:.3,ears:.2}},
'Kawhi Leonard':{lb:225,skin:7,hair:'cornrows',beard:'short',tail:.4,face:{long:.4,jaw:.4,cheeks:.3,nosew:.3},on:{sleeveR:'#111111'}},
'RJ Barrett':{lb:214,skin:7.4,hair:'fade',beard:'none',hs:1.4,face:{long:.3,lips:.3,ears:.2}},
'Immanuel Quickley':{lb:190,skin:8,hair:'locs',beard:'goatee',hs:.6,face:{jaw:-.1,cheeks:.2},on:{band:'#111111'}},
'Jakob Poeltl':{lb:245,skin:1.2,hair:'short',beard:'stubble',col:'light',hs:1.2,face:{long:.4,nose:.4,jaw:.2}},
// Utah
'Lauri Markkanen':{lb:240,skin:1.2,hair:'short',beard:'none',col:'light',hs:1.6,face:{long:.5,jaw:.3,brow:.4,nose:.2,ears:.2}},
'Keyonte George':{lb:185,skin:5,hair:'cornrows',beard:'none',tail:.2,col:'brown',face:{nosew:.3,lips:.2,jaw:.1}},
'Darryn Peterson':{lb:200,skin:6.6,hair:'locs',beard:'full',hs:.7,face:{long:.3}},
'Jaren Jackson Jr.':{lb:242,skin:8.2,hair:'twists',beard:'goatee',hs:1,face:{long:.2,nosew:.3,ears:.3}},
'Jusuf Nurkić':{lb:290,skin:1.8,hair:'side',beard:'full',col:'dark',hs:1,bs:1.4,face:{wide:.3,jaw:.4,nose:.5,brow:.4}},
// Washington
'Trae Young':{lb:164,skin:4,hair:'curls',beard:'full',col:'dark',hs:1,rec:.4,face:{long:.2,nose:.2,jaw:-.2},on:{ink:.4}},
'Anthony Davis':{lb:253,skin:7,hair:'curls',beard:'full',hs:.8,mono:1,face:{long:.4,nosew:.3,lips:.3,brow:.3},on:{band:'#f4f4f4'}},
'AJ Dybantsa':{lb:210,skin:8.2,hair:'twists',beard:'none',hs:1.4,face:{long:.3,jaw:-.1,ears:.3,age:-.3}},
'Alex Sarr':{lb:205,skin:7,hair:'cornrows',beard:'goatee',tail:.4,face:{long:.5,jaw:-.2,nosew:.2}},
'Kyshawn George':{lb:210,skin:5.8,hair:'afro',beard:'none',hs:1.3,face:{wide:.1,cheeks:.2,nosew:.2,ears:.2}},
// Others
'Referee':{skin:3.4,hair:'fade',beard:'none',col:'grey',face:{age:.6}},
};
