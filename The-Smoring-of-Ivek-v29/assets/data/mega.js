"use strict";
/* ============ MEGA: 800 additions master list, data tables ============
   Sve je data-driven: descent.js cita ove tablice i vrti generic engine.
   Grafika: alati-za-crtanje/art_mega.py -> assets/mega/*.png (590 spriteova). */
var MEGA = (function(){
function T(id,name,extra){ var o={id:id,name:name}; if(extra)for(var k in extra)o[k]=extra[k]; return o; }

/* 1. 20 Ivek varijanti: stat modifikatori + trait + cijena otkljucavanja */
var VARIANTS=[
 ['ivek','IVEK JR.',0,0,0,'Original. Dimna aura.'],
 ['christmas','BOŽIĆNI IVEK',-5,1,0,'Dim iz cigarete, pokloni padaju.'],
 ['drunk','PIJANI IVEK',10,3,-15,'+DMG, tetura (spread), -speed.'],
 ['biker','BAJKER IVEK',5,1,20,'Brz, dash cooldown kraci.'],
 ['businessman','POSLOVNI IVEK',0,0,0,'+30% gold iz soba.'],
 ['farmer','FARMER IVEK',20,0,-5,'+HP, hrana liječi vise.'],
 ['kafana','KAFANA IVEK',10,2,0,'Rakija buff traje dulje.'],
 ['zombie','ZOMBI IVEK',35,-1,-25,'Puno HP, spor, ne prima stres lako.'],
 ['vampire','VAMPIR IVEK',-10,2,10,'Killovi lijece (lifesteal).'],
 ['cowboy','KAUBOJ IVEK',-5,2,5,'Crit +10%, brze suze.'],
 ['prisoner','ZATVORENIK IVEK',15,1,0,'Thorns: napadaci prime damage.'],
 ['mafia','MAFIJA IVEK',0,2,5,'Ricochet suze od starta.'],
 ['king','KRALJ IVEK',10,1,-5,'Bolje nagrade (luck+2).'],
 ['peasant','SELJAK IVEK',15,0,0,'Jeftiniji shop (-20%).'],
 ['footballer','NOGOMETAŠ IVEK',0,1,30,'Najbrzi. Dash puni brze.'],
 ['boxer','BOKSAČ IVEK',25,3,-10,'Melee aura: bliski neprijatelji padaju.'],
 ['mechanic','MEHANIČAR IVEK',5,1,0,'Bomba cooldown kraci, +materijal.'],
 ['scientist','ZNANSTVENIK IVEK',-10,2,0,'Statusi traju dulje (burn/ice).'],
 ['ghost','DUH IVEK',-20,2,15,'Povremeno izbjegne udarac (dodge).'],
 ['golden','ZLATNI IVEK',10,3,10,'Sve bolje. Kosta trofeje.']
].map(function(v,i){ return T(v[0],v[1],{hp:v[2],dmg:v[3],spd:v[4],trait:v[5],
  cost:i===0?0:(v[0]==='golden'?3:40+i*15), trophy:v[0]==='golden',
  spr:'assets/mega/var_'+v[0]+'_idle.png',
  frames:{idle:'assets/mega/var_'+v[0]+'_idle.png',walk:'assets/mega/var_'+v[0]+'_walk.png',
    shoot:'assets/mega/var_'+v[0]+'_shoot.png',hurt:'assets/mega/var_'+v[0]+'_hurt.png',
    death:'assets/mega/var_'+v[0]+'_death.png',pickup:'assets/mega/var_'+v[0]+'_pickup.png',
    portrait:'assets/mega/var_'+v[0]+'_portrait.png'}}); });

/* 3-6. Recruiti, klase, traiti, abilityji */
var RECRUIT_NAMES=[['tavernOwner','GAZDA KAFANE'],['oldSoldier','STARI VOJNIK'],['drunkHunter','PIJANI LOVAC'],
 ['villageDoctor','SEOSKI DOKTOR'],['exiledKnight','PROGNANI VITEZ'],['travelingMerchant','PUTUJUĆI TRGOVAC'],
 ['madScientist','LUDI ZNANSTVENIK'],['kafanaBouncer','KAFANA BOUNCER'],['retiredBoxer','UMIROVLJENI BOKSAČ'],
 ['firefighter','VATROGASAC'],['snowmanHunter','LOVAC NA SNJEGOVIĆE'],['graveyardKeeper','ČUVAR GROBLJA'],
 ['streetThief','ULIČNI LOPOV'],['villagePriest','SEOSKI SVEĆENIK'],['wanderingMusician','LUTAJUĆI MUZIČAR'],
 ['royalGuard','KRALJEVSKA STRAŽA'],['explosivesExpert','EKSPERT ZA EKSPLOZIV'],['gambler','KOCKAR'],
 ['smithApprentice','KOVAČEV ŠEGRT'],['mysteriousStranger','MISTERIOZNI STRANAC']];
var CLASSES=['Berserker','Marksman','Brawler','Tank','Medic','Assassin','Pyromancer','Frost Mage',
 'Gambler','Engineer','Summoner','Alchemist','Hunter','Occultist','Duelist','Supporter',
 'Explosives Specialist','Plague Doctor','Necromancer','Beast Master'];
/* class stat profile: [hp,dmg,spd,rate] multiplikatori */
var CLASS_STATS={Berserker:[1.2,1.3,.95,1],Marksman:[.85,1.25,1,1.1],Brawler:[1.25,1.15,.95,1.05],
 Tank:[1.6,.85,.85,.9],Medic:[.9,.7,1,1],Assassin:[.8,1.4,1.2,1.15],Pyromancer:[.9,1.2,1,1],
 'Frost Mage':[.9,1.1,1,1],Gambler:[1,1.1,1.05,1],Engineer:[1,1,1,1.05],Summoner:[.95,.9,1,1],
 Alchemist:[.95,1.1,1,1],Hunter:[.95,1.2,1.1,1.05],Occultist:[.9,1.25,.95,1],Duelist:[1,1.2,1.15,1.1],
 Supporter:[1,.75,1.05,1],'Explosives Specialist':[1.05,1.25,.95,.9],'Plague Doctor':[.95,1.05,1,1],
 Necromancer:[.9,1.1,.95,1],'Beast Master':[1.05,1,1.05,1]};
var TRAITS=[['alcoholic','Alkoholicar','+DMG s rakijom, +stres'],['greedy','Pohlepan','+gold, -stres heal'],
 ['brave','Hrabar','stres raste sporije'],['cowardly','Kukavica','+speed, stres brze'],
 ['reckless','Nepromisljen','+DMG, primas vise'],['lucky','Sretan','+luck'],
 ['unlucky','Nesretan','-luck, +DMG'],['aggressive','Agresivan','+attack speed'],
 ['lazy','Lijen','-speed, +HP'],['loyal','Vjeran','companion buff'],
 ['selfish','Sebican','+DMG, ekipa -heal'],['paranoid','Paranoidan','dodge sansa, +stres'],
 ['optimistic','Optimist','-stres'],['pessimistic','Pesimist','+stres, +crit'],
 ['experienced','Iskusan','+XP'],['inexperienced','Neiskusan','brze levela'],
 ['vengeful','Osvetoljubiv','kad te pogode, +DMG kratko'],['insomniac','Nesanica','ne odmara, +speed'],
 ['gluttonous','Prozdrljiv','hrana liječi duplo'],['charismatic','Karizmatican','jeftiniji recruit/shop']];
/* ability engine kinds: aoe/heal/buff/summon/status/dash/projectile/shield */
var ABILITIES=[
 ['cigBarrage','Cigarette Barrage','aoe',8,2.2],['drunkenPunch','Drunken Punch','aoe',6,2.8],
 ['bottleThrow','Bottle Throw','projectile',5,2.0],['explosiveKick','Explosive Kick','aoe',9,3.0],
 ['smokeBomb','Smoke Bomb','status',10,0],['heavySlam','Heavy Slam','aoe',11,3.4],
 ['quickDraw','Quick Draw','projectile',7,2.6],['defensiveStance','Defensive Stance','shield',12,0],
 ['adrenaline','Adrenaline Rush','buff',14,0],['healingShout','Healing Shout','heal',14,0],
 ['fireBreath','Fire Breath','status',9,1.6],['iceBlast','Ice Blast','status',9,1.6],
 ['chainLightning','Chain Lightning','aoe',10,2.4],['summonRats','Summon Rats','summon',16,0],
 ['poisonCloud','Poison Cloud','status',11,1.4],['berserkerRage','Berserker Rage','buff',18,0],
 ['luckyShot','Lucky Shot','projectile',8,4.0],['counterattack','Counterattack','shield',10,1.8],
 ['emergencyDodge','Emergency Dodge','dash',6,0],['lastStand','Last Stand','buff',22,0]
].map(function(a){ return T(a[0],a[1],{kind:a[2],cd:a[3],power:a[4]}); });

/* 7-8. Neprijatelji: behavior archetype + stat baza */
var ENEMY_DEFS=[
 ['angryVillager','chase',30,9,80],['drunkBrawler','chase',44,12,66],['kafanaThug','charge',42,13,84],
 ['rabidDog','charge',26,10,118],['giantRat','chase',24,8,104],['zombie','chase',52,12,54],
 ['skeleton','charge',36,12,82],['angryChicken','chase',18,7,122],['corruptedFarmer','shooter',38,11,68],
 ['possessedCustomer','teleport',40,13,78],['bandit','shooter',38,12,80],['thief','chase',30,9,116],
 ['madClown','teleport',42,13,92],['evilWaiter','shooter',36,11,84],['cursedGambler','shooter',40,14,72],
 ['walkingBarrel','exploder',46,16,58],['flyingBottle','charge',22,10,126],['animatedChair','charge',40,12,88],
 ['angrySnowman','shooter',48,13,60],['lostTourist','chase',34,9,76],
 ['armoredBandit','tank',86,14,62],['explosiveZombie','exploder',54,18,66],['eliteSkeleton','charge',70,16,90],
 ['vampireHunter','sniper',52,18,78],['fireDemon','shooter',66,17,74],['iceDemon','shooter',66,16,70],
 ['giantSpider','charge',58,15,108],['poisonRatKing','summoner',84,14,64],['berserkerVillager','charge',72,18,98],
 ['shieldedBrawler','tank',96,15,60],['sniperBandit','sniper',44,20,72],['invisibleStalker','teleport',56,18,104],
 ['teleportingGhost','teleport',54,16,88],['cursedKnight','tank',104,18,58],['possessedTree','shooter',92,15,44],
 ['livingChristmasTree','shooter',88,16,48],['explosivePresent','exploder',40,20,92],
 ['corruptedReindeer','charge',64,17,112],['killerNutcracker','charge',74,17,84],['miniSanta','summoner',68,15,76],
 ['christmasElf','chase',34,11,110]
];
var ENEMIES={};
ENEMY_DEFS.forEach(function(e){ ENEMIES[e[0]]={kind:e[1],hp:e[2],dmg:e[3],spd:e[4],
  spr:'assets/mega/e_'+e[0]+'_0.png',spr2:'assets/mega/e_'+e[0]+'_1.png'}; });

/* 10-11. Mini-bossovi i bossovi: pattern archetype + twist */
var MINIBOSSES=['drunkChampion','ratKing','kafanaBouncerBoss','headlessKnight','giantSnowman',
 'possessedBartender','explosiveMerchant','madButcher','vampireLandlord','corruptedHunter',
 'dancingSkeleton','giantReindeer','cursedGamblerBoss','beerGolem','frozenWaiter',
 'abandonedSoldier','threeBrothers','evilTwins','hauntedPiano','livingFireplace'];
var BOSSES=['dedaMraz','ratKingSupreme','kafanaDevil','forgottenKing','drunkenGiant','frozenButcher',
 'vampireLord','forestMonster','mechanicalBeast','corruptedIveek','headlessGeneral',
 'undergroundTyrant','ghostOfVillage','goldenGambler','plagueFather','blacksmithDemon',
 'cursedLandlord','ancientSnowman','dragonOfKafana','finalUnknown'];
function bossName(id){ return id.replace(/([A-Z])/g,' $1').toUpperCase(); }
var PATTERNS=['summon','radial','slam','spiral','charge','sniper'];
function bossDef(id,i,mini){ return T(id,bossName(id),{mini:!!mini,
  hp:(mini?420:750)+i*(mini?35:60), dmg:(mini?15:19)+Math.floor(i/3),
  pattern:PATTERNS[i%PATTERNS.length], pattern2:PATTERNS[(i+2)%PATTERNS.length],
  pattern3:PATTERNS[(i+4)%PATTERNS.length],
  spr:'assets/mega/'+(mini?'mini_':'boss_')+id+'_0.png',
  frames:[0,1,2,3].map(function(f){return 'assets/mega/'+(mini?'mini_':'boss_')+id+'_'+f+'.png';})}); }

/* 13-16. Oruzja, upgrade efekti, relikvije, consumables */
var WEAPONS=[
 ['woodenBat','Drvena palica','melee',1.25,.8,0],['ironPipe','Zeljezna cijev','melee',1.45,.7,0],
 ['kitchenKnife','Kuhinjski noz','melee',1.1,1.4,.1],['brokenBottle','Razbijena boca','melee',1.2,1.1,.08],
 ['heavyBeerMug','Teska krigla','melee',1.5,.75,0],['huntingRifle','Lovacka puska','gun',1.8,.55,.12],
 ['oldPistol','Stari pistolj','gun',1.15,1.1,.05],['doubleShotgun','Sacara','spread',1.0,.6,0],
 ['revolver','Revolver','gun',1.4,.85,.15],['machineGun','Strojnica','gun',.55,2.6,0],
 ['crossbow','Samostrijel','pierce',1.6,.7,.08],['slingshot','Pracka','gun',.9,1.3,.1],
 ['fireworkLauncher','Vatromet','explosive',1.7,.55,0],['barrelLauncher','Bacac bacvi','explosive',2.1,.45,0],
 ['flamethrower','Bacac plamena','fire',.7,2.2,0],['iceGun','Ledena puska','ice',.85,1.6,0],
 ['poisonLauncher','Otrovni bacac','poison',.9,1.2,0],['electricBaton','Elektricna palica','melee',1.3,1.0,.06],
 ['chainsaw','Motorna pila','melee',1.7,1.5,0],['goldenRevolver','Zlatni revolver','gun',1.9,.95,.25]
].map(function(w){ return T(w[0],w[1],{kind:w[2],dmgMul:w[3],rateMul:w[4],crit:w[5],
  spr:'assets/mega/w_'+w[0]+'.png',cost:60}); });
var WEAPON_UPGRADES=['fireRate','projSpeed','projSize','projDamage','piercing','explosiveProj',
 'ricochetProj','homingProj','shotgunSpread','tripleShot','doubleShot','critChance','critDamage',
 'lifestealProj','poisonAmmo','burningAmmo','frozenAmmo','chainAmmo','knockbackAmmo','evolution'];
var RELICS=[['luckyCoin','Sretni novcic','luck'],['brokenWatch','Slomljeni sat','haste'],
 ['goldenTooth','Zlatni zub','gold'],['oldPhotograph','Stara fotografija','stress'],
 ['cursedRing','Prokleti prsten','dmgCurse'],['silverLighter','Srebrni upaljac','fire'],
 ['rustyCompass','Hrđavi kompas','map'],['kingsCrown','Kraljeva kruna','luckDmg'],
 ['strangeAmulet','Cudni amulet','shield'],['bloodyHandkerchief','Krvava maramica','vamp']]
 .map(function(r){ return T(r[0],r[1],{fx:r[2],spr:'assets/mega/r_'+r[0]+'.png',cost:90}); });
var CONSUMABLES=[
 ['beerBottle','Pivo','heal',20],['rakijaBottle','Rakija','buff',0],['energyDrink','Energetsko pice','speed',0],
 ['cigarettePack','Kutija cigareta','cig',3],['medicalKit','Medicinski komplet','heal',60],
 ['bandage','Zavoj','heal',25],['painkillers','Tablete protiv bolova','stress',40],
 ['homemadeSoup','Domaca juha','healStress',30],['sarma','Sarma','heal',40],
 ['sausageSandwich','Sendvic s kobasicom','heal',30],['explosiveFirework','Eksplozivni vatromet','bomb',0],
 ['smokeBombItem','Dimna bomba','escape',0],['molotov','Molotovljev koktel','firebomb',0],
 ['luckyDice','Sretna kocka','dice',0],['emergencyShield','Hitni stit','shield',0],
 ['staminaPotion','Napitak izdrzljivosti','stamina',0],['strengthPotion','Napitak snage','strength',0],
 ['speedPotion','Napitak brzine','speed',0],['antidote','Protuotrov','cure',0],
 ['mysteriousElixir','Misteriozni eliksir','random',0]
].map(function(c){ return T(c[0],c[1],{fx:c[2],amt:c[3],spr:'assets/mega/c_'+c[0]+'.png',cost:18}); });

/* 18. Nove zgrade */
var BUILDINGS={
 guild:{name:'CEH (Adventurers Guild)',desc:'Quests + elite recruit pool.',base:70},
 stable:{name:'STAJA (Stable)',desc:'+speed ekipi, jeftinija hrana.',base:45},
 alchemist:{name:'ALKEMICAR (Alchemist)',desc:'Craft consumables/potions.',base:65},
 weaponsWorkshop:{name:'RADIONICA ORUZJA',desc:'Craft/upgrade oruzja, reroll.',base:70},
 trophyHall:{name:'DVORANA TROFEJA',desc:'Trofeji daju trajne bonuse.',base:55},
 cemetery:{name:'GROBLJE (Cemetery)',desc:'Posjeti pale; -stres, lore, loot.',base:40},
 storage:{name:'SKLADISTE (Storage)',desc:'+kapacitet resursa.',base:45},
 expeditionHQ:{name:'STAB EKSPEDICIJE',desc:'Daily/weekly challenge, NG+, modovi.',base:80},
 dragonSanctuary:{name:'UTOCISTE ZMAJEVA',desc:'Zmajevi: jaja, hranjenje, evolucija.',base:90},
 recruitmentHall:{name:'DVORANA ZA REGRUTE',desc:'Vise recruit slotova + refresh.',base:60}
};
/* 21. NPC-i + talk linije */
var NPCS=[['tavernKeeper','Gazda kafane','"Jedan za put? Uvijek jedan za put."'],
 ['blacksmith','Kovac','"Oruzje ti je tupi. Daj da ga sredim."'],
 ['townDoctor','Doktor','"Stres ubija vise od bossova, prijatelju."'],
 ['merchant','Trgovac','"Samo danas: sve po duploj cijeni!"'],
 ['farmer','Farmer','"Sarma raste dobro ove godine."'],
 ['recruiter','Regruter','"Trazim hrabre. Ili barem zive."'],
 ['townGuard','Strazar','"Grad je siguran. Vise-manje."'],
 ['stableKeeper','Konjusar','"Konji znaju kad se sprema spust."'],
 ['alchemist','Alkemicar','"Ne pij zeleno. Osim ako moras."'],
 ['builder','Graditelj','"Jos jedna zgrada i grad je pravi grad."'],
 ['banker','Bankar','"Zlato voli drustvo."'],
 ['townElder','Starjesina','"Sjecam se kad je ovdje bila samo kafana."'],
 ['mysteriousTraveler','Misteriozni putnik','"..."'],
 ['streetMusician','Ulicni muzicar','"Pjesma za ekipu koja se vraca ziva."'],
 ['drunkCustomer','Pijani gost','"Ja sam jednom pobijedio Deda Mraza. U snu."'],
 ['wanderingChild','Dijete','"Jesi vidio zmaja? Ja jesam!"'],
 ['retiredAdventurer','Umirovljeni pustolov','"Koljeno mi kaze: boss je blizu."'],
 ['townMessenger','Glasnik','"Vijesti iz tame: jos je tamno."'],
 ['dragonKeeper','Cuvar zmajeva','"Zmajevi vole sarma. Tko ne voli?"'],
 ['travelingCollector','Kolekcionar','"Imas li sto rijetko? Placan dobro."']]
 .map(function(n){ return T(n[0],n[1],{line:n[2],spr:'assets/mega/npc_'+n[0]+'.png'}); });

/* 23. Regije: tezina, enemy pool offset, boss index */
var REGIONS=['abandonedVillage','darkForest','frozenMountains','undergroundTunnels','hauntedCemetery',
 'forgottenCastle','swampOfMadness','burningWasteland','abandonedFactory','undergroundKafana',
 'snowyVillage','cursedFarm','vampireDistrict','royalPalace','forgottenMines','ruinedBattlefield',
 'oldRoad','dragonValley','blackFortress','finalRealm']
 .map(function(id,i){ return T(id,bossName(id),{diff:1+Math.floor(i/4),mult:1+i*0.14,
   need:Math.floor(i/5),bg:'assets/mega/region_'+id+'.png',
   poolStart:(i*2)%ENEMY_DEFS.length,boss:BOSSES[i],mini:MINIBOSSES[i]}); });

/* 24. Sobe */
var ROOM_TYPES=['combat','elite','boss','miniboss','treasure','secretTreasure','shop','rest','healing',
 'recruitment','event','cursed','challenge','gambling','shrine','trap','puzzle','dragonEgg','escape',
 'hiddenBoss','mystery'];
var ROOM_ICON={combat:'⚔',elite:'💀',boss:'👹',miniboss:'👺',treasure:'🎁',secretTreasure:'💎',
 shop:'🛒',rest:'🔥',healing:'✚',recruitment:'👥',event:'❓',cursed:'☠',challenge:'🏴',
 gambling:'🎲',shrine:'⛩',trap:'⚠',puzzle:'🧩',dragonEgg:'🥚',escape:'🚪',hiddenBoss:'👁',mystery:'🌀'};

/* 34. Eventi/questovi (fx se rjesava generic u descent.js po kind) */
var EVENTS=[
 ['abandonedKafana','NAPUŠTENA KAFANA','risk'],['mysteriousStranger','MISTERIOZNI STRANAC','trade'],
 ['suspiciousPackage','SUMNJIVI PAKET','risk'],['woundedSoldier','RANJENI VOJNIK','help'],
 ['gamblingTable','KOCKARSKI STOL','gamble'],['cursedShrine','PROKLETO SVETIŠTE','shrine'],
 ['lostMerchant','IZGUBLJENI TRGOVAC','trade'],['hauntedCampfire','UKLETA VATRA','rest'],
 ['brokenWagon','SLOMLJENA KOLA','help'],['dragonEggDiscovery','ZMAJEVO JAJE','dragon'],
 ['rescueMission','SPAŠAVANJE','combat'],['bountyHunting','LOV NA GLAVU','combat'],
 ['supplyCollection','SKUPLJANJE ZALIHA','collect'],['bossHunting','LOV NA BOSSA','combat'],
 ['recruitmentQuest','QUEST: REGRUT','recruit'],['buildingQuest','QUEST: GRADNJA','build'],
 ['hiddenTreasureQuest','QUEST: SKRIVENO BLAGO','risk'],['secretCharacterQuest','QUEST: TAJNI LIK','recruit'],
 ['townDefenseQuest','QUEST: OBRANA GRADA','combat'],['storyQuest','QUEST: PRICA','shrine']
].map(function(e){ return T(e[0],e[1],{kind:e[2]}); });

/* 36. Zmajevi */
var DRAGONS=[['babyDragon','Beba zmaj','none'],['fireDragon','Vatreni zmaj','fire'],
 ['iceDragon','Ledeni zmaj','ice'],['poisonDragon','Otrovni zmaj','poison'],
 ['lightningDragon','Munjeviti zmaj','lightning'],['shadowDragon','Zmaj sjene','shadow'],
 ['goldenDragon','Zlatni zmaj','gold'],['ancientDragon','Drevni zmaj','all']]
 .map(function(d){ return T(d[0],d[1],{element:d[2],spr:'assets/mega/drag_'+d[0]+'_0.png',
   spr2:'assets/mega/drag_'+d[0]+'_1.png'}); });

/* 40. Achievementi */
var ACHIEVEMENTS=[['firstWin','Prva pobjeda'],['wins5','5 pobjeda'],['kills100','100 killova'],
 ['kills500','500 killova'],['boss10','10 bossova'],['rich1000','1000 golda'],['townMax','Grad na max'],
 ['roster10','10 likova'],['dragon1','Prvi zmaj'],['dragonAll','Svi zmajevi'],
 ['collection50','50 otkrivenih'],['noStressRun','Run bez stresa'],['elite20','20 elite soba'],
 ['endless10','Endless stage 10'],['bossRush','Boss Rush pobjeda'],['dailyWin','Daily pobjeda'],
 ['ngPlus','New Game+'],['secretFound','Tajna soba'],['weaponMaster','10 oruzja'],
 ['completionist','50% kolekcije']]
 .map(function(a){ return T(a[0],a[1],{}); });

var RARITY_COLOR={common:'#aaa',uncommon:'#5ac86e',rare:'#50a0f0',epic:'#b45af0',
 legendary:'#f0be38',cursed:'#e03a4a',unique:'#fff0c8'};

return {VARIANTS:VARIANTS,RECRUIT_NAMES:RECRUIT_NAMES,CLASSES:CLASSES,CLASS_STATS:CLASS_STATS,
 TRAITS:TRAITS,ABILITIES:ABILITIES,ENEMIES:ENEMIES,ENEMY_DEFS:ENEMY_DEFS,
 MINIBOSSES:MINIBOSSES.map(function(id,i){return bossDef(id,i,true);}),
 BOSSES:BOSSES.map(function(id,i){return bossDef(id,i,false);}),
 WEAPONS:WEAPONS,WEAPON_UPGRADES:WEAPON_UPGRADES,RELICS:RELICS,CONSUMABLES:CONSUMABLES,
 BUILDINGS:BUILDINGS,NPCS:NPCS,REGIONS:REGIONS,ROOM_TYPES:ROOM_TYPES,ROOM_ICON:ROOM_ICON,
 EVENTS:EVENTS,DRAGONS:DRAGONS,ACHIEVEMENTS:ACHIEVEMENTS,RARITY_COLOR:RARITY_COLOR};
})();
