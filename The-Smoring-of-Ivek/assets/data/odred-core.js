/* THE DESCENT squad mode: data and rules, no DOM (also runs in node for the balance test). */
(function(G){
'use strict';
var O={rng:Math.random};
function rnd(){ return O.rng(); }
function irnd(a,b){ return a+Math.floor(rnd()*(b-a+1)); }
function pick(a){ return a[Math.floor(rnd()*a.length)]; }
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=irnd(0,i),t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function clamp(v,a,b){ return v<a?a:v>b?b:v; }
/* skill: name, vice, damage type, base power, power per head, coins, extras
   extras: fx = on the enemy hit, own = on the user, team = on the whole squad, aoe, vs = [status, bonus power] */
function S(n,v,t,b,c,k,x){ x=x||{}; return {n:n,v:v,t:t,b:b,c:c,k:k,fx:x.fx,own:x.own,team:x.team,aoe:x.aoe,vs:x.vs,cost:x.cost,big:x.big}; }

O.VICES={dim:'Dim',rakija:'Rakija',inat:'Inat',merak:'Merak',sevdah:'Sevdah'};
/* Animation sheet layout (assets/anim-descent, derived by art_anim_descent.py
   from the real 44x48 hero/foe and 88x76 boss sheets). Pure metadata:
   odred-ui.js maps these frame indices to CSS, descent.js to canvas. */
O.ANIM={frames:['idleA','idleB','windup','atk','hurt','death'],
  hero:{w:44,h:48,dir:'anim-descent/hero_'},foe:{w:44,h:48,dir:'anim-descent/foe_'},
  boss:{w:88,h:76,dir:'anim-descent/'},staggerAt:[0.66,0.33]};
O.TYPES={udarac:'Udarac',rez:'Rez',ubod:'Ubod'};
O.STATUS={
  vatra:['Vatra','Na kraju poteza skida života koliko ima vatre, pa se prepolovi.'],
  krv:['Krvarenje','Svaki put kad napadne, izgubi života koliko ima krvarenja, pa se prepolovi.'],
  pijan:['Pijanstvo','Snaga svih poteza manja je za ovaj broj do kraja sljedećeg poteza. Najviše 5.'],
  snaga:['Snaga','Snaga svih poteza veća je za ovaj broj do kraja sljedećeg poteza. Najviše 5.'],
  stit:['Štit','Upija štetu umjesto života. Nestaje na kraju poteza.']};

/* ---------- heroes ---------- */
O.HEROES={
 ivek:{n:'Ivek Jr.',role:'Napadač',use:'Pali neprijatelje, pa ih dokrajči dok gore.',price:0,hp:105,spd:[3,6],
  pas:{fireTurn:1},pasn:'Pasivni pušač',past:'Na početku poteza svaki neprijatelj koji gori dobije još 1 vatre.',
  sk:[S('Dim u lice','dim','udarac',3,4,2,{fx:{pijan:1}}),S('Živa žeravica','inat','ubod',5,5,2,{fx:{vatra:3}}),S('Zadnja kutija','dim','udarac',4,5,3,{fx:{vatra:4},vs:['vatra',2]})],
  sp:S('Tvornica duhana','dim','udarac',8,6,3,{aoe:true,fx:{vatra:5},cost:{dim:4,inat:2}})},
 pivek:{n:'Pivek',role:'Ometač',use:'Napija neprijatelje pa im slabe svi napadi.',price:0,hp:95,spd:[4,7],
  pas:{vsDmg:['pijan',.25]},pasn:'Trijezan među pijanima',past:'Radi 25 % više štete pijanim neprijateljima.',
  sk:[S('Fanta u oko','rakija','udarac',4,3,2,{fx:{pijan:2}}),S('Mućkana boca','merak','ubod',4,6,2,{fx:{pijan:2}}),S('Gajba na glavu','rakija','udarac',5,4,3,{fx:{pijan:3}})],
  sp:S('Tura za sve','rakija','udarac',7,5,3,{aoe:true,fx:{pijan:4},team:{nerv:8},cost:{rakija:4,merak:2}})},
 filip:{n:'Pasulj Filip',role:'Štit',use:'Prima udarce umjesto drugih i štiti ekipu.',price:0,hp:150,spd:[2,4],
  pas:{turnShield:6},pasn:'Debela kora',past:'Na početku svakog poteza dobije 6 štita.',
  sk:[S('Kutlača','merak','udarac',5,3,2,{own:{stit:6}}),S('Vreli grah','inat','udarac',6,4,2,{fx:{vatra:2},own:{stit:8}}),S('Cijeli lonac','merak','udarac',9,9,1,{team:{stit:8}})],
  sp:S('Nedjeljni ručak','merak','udarac',10,8,2,{team:{stit:18,hp:10},cost:{merak:4,sevdah:1}})},
 baba:{n:'Baba Mara',role:'Iscjelitelj',use:'Liječi ekipu dok se tuče.',price:0,hp:90,spd:[2,5],
  pas:{endHeal:5},pasn:'Jesi li jeo?',past:'Na kraju poteza izliječi najranjenijeg člana za 5.',
  sk:[S('Oklagija','merak','udarac',4,4,2,{own:{hp:3}}),S('Ljuta trava','sevdah','ubod',5,4,2,{team:{hp:4}}),S('Papuča iz daljine','inat','udarac',6,12,1,{team:{hp:5,nerv:4}})],
  sp:S('Bakin lijek','merak','ubod',5,5,2,{team:{hp:26,nerv:10},cost:{merak:3,sevdah:2}})},
 mafija:{n:'Mafija',role:'Napadač',use:'Brz je, pa krade tuđe sudare i ostavlja krvarenje.',price:90,hp:95,spd:[5,8],
  pas:{fast:2},pasn:'Prvi na semaforu',past:'+2 snage kad je brži od mete.',
  sk:[S('Lopta u glavu','inat','udarac',4,4,2),S('Skakavac','dim','rez',4,6,2,{fx:{krv:3}}),S('Ponuda','inat','ubod',5,5,3,{fx:{krv:4}})],
  sp:S('Obiteljski posao','inat','rez',7,5,4,{fx:{krv:7},cost:{inat:4,dim:2}})},
 garfield:{n:'Garfild Mačak',role:'Napadač',use:'Puno brzih rezova. Dokrajči ranjene i postane jači.',price:120,hp:90,spd:[4,7],
  pas:{kill:{snaga:3,hp:8}},pasn:'Dobar tek',past:'Kad nekoga pobijedi: +3 snage i +8 života.',
  sk:[S('Kandža','inat','rez',3,3,3,{fx:{krv:1}}),S('Skok s ormara','merak','rez',5,5,2,{fx:{krv:2}}),S('Lazanje!','inat','rez',4,3,5,{fx:{krv:3},vs:['krv',2]})],
  sp:S('Ponedjeljak','inat','rez',5,4,6,{fx:{krv:6},cost:{inat:3,merak:3}})},
 konobar:{n:'Konobar Željko',role:'Podrška',use:'Jača druge i brže puni poroke za specijale.',price:100,hp:115,spd:[3,6],
  pas:{startRes:1},pasn:'Kuća časti',past:'Borbu počinješ s po 1 od svakog poroka.',
  sk:[S('Pladanj','rakija','rez',4,4,2,{own:{snaga:1}}),S('Račun','inat','ubod',5,5,2,{fx:{pijan:1}}),S('Runda rakije','rakija','udarac',7,8,1,{team:{snaga:2}})],
  sp:S('Zatvaramo!','rakija','udarac',8,6,3,{team:{snaga:3,nerv:6},cost:{rakija:4,inat:1}})},
 bozicni:{n:'Božićni Ivek',role:'Podrška',use:'Diže ekipi nerve, pa češće pada glava.',price:110,hp:100,spd:[3,6],
  pas:{startNerv:8},pasn:'Blagdanski duh',past:'Ekipa počinje borbu s +8 nerava.',
  sk:[S('Dim iz cigarete','dim','udarac',4,4,2,{fx:{pijan:1}}),S('Ugljen','sevdah','udarac',5,5,2,{fx:{vatra:2}}),S('Eksplozivni poklon','dim','ubod',6,5,2,{aoe:true,fx:{vatra:2}})],
  sp:S('Tiha noć','sevdah','udarac',6,5,3,{aoe:true,team:{nerv:15,hp:8},cost:{sevdah:3,dim:3}})},
 vojnik:{n:'Stari vojnik',role:'Napadač',use:'Jedan spor, ali strašan hitac. Najbolji protiv ošamućenih.',price:130,hp:105,spd:[1,4],
  pas:{stagDmg:.4},pasn:'Bilo je gore',past:'Radi 40 % više štete ošamućenima.',
  sk:[S('Kundak','sevdah','udarac',6,8,1),S('Hitac','inat','ubod',8,10,1,{fx:{krv:2}}),S('Kad sam ja bio mlad','sevdah','ubod',10,16,1)],
  sp:S('Zadnji metak','sevdah','ubod',18,24,1,{cost:{sevdah:4,inat:2}})},
 boksac:{n:'Boksač',role:'Štit',use:'Rođen za sudare: kad pobijedi u sudaru, udara jače.',price:130,hp:135,spd:[3,6],
  pas:{clashPow:3},pasn:'Kontra',past:'Kad dobije sudar, taj napad ima +3 snage.',
  sk:[S('Direkt','inat','udarac',5,4,2),S('Aperkat','merak','udarac',6,5,2,{own:{snaga:1}}),S('Nokaut','inat','udarac',7,4,3)],
  sp:S('Deveta runda','inat','udarac',10,5,4,{own:{stit:15},cost:{inat:4,merak:2}})},
 doktor:{n:'Seoski doktor',role:'Iscjelitelj',use:'Pojačava svako liječenje i smiruje živce.',price:120,hp:90,spd:[3,5],
  pas:{healMul:1.4},pasn:'Recept',past:'Svako liječenje ekipe jače je za 40 %.',
  sk:[S('Injekcija','merak','ubod',4,4,2,{team:{nerv:2}}),S('Skalpel','sevdah','rez',5,5,2,{fx:{krv:3}}),S('Kućna posjeta','merak','ubod',6,5,2,{team:{hp:7}})],
  sp:S('Bolovanje','merak','ubod',4,4,2,{team:{hp:20,nerv:20},cost:{merak:4,sevdah:1}})},
 svirac:{n:'Svirač',role:'Podrška',use:'Jača slogu: više istih poroka u potezu = veća snaga.',price:140,hp:95,spd:[4,7],
  pas:{sloga:1},pasn:'Svi u jedan glas',past:'Sloga daje još +1 snage.',
  sk:[S('Prva harmonika','sevdah','udarac',4,4,2,{team:{nerv:2}}),S('Brzo kolo','rakija','rez',4,4,3),S('Pjesma do zore','sevdah','ubod',6,5,2,{team:{snaga:1,nerv:4}})],
  sp:S('Lomljenje čaša','sevdah','rez',7,5,4,{aoe:true,fx:{krv:4},cost:{sevdah:4,rakija:2}})}
};
/* the friend's other recruits and Ivek versions: id, name, group, role, price, hp, speed, use, passive [effect, name, text], cards, special */
function H(id,n,grp,role,price,hp,spd,use,pas,sk,sp){ O.HEROES[id]={n:n,grp:grp,role:role,use:use,price:price,hp:hp,spd:spd,pas:pas[0],pasn:pas[1],past:pas[2],sk:sk,sp:sp}; }
H('gazda','Gazda kafane','regrut','Podrška',110,120,[2,5],'Drži ekipu na okupu i donosi više novca.',[{km:.15},'Dnevni utržak','Borbe donose 15 % više KM.'],
 [S('Krigla po stolu','rakija','udarac',5,4,2,{fx:{pijan:1}}),S('Dug se plaća','inat','ubod',6,5,2),S('Kuća časti','rakija','udarac',6,5,2,{team:{hp:5,nerv:3}})],S('Fajront','rakija','udarac',9,7,3,{team:{nerv:8,snaga:2},cost:{rakija:4,inat:1}}));
H('lovac','Pijani lovac','regrut','Napadač',100,95,[3,7],'Puca naslijepo: ili promaši sve ili sruši svakoga.',[{vsDmg:['pijan',.3]},'Isti smo','Radi 30 % više štete pijanim neprijateljima.'],
 [S('Gutljaj pa hitac','rakija','ubod',3,6,2,{fx:{pijan:1}}),S('Sačmarica','inat','ubod',4,4,3),S('Medvjed ili Marko','rakija','ubod',5,16,1,{fx:{pijan:2}})],S('Sezona lova','rakija','ubod',7,6,3,{aoe:true,fx:{krv:3},cost:{rakija:4,inat:1}}));
H('vitez','Prognani vitez','regrut','Štit',130,145,[2,5],'Štiti cijeli odred iz poteza u potez.',[{teamShield:3},'Stara zakletva','Na početku poteza svi dobiju 3 štita.'],
 [S('Mač i psovka','inat','rez',5,4,2,{own:{stit:5}}),S('Štitom u zube','merak','udarac',6,4,2,{team:{stit:3}}),S('Za čast','sevdah','rez',7,5,3)],S('Povratak kralja','sevdah','rez',9,6,3,{team:{stit:14,nerv:6},cost:{sevdah:2,inat:3}}));
H('trgovac','Putujući trgovac','regrut','Podrška',90,100,[4,7],'Jeftinije trgovine i korisne sitnice iz torbe.',[{shop:.2},'Za tebe posebna cijena','Trgovine u ekspediciji su 20 % jeftinije.'],
 [S('Torbom po glavi','merak','udarac',4,4,2,{team:{hp:2}}),S('Rok trajanja istekao','dim','ubod',5,4,2,{fx:{pijan:2}}),S('Akcija dva za jedan','merak','udarac',6,4,3,{team:{stit:4}})],S('Rasprodaja','merak','udarac',7,5,3,{aoe:true,team:{hp:10,snaga:1},cost:{merak:4,dim:1}}));
H('znanstvenik','Ludi znanstvenik','regrut','Ometač',130,85,[3,6],'Truje sve odjednom, od početka borbe.',[{openFx:{vatra:3}},'Pokus broj 1','Svi neprijatelji počinju borbu s 3 vatre.'],
 [S('Epruveta','dim','ubod',4,4,2,{fx:{vatra:2}}),S('Nuspojave','sevdah','ubod',5,4,2,{fx:{pijan:2,krv:1}}),S('Lančana reakcija','dim','udarac',5,4,3,{aoe:true,fx:{vatra:2}})],S('Znanost traži žrtve','dim','ubod',8,5,3,{aoe:true,fx:{vatra:4,pijan:2},cost:{dim:4,sevdah:1}}));
H('izbacivac','Izbacivač','regrut','Štit',120,155,[2,5],'Tko njega udari, udario je u zid.',[{thorns:5},'Nisi na popisu','Tko ga napadne, izgubi 5 života.'],
 [S('Vrata su tamo','inat','udarac',5,4,2,{own:{stit:5}}),S('Za ovratnik','merak','udarac',6,5,2),S('Let na cestu','inat','udarac',8,12,1,{fx:{pijan:2}})],S('Čišćenje sale','inat','udarac',8,6,3,{aoe:true,own:{stit:18},cost:{inat:4,merak:1}}));
H('vatrogasac','Vatrogasac','regrut','Štit',100,135,[3,5],'Uz njega vatra ekipi ne može ništa.',[{noFire:1},'Pod kontrolom','Vatra ne radi štetu tvojim likovima.'],
 [S('Mlaz','merak','udarac',4,4,2,{own:{stit:4}}),S('Sjekira','inat','rez',5,5,2,{fx:{krv:2}}),S('Svi van!','merak','udarac',6,5,2,{team:{stit:7}})],S('Opća uzbuna','merak','udarac',8,6,3,{team:{stit:14,hp:8},cost:{merak:3,inat:2}}));
H('snjegolovac','Lovac na snjegoviće','regrut','Napadač',110,100,[3,6],'Koplje za sve što je veće od njega.',[{big:.25},'Trofej na zidu','Radi 25 % više štete elitama i bossovima.'],
 [S('Koplje','sevdah','ubod',4,4,2),S('Mrkva u oko','inat','ubod',5,5,2,{fx:{krv:2}}),S('Otapanje','sevdah','ubod',5,5,3,{fx:{vatra:3}})],S('Zadnja zima','sevdah','ubod',10,7,3,{fx:{vatra:5},cost:{sevdah:3,inat:2}}));
H('grobar','Čuvar groblja','regrut','Napadač',120,110,[2,4],'Što više mrtvih, to jači.',[{kill:{hp:12,snaga:2}},'Još jedno mjesto','Kad nekoga pobijedi: +12 života i +2 snage.'],
 [S('Lopata','sevdah','udarac',5,4,2),S('Zemlja u oči','dim','udarac',5,4,2,{fx:{pijan:2}}),S('Šest stopa','sevdah','rez',8,13,1,{fx:{krv:3}})],S('Svi sveti','sevdah','rez',8,5,3,{aoe:true,fx:{krv:3},cost:{sevdah:4,dim:1}}));
H('lopov','Ulični lopov','regrut','Napadač',100,85,[6,9],'Najbrži u gradu. Krade tuđe sudare.',[{fast:2},'Već je otišao','+2 snage kad je brži od mete.'],
 [S('Džeparenje','dim','rez',3,3,3),S('Nož iz rukava','inat','rez',4,5,2,{fx:{krv:3}}),S('Kroz prozor','dim','rez',5,4,4,{fx:{krv:2}})],S('Pljačka stoljeća','dim','rez',6,4,5,{fx:{krv:5},cost:{dim:4,inat:1}}));
H('svecenik','Seoski svećenik','regrut','Iscjelitelj',120,95,[2,5],'Smiruje živce cijelom odredu.',[{turnNerv:2},'Mir s vama','Na početku poteza svi dobiju +2 živca.'],
 [S('Zvono','sevdah','udarac',4,4,2,{team:{nerv:2}}),S('Kadionica','dim','udarac',5,4,2,{team:{hp:3}}),S('Propovijed','sevdah','udarac',6,5,2,{team:{nerv:6,hp:4}})],S('Sveta voda','sevdah','ubod',5,5,3,{team:{hp:18,nerv:12},cost:{sevdah:3,dim:2}}));
H('strazar','Kraljevski stražar','regrut','Štit',110,140,[3,5],'Čvrst i pouzdan. Štit mu raste svaki potez.',[{turnShield:8},'Ne miče se','Na početku svakog poteza dobije 8 štita.'],
 [S('Helebarda','merak','ubod',5,4,2),S('Stoj!','inat','ubod',6,5,2,{own:{stit:5}}),S('Smjena straže','merak','ubod',6,4,3,{team:{stit:4}})],S('Počasni plotun','merak','ubod',9,6,3,{own:{stit:15,snaga:2},cost:{merak:3,inat:2}}));
H('miner','Stručnjak za eksploziv','regrut','Napadač',130,110,[3,6],'Kad je neprijatelja puno, njemu je najljepše.',[{aoeUp:.35},'Širi krug','Napadi na sve rade 35 % više štete ostalima.'],
 [S('Petarda','inat','udarac',5,4,2,{aoe:true}),S('Fitilj','dim','ubod',5,4,2,{fx:{vatra:3}}),S('Dinamit','inat','udarac',7,8,2,{aoe:true,fx:{vatra:2}})],S('Sve u zrak','inat','udarac',9,7,3,{aoe:true,fx:{vatra:4},cost:{inat:4,dim:1}}));
H('kockar','Kockar','regrut','Napadač',120,95,[3,7],'Glava mu pada češće nego drugima.',[{luck:.08},'As u rukavu','Njemu glava pada 8 % češće.'],
 [S('Karta','dim','rez',2,6,2),S('Sve ili ništa','inat','rez',2,16,1),S('Royal flush','rakija','rez',2,7,3)],S('Kuća gubi','rakija','rez',4,9,4,{cost:{rakija:2,inat:2,dim:1}}));
H('segrt','Kovačev šegrt','regrut','Podrška',110,115,[3,5],'Oštri oružje cijelom odredu.',[{teamDmg:.06},'Oštro kao britva','Cijeli odred radi 6 % više štete.'],
 [S('Čekić','merak','udarac',5,4,2),S('Užareno željezo','inat','ubod',5,5,2,{fx:{vatra:2}}),S('Brušenje','merak','rez',6,5,2,{team:{snaga:1}})],S('Majstorski rad','merak','udarac',9,7,3,{team:{snaga:3},cost:{merak:3,inat:2}}));
H('stranac','Tajanstveni stranac','regrut','Ometač',140,95,[4,8],'Nitko ne zna tko je. Ni neprijatelj koga da gađa.',[{dodge:.15},'Jeste li ga vidjeli?','15 % napada na njega promaši.'],
 [S('Šapat','sevdah','ubod',4,4,2,{fx:{pijan:1}}),S('Iz sjene','dim','rez',5,5,2,{fx:{krv:2}}),S('Pravo ime','sevdah','ubod',7,5,3,{fx:{pijan:2}})],S('Nije bio ovdje','sevdah','rez',8,6,4,{fx:{pijan:3,krv:3},cost:{sevdah:3,dim:3}}));
H('pijani','Pijani Ivek','ivek','Napadač',85,115,[1,8],'Nitko ne zna hoće li biti prvi ili zadnji.',[{rage:3},'Drugi vjetar','Ispod pola života ima +3 snage.'],
 [S('Teturanje','rakija','udarac',3,5,2),S('Prazna boca','rakija','rez',4,6,2,{fx:{krv:2}}),S('Drži mi pivo','inat','udarac',4,17,1)],S('Još jednu','rakija','udarac',8,7,3,{own:{hp:15,snaga:2},cost:{rakija:4,inat:1}}));
H('bajker','Bajker Ivek','ivek','Napadač',100,105,[5,9],'Uleti prvi i pregazi najbržeg.',[{fast:2},'Puni gas','+2 snage kad je brži od mete.'],
 [S('Lanac','inat','rez',4,4,2),S('Paljenje gume','dim','udarac',4,5,2,{fx:{vatra:2}}),S('Zadnji kotač','inat','udarac',5,5,3)],S('Cijela ekipa stiže','inat','udarac',8,6,3,{aoe:true,own:{snaga:2},cost:{inat:4,dim:1}}));
H('poslovni','Poslovni Ivek','ivek','Podrška',120,90,[3,6],'Slab u tučnjavi, odličan za blagajnu.',[{km:.3},'Dividenda','Borbe donose 30 % više KM.'],
 [S('Aktovka','merak','udarac',4,4,2),S('Otkaz','sevdah','ubod',5,4,2,{fx:{pijan:2}}),S('Team building','merak','udarac',5,5,2,{team:{snaga:1,nerv:3}})],S('Restrukturiranje','sevdah','ubod',8,6,3,{team:{snaga:2,stit:8},cost:{merak:2,sevdah:2}}));
H('farmer','Farmer Ivek','ivek','Iscjelitelj',90,125,[2,5],'Hrani odred i sam puno izdrži.',[{endHeal:6},'Domaće je domaće','Na kraju poteza izliječi najranjenijeg člana za 6.'],
 [S('Vile','merak','ubod',4,4,2),S('Vreća krumpira','merak','udarac',5,4,2,{team:{hp:3}}),S('Kokošji juriš','inat','ubod',4,4,3,{own:{hp:6}})],S('Žetva','merak','rez',7,6,3,{aoe:true,team:{hp:14},cost:{merak:4,inat:1}}));
H('kafanski','Kafanski Ivek','ivek','Podrška',95,110,[3,6],'Skuplja poroke brže od svih.',[{startRes:1},'Stalni gost','Borbu počinješ s po 1 od svakog poroka.'],
 [S('Krigla','rakija','udarac',4,4,2,{fx:{pijan:1}}),S('Pepeljara','dim','udarac',5,5,2),S('Pjesma za stolom','sevdah','udarac',5,5,2,{team:{nerv:5}})],S('Zatvori kafanu','rakija','udarac',8,6,3,{fx:{pijan:4},team:{nerv:8},cost:{rakija:3,dim:1,sevdah:1}}));
H('zombi','Zombi Ivek','ivek','Štit',130,165,[1,3],'Padne, pa ustane.',[{undead:.35},'Još nije gotovo','Jednom u borbi ustane s 35 % života.'],
 [S('Ugriz','merak','ubod',4,4,2,{own:{hp:3}}),S('Trula šaka','sevdah','udarac',5,5,2,{fx:{pijan:1}}),S('Glad','merak','rez',7,5,2,{fx:{krv:3},own:{hp:8}})],S('Horda','merak','ubod',8,5,4,{own:{hp:20},cost:{merak:3,sevdah:2}}));
H('vampir','Vampir Ivek','ivek','Napadač',140,90,[4,7],'Liječi se tuđom krvlju.',[{lifesteal:.25},'Krvna grupa: sve','Vrati 25 % štete koju napravi kao život.'],
 [S('Očnjak','sevdah','ubod',4,4,2,{fx:{krv:2}}),S('Plašt','dim','rez',5,5,2,{fx:{krv:2}}),S('Ponoćni gutljaj','sevdah','ubod',5,5,3,{vs:['krv',2],fx:{krv:2}})],S('Noć je mlada','sevdah','rez',7,5,4,{fx:{krv:6},cost:{sevdah:4,dim:1}}));
H('kauboj','Kauboj Ivek','ivek','Napadač',110,95,[4,8],'Najopasniji na samom početku borbe.',[{first:2},'Točno u podne','U prva dva poteza ima +2 snage.'],
 [S('Hitac s boka','inat','ubod',4,4,2),S('Laso','merak','udarac',5,4,2,{fx:{pijan:2}}),S('Pun bubanj','inat','ubod',4,4,4)],S('Dvoboj','inat','ubod',10,9,2,{cost:{inat:3,merak:2}}));
H('zatvorenik','Zatvorenik Ivek','ivek','Štit',90,135,[3,5],'Tko ga dira, požali.',[{thorns:4},'Zatvorska pravila','Tko ga napadne, izgubi 4 života.'],
 [S('Kugla na lancu','inat','udarac',5,4,2),S('Žlica','dim','ubod',4,4,3,{fx:{krv:2}}),S('Pobuna','inat','udarac',7,5,2,{own:{stit:10}})],S('Bijeg','inat','udarac',8,6,3,{own:{stit:15,snaga:3},cost:{inat:3,dim:2}}));
H('mafijas','Mafijaš Ivek','ivek','Napadač',120,95,[4,7],'Metak mu se odbija od zida do zida.',[{ricochet:.25},'Odbijanac','Svaki napad okrzne još jednog neprijatelja za 25 % štete.'],
 [S('Prijateljski savjet','dim','ubod',4,4,2),S('Ponuda','inat','ubod',5,5,2,{fx:{krv:2}}),S('Cementne cipele','dim','udarac',6,5,3)],S('Obiteljski ručak','dim','ubod',7,5,4,{fx:{krv:3},cost:{dim:4,inat:1}}));
H('kralj','Kralj Ivek','ivek','Podrška',150,115,[3,5],'Kad kralj gleda, svi se više trude.',[{teamDmg:.08},'Kraljevska volja','Cijeli odred radi 8 % više štete.'],
 [S('Žezlo','inat','udarac',5,4,2),S('Porez','merak','ubod',5,5,2,{own:{stit:6}}),S('Ukaz','sevdah','udarac',6,5,2,{team:{snaga:2}})],S('Krunidba','sevdah','udarac',9,6,3,{team:{snaga:3,nerv:8},cost:{sevdah:2,inat:2,merak:1}}));
H('seljak','Seljak Ivek','ivek','Podrška',70,120,[2,5],'Jeftin, žilav i zna se cjenkati.',[{shop:.2},'Cjenkanje','Trgovine u ekspediciji su 20 % jeftinije.'],
 [S('Lopata','merak','udarac',4,4,2),S('Blato','merak','udarac',5,4,2,{fx:{pijan:1}}),S('Kvasina','rakija','ubod',5,5,2,{team:{hp:4}})],S('Seoska buna','merak','udarac',8,6,3,{aoe:true,cost:{merak:4,rakija:1}}));
H('nogometas','Nogometaš Ivek','ivek','Napadač',110,90,[6,9],'Brz kao krilo, puca kao topnik.',[{fast:2},'Kontranapad','+2 snage kad je brži od mete.'],
 [S('Volej','inat','udarac',4,5,2),S('Uklizavanje','merak','rez',4,5,2,{fx:{krv:2}}),S('Slobodnjak','inat','udarac',6,13,1)],S('Sudačka nadoknada','inat','udarac',7,6,4,{cost:{inat:3,merak:2}}));
H('ivboksac','Boksač Ivek','ivek','Štit',125,130,[3,6],'Traži sudare i iz njih izlazi jači.',[{clashPow:3},'Čitanje protivnika','Kad dobije sudar, taj napad ima +3 snage.'],
 [S('Kroše','inat','udarac',5,4,2),S('Serija','rakija','udarac',4,3,4),S('U bradu','inat','udarac',7,12,1,{fx:{pijan:3}})],S('Zadnje zvono','inat','udarac',9,5,4,{cost:{inat:4,rakija:1}}));
H('mehanicar','Mehaničar Ivek','ivek','Podrška',105,110,[3,5],'Popravlja štitove i sve ostalo.',[{teamShield:3},'Držat će','Na početku poteza svi dobiju 3 štita.'],
 [S('Francuz','merak','udarac',4,4,2,{own:{stit:4}}),S('Iskre','dim','ubod',5,4,2,{fx:{vatra:3}}),S('Servis','merak','udarac',5,5,2,{team:{stit:6}})],S('Tehnički pregled','merak','udarac',8,6,3,{team:{stit:14,snaga:1},cost:{merak:3,dim:2}}));
H('kemicar','Znanstvenik Ivek','ivek','Ometač',125,85,[3,6],'Njegovi statusi su jači.',[{fxUp:1},'Dvostruka doza','Vatra, krv i pijanstvo koje nanese jači su za 1.'],
 [S('Kiselina','dim','ubod',4,4,2,{fx:{vatra:2}}),S('Serum','sevdah','ubod',4,5,2,{fx:{krv:2,pijan:1}}),S('Miješanje boja','dim','udarac',5,5,3,{fx:{vatra:2,pijan:2}})],S('Nobelova nagrada','dim','ubod',7,5,3,{aoe:true,fx:{vatra:3,krv:3},cost:{dim:3,sevdah:2}}));
H('duh','Duh Ivek','ivek','Ometač',140,75,[4,8],'Teško ga je pogoditi, ali kad ga pogode, boli.',[{dodge:.25},'Prolazi kroz njega','25 % napada na njega promaši.'],
 [S('Hladan dah','dim','ubod',4,4,2,{fx:{pijan:1}}),S('Kroz zid','sevdah','rez',5,5,2),S('Buuu','sevdah','udarac',6,5,2,{aoe:true,fx:{pijan:2}})],S('Ukleta kafana','sevdah','ubod',8,5,3,{aoe:true,fx:{pijan:4},cost:{sevdah:3,dim:2}}));
H('zlatni','Zlatni Ivek','ivek','Napadač',350,125,[4,7],'Najskuplji i najbolji. Sve mu ide od ruke.',[{luck:.06,rage:2},'24 karata','Glava mu pada 6 % češće, a ispod pola života ima +2 snage.'],
 [S('Zlatna šaka','inat','udarac',5,5,2),S('Zlatni zub','merak','ubod',6,5,2,{own:{snaga:1}}),S('Kiša zlata','rakija','rez',6,5,3)],S('Zlatno doba','inat','udarac',10,6,4,{team:{nerv:8},cost:{inat:2,merak:2,rakija:1}}));
Object.keys(O.HEROES).forEach(function(k){ var h=O.HEROES[k]; if(!h.grp)h.grp=(k==='ivek'||k==='bozicni')?'ivek':['vojnik','boksac','doktor','svirac'].indexOf(k)>=0?'regrut':'kafana'; });
O.HERO_IDS=Object.keys(O.HEROES);

/* ---------- enemies: name, hp, speed, resistances (<1 resists, >1 weak), skills ---------- */
function E(n,spr,hp,spd,res,sk,x){ var e={n:n,spr:spr,hp:hp,spd:spd,res:res,sk:sk}; for(var k in x)e[k]=x[k]; return e; }
var V='sprites/v31/e_',X='christmas/enemies/e_',BS='sprites/bosses/boss_';
O.ENEMIES={
 stakor:E('Kafanski štakor',V+'v27_rat',34,[4,7],{rez:1.4},[S('Ugriz','inat','ubod',3,3,2),S('Krađa sira','merak','rez',4,4,2,{fx:{krv:1}})]),
 boca:E('Zla boca',V+'boca',40,[2,5],{udarac:1.5,ubod:.7},[S('Prolijevanje','rakija','udarac',3,4,2,{fx:{pijan:1}}),S('Krhotina','inat','rez',4,6,1,{fx:{krv:2}})]),
 mutljag:E('Mutljag',V+'mutljag',50,[1,4],{udarac:.7,rez:1.4},[S('Ljepljivo','merak','udarac',4,3,2),S('Mrlja','dim','udarac',5,4,2)]),
 zohar:E('Žohar',V+'zohar',28,[5,8],{udarac:1.5},[S('Grickanje','inat','ubod',3,2,3),S('Zalet','dim','udarac',4,5,1)]),
 kotlic:E('Kotlić s gulašom',V+'kotlic',115,[2,5],{ubod:1.4,udarac:.8},[S('Vrela žlica','inat','udarac',5,4,2,{fx:{vatra:2}}),S('Prekipilo je','rakija','udarac',6,4,3,{fx:{vatra:3}})]),
 zaba:E('Žaba',V+'zaba',42,[3,6],{rez:1.4},[S('Jezik','merak','udarac',4,4,2),S('Skok','inat','udarac',5,6,1)]),
 rusalka:E('Rusalka',V+'rusalka',46,[3,6],{ubod:1.4,udarac:.8},[S('Zov s dna','sevdah','ubod',4,4,2,{fx:{pijan:2}}),S('Hladan zagrljaj','sevdah','udarac',5,5,2)]),
 krokodil:E('Krokodil iz kanala',V+'krokodil',66,[2,4],{ubod:1.3,rez:.7},[S('Čeljust','inat','rez',5,5,2,{fx:{krv:2}}),S('Rep','merak','udarac',6,4,2)]),
 lubenica:E('Lubenica',V+'lubenica',54,[2,5],{rez:1.6,udarac:.8},[S('Koštice','merak','ubod',3,3,3),S('Kotrljanje','inat','udarac',5,6,1)]),
 prasina:E('Prašina',V+'prasina',36,[5,8],{udarac:.6,rez:1.3},[S('Kihavica','dim','udarac',3,3,3,{fx:{pijan:1}}),S('Ispod kreveta','dim','ubod',4,5,2)]),
 papucica:E('Papučica',V+'papucica',46,[4,7],{ubod:1.4},[S('Pljuska','inat','udarac',4,4,2),S('Leti papuča','inat','udarac',5,8,1)]),
 usisavac:E('Usisavač',V+'usisavac',64,[2,5],{ubod:1.4,udarac:.8},[S('Usis','dim','udarac',5,4,2),S('Puna vrećica','dim','udarac',6,4,2,{fx:{pijan:2}})]),
 skare:E('Bakine škare',V+'skare',44,[4,7],{udarac:1.5,rez:.6},[S('Šnjir','inat','rez',4,3,3,{fx:{krv:2}}),S('Po šavu','inat','rez',5,6,2,{fx:{krv:2}})]),
 teta:E('Teta sa šaltera',V+'teta',150,[3,5],{rez:1.3,udarac:.8},[S('Fali vam papir','sevdah','ubod',6,4,2,{fx:{pijan:2}}),S('Pauza za kavu','rakija','udarac',7,4,3,{own:{stit:12}})]),
 kamenjak:E('Kamenjak',V+'kamenjak',82,[1,3],{udarac:1.4,rez:.6,ubod:.7},[S('Kamen','merak','udarac',6,6,1),S('Odron','inat','udarac',6,5,2)]),
 ovan:E('Ovan',V+'ovan',62,[3,6],{ubod:1.4,udarac:.7},[S('Rogovi','inat','udarac',5,5,2),S('Zalet niz brijeg','inat','udarac',6,10,1)]),
 golub:E('Sveti golub',V+'golub',44,[5,8],{ubod:1.4},[S('Bombardiranje','merak','udarac',4,3,3),S('Kljun','inat','ubod',5,6,2,{fx:{krv:2}})]),
 inkasator:E('Inkasator',V+'inkasator',68,[3,6],{rez:1.4},[S('Opomena','sevdah','ubod',5,5,2),S('Zatezna kamata','inat','rez',5,4,3,{fx:{krv:2}})]),
 kip:E('Živi kip',V+'kip',180,[2,4],{udarac:1.4,rez:.6},[S('Mramorni šamar','merak','udarac',8,5,2),S('Pogled','sevdah','ubod',7,4,3,{fx:{pijan:2}})]),
 vrazic:E('Vražić',V+'vrazic',60,[4,7],{udarac:1.3},[S('Vilica','inat','ubod',5,4,3),S('Podvala','rakija','rez',6,6,2,{fx:{vatra:3}})]),
 plamenko:E('Plamenko',V+'plamenko',54,[4,8],{rez:.6,udarac:1.3},[S('Iskra','inat','ubod',5,4,2,{fx:{vatra:4}}),S('Buktinja','dim','udarac',6,5,2,{fx:{vatra:4}})]),
 kost:E('Kostur',V+'kost',74,[2,5],{udarac:1.6,ubod:.6},[S('Rebro','merak','rez',6,5,2),S('Ples kostiju','sevdah','udarac',5,4,3)]),
 kuga:E('Kuga',V+'kuga',70,[3,6],{ubod:1.3},[S('Kašalj','dim','udarac',6,4,2,{fx:{pijan:3}}),S('Kosa','sevdah','rez',7,6,2,{fx:{krv:3}})]),
 krampus:E('Krampus',V+'krampus',225,[4,7],{ubod:1.3,udarac:.8},[S('Šiba','inat','rez',7,4,3,{fx:{krv:3}}),S('U vreću!','sevdah','udarac',9,7,2,{fx:{pijan:2}})]),
 vukodlak:E('Vukodlak',V+'vukodlak',88,[5,8],{ubod:1.4},[S('Pandže','inat','rez',6,4,3,{fx:{krv:3}}),S('Zavijanje','sevdah','udarac',8,6,2,{own:{snaga:2}})]),
 vjestica:E('Vještica',V+'vjestica',76,[3,6],{rez:1.4},[S('Urok','sevdah','ubod',7,5,2,{fx:{pijan:3}}),S('Kipući napitak','rakija','udarac',7,5,2,{fx:{vatra:4}})]),
 drekavac:E('Drekavac',V+'drekavac',82,[4,7],{udarac:1.3},[S('Krik','sevdah','udarac',6,4,3,{fx:{pijan:2}}),S('Iz mraka','dim','rez',8,7,2)]),
 domovoj:E('Domovoj',V+'domovoj',260,[4,7],{rez:1.3,udarac:.8},[S('Metla','merak','udarac',8,5,3),S('Kućni red','inat','ubod',9,6,2,{own:{stit:18}})]),
 sob:E('Ljuti sob',X+'sob',56,[4,7],{ubod:1.4},[S('Rogovi','inat','udarac',4,5,2),S('Zalet','inat','udarac',6,8,1)]),
 snjegovic:E('Snjegović',X+'snjegovic',62,[2,4],{udarac:1.5,ubod:.7},[S('Gruda','merak','udarac',4,4,2),S('Ledeni nos','sevdah','ubod',5,5,2,{fx:{pijan:2}})]),
 kuglica:E('Kuglica s bora',X+'kuglica',42,[4,8],{udarac:1.6},[S('Odskok','merak','udarac',4,3,3),S('Pucanje','inat','rez',5,5,2,{fx:{krv:2}})]),
 ljutiPoklon:E('Ljuti poklon',X+'ljutiPoklon',50,[3,6],{rez:1.5},[S('Mašna','sevdah','rez',4,4,2),S('Iznenađenje','inat','udarac',5,9,1,{fx:{vatra:3}})]),
 miniDeda:E('Mini Deda',X+'miniDeda',150,[3,6],{rez:1.3},[S('Ugljen','dim','udarac',6,4,2,{fx:{vatra:2}}),S('Vreća','merak','udarac',6,4,3)]),
 bStakor:E('Kralj štakora',BS+'stakor',330,[3,6],{rez:1.3,udarac:.9},[S('Kruna','inat','udarac',4,4,2),S('Glodanje','merak','ubod',4,3,3,{fx:{krv:2}}),S('Najezda','inat','rez',7,5,3,{aoe:true,fx:{krv:2},big:true})],{boss:true,slots:2}),
 bSom:E('Sava Som',BS+'savaSom',450,[2,5],{rez:1.4,udarac:.8},[S('Brk','merak','rez',5,4,2),S('Mulj','sevdah','udarac',5,4,3,{fx:{pijan:2}}),S('Poplava','sevdah','udarac',9,6,3,{aoe:true,fx:{pijan:2},big:true})],{boss:true,slots:2}),
 bBaka:E('Baka s oklagijom',BS+'bakaBoss',560,[3,6],{ubod:1.3,udarac:.8},[S('Oklagija','inat','udarac',6,5,2),S('Štipanje obraza','merak','ubod',5,4,3,{fx:{krv:2}}),S('Nisi pojeo ručak!','inat','udarac',11,6,3,{aoe:true,fx:{pijan:3},big:true})],{boss:true,slots:3}),
 bMost:E('Čuvar Starog mosta',BS+'mostGuardian',700,[1,4],{udarac:1.3,rez:.7},[S('Kamena šaka','inat','udarac',8,6,2),S('Mostarina','sevdah','ubod',7,4,3,{own:{stit:15}}),S('Rušenje luka','merak','udarac',14,7,3,{aoe:true,big:true})],{boss:true,slots:3}),
 bVrag:E('Vrag osobno',BS+'vrag',830,[4,7],{udarac:1.2,rez:.8},[S('Trozubac','inat','ubod',9,5,3,{fx:{krv:3}}),S('Sitna slova','sevdah','rez',9,7,2,{fx:{vatra:4}}),S('Račun je na stolu','inat','ubod',16,7,3,{aoe:true,fx:{vatra:5},big:true})],{boss:true,slots:3}),
 bGazda:E('Veliki Gazda',BS+'velikiGazda',960,[3,7],{rez:1.2,ubod:.9},[S('Vilica i nož','inat','ubod',11,6,3,{fx:{krv:3}}),S('Još jedna tura','rakija','udarac',12,7,2,{fx:{pijan:3}}),S('Kuća više ne časti','rakija','udarac',20,8,3,{aoe:true,fx:{pijan:2,vatra:4},big:true})],{boss:true,slots:4}),
 bMraz:E('Deda Mraz',BS+'dedaMraz',480,[3,6],{ubod:1.3,udarac:.9},[S('Krigla','rakija','udarac',5,5,2,{fx:{pijan:1}}),S('Pokloni meće','merak','ubod',5,4,3,{fx:{vatra:2}}),S('Skače po tebi','inat','udarac',10,6,3,{aoe:true,fx:{pijan:2},big:true})],{boss:true,slots:3}),
 /* later chapters; many reuse a picture under a new name */
 cistac:E('Čistač ulica',V+'usisavac',98,[2,5],{ubod:1.4,udarac:.8},[S('Četka','dim','udarac',7,5,2),S('Mlaz vode','sevdah','ubod',7,4,3,{fx:{pijan:1}})]),
 nocniStakor:E('Noćni štakor',V+'v27_rat',84,[5,8],{rez:1.4},[S('Ugriz u petu','inat','ubod',7,4,2,{fx:{krv:2}}),S('Bijeg s kebabom','merak','rez',7,5,2)]),
 kontrolor:E('Kontrolor karata',V+'inkasator',100,[3,6],{rez:1.4},[S('Kartu, molim','sevdah','ubod',7,5,2),S('Prijava','inat','rez',6,4,3,{fx:{krv:2}})]),
 bljuzga:E('Bljuzga',V+'mutljag',108,[1,4],{udarac:.7,ubod:1.4},[S('Do gležnja','merak','udarac',7,4,2,{fx:{pijan:1}}),S('Prskanje','dim','udarac',8,5,2)]),
 susjed:E('Susjed s bušilicom',V+'susjed',290,[3,6],{ubod:1.3,udarac:.8},[S('Nedjelja u sedam','inat','ubod',9,5,3,{fx:{krv:2}}),S('Još samo jedna rupa','inat','ubod',10,6,2,{own:{snaga:1}})]),
 stiropor:E('Stiropor',V+'stiropor',102,[2,5],{rez:1.5,udarac:.7},[S('Škripanje','sevdah','rez',7,5,2),S('Mrvice posvuda','dim','udarac',6,4,3)]),
 lutak:E('Lutak iz čarape',V+'lutak',92,[4,7],{rez:1.4},[S('Tuđa ruka','sevdah','udarac',7,5,2,{fx:{pijan:2}}),S('Gugutanje','merak','ubod',7,4,3)]),
 staraPrasina:E('Prašina iz osamdesetih',V+'prasina',86,[5,8],{udarac:.6,rez:1.3},[S('Kihavica','dim','udarac',6,4,3,{fx:{pijan:1}}),S('Alergija','dim','ubod',8,5,2)]),
 zahrdjale:E('Zahrđale škare',V+'skare',90,[4,7],{udarac:1.5,rez:.6},[S('Tetanus','inat','rez',7,4,3,{fx:{krv:3}}),S('Šnjir','inat','rez',8,6,2)]),
 tavanski:E('Tavanski domovoj',V+'domovoj',300,[4,7],{rez:1.3,udarac:.8},[S('Metla s tavana','merak','udarac',9,5,3),S('Tko je tu?','sevdah','ubod',10,6,2,{own:{stit:18}})]),
 kriska:E('Kriška',V+'kriska',88,[4,7],{rez:1.5},[S('Koštica u oko','merak','ubod',7,4,3),S('Ljepljive ruke','merak','udarac',8,5,2)]),
 lonac:E('Ljuti lonac',V+'kotlic',106,[2,5],{ubod:1.4,udarac:.8},[S('Para','dim','udarac',7,5,2,{fx:{vatra:3}}),S('Prekipilo je opet','inat','udarac',7,4,3,{fx:{vatra:2}})]),
 ulje:E('Boca ulja',V+'boca',92,[3,6],{udarac:1.5,ubod:.7},[S('Vrelo ulje','rakija','udarac',7,5,2,{fx:{vatra:3}}),S('Sklisko','merak','ubod',8,5,2)]),
 zacin:E('Žohar iz začina',V+'zohar',82,[5,8],{udarac:1.5},[S('Papar','inat','ubod',6,3,4),S('Zalet preko daske','dim','udarac',8,6,2)]),
 prezrela:E('Prezrela lubenica',V+'lubenica',310,[2,5],{rez:1.4,udarac:.8},[S('Salva koštica','merak','ubod',8,4,4),S('Kotrljanje','inat','udarac',11,7,2)]),
 ovrsitelj:E('Ovršitelj',V+'inkasator',104,[3,6],{rez:1.4},[S('Zadnja opomena','sevdah','ubod',8,5,2),S('Pljenidba','inat','rez',7,4,3,{fx:{krv:2}})]),
 klijent:E('Klijent od 1987.',V+'kost',108,[1,4],{udarac:1.5,ubod:.6},[S('Ja sam bio prije vas','inat','udarac',7,5,2),S('Čekanje','sevdah','rez',7,4,3,{fx:{pijan:2}})]),
 pismonosa:E('Golub pismonoša',V+'golub',86,[5,8],{ubod:1.4},[S('Preporučeno','merak','udarac',7,4,3),S('Kljun','inat','ubod',8,6,2,{fx:{krv:2}})]),
 paket:E('Zaboravljeni paket',X+'ljutiPoklon',94,[3,6],{rez:1.5},[S('Uz povratnicu','sevdah','rez',7,5,2),S('Otvara se samo','inat','udarac',9,9,1,{fx:{vatra:3}})]),
 sefica:E('Šefica šaltera',V+'teta',320,[3,5],{rez:1.3,udarac:.8},[S('Zatvoreno','inat','udarac',10,5,3),S('Fali vam prilog B','sevdah','ubod',10,6,2,{fx:{pijan:3},own:{stit:16}})]),
 svijecnjak:E('Svijećnjak',V+'svijecnjak',90,[3,6],{udarac:1.4,rez:.8},[S('Vosak','merak','ubod',7,5,2,{fx:{vatra:3}}),S('Plamičak','inat','rez',7,4,3,{fx:{vatra:2}})]),
 zvonar:E('Golub sa zvonika',V+'golub',88,[5,8],{ubod:1.4},[S('S visine','merak','udarac',7,4,3),S('Kljun','inat','ubod',8,6,2)]),
 bezPlace:E('Grobar bez plaće',V+'kuga',104,[3,6],{ubod:1.3},[S('Lopata','inat','udarac',8,5,2),S('Zadnji računi','sevdah','rez',7,4,3,{fx:{krv:2}})]),
 jauk:E('Jauk iz kripte',V+'drekavac',96,[4,7],{udarac:1.3},[S('Jauk','sevdah','udarac',7,4,3,{fx:{pijan:2}}),S('Propuh','dim','rez',8,6,2)]),
 svetac:E('Kameni svetac',V+'kip',330,[2,4],{udarac:1.4,rez:.6},[S('Blagoslov šakom','merak','udarac',10,6,2,{own:{stit:18}}),S('Pokora','sevdah','ubod',9,5,3)]),
 marsovac:E('Marsovac',V+'marsovac',98,[4,7],{rez:1.4},[S('Zraka','sevdah','ubod',7,5,2,{fx:{vatra:2}}),S('Pokus','dim','rez',7,4,3)]),
 meteor:E('Meteor',V+'meteor',116,[2,5],{ubod:1.4,rez:.6},[S('Pad','inat','udarac',9,9,1,{fx:{vatra:3}}),S('Krhotine','merak','udarac',7,4,3)]),
 satelit:E('Satelit',V+'satelit',90,[3,6],{udarac:1.5},[S('Nema signala','sevdah','ubod',7,5,2,{fx:{pijan:2}}),S('Solarna ploča','inat','rez',8,5,2)]),
 iskra:E('Sunčeva iskra',V+'plamenko',88,[4,8],{udarac:1.3,rez:.6},[S('Opeklina','inat','ubod',7,4,3,{fx:{vatra:3}}),S('Bljesak','dim','udarac',8,6,2)]),
 kapetan:E('Kapetan marsovaca',V+'marsovac',320,[4,7],{rez:1.3,udarac:.9},[S('Vodite me za šank','merak','ubod',10,5,3),S('Otmica','sevdah','udarac',11,6,2,{fx:{pijan:3}})]),
 vucja:E('Vučja straža',V+'vukodlak',104,[5,8],{ubod:1.4},[S('Pandže','inat','rez',7,4,3,{fx:{krv:3}}),S('Zavijanje na tvrđavi','sevdah','udarac',8,6,2,{own:{snaga:1}})]),
 bojni:E('Bojni ovan',V+'ovan',112,[3,6],{ubod:1.4,udarac:.7},[S('Rogovi','inat','udarac',8,5,2),S('Proboj vrata','inat','udarac',9,10,1)]),
 zaboravljen:E('Zaboravljeni vojnik',V+'kost',100,[2,5],{udarac:1.5,ubod:.6},[S('Bajuneta','merak','ubod',8,5,2),S('Juriš bez zapovijedi','inat','rez',7,4,3)]),
 nocna:E('Noćna straža',V+'drekavac',98,[4,7],{udarac:1.3},[S('Stoj! Tko ide?','sevdah','udarac',7,4,3),S('Iz mraka','dim','rez',9,6,2)]),
 kula:E('Živa kula',V+'kamenjak',350,[1,3],{udarac:1.4,rez:.6,ubod:.8},[S('Topovska kugla','inat','udarac',12,9,1),S('Odron','merak','udarac',9,5,3,{own:{stit:14}})]),
 zadnjaBoca:E('Zadnja boca',V+'boca',100,[3,6],{udarac:1.5,ubod:.7},[S('Na dušak','rakija','udarac',8,5,2,{fx:{pijan:2}}),S('Krhotina','inat','rez',7,5,2,{fx:{krv:3}})]),
 prolivena:E('Prolivena rakija',V+'mutljag',114,[1,4],{udarac:.7,rez:1.4},[S('Pali se','rakija','ubod',7,5,2,{fx:{vatra:4}}),S('Mrlja na košulji','merak','udarac',8,5,2)]),
 sankerica:E('Ukleta šankerica',V+'vjestica',100,[3,6],{rez:1.4},[S('Miješano piće','rakija','ubod',7,5,2,{fx:{pijan:3}}),S('Račun s kamatom','sevdah','udarac',8,4,3)]),
 vrazjiKonobar:E('Vražji konobar',V+'vrazic',98,[4,7],{udarac:1.3},[S('Pladanj u glavu','inat','udarac',8,5,2),S('Vilica','merak','ubod',7,4,3,{fx:{krv:2}})]),
 izbKrampus:E('Krampus na vratima',V+'krampus',360,[4,7],{ubod:1.3,udarac:.8},[S('Ne možeš ovako unutra','inat','udarac',11,6,2),S('Šiba','inat','rez',9,5,3,{fx:{krv:3}})]),
 bTramvaj:E('Noćni tramvaj',BS+'tramvaj',1000,[4,8],{ubod:1.3,udarac:.8},[S('Zatvaraju se vrata','inat','udarac',11,6,2),S('Zvonce','sevdah','ubod',9,5,3,{fx:{pijan:2}}),S('Zadnja stanica','inat','udarac',18,8,3,{aoe:true,fx:{krv:2},big:true})],{boss:true,slots:4}),
 bTelevizor:E('Stari televizor',BS+'televizor',1020,[3,6],{udarac:1.3,ubod:.8},[S('Snijeg na ekranu','sevdah','ubod',9,5,3,{fx:{pijan:2}}),S('Antena','inat','rez',11,6,2),S('Dnevnik u pola osam','sevdah','udarac',18,8,3,{aoe:true,fx:{pijan:3},big:true})],{boss:true,slots:4}),
 bPecenje:E('Bero Bumbar Deluxe',BS+'pecenje',1050,[3,6],{rez:1.3,udarac:.8},[S('Vrela mast','merak','ubod',10,5,3,{fx:{vatra:3}}),S('Kljove','inat','ubod',11,7,2,{fx:{krv:2}}),S('Cijela na ražnju','merak','udarac',19,8,3,{aoe:true,fx:{vatra:3},big:true})],{boss:true,slots:4}),
 bSalter:E('Čuvar reda',BS+'queueWarden',1080,[3,6],{rez:1.2,ubod:.9},[S('Pečat','inat','udarac',12,7,2),S('Uzmite broj','sevdah','ubod',10,5,3,{own:{stit:18}}),S('Pauza do daljnjega','sevdah','udarac',19,8,3,{aoe:true,fx:{pijan:3},big:true})],{boss:true,slots:4}),
 bArkandeo:E('Arkanđeo',BS+'arkandeo',1100,[4,7],{udarac:1.2,rez:.8},[S('Popis pojedenog','sevdah','rez',10,5,3),S('Ognjeni mač','inat','rez',12,7,2,{fx:{vatra:4}}),S('Sudnji stol','merak','ubod',20,8,3,{aoe:true,fx:{vatra:4},big:true})],{boss:true,slots:4}),
 bPeka:E('Leteća peka',BS+'letecaPeka',1120,[4,8],{ubod:1.3,rez:.7},[S('Žar odozgo','dim','ubod',10,5,3,{fx:{vatra:3}}),S('Otmica janjetine','merak','udarac',12,7,2),S('Ispod peke','dim','udarac',20,8,3,{aoe:true,fx:{vatra:4},big:true})],{boss:true,slots:4}),
 bPobednik:E('Pobednik',BS+'pobednik',1160,[3,7],{ubod:1.2,rez:.8},[S('Brončani mač','inat','rez',12,7,2,{fx:{krv:3}}),S('Lovorov vijenac','merak','ubod',10,5,3,{own:{snaga:1}}),S('Silazak sa stupa','inat','udarac',21,8,3,{aoe:true,big:true})],{boss:true,slots:4}),
 bKafanaKing:E('Kralj kafane',BS+'kafanaKing',1220,[3,7],{udarac:1.2,ubod:.9},[S('Violina uz uho','sevdah','rez',11,5,3,{fx:{pijan:2}}),S('Plati ili pjevaj','rakija','udarac',13,7,2,{fx:{vatra:3}}),S('Još jednom, svi!','sevdah','udarac',22,8,3,{aoe:true,fx:{pijan:4},big:true})],{boss:true,slots:4}),
 bKutijas:E('Kutijaš',BS+'kutijas',600,[2,5],{rez:1.4,udarac:.8},[S('Skok','inat','udarac',7,6,2),S('Selotejp','merak','rez',6,4,3),S('Krhko! Ne bacaj!','inat','udarac',11,7,3,{aoe:true,big:true})],{boss:true,slots:3}),
 bJogurt:E('Jogurt Titan',BS+'jogurt',600,[2,5],{rez:1.3,udarac:.8},[S('Kiseli val','merak','udarac',7,5,2,{fx:{pijan:1}}),S('Žlica','inat','ubod',6,4,3),S('Rok trajanja','merak','ubod',11,7,3,{aoe:true,fx:{pijan:2},big:true})],{boss:true,slots:3}),
 bMasnoca:E('Masna santa',BS+'masnoca',620,[1,4],{ubod:1.4,udarac:.7},[S('Povlačenje','merak','udarac',7,5,2),S('Čep u odvodu','dim','udarac',6,4,3,{own:{stit:10}}),S('Sve što si prolio','merak','udarac',11,7,3,{aoe:true,fx:{pijan:2},big:true})],{boss:true,slots:3}),
 bSarma:E('Kralj sarme',BS+'sarmaBoss',600,[2,5],{rez:1.4,udarac:.9},[S('Kotrljanje','inat','udarac',7,6,2),S('List po list','merak','rez',6,4,3),S('Sedmi dan je najbolja','merak','udarac',11,7,3,{aoe:true,fx:{pijan:2},big:true})],{boss:true,slots:3}),
 bKrofna:E('Kraljica krofna',BS+'krofna',580,[4,7],{ubod:1.3,udarac:.8},[S('Odskok','merak','udarac',7,5,2),S('Ljepljiva glazura','sevdah','ubod',6,4,3,{fx:{pijan:1}}),S('Šećerni šok','merak','ubod',11,7,3,{aoe:true,fx:{vatra:2},big:true})],{boss:true,slots:3}),
 bZmaj:E('Zmaj s mosta',BS+'zmajLj',600,[4,7],{ubod:1.3,rez:.8},[S('Rep','inat','udarac',7,6,2),S('Vatreni dah','dim','ubod',6,4,3,{fx:{vatra:3}}),S('Promjena zraka','dim','udarac',11,7,3,{aoe:true,fx:{vatra:4},big:true})],{boss:true,slots:3}),
 bKotao:E('Pakleni kotao',BS+'kotao',620,[2,5],{ubod:1.3,udarac:.8},[S('Mjehur','dim','udarac',7,5,2,{fx:{vatra:3}}),S('Prskanje','inat','ubod',6,4,3,{fx:{vatra:2}}),S('Kipi!','dim','udarac',11,7,3,{aoe:true,fx:{vatra:5},big:true})],{boss:true,slots:3}),
 bKerber:E('Tornjak Kerber',BS+'kerber',600,[5,8],{udarac:1.3,ubod:.8},[S('Tri ugriza','inat','ubod',6,4,3,{fx:{krv:2}}),S('Šapa','inat','udarac',7,6,2),S('Dobar pas, loš dan','inat','rez',11,7,3,{aoe:true,fx:{krv:4},big:true})],{boss:true,slots:3}),
 bAndeo:E('Kameni anđeo',BS+'andeo',620,[2,5],{udarac:1.4,rez:.7},[S('Krilo','merak','rez',7,6,2),S('Pogled u stranu','sevdah','ubod',6,4,3,{own:{stit:14}}),S('Ne trepći','sevdah','udarac',11,7,3,{aoe:true,fx:{pijan:3},big:true})],{boss:true,slots:3}),
 bInspektor:E('Sanitarni inspektor',BS+'inspektor',580,[3,6],{ubod:1.3,udarac:.9},[S('Dlaka u juhi','sevdah','ubod',6,4,3),S('Sprej','dim','udarac',7,5,2,{fx:{pijan:2}}),S('Zatvara se objekt','inat','rez',11,7,3,{aoe:true,fx:{krv:3},big:true})],{boss:true,slots:3}),
 bLutka:E('Lutka iz kutije',BS+'lutka',560,[5,9],{rez:1.3,ubod:.8},[S('Opruga','inat','udarac',7,6,2),S('Smijeh','sevdah','ubod',6,4,3,{fx:{pijan:2}}),S('Okreni ručicu','sevdah','udarac',11,7,3,{aoe:true,fx:{krv:3},big:true})],{boss:true,slots:3}),
 bBurek:E('Kralj Burek',BS+'burek',600,[3,6],{rez:1.4,udarac:.8},[S('Spirala','merak','udarac',7,5,2),S('Masni papir','merak','ubod',6,4,3,{fx:{vatra:2}}),S('Burek je samo s mesom','inat','udarac',11,7,3,{aoe:true,big:true})],{boss:true,slots:3}),
 bCevap:E('Div ćevap',BS+'cevap',620,[3,6],{rez:1.4,ubod:.9},[S('Zalet s roštilja','inat','udarac',7,6,2,{fx:{vatra:2}}),S('Luk u oko','merak','ubod',6,4,3),S('Deset u pola','inat','udarac',11,7,3,{aoe:true,fx:{vatra:3},big:true})],{boss:true,slots:3}),
 bAjvar:E('Ajvar golem',BS+'ajvar',600,[2,5],{udarac:1.4,ubod:.8},[S('Ljuta šaka','inat','udarac',7,5,2,{fx:{vatra:3}}),S('Poklopac','merak','rez',6,4,3),S('Zimnica','inat','ubod',11,7,3,{aoe:true,fx:{vatra:5},big:true})],{boss:true,slots:3}),
 bZvono:E('Veliko zvono',BS+'zvono',640,[1,4],{ubod:1.4,udarac:.7},[S('Bim','sevdah','udarac',7,6,2),S('Bam','sevdah','udarac',6,4,3,{fx:{pijan:2}}),S('Zvoni tebi','sevdah','udarac',11,7,3,{aoe:true,fx:{pijan:4},big:true})],{boss:true,slots:3}),
 bMjesec:E('Mjesec kifla',BS+'mjesec',600,[3,7],{udarac:1.3,rez:.8},[S('Srp','inat','rez',7,5,2,{fx:{krv:2}}),S('Mrvice u orbiti','merak','ubod',6,4,3),S('Puni mjesec','sevdah','udarac',11,7,3,{aoe:true,own:{snaga:1},big:true})],{boss:true,slots:3})
};
O.CHAPTERS=[
 {id:'podrum',n:'Podrum ispod kafane',lv:1,pow:2,hp:1.3,foes:['stakor','boca','mutljag','zohar'],elite:'kotlic',boss:'bStakor',alt:['bKutijas','bJogurt'],d:'Netko jede zalihe. Siđi i vidi tko.'},
 {id:'sava',n:'Potopljena Sava',lv:3,pow:2,hp:1.15,foes:['zaba','rusalka','lubenica','krokodil'],elite:'krokodil',boss:'bSom',alt:['bMasnoca'],d:'Voda je došla do prvog kata, a som do pregovora.'},
 {id:'bozic',n:'Božićna kafana',lv:4,pow:2,hp:1,foes:['sob','snjegovic','kuglica','ljutiPoklon'],elite:'miniDeda',boss:'bMraz',alt:['bSarma'],d:'Deda Mraz je popio pola šanka i ne ide kući.'},
 {id:'kuca',n:'Bakina kuća',lv:5,pow:2,hp:.95,foes:['prasina','papucica','usisavac','skare'],elite:'teta',boss:'bBaka',alt:['bKrofna'],d:'Izuj se. Odmah.'},
 {id:'most',n:'Stari most',lv:7,pow:1,hp:1,foes:['kamenjak','ovan','golub','inkasator'],elite:'kip',boss:'bMost',alt:['bZmaj'],d:'Mostarina se plaća. U krvi ili u kovanicama.'},
 {id:'pakao',n:'Pakao',lv:9,pow:0,hp:0.85,foes:['vrazic','plamenko','kost','kuga'],elite:'krampus',boss:'bVrag',alt:['bKotao','bKerber'],d:'Stol je rezerviran na tvoje ime.'},
 {id:'nebo',n:'Nebeski stol',lv:11,pow:-3,hp:.72,foes:['vukodlak','vjestica','drekavac','kuga'],elite:'domovoj',boss:'bGazda',alt:['bAndeo'],d:'Veliki Gazda čeka. Račun plaća onaj tko izgubi.'},
 {id:'ulica',n:'Zadnji tramvaj',lv:12,pow:-1,hp:.76,foes:['cistac','nocniStakor','kontrolor','bljuzga'],elite:'susjed',boss:'bTramvaj',alt:['bInspektor'],d:'Tri su ujutro. Sljedeći tramvaj vozi ravno na tebe.'},
 {id:'tavan',n:'Tavan',lv:13,pow:0,hp:.85,foes:['stiropor','lutak','staraPrasina','zahrdjale'],elite:'tavanski',boss:'bTelevizor',alt:['bLutka'],d:'Netko je gore ostavio upaljen televizor. Prije trideset godina.'},
 {id:'kuhinja',n:'Velika kuhinja',lv:14,pow:-1,hp:.9,foes:['kriska','lonac','ulje','zacin'],elite:'prezrela',boss:'bPecenje',alt:['bBurek','bCevap','bAjvar'],d:'Nedjeljni ručak se predomislio i sad on jede goste.'},
 {id:'salter',n:'Šalter broj 3',lv:15,pow:0,hp:.8,foes:['ovrsitelj','klijent','pismonosa','paket'],elite:'sefica',boss:'bSalter',d:'Imaš broj 8.412. Trenutno je na redu 11.'},
 {id:'katedrala',n:'Katedrala',lv:16,pow:0,hp:.8,foes:['svijecnjak','zvonar','bezPlace','jauk'],elite:'svetac',boss:'bArkandeo',alt:['bZvono'],d:'Gore imaju popis svega što si pojeo. Dug je.'},
 {id:'svemir',n:'Janjetina u orbiti',lv:17,pow:0,hp:.95,foes:['marsovac','meteor','satelit','iskra'],elite:'kapetan',boss:'bPeka',alt:['bMjesec'],d:'Selo je izgubilo janje. Ti si izgubio tlo pod nogama.'},
 {id:'tvrdava',n:'Stara tvrđava',lv:18,pow:0,hp:.9,foes:['vucja','bojni','zaboravljen','nocna'],elite:'kula',boss:'bPobednik',d:'Spomenik je sišao sa stupa i traži protivnika.'},
 {id:'zadnja',n:'Zadnja kafana',lv:20,pow:1,hp:.75,foes:['zadnjaBoca','prolivena','sankerica','vrazjiKonobar'],elite:'izbKrampus',boss:'bKafanaKing',d:'Iza nje nema ničega. Zato svi ostaju do jutra.'}
];
/* every boss and the chapter it lives in; a boss can be met anywhere, so its strength is fitted to the place */
O.HOME={}; O.CHAPTERS.forEach(function(c,i){ [c.boss].concat(c.alt||[]).forEach(function(b){ O.HOME[b]=i; }); });
function might(e){ return (e.sk[0].b+e.sk[1].b+(e.sk[0].c*e.sk[0].k+e.sk[1].c*e.sk[1].k)/2)/2; }
O.fit=function(ch,id){ var m=O.ENEMIES[ch.boss],e=O.ENEMIES[id]; return {elv:ch.lv+1,epow:ch.pow+Math.round(might(m)-might(e)),ehp:ch.hp*m.hp/e.hp,slots:m.slots}; };
/* "Bez fajronta": boss after boss, each one level up; past the last chapter they also hit harder */
O.fajStart=function(rec){ return Math.max(1,Math.floor(rec*.6)); }; /* rec: level of the hardest finished chapter */
O.fajront=function(id,lv){ var ch=O.CHAPTERS.filter(function(c){ return c.lv<=lv; }).sort(function(a,b){ return b.lv-a.lv; })[0],over=lv-ch.lv,f=O.fit(ch,id); f.elv+=over; f.epow+=Math.floor(over/2); return f; };

/* ---------- souvenirs (found on the way, last one expedition) ---------- */
O.GIFTS={
 cavao:['Čavao','sprites/v37/t_cavao','Tvoje krvarenje je jače za 1.',{krv:1}],
 mangal:['Mangal','items/mangal','Tvoja vatra je jača za 1.',{vatra:1}],
 rakija2:['Domaća rakija','items/rakija2','Tvoje pijanstvo je jače za 1.',{pijan:1}],
 zub:['Zlatni zub','sprites/v37/t_zub','Ubod radi 20 % više štete.',{ubod:.2}],
 zvaka:['Žvaka','sprites/v37/t_zvaka','Udarac radi 20 % više štete.',{udarac:.2}],
 noz:['Djedov nož','items/noz','Rez radi 20 % više štete.',{rez:.2}],
 djetelina:['Djetelina','sprites/v37/t_djetelina','Glava pada 5 % češće.',{luck:.05}],
 karta:['Stara karta','sprites/v37/t_karta','25 % više KM iz borbi.',{km:.25}],
 konac:['Crveni konac','sprites/v37/t_konac','Svi počinju borbu s 10 štita.',{startShield:10}],
 krunica:['Krunica','sprites/v37/t_krunica','Nakon borbe svi vrate 10 % života.',{afterHeal:.1}],
 magnetic:['Magnetić s mora','sprites/v37/t_magnetic','Biraš između 4 suvenira umjesto 3.',{choices:1}],
 razgled:['Razglednica','sprites/v37/t_razgled','Svi počinju borbu s +10 nerava.',{startNerv:10}],
 spil:['Špil za belu','sprites/v37/t_spil','Sloga daje još +1 snage.',{sloga:1}],
 cep:['Čep s nagradom','sprites/v37/t_cep','Borbu počinješ s po 1 od svakog poroka.',{startRes:1}],
 glog:['Glogov kolac','items/glog','30 % više štete ošamućenima.',{stagDmg:.3}],
 gusle:['Gusle','items/gusle','Dobiven sudar diže još 4 nerva.',{clashNerv:4}],
 energy:['Energetsko piće','items/energy','U prvom potezu svi imaju +2 snage.',{startPow:2}],
 kisobran:['Kišobran','items/kisobran','Obrana daje 50 % više štita.',{guard:.5}],
 nazar:['Nazar','items/nazar','Jednom u ekspediciji spasi člana od pada.',{revive:1}],
 burek3:['Trostruki burek','items/burek3','Svi imaju 12 % više života.',{hp:.12}],
 potkova:['Potkova','items/potkova','Svi su brži za 1.',{spd:1}]
};
/* ---------- town: name, district, effect per level, price of each level, what the owner says ---------- */
O.DIST={trg:'Trg',obrt:'Obrtnička ulica',rub:'Rub grada'};
O.BUILD={
 kafana:['Kafana','trg','Likovi za šankom su jeftiniji za 10 % po razini.',[60,110,180],'Jedan za put? Uvijek jedan za put.'],
 regruti:['Dvorana za regrute','trg','Novi likovi dolaze 1 razinu jači po razini zgrade.',[50,100,160],'Tražim hrabre. Ili barem žive.'],
 opcina:['Općina','trg','Gradnja je 8 % jeftinija po razini.',[60,100,150],'Sjećam se kad je ovdje bila samo kafana.'],
 zbirka:['Zbirka','trg','3 % više štete po razini neprijateljima koje si već pobijedio.',[50,90,150],'Imaš li što rijetko? Plaćam dobro.'],
 trofeji:['Dvorana trofeja','trg','Svako prijeđeno poglavlje daje 1 % štete po razini.',[60,110,180],'Koljeno mi kaže da je boss blizu.'],
 stozer:['Stožer','trg','Otključava teže ekspedicije: jači neprijatelji, 35 % više KM po stupnju.',[80,140,220],'Vijesti iz tame: još je tamno.'],
 kovac:['Kovač','obrt','Cijeli odred radi 5 % više štete po razini.',[70,130,220],'Oružje ti je tupo. Daj da ga sredim.'],
 radionica:['Radionica oružja','obrt','Specijali rade 8 % više štete po razini.',[60,110,180],'Ako ne puca, dobro udara.'],
 alkemicar:['Alkemičar','obrt','Borbu počinješ s 1 nasumičnim porokom više po razini.',[50,100,160],'Ne pij zeleno. Osim ako moraš.'],
 pivovara:['Pivovara','obrt','Borbe donose 10 % više KM po razini.',[50,100,170],'Ja sam jednom pobijedio Deda Mraza. U snu.'],
 trznica:['Tržnica','obrt','Trgovine u ekspediciji su 10 % jeftinije po razini.',[40,80,130],'Samo danas: sve po duploj cijeni!'],
 riznica:['Riznica','obrt','Kad prijeđeš poglavlje, dobiješ još 10 % zarađenih KM po razini.',[60,110,180],'Novac voli društvo.'],
 skladiste:['Skladište','obrt','Ekspediciju počinješ s 1 suvenirom po razini.',[90,170,280],'Negdje je tu. Ne pitaj gdje.'],
 ambulanta:['Ambulanta','rub','Nakon svake borbe svi vrate 4 % života po razini.',[60,120,200],'Stres ubija više od bossova, prijatelju.'],
 farma:['Farma','rub','Svi imaju 3 % više života po razini.',[50,100,170],'Sarma raste dobro ove godine.'],
 staja:['Staja','rub','Svi su brži za 1 u prva 2 poteza borbe po razini.',[50,90,150],'Konji znaju kad se sprema spust.'],
 straza:['Stražarnica','rub','Svi počinju borbu s 5 štita po razini.',[50,90,150],'Grad je siguran. Više-manje.'],
 ceh:['Ceh pustolova','rub','Elite i bossovi donose 12 % više KM po razini.',[60,110,170],'Posla ima. Samo je opasan.'],
 groblje:['Groblje','rub','Pali se nakon dobivene borbe sami dignu s 10 % života po razini.',[70,130,210],'Kod mene je uvijek mirno.'],
 zmajevi:['Utočište zmajeva','rub','Zmaj leti s odredom i na kraju poteza pali jednog neprijatelja. Raste s razinom.',[100,190,300],'Zmajevi vole sarmu. Tko ne voli?']
};
/* ---------- districts: expensive late-game quarters (original) ----------
   One blueprint (boss drop) + a lot of KM each. Built once, permanent.
   Keys are also flags on Battle.t (town) merged in odred-ui.js. */
O.DISTRICTS={
 distBanka:['Banka','Kamata: na kraju poglavlja dobiješ 5 % svojih KM (najviše 200).',650,'Novac koji spava, zarađuje.'],
 distZitnica:['Žitnica','Zalihe hrane: nakon svake dobivene borbe odred vrati još 4 % života, a topli obrok u trgovini je upola jeftiniji.',450,'Pun trbuh, mirna glava.'],
 distKazaliste:['Kazalište','Predstava prije puta: ekspediciju počinješ s +12 živaca i zadržavaš 75 % živaca između borbi umjesto pola.',500,'Plačemo od smijeha. Skoro.'],
 distKartograf:['Kartograf','Bolje karte: borbe donose 15 % više KM, a tvoji udarci imaju 6 % šanse za kritičan pogodak (×1,5 štete).',550,'Svaka prečica ima cijenu. Ova je isplativa.'],
 distRatnicka:['Ratnička četvrt','Napadači i Štitovi rade 8 % više štete.',700,'Ovdje se spava s čizmama.'],
 distKafanska:['Kafanska četvrt','Podrška i Ometači rade 8 % više štete.',700,'Najbolje taktike nastaju za šankom.'],
 distBakina:['Bakina četvrt','Iscjelitelji rade 8 % više štete, a svako liječenje odreda jače je za 25 %.',600,'Jesi li jeo? Sad ćeš.']
};
O.identity=function(id){ var h=O.HEROES[id]; return h?{title:h.role+' · '+h.pasn,ego:h.sp.n}:null; };
/* ---------- events ---------- */
O.EVENTS=[
 {n:'Pokvareni automat',t:'Automat za kavu trese se i svijetli. Netko je na njega napisao „RADI“.',o:[['Udari ga šakom','50 %: +60 KM. Inače svi gube 8 života.',{coin:[{km:60},{hurt:8}]}],['Popij što izađe','Svi dobiju +12 nerava.',{nerv:12}]]},
 {n:'Baba na klupi',t:'„Jeste li jeli?“ pita baba koju nitko od vas ne poznaje. Odgovor je već na tanjuru.',o:[['Pojedi sve','Svi vrate 30 % života, ali gube 5 nerava.',{heal:.3,nerv:-5}],['Reci da žuriš','Baba ti gurne nešto u džep: nasumični suvenir.',{gift:1}]]},
 {n:'Kartanje u hodniku',t:'Trojica igraju belu i traže četvrtog. Ulog je mali, tvrde.',o:[['Uloži 40 KM','50 %: vrati se 110 KM.',{pay:40,coin:[{km:110},{}]}],['Samo gledaj','Naučiš trik: +20 KM.',{km:20}]]},
 {n:'Oltar od gajbi',t:'Netko je složio oltar od praznih gajbi. Miri na tamjan i pivo.',o:[['Ostavi žrtvu','Svi gube 12 života, dobiješ suvenir.',{hurt:12,gift:1}],['Prekriži se i idi','Svi dobiju +8 nerava.',{nerv:8}]]},
 {n:'Harmonikaš bez publike',t:'Svira već tri dana. Kaže da ne zna kako stati.',o:[['Zapjevaj s njim','Svi dobiju +18 nerava i gube 5 života.',{nerv:18,hurt:5}],['Ubaci mu 20 KM','Svi vrate 20 % života.',{pay:20,heal:.2}]]},
 {n:'Kontrola karata',t:'„Karte na pregled.“ Nalaziš se u podrumu, ali uniforma izgleda uvjerljivo.',o:[['Plati kaznu od 30 KM','Dobiješ potvrdu, koja je suvenir.',{pay:30,gift:1}],['Raspravljaj se','50 %: +45 KM. Inače svi gube 10 nerava.',{coin:[{km:45},{nerv:-10}]}]]},
  {n:'Zlatna vrata iza šanka',t:'Vrata bez kvake, ali s cjenikom. Iza njih nešto zvecka — ili reži.',o:[['Provali ramenom','50 %: +90 KM i suvenir. Inače svi gube 14 života.',{coin:[{km:90,gift:1},{hurt:14}]}],['Pokućaj pristojno','Netko otvori prorez: svi dobiju +10 nerava.',{nerv:10}]]},
  {n:'Šah s kosturom',t:'Kostur sjedi za pločom već sto godina. Jedan potez, živi čovječe.',o:[['Uloži 35 KM','50 %: vrati se 120 KM i +10 nerava.',{pay:35,coin:[{km:120,nerv:10},{}]}],['Odustani od partije','Kostur kimne s poštovanjem: svi vrate 15 % života.',{heal:.15}]]},
  {n:'Prokleti pladanj',t:'Na pladnju je sve što voliš. I jedna stvar koju ne prepoznaješ.',o:[['Uzmi sve','Svi gube 10 života, dobiješ suvenir i 40 KM.',{hurt:10,gift:1,km:40}],['Uzmi samo kruh','Sigurno: svi vrate 20 % života.',{heal:.2}]]},
  {n:'Trkač s računom',t:'Konobar trči s računom od 1987. Gospodine, zaboravili ste platiti!',o:[['Bježi preko stolova','50 %: +70 KM. Inače svi gube 10 života i 8 nerava.',{coin:[{km:70},{hurt:10,nerv:-8}]}],['Plati stari dug od 25 KM','Konobar plače od sreće: svi vrate 25 % života i +12 nerava.',{pay:25,heal:.25,nerv:12}]]},
  {n:'Tihi zbor iz podruma',t:'Ispod poda netko pjeva u četiri glasa. Pjesma zna tvoje ime.',o:[['Pjevaj s njima','Svi dobiju +20 nerava, ali gube 6 života.',{nerv:20,hurt:6}],['Slušaj sa stepenica','Mirno: svi vrate 12 % života.',{heal:.12}]]}
];
/* risk label for an event option, so the choice reads before it is clicked */
O.eventRisk=function(x){ x=x||{};
  if(x.coin)return {k:'rizik',t:'Rizik 50 %',d:'Kovanica odlučuje: velika nagrada ili kazna.'};
  if(x.pay)return {k:'ulog',t:'Ulog '+x.pay+' KM',d:'Plaćaš unaprijed, ishod je siguran.'};
  if(x.hurt)return {k:'cijena',t:'Cijena u krvi',d:'Svi gube života, ali nagrada je sigurna.'};
  return {k:'sigurno',t:'Sigurno',d:'Bez kocke i bez cijene.'}; };
/* synergy hint for a souvenir given what the squad already carries and who is in it */
var GIFT_PAIRS={cavao:['noz','glog'],mangal:['rakija2','energy'],rakija2:['mangal','cep'],zub:['glog','cavao'],
 zvaka:['noz','energy'],noz:['cavao','zvaka'],djetelina:['gusle','karta'],karta:['djetelina','magnetic'],
 konac:['kisobran','nazar'],krunica:['razgled','burek3'],magnetic:['karta','djetelina'],razgled:['krunica','gusle'],
 spil:['cep','gusle'],cep:['spil','rakija2'],glog:['zub','cavao'],gusle:['spil','djetelina'],
 energy:['zvaka','mangal'],kisobran:['konac','nazar'],nazar:['konac','kisobran'],burek3:['krunica','potkova'],potkova:['burek3','energy']};
O.giftSynergy=function(id,owned,team){ var g=O.GIFTS[id]; if(!g)return ''; var fx=g[3],out=[],key=Object.keys(fx)[0];
  (GIFT_PAIRS[id]||[]).forEach(function(q){ if((owned||[]).indexOf(q)>=0)out.push('Slaže se sa suvenirom '+O.GIFTS[q][0]+'.'); });
  var stat={vatra:'vatru',krv:'krvarenje',pijan:'pijanstvo'}[key];
  (team||[]).forEach(function(hid){ var h=O.HEROES[hid]; if(!h)return;
    var cards=h.sk.concat([h.sp]);
    if(stat&&cards.some(function(s){ return s.fx&&s.fx[key]; }))out.push(h.n+' već radi '+stat+' — ovo je pojačava.');
    ['udarac','rez','ubod'].forEach(function(tp){ if(fx[tp]&&cards.filter(function(s){ return s.t===tp; }).length>=2)out.push(h.n+' ima više napada vrste '+O.TYPES[tp]+'.'); });
    if(fx.sloga&&cards.some(function(s){ return s.v==='sevdah'; }))out.push('Sloga + '+h.n+': isti porok u potezu nosi još više.');
    if(fx.guard&&h.role==='Štit')out.push(h.n+' je štit odreda — obrana mu vrijedi više.');
    if(fx.hp&&h.role==='Štit')out.push('Više života za '+h.n+', koji prima udarce za sve.');
    if(fx.startRes&&h.pas&&h.pas.startRes)out.push(h.n+' već puni poroke — specijali dolaze ranije.'); });
  return out.filter(function(x,i,a){ return a.indexOf(x)===i; }).slice(0,2).join(' '); };
O.TIPS=[
 'Sudar je najbolja obrana: neprijatelj koji izgubi sudar ne napadne uopće.',
 'Brži od neprijatelja? Možeš mu ukrasti napad koji je gađao nekog drugog.',
 'Tri karte istog poroka u potezu daju slogu: +2 snage svakoj od njih.',
 'Kovanice padaju bolje kad su živci dobri. Dobij par sudara pa udari najjačim.',
 'Crtica na traci života je prag. Kad ga probiješ, neprijatelj je ošamućen i prima 60 % više štete.',
 'Tko nema naredbu, sam se brani. Zaboravljen član ekipe nije izgubljen potez.',
 'Specijal troši poroke koje skupljaš kartama. Bez skupljanja nema specijala.',
 'Bossov veliki napad gađa sve. Dobij sudar protiv njega ili digni obranu.',
 'Slabost neprijatelja piše pored njegova imena. Prava vrsta napada vrijedi više od jake karte.',
 'KM ostaju tvoje i kad izgubiš. Poraz je samo skuplji trening.',
 'Elite nose žetone. Teži put na karti brže puni pladanj.',
 'Isti gost dvaput nije propao: Željko upiše recke, a za njih biraš koga hoćeš.',
 'Suvenir koji se slaže s odredom svijetli zlatno pri izboru — pročitaj zašto prije nego klikneš.',
 'Događaj s oznakom Rizik 50 % je kocka: uzmi ga kad si zdrav, preskoči kad jedva stojiš.'
];

/* ---------- maths ---------- */
O.lvHp=function(l){ return 1+.07*(l-1); }; O.lvDmg=function(l){ return 1+.05*(l-1); }; O.lvPow=function(l){ return Math.floor((l-1)/2); };
O.lvCost=function(l){ return 18+8*(l-1); }; O.MAXLV=20; O.BIG=110;
O.hpMul=function(town,gifts){ return 1+.03*(town.farma||0)+gifts.reduce(function(s,g){ return s+(O.GIFTS[g][3].hp||0); },0); };
function binom(k,p){ var d=[1]; for(var i=0;i<k;i++){ var n=[]; for(var j=0;j<=d.length;j++) n[j]=(d[j]||0)*(1-p)+(j?d[j-1]*p:0); d=n; } return d; }
/* chance that A wins the whole clash */
O.winChance=function(a,b){ var memo={};
  function f(i,j){ if(!j)return 1; if(!i)return 0; var key=i*10+j; if(memo[key]!==undefined)return memo[key];
    var A=binom(i,a.p),B=binom(j,b.p),w=0,l=0;
    for(var x=0;x<=i;x++)for(var y=0;y<=j;y++){ var pa=a.b+a.c*x,pb=b.b+b.c*y; if(pa>pb)w+=A[x]*B[y]; else if(pb>pa)l+=A[x]*B[y]; }
    return memo[key]=(w+l)?(w*f(i,j-1)+l*f(i-1,j))/(w+l):.5; }
  return f(a.k,b.k); };
O.verdict=function(w){ return w>=.85?['Dominiraš','s5']:w>=.62?['Povoljno','s4']:w>=.4?['Izjednačeno','s3']:w>=.18?['Loše','s2']:['Beznadno','s1']; };

/* ---------- battle ---------- */
function newUnit(id,side,def,lv,extra){ var u={id:id,side:side,def:def,n:def.n,lv:lv,nerv:0,st:{},fresh:{},stag:0,spd:0,dead:false};
  u.max=Math.round(def.hp*O.lvHp(lv)*((extra&&extra.hp)||1)); u.hp=u.max; u.thr=def.boss?[.66,.33]:[.5]; return u; }
O.Battle=function(o){ /* o: team [{id,lv,hp,nerv}], waves [[enemyId]], elv, gifts, dmg */
  var B=this; B.gifts=o.gifts||[]; B.dmgMul=o.dmg||1; B.elv=o.elv; B.epow=o.epow||0; B.t=o.town||{}; B.known=o.known||{}; B.ehp=o.ehp||1; B.waves=o.waves; B.wave=0; B.turn=0; B.res={}; B.nazar=o.nazar; B.n=0;
  for(var v in O.VICES)B.res[v]=B.g('startRes')+B.pasSum('startRes',o.team);
  for(var q=0;q<(B.t.alkemicar||0);q++)B.res[pick(Object.keys(O.VICES))]++;
  B.heroes=o.team.map(function(t){ var h=newUnit(t.id,'h',O.HEROES[t.id],t.lv,{hp:O.hpMul(B.t,B.gifts)}); h.hp=clamp(t.hp===undefined?h.max:Math.round(t.hp*h.max),1,h.max); h.nerv=t.nerv||0; h.bag=[]; h.hand=[draw(h),draw(h)]; return h; });
  B.heroes.forEach(function(h){ h.nerv=clamp(h.nerv+B.g('startNerv')+B.pas('startNerv'),-30,30); var ss=B.g('startShield')+5*(B.t.straza||0); if(ss)h.st.stit=ss; if(B.g('startPow'))h.st.snaga=B.g('startPow'); });
  B.slots=o.slots||0; B.keepShield=true; B.spawn(); };
function draw(h){ if(!h.bag.length)h.bag=shuffle([0,0,0,1,1,2]); return h.bag.pop(); }
var P=O.Battle.prototype;
P.g=function(k){ return this.gifts.reduce(function(s,id){ return s+(O.GIFTS[id][3][k]||0); },0); };
P.pasSum=function(k,team){ return team.reduce(function(s,t){ return s+(O.HEROES[t.id].pas[k]||0); },0); };
P.pas=function(k){ return this.heroes.reduce(function(s,h){ return s+(h.dead?0:h.def.pas[k]||0); },0); };
P.alive=function(side){ return (side==='h'?this.heroes:this.foes).filter(function(u){ return !u.dead; }); };
P.unit=function(id){ return this.heroes.concat(this.foes).filter(function(u){ return u.id===id; })[0]; };
P.spawn=function(){ var B=this; B.foes=B.waves[B.wave].map(function(id){ return newUnit('e'+(B.n++),'e',O.ENEMIES[id],B.elv,{hp:B.ehp}); }); B.foes.forEach(function(f,i){ f.eid=B.waves[B.wave][i]; }); B.alive('h').forEach(function(h){ var x=h.def.pas.openFx; if(x)B.foes.forEach(function(f){ for(var k in x)B.addSt(f,k,x[k]); }); }); };
P.p=function(u){ return clamp(.5+u.nerv/100+(u.side==='h'?this.g('luck')+(u.def.pas.luck||0):0),.05,.95); };
P.skill=function(h,ord){ return ord.k==='sp'?h.def.sp:h.def.sk[h.hand[ord.i]]; };
P.canSp=function(h){ var c=h.def.sp.cost,used={}; var B=this;
  B.orderList&&B.orderList.forEach(function(o){ if(o.k==='sp'&&o.h!==h.id){ var cc=B.unit(o.h).def.sp.cost; for(var v in cc)used[v]=(used[v]||0)+cc[v]; } });
  for(var v in c)if(B.res[v]-(used[v]||0)<c[v])return false; return true; };
P.startTurn=function(){ var B=this,ev=[]; B.turn++; B.orderList=[];
  B.alive('h').forEach(function(h){ h.spd=irnd(h.def.spd[0],h.def.spd[1])+B.g('spd')+(B.turn<=2*(B.t.staja||0)?1:0); var sh=(h.def.pas.turnShield||0)+B.pas('teamShield'); if(sh)h.st.stit=(h.st.stit||0)+sh; B.nerve(h,B.pas('turnNerv')); });
  var fire=B.pas('fireTurn');
  B.alive('e').forEach(function(e){ if(fire&&e.st.vatra)e.st.vatra+=fire; });
  B.heroes.concat(B.foes).forEach(function(u){ if(!u.dead&&u.nerv<=-30){ u.nerv=0; u.stag=Math.max(u.stag,1); ev.push(B.ev({e:'panic',a:u.id})); } });
  var pool=[];
  B.alive('e').forEach(function(e){ e.slots=[]; if(e.stag)return; var n=(e.def.boss&&B.slots)||e.def.slots||1; if(e.def.boss&&e.hp<e.max*.34)n++;
    for(var i=0;i<n;i++){ if(!pool.length)pool=shuffle(B.alive('h').slice()); var t=pool.pop();
      var sk=e.def.sk[e.def.boss?(i===0&&B.turn%3===0?2:irnd(0,1)):(rnd()<.6?0:1)];
      e.slots.push({u:e.id,i:i,spd:irnd(e.def.spd[0],e.def.spd[1]),sk:sk,t:t.id}); } });
  return ev; };
/* resonance: how many ordered cards share a vice */
P.sloga=function(v){ var B=this,n=B.orderList.filter(function(o){ return o.k!=='gard'&&B.skill(B.unit(o.h),o).v===v; }).length; return n<2?0:[0,0,1,2,4][Math.min(n,4)]+B.g('sloga')+B.pas('sloga'); };
P.power=function(u,sk,t,vice){ var b=sk.b+(u.side==='h'?O.lvPow(u.lv):this.epow)+(u.st.snaga||0)-(u.st.pijan||0); if(sk.vs&&t&&t.st[sk.vs[0]])b+=sk.vs[1]; if(vice)b+=vice; var s=u.def.pas; if(s){ if(s.rage&&u.hp<u.max/2)b+=s.rage; if(s.first&&this.turn<=2)b+=s.first; } return b; };
P.side=function(u,sk,t,bonus){ return {b:Math.max(0,this.power(u,sk,t,bonus)),c:sk.c,k:sk.k,p:this.p(u)}; };
P.heroSide=function(h,o,t,slot){ var sk=this.skill(h,o),b=this.orderList.indexOf(o)>=0?this.sloga(sk.v):0; if(h.def.pas.fast&&slot&&h.spd>slot.spd)b+=h.def.pas.fast; return this.side(h,sk,t,b); };
/* who clashes with whom; the first pass gives priority to the slot's own target */
P.plan=function(){ var B=this,taken={},L=B.orderList.filter(function(o){ return o.k!=='gard'; });
  L.forEach(function(o){ o.clash=false; });
  [0,1].forEach(function(pass){ L.forEach(function(o){ var e=B.unit(o.u),s=e&&e.slots[o.s]; if(!s||o.clash||taken[o.u+o.s])return;
    if(pass?B.unit(o.h).spd>s.spd:s.t===o.h){ o.clash=true; taken[o.u+o.s]=o.h; } }); });
  return taken; };
P.forecast=function(o){ var B=this,h=B.unit(o.h),e=B.unit(o.u),s=e.slots[o.s],a=B.heroSide(h,o,e,s); var out={clash:o.clash,min:a.b,max:a.b+a.c*a.k,dmg:B.expected(h,B.skill(h,o),e,a)};
  if(o.clash)out.win=O.winChance(a,B.side(e,s.sk,h,0)); return out; };
/* what the player must see before ordering: every enemy slot that is a
   telegraphed big/AoE attack, who it targets, and whether a clash can stop it */
P.telegraphs=function(){ var B=this,out=[];
  B.alive('e').forEach(function(e){ (e.slots||[]).forEach(function(s,i){
    if(s.sk.big||s.sk.aoe)out.push({u:e.id,s:i,n:e.n,sk:s.sk.n,big:!!s.sk.big,
      aoe:!!s.sk.aoe,target:s.t,stag:!!e.stag}); }); });
  return out; };
/* stagger/phase readability: which threshold is next and how much HP to it */
P.phaseOf=function(u){ var frac=u.max?u.hp/u.max:0,next=null;
  (u.thr||[]).forEach(function(t){ if(frac>t&&(next===null||t>next))next=t; });
  return {frac:frac,phase:(u.thr||[]).filter(function(t){ return frac<=t; }).length+1,
    phases:(u.thr||[]).length+1,nextAt:next,
    hpToNext:next===null?0:Math.max(0,Math.ceil(u.hp-next*u.max)),stag:u.stag||0}; };
P.mult=function(a,sk,b){ var B=this,m=O.lvDmg(a.lv)*(b.def.res&&b.def.res[sk.t]||1); if(a.side==='h'){ m*=B.dmgMul*(1+B.g(sk.t))*(1+B.pas('teamDmg'));
  var role=a.def.role; if((B.t.distRatnicka&&(role==='Napadač'||role==='Štit'))||(B.t.distKafanska&&(role==='Podrška'||role==='Ometač'))||(B.t.distBakina&&role==='Iscjelitelj'))m*=1.08; if(sk.cost)m*=1+.08*(B.t.radionica||0); if(B.known[b.eid])m*=1+.03*(B.t.zbirka||0); if(a.def.pas.big&&b.max>=O.BIG*B.ehp)m*=1+a.def.pas.big; var v=a.def.pas.vsDmg; if(v&&b.st[v[0]])m*=1+v[1]; if(b.stag)m*=1+(a.def.pas.stagDmg||0)+B.g('stagDmg'); } return m*(b.stag?1.6:1); };
P.expected=function(a,sk,b,s){ var t=0; for(var i=1;i<=s.k;i++)t+=s.b+s.c*s.p*i; return Math.round(t*this.mult(a,sk,b)); };
P.order=function(o){ this.clear(o.h); this.orderList.push(o); this.plan(); };
P.clear=function(id){ this.orderList=this.orderList.filter(function(x){ return x.h!==id; }); this.plan(); };
P.targets=function(){ var out=[]; this.alive('e').forEach(function(e){ if(e.slots.length)e.slots.forEach(function(s,i){ out.push({u:e.id,s:i}); }); else out.push({u:e.id,s:0}); }); return out; };
/* value of an order for this hero, used by the suggest button */
P.score=function(o){ var B=this,h=B.unit(o.h),e=B.unit(o.u),s=e.slots[o.s],f=B.forecast(o),sk=B.skill(h,o),dmg=Math.min(f.dmg,e.hp*1.1),v=dmg+(f.dmg>=e.hp?14:0)+(sk.aoe?f.dmg*.5*(B.alive('e').length-1):0);
  if(sk.team)v+=(sk.team.hp||0)*B.alive('h').filter(function(x){ return x.hp<x.max*.8; }).length*.8+(sk.team.stit||0)*.8;
  if(o.k==='sp')v-=4; if(!f.clash)return v*.9;
  var threat=B.expected(e,s.sk,h,B.side(e,s.sk,h,0))*(s.sk.aoe?2.4:1); return f.win*(v+threat)-(1-f.win)*threat*.4; };
P.suggest=function(only){ var B=this; B.alive('h').filter(function(h){ return !h.stag&&(!only||only===h.id); }).sort(function(a,b){ return b.spd-a.spd; }).forEach(function(h){
    B.clear(h.id); var best=null,bs=0; var opts=[{k:'sk',i:0},{k:'sk',i:1}]; if(B.canSp(h))opts.push({k:'sp'});
    opts.forEach(function(op){ B.targets().forEach(function(t){ var o={h:h.id,k:op.k,i:op.i,u:t.u,s:t.s}; B.orderList.push(o); B.plan(); var s=B.score(o); B.orderList.pop(); if(s>bs){ bs=s; best=o; } }); });
    B.order(best||{h:h.id,k:'gard'}); }); };
P.ev=function(x){ var s={}; this.heroes.concat(this.foes).forEach(function(u){ s[u.id]={hp:u.hp,nerv:u.nerv,stag:u.stag,dead:u.dead,st:Object.assign({},u.st)}; }); x.snap=s; x.res=Object.assign({},this.res); return x; };
P.addSt=function(u,k,n,late){ if(!n)return; u.st[k]=(u.st[k]||0)+n; if(k==='pijan'||k==='snaga'){ u.st[k]=Math.min(5,u.st[k]); u.fresh[k]=true; } };
P.nerve=function(u,n){ u.nerv=clamp(u.nerv+n,-30,30); };
P.heal=function(u,n){ if(u.side==='h')n=Math.round(n*this.pasMax('healMul')*(this.t.distBakina?1.25:1)); u.hp=Math.min(u.max,u.hp+n); };
P.pasMax=function(k){ return this.heroes.reduce(function(s,h){ return h.dead?s:Math.max(s,h.def.pas[k]||1); },1); };
/* raw damage to a unit: shield, thresholds, death; returns extra events */
P.hurt=function(b,d,a){ var B=this,un=b.def.pas&&b.def.pas.undead,out=[],was=b.hp/b.max,sh=Math.min(b.st.stit||0,d); if(sh){ b.st.stit-=sh; d-=sh; } b.hp=Math.max(0,b.hp-d);
  var now=b.hp/b.max;
  if(b.hp<=0){ if(b.side==='h'&&B.nazar){ B.nazar=false; b.hp=Math.round(b.max*.25); out.push({e:'saved',a:b.id}); }
    else if(un&&!b.rose){ b.rose=true; b.hp=Math.round(b.max*un); out.push({e:'rose',a:b.id}); }
    else { b.dead=true; b.slots=[]; out.push({e:'die',a:b.id}); B.alive(b.side).forEach(function(u){ B.nerve(u,-6); }); if(a&&!a.dead){ B.nerve(a,6); var k=a.def.pas&&a.def.pas.kill; if(k){ B.addSt(a,'snaga',k.snaga); B.heal(a,k.hp); } } } }
  else if(b.thr.some(function(t){ return was>t&&now<=t; })){ b.stag=2; out.push({e:'stagger',a:b.id}); }
  return {d:d,sh:sh,out:out}; };
P.fx=function(a,b,sk){ var B=this; if(sk.fx&&!b.dead)for(var k in sk.fx)B.addSt(b,k,sk.fx[k]+(a.side==='h'?B.g(k)+(a.def.pas.fxUp||0):0)); };
P.after=function(a,sk){ var B=this; [[sk.own,[a]],[sk.team,B.alive(a.side)]].forEach(function(x){ if(x[0])x[1].forEach(function(u){ if(u.dead)return; for(var k in x[0]){ if(k==='hp')B.heal(u,x[0].hp); else if(k==='nerv')B.nerve(u,x[0].nerv); else B.addSt(u,k,x[0][k]); } }); }); };
P.attack=function(a,b,sk,s,coins,ev){ var B=this; if(a.dead||b.dead)return;
  if(a.st.krv){ var kr=a.st.krv; a.st.krv=Math.floor(kr/2); var r0=B.hurt(a,kr); ev.push(B.ev({e:'bleed',a:a.id,d:kr})); r0.out.forEach(function(x){ ev.push(B.ev(x)); }); if(a.dead||a.stag)return; }
  var ap=a.def.pas||{},bp=b.def.pas||{}; if(bp.dodge&&rnd()<bp.dodge){ ev.push(B.ev({e:'dodge',a:a.id,b:b.id})); B.after(a,sk); ev.push(B.ev({e:'after',a:a.id})); return; }
  var heads=0,total=0,extra=function(o,d){ var r=B.hurt(o,Math.max(1,Math.round(d)),a); ev.push(B.ev({e:'splash',a:a.id,b:o.id,d:r.d,sh:r.sh})); r.out.forEach(function(x){ ev.push(B.ev(x)); }); };
  for(var i=0;i<coins&&!b.dead;i++){ var h=rnd()<s.p; if(h)heads++; var pw=s.b+s.c*heads,crit=a.side==='h'&&B.t.distKartograf&&rnd()<.06,d=Math.max(1,Math.round(pw*B.mult(a,sk,b)*(crit?1.5:1))),r=B.hurt(b,d,a); total+=d; if(!i)B.fx(a,b,sk);
    ev.push(B.ev({e:'hit',a:a.id,b:b.id,sk:sk,pw:pw,head:h,crit:crit,d:r.d,sh:r.sh,i:i,of:coins,weak:(b.def.res&&b.def.res[sk.t])||1})); r.out.forEach(function(x){ ev.push(B.ev(x)); }); }
  if(sk.aoe)B.alive(b.side).forEach(function(o){ if(o===b||o.dead)return; B.fx(a,o,sk); extra(o,total*(.5+(ap.aoeUp||0)*.5)); });
  else if(ap.ricochet){ var ro=pick(B.alive(b.side).filter(function(o){ return o!==b; })); if(ro)extra(ro,total*ap.ricochet); }
  if(ap.lifesteal)B.heal(a,Math.round(total*ap.lifesteal));
  if(bp.thorns&&!a.dead){ var rt=B.hurt(a,bp.thorns,b); ev.push(B.ev({e:'bleed',a:a.id,d:rt.d})); rt.out.forEach(function(x){ ev.push(B.ev(x)); }); }
  B.after(a,sk); ev.push(B.ev({e:'after',a:a.id})); };
P.gard=function(h,ev){ var B=this,n=Math.round((9+irnd(0,2)*4+O.lvPow(h.lv)*2)*(1+B.g('guard'))); B.addSt(h,'stit',n); B.nerve(h,5); ev.push(B.ev({e:'gard',a:h.id,n:n})); };
P.run=function(){ var B=this,ev=[],taken=B.plan(),acts=[],slog={};
  for(var v in O.VICES)slog[v]=B.sloga(v);
  B.alive('h').forEach(function(h){ if(h.stag)return; var o=B.orderList.filter(function(x){ return x.h===h.id; })[0]; if(!o||o.k==='gard')B.gard(h,ev); });
  B.orderList.forEach(function(o){ if(o.k==='gard')return; var h=B.unit(o.h),e=B.unit(o.u),s=e.slots[o.s],sk=B.skill(h,o),sd=B.heroSide(h,o,e,s); if(o.k==='sp'){ for(var c in sk.cost)B.res[c]-=sk.cost[c]; } else B.res[sk.v]++; acts.push({spd:o.clash?Math.max(h.spd,s.spd):h.spd+.5,h:h,e:e,s:s,o:o,sk:sk,sd:sd}); });
  B.alive('e').forEach(function(e){ e.slots.forEach(function(s,i){ if(!taken[e.id+i])acts.push({spd:s.spd,e:e,s:s,foe:true}); }); });
  acts.sort(function(a,b){ return b.spd-a.spd; });
  var foeHit=function(e,s){ if(e.dead||e.stag)return; var t=B.unit(s.t); if(t.dead)t=pick(B.alive('h')); if(t)B.attack(e,t,s.sk,B.side(e,s.sk,t,0),s.sk.k,ev); };
  acts.forEach(function(a){ if(!B.alive('h').length||!B.alive('e').length)return;
    if(a.foe)return foeHit(a.e,a.s);
    if(a.h.dead||a.h.stag){ if(a.o.clash)foeHit(a.e,a.s); return; }
    var t=a.e; if(t.dead){ t=pick(B.alive('e')); ev.push(B.ev({e:'retarget',a:a.h.id,b:t.id})); }
    if(a.o.k==='sp')ev.push(B.ev({e:'ego',a:a.h.id,sk:a.sk}));
    if(a.o.clash&&!a.e.dead&&!a.e.stag){ var es=B.side(a.e,a.s.sk,a.h,0),ka=a.sd.k,kb=es.k,rounds=[],guard=0;
      while(ka&&kb&&guard++<30){ var fa=[],fb=[],pa=a.sd.b,pb=es.b,i; for(i=0;i<ka;i++){ fa.push(rnd()<a.sd.p); if(fa[i])pa+=a.sd.c; } for(i=0;i<kb;i++){ fb.push(rnd()<es.p); if(fb[i])pb+=es.c; } rounds.push({pa:pa,pb:pb,fa:fa,fb:fb}); if(pa>pb)kb--; else if(pb>pa)ka--; }
      var win=ka>0&&!kb||(ka&&kb&&rnd()<.5); B.nerve(win?a.h:a.e,5+(win?B.g('clashNerv'):0)); B.nerve(win?a.e:a.h,-5);
      ev.push(B.ev({e:'clash',a:a.h.id,b:a.e.id,ska:a.sk,skb:a.s.sk,rounds:rounds,win:win}));
      if(win){ var sd=Object.assign({},a.sd); sd.b+=a.h.def.pas.clashPow||0; sd.p=B.p(a.h); B.attack(a.h,a.e,a.sk,sd,ka,ev); } else B.attack(a.e,a.h,a.s.sk,es,Math.max(1,kb),ev); }
    else B.attack(a.h,t,a.sk,a.sd,a.sd.k,ev); });
  /* used cards are replaced */
  B.orderList.forEach(function(o){ var h=B.unit(o.h); if(o.k==='sk'&&!h.dead){ h.hand.splice(o.i,1); h.hand.push(draw(h)); } });
  B.orderList=[]; B.endTurn(ev); return ev; };
P.endTurn=function(ev){ var B=this,all=B.heroes.concat(B.foes);
  all.forEach(function(u){ if(u.dead)return; if(u.st.vatra){ var n=u.st.vatra; u.st.vatra=Math.floor(n/2); if(u.side==='h'&&B.pas('noFire'))return; var r=B.hurt(u,n); ev.push(B.ev({e:'burn',a:u.id,d:r.d})); r.out.forEach(function(x){ ev.push(B.ev(x)); }); } });
  var zm=B.t.zmajevi,zt=zm&&B.alive('h').length&&pick(B.alive('e')); if(zt){ var zr=B.hurt(zt,Math.round((4+5*zm)*O.lvDmg(B.elv))); B.addSt(zt,'vatra',zm); ev.push(B.ev({e:'dragon',b:zt.id,d:zr.d})); zr.out.forEach(function(x){ ev.push(B.ev(x)); }); }
  var eh=B.pas('endHeal'); if(eh&&B.alive('e').length){ var low=B.alive('h').sort(function(a,b){ return a.hp/a.max-b.hp/b.max; })[0]; if(low&&low.hp<low.max)B.heal(low,eh); }
  all.forEach(function(u){ ['pijan','snaga'].forEach(function(k){ if(!u.fresh[k])delete u.st[k]; }); u.fresh={}; delete u.st.stit; if(u.stag)u.stag--; for(var k in u.st)if(!u.st[k])delete u.st[k]; });
  if(!B.alive('h').length)B.over='lose';
  else if(!B.alive('e').length){ if(B.wave<B.waves.length-1){ B.wave++; B.spawn(); ev.push(B.ev({e:'wave',n:B.wave+1})); } else B.over='win'; }
  ev.push(B.ev({e:'end'})); };

/* ---------- expedition map: columns of nodes ---------- */
O.NODE={borba:['Borba','Obična borba. Nagrada: KM i suvenir.'],elita:['Elita','Teža borba s jačim neprijateljem. Nagrada: puno KM, suvenir i 1 žeton.'],dogadaj:['Događaj','Kratka priča s izborom. Može pomoći ili zaboljeti.'],blago:['Blago','Suvenir bez borbe.'],trgovina:['Trgovina','Potroši KM na suvenire i liječenje.'],kafana:['Kafana','Odmor: vrati život i digni pale.'],boss:['Boss','Zadnja borba poglavlja. Nagrada: puno KM i 2 žetona, a prvi put još 3.']};
O.makeMap=function(){ var col=function(a){ return a.map(function(t){ return {t:t}; }); };
  var M=[col(['borba']),col(shuffle(['borba','borba','dogadaj'])),col(shuffle(['blago','borba','dogadaj'])),col(shuffle(['elita','borba'])),col(shuffle(['kafana','trgovina','dogadaj'])),col(shuffle(['elita','borba','borba'])),col(['kafana','trgovina']),col(['boss'])];
  for(var c=0;c<M.length-1;c++){ var a=M[c],b=M[c+1]; a.forEach(function(n,i){ var pos=a.length>1?i/(a.length-1)*(b.length-1):(b.length-1)/2; n.to=[]; b.forEach(function(_,j){ if(a.length===1||b.length===1||Math.abs(j-pos)<=1)n.to.push(j); }); }); }
  return M; };
O.waves=function(ch,type,col){ var f=ch.foes,r=function(n){ var a=[]; for(var i=0;i<n;i++)a.push(pick(f)); return a; };
  if(type==='boss')return [[ch.boss]]; if(type==='elita')return [[ch.elite].concat(r(1))]; return col<1?[r(3)]:[r(3),r(col<4?3:4)]; };
O.reward=function(ci,type){ return Math.round({borba:26,elita:50,boss:120}[type]*(1+ci*.28)); };
O.giftChoices=function(owned,n){ return shuffle(Object.keys(O.GIFTS).filter(function(g){ return owned.indexOf(g)<0; })).slice(0,n); };
/* ---------- tura: new heroes under a lid ---------- */
O.RAR={gost:['Gost',1,.46,1,4,'#cdb08a'],stalni:['Stalni gost',2,.28,2,7,'#7fd46f'],faca:['Faca',3,.15,3,11,'#6ab8ff'],meraklija:['Meraklija',4,.08,5,16,'#cf8dff'],legenda:['Legenda',5,.03,8,24,'#ffd23a']}; /* common to legendary: name, stars, chance, recke for a duplicate, price in recke, colour */
O.PITY=20;
var TIER={stalni:['gazda','snjegolovac','strazar','doktor','izbacivac','svecenik','poslovni','ivboksac','boksac','vojnik'],faca:['mafija','mafijas','kockar','kemicar','miner','grobar','kauboj','bozicni'],meraklija:['garfield','vitez','svirac','znanstvenik','stranac','zombi'],legenda:['zlatni','kralj','vampir','duh']}; /* everyone else is a gost */
var POOL=O.HERO_IDS.filter(function(id){ return O.HEROES[id].price; });
POOL.forEach(function(id){ O.HEROES[id].rar='gost'; }); for(var tr in TIER)TIER[tr].forEach(function(id){ O.HEROES[id].rar=tr; });
O.QUOTE={mafija:'Ovo nije poziv. Ovo je obavijest.',garfield:'Je li tko rekao lazanje?',konobar:'Napokon netko nosi meni.',bozicni:'Poklon sam ja. Nema povrata.',vojnik:'Rat je gotov? Kad?',boksac:'Tko je zvonio?',doktor:'Boli li kad pritisnem? A sad?',svirac:'Imam samo jednu pjesmu, ali dugu.',gazda:'Tko pije, taj i plaća.',lovac:'Medo je pao. Zapravo, bio je grm.',vitez:'Prognali su me iz tri dvorca i jedne pizzerije.',trgovac:'Za tebe ista cijena, ali s osmijehom.',znanstvenik:'Eksplozija je bila planirana.',izbacivac:'Ulazim. Ostali čekaju.',vatrogasac:'Tko ovdje puši?',snjegolovac:'Mrkva im je slaba točka.',grobar:'Nemoj ustajati. Izmjerit ću te.',lopov:'Novčanik ti je kod mene, na sigurnom.',svecenik:'Mir s vama. I s vašim računom.',strazar:'Stoj! Dobro, prođi.',miner:'Ne diraj to. Ni to.',kockar:'Duplo ili ništa?',segrt:'Majstor kaže da sam skoro gotov.',stranac:'Nisi me vidio.',pijani:'Ja sam trijezan. Pod se miče.',bajker:'Parkirao sam na tvom autu.',poslovni:'Vrijeme je novac, a ti mi trošiš oboje.',farmer:'Prase čuva traktor.',kafanski:'Isto kao jučer.',zombi:'Mmm… čvarci.',vampir:'Bez češnjaka, molim.',kauboj:'Ova kafana je premala za obojicu.',zatvorenik:'Pustili su me ranije. Oni to još ne znaju.',mafijas:'Dao bih ti ponudu, ali bolje ti je ne znati.',kralj:'Klekni. Ili barem ustani od stola.',seljak:'Donio sam krumpire. Sve krumpire.',nogometas:'Sudac je bio kupljen.',ivboksac:'Zuba nemam, ali pitaj njega.',mehanicar:'Popravit ću. Imaš selotejp?',kemicar:'Formula je tajna. Uglavnom je rakija.',duh:'Bu. Oprosti, navika.',zlatni:'Ne diraj, ostaju otisci.'};
function roll(){ var x=rnd(),k; for(k in O.RAR)if((x-=O.RAR[k][2])<0)return k; return 'gost'; }
function byRar(a,r){ return a.filter(function(id){ return O.HEROES[id].rar===r; }); }
O.missing=function(own){ return POOL.filter(function(id){ return !own(id); }); };
/* one draw; changes s.pity (draws since a legend) and s.dup (duplicates in a row). null = nobody is missing */
O.draw=function(s,own){ var miss=O.missing(own),r=roll(); if(!miss.length)return null; if(s.pity>=O.PITY-1&&byRar(miss,'legenda').length)r='legenda';
  var id=pick(byRar(POOL,r)); if(own(id)&&s.dup>=2){ var m=byRar(miss,r); id=pick(m.length?m:miss); r=O.HEROES[id].rar; }
  var neu=!own(id); s.pity=r==='legenda'?0:s.pity+1; s.dup=neu?0:s.dup+1; return {id:id,r:r,neu:neu,rec:neu?0:O.RAR[r][3]}; };
O.offer=function(own,n){ var miss=O.missing(own),out=[]; while(out.length<n&&miss.length){ var c=byRar(miss,roll()),id=pick(c.length?c:miss); out.push(id); miss.splice(miss.indexOf(id),1); } return out; };
O.util={rnd:rnd,irnd:irnd,pick:pick,shuffle:shuffle,clamp:clamp};
if(typeof module!=='undefined')module.exports=O; else G.ODRED_CORE=O;
})(typeof window!=='undefined'?window:globalThis);
