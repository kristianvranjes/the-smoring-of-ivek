/* =====================================================================
   EXPANSION UPDATE (11 sustava) — vanilla JS, postojeci moduli/konvencije.
   Stack je vanilla JS (index.html + assets/data/*.js), canvas, localStorage,
   PWA service worker. NEMA frameworka/npm/Supabasea u igri.
   Reuse: SMORING_MASTERY (bodovi/rangovi/opcije), SMORING_STATS, surviving
   dex/meta, descent meta — ovaj modul NE duplicira te sustave, nego ih
   povezuje: Collection Book, Character Mastery rankovi, Character Quests,
   Boss Rematches (Elite/Corrupted), Rare Room Events, Environmental
   Events, Weapon Fusion, Pet Evolution, Combo Attacks, Relationships,
   Character Maker. Plus: mimic, food combos, secret NPC, cursed treasure,
   environmental kills, boss invasions, ultimates, boss DNA, treasure
   waves, weekly mutators, lore, replay, golden enemies, kill streak,
   rare chests, endless modifiers, cross-mode asset registry.
   Save: 'smoring-expansion' (verziran, migracija defaulta, export/import
   kompatibilan jer bundle sprema sve smoring* kljuceve).
   ===================================================================== */
window.SMORING_EXPANSION=(function(){
'use strict';
if(window.SMORING_EXPANSION&&window.SMORING_EXPANSION.__v)return window.SMORING_EXPANSION;
var KEY='smoring-expansion';
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function readJSON(k){var t=lsGet(k);if(!t)return null;try{var o=JSON.parse(t);return(o&&typeof o==='object')?o:null;}catch(e){return null;}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function rnd(a,b){return a+Math.random()*(b-a);}
function pick(a){return a[Math.floor(Math.random()*a.length)];}
function toast(msg){try{if(window.SMORING_CORE&&SMORING_CORE.toast)SMORING_CORE.toast(msg);else if(window.SMORING_MASTERY)SMORING_MASTERY.toast(msg);}catch(e){}}

/* ---------- save + migracija (stari saveovi netaknuti) ---------- */
var save=readJSON(KEY)||{};
save.v=1;
['mastery','quests','collection','rel','pets','fusion','boss','lore','weekly','custom','scars','injuries','dna','unlocks'].forEach(function(k){
  if(!save[k]||typeof save[k]!=='object')save[k]={};});
if(!Array.isArray(save.replay))save.replay=[];
if(!Array.isArray(save.customChars))save.customChars=[];
function persist(){lsSet(KEY,JSON.stringify(save));}
persist();

/* ---------- cross-mode global asset registry ----------
   Asset iz jednog moda slobodno se koristi u drugom (Matija): odred
   spriteovi, christmas, descent props, surviving VFX/petovi, karsiori
   hrana, mega spriteovi, boss sheetovi — sve su to relativne putanje. */
var ASSETS={
  odredHero:'assets/odred/', christmas:'assets/christmas/', descent:'assets/descent/',
  surviving:'assets/surviving/', foods:'assets/foods-karsiori/', mega:'assets/mega/',
  medals:'assets/design/medals/', items:'assets/items/', sprites:'assets/sprites/v31/',
  bossSheet:function(spr){return spr.replace(/\.png$/,'_list.png');},
  petSheet:function(id){return 'assets/surviving/pet_'+id+'_list.png';},
  medal:function(n){return 'assets/design/medals/medal_'+n+'.png';},
  food:function(n){return 'assets/foods-karsiori/'+n+'.png';}
};

/* ---------- 2. CHARACTER MASTERY (rankovi po liku) ---------- */
var RANKS=[[0,'Unknown'],[50,'Rookie'],[150,'Regular'],[350,'Veteran'],[700,'Elite'],[1200,'Legend'],[2000,'Mythic']];
var RANK_REWARDS=['—','Posebna player ikona','Novi kostim (titula)','Alternativna start animacija (banner)','Starting bonus: +5 novcica','Golden skin (titula + zlatni okvir)','Mythic skin + victory banner'];
function charXp(id){
  var base=0;try{base=(SMORING_MASTERY.meta.chars||{})[id]||0;}catch(e){}
  var extra=(save.mastery[id]&&save.mastery[id].xp)||0;
  return base+extra;
}
function rankIdx(xp){var i=0;RANKS.forEach(function(r,j){if(xp>=r[0])i=j;});return i;}
function rankName(id){return RANKS[rankIdx(charXp(id))][1];}
/* XP bez duplog dodjeljivanja: svaki eventId samo jednom */
function awardXp(charId,xp,eventId,label){
  if(!charId||!xp)return false;
  if(!save.mastery[charId])save.mastery[charId]={xp:0,awarded:{}};
  var m=save.mastery[charId]; if(!m.awarded)m.awarded={};
  if(eventId){if(m.awarded[eventId])return false;m.awarded[eventId]=Date.now();}
  var before=rankIdx(charXp(charId));
  m.xp=(m.xp||0)+xp; persist();
  var after=rankIdx(charXp(charId));
  if(after>before)toast('🏆 '+charId.toUpperCase()+' MASTERY: '+RANKS[after][1]+' — '+RANK_REWARDS[after]);
  else if(label)toast('🏆 +'+xp+' mastery XP ('+charId+') — '+label);
  return true;
}

/* ---------- statistika za questove/collection (iz postojecih izvora) ---------- */
function sources(){
  var survMeta=readJSON('smoring-surviving-meta')||{}, survBest=readJSON('smoring-surviving-best')||{};
  var stats=readJSON('smoring-stats')||{}, mastery={};
  try{mastery=SMORING_MASTERY.meta||{};}catch(e){}
  var active=parseInt(lsGet('smoringSaveV1_active')||'1',10); if(!(active>=1&&active<=3))active=1;
  var slot=readJSON('smoringSaveV1_'+active)||{};
  return {survMeta:survMeta,survBest:survBest,stats:stats,mastery:mastery,slot:slot,
    kills:survMeta.totalKills||survBest.kills||0, wins:survBest.wins||0,
    wave:survBest.wave||0, coins:survMeta.lifetimeCoins||0,
    bosses:Object.keys(slot.bossesBeaten||{}).length,
    foods:Object.keys(slot.foods||{}).length,
    items:Object.keys(slot.itemsDiscovered||{}).length,
    secrets:Object.keys(survMeta.secrets||{}).length,
    runs:(slot.stats&&slot.stats.runsStarted)||stats.runs||0,
    mainWins:(slot.stats&&slot.stats.wins)||stats.wins||0};
}

/* ---------- 11. CHARACTER QUESTS (3 + challenge + mastery) ---------- */
var QUEST_CHARS=['ivek','garfield','pivek','mafija','filip','bozicni','baba','konobar','vampir','kralj','zlatni','gazda','boksac'];
function questDefs(charId){
  return [
    {id:charId+'_q1',name:'Prvi zalogaj',desc:'Skupi 500 killova ukupno',get:function(s){return s.kills;},goal:500,reward:'Food badge'},
    {id:charId+'_q2',name:'Lov na bossove',desc:'Porazi 3 bossa (campaign)',get:function(s){return s.bosses;},goal:3,reward:'Kostim titula'},
    {id:charId+'_q3',name:'Kolekcionar',desc:'Otkrj 10 itema/hrane',get:function(s){return s.items+s.foods;},goal:10,reward:'Starting bonus'},
    {id:charId+'_qc',name:'Izazov: val 50',desc:'Dosegni wave 50 u Survivingu',get:function(s){return s.wave;},goal:50,reward:'Poseban title'},
    {id:charId+'_qm',name:'Mastery quest',desc:'Dosegni Veteran mastery rang',get:function(){return charXp(charId);},goal:350,reward:'Golden skin titula'}
  ];
}
function checkQuests(){
  var s=sources(),done=[];
  QUEST_CHARS.forEach(function(c){questDefs(c).forEach(function(q){
    if(save.quests[q.id])return;
    if(q.get(s)>=q.goal){save.quests[q.id]=Date.now();done.push(q);
      awardXp(c,40,'quest:'+q.id,'Quest: '+q.name);
      toast('📜 QUEST GOTOV: '+q.name+' ('+c+') — '+q.reward);}
  });});
  if(done.length)persist();
  return done;
}

/* ---------- 6. COLLECTION BOOK ---------- */
function collectionEntries(){
  var out=[],T=(window.SURVIVING&&SURVIVING._test)||{};
  function add(cat,id,name,icon,desc,disc,count){
    out.push({cat:cat,id:cat+':'+id,name:name,icon:icon||'',desc:desc||'',
      state:count>=10?'mastered':(disc?'discovered':'unknown'),count:count||0});}
  var meta={};try{meta=T.getMeta?T.getMeta():{};}catch(e){}
  var dex=meta.dex||{};
  function dexHas(cat,id){return !!(dex[cat]&&dex[cat][id]);}
  if(T.CHARACTERS)Object.keys(T.CHARACTERS).forEach(function(id){var c=T.CHARACTERS[id];
    add('Likovi',id,c.name,c.port,c.cls+' — '+c.trait,!!(save.mastery[id]||charXp(id)>0||id==='ivek'),Math.floor(charXp(id)/100));});
  save.customChars.forEach(function(c){add('Likovi',c.id,c.name,c.img,'Custom lik ('+c.archetype+')',true,1);});
  if(T.WEAPONS)Object.keys(T.WEAPONS).forEach(function(id){var w=T.WEAPONS[id];
    add('Oružja',id,w.name,w.icon,w.desc,dexHas('weapons',id),dexHas('weapons',id)?3:0);});
  if(T.EVOLUTIONS)Object.keys(T.EVOLUTIONS).forEach(function(id){var w=T.EVOLUTIONS[id];
    add('Evolucije',id,w.name,w.icon,'Evolucija: '+id,dexHas('weapons',id),dexHas('weapons',id)?2:0);});
  FUSIONS.forEach(function(f){add('Fusion',f.id,f.name,f.icon,f.a+' + '+f.b+' — '+f.desc,!!save.fusion[f.id],save.fusion[f.id]?5:0);});
  if(T.PASSIVES)Object.keys(T.PASSIVES).forEach(function(id){var w=T.PASSIVES[id];
    add('Pasivi',id,w.name,w.icon,w.desc,dexHas('passives',id),dexHas('passives',id)?3:0);});
  if(T.ARCANAS)Object.keys(T.ARCANAS).forEach(function(id){var w=T.ARCANAS[id];
    add('Arkane',id,w.name,w.icon,w.desc,dexHas('arcanas',id),dexHas('arcanas',id)?2:0);});
  if(T.PETS)Object.keys(T.PETS).forEach(function(id){var p=T.PETS[id];
    add('Petovi',id,p.name,p.spr,p.desc+' Evolucije: '+PET_EVO[id].join(' → '),dexHas('pets',id)||id==='macka',(save.pets[id]&&save.pets[id].stage)||0);});
  if(T.MAPS)Object.keys(T.MAPS).forEach(function(id){var m=T.MAPS[id];
    add('Mape',id,m.name,'assets/surviving/bg_'+(id==='kafana'?'zadnja':id)+'.png',m.desc+' Boss: '+m.bossName,true,1);});
  if(T.ENEMY_TYPES)Object.keys(T.ENEMY_TYPES).forEach(function(id){var e=T.ENEMY_TYPES[id];
    add('Neprijatelji',id,e.name||id,e.spr||'',e.kind||'',dexHas('enemies',id),dexHas('enemies',id)?4:0);});
  CAMPAIGN_BOSSES.forEach(function(b){var rec=save.boss[b]||{};
    add('Bossovi',b,b,'assets/design/medals/medal_3.png',
      'Normal'+(rec.elite?' · Elite ✔':'')+(rec.corrupted?' · Corrupted ✔':''),
      !!(rec.normal||rec.elite||rec.corrupted),(rec.normal?1:0)+(rec.elite?4:0)+(rec.corrupted?10:0));});
  if(window.SMORING_WS&&SMORING_WS.STANDS)Object.keys(SMORING_WS.STANDS).forEach(function(id){
    var st=SMORING_WS.STANDS[id];
    add('Standovi',id,st.name,st.icon,st.ability+' — '+st.desc,dexHas('stands',id),dexHas('stands',id)?3:0);});
  ENV_EVENTS.forEach(function(e){add('Eventi',e.id,e.name,'',e.desc,!!save.collection['env:'+e.id],save.collection['env:'+e.id]?3:0);});
  RARE_EVENTS.forEach(function(e){add('Eventi','rare_'+e.id,e.name,'',e.desc,!!save.collection['rare:'+e.id],save.collection['rare:'+e.id]?3:0);});
  ['kafana','bozic','kuhinja','sava','pakao','svemir'].forEach(function(id){
    var sec=(readJSON('smoring-surviving-meta')||{}).secrets||{};
    add('Tajne',id,'Tajna: '+id,'','Skrivena tajna mape',!!sec[id],sec[id]?5:0);});
  return out;
}
function collectionPct(){
  var e=collectionEntries();if(!e.length)return 0;
  var d=e.filter(function(x){return x.state!=='unknown';}).length;
  return Math.round(100*d/e.length);
}
var CAMPAIGN_BOSSES=['Burek','Jogurt','Ćevap','Sarma','Krofna','Pečenje','Plenković','Milanović','Pasulj Filip','Sava Som','Queue Warden','Kafana King','Guardian','Pobednik','Veliki Gazda','Deda Mraz','Zmaj iz Kafane','Gazda Tame'];

/* ---------- 7. WEAPON FUSION (8 recepata) ---------- */
var FUSIONS=[
 {id:'balkan_inferno',a:'dim',b:'ajvar',name:'BALKAN INFERNO',icon:'assets/items/ajvarJar.png',desc:'Kružna vatrena aura + eksplozije, burn.'},
 {id:'carska_gozba',a:'burek',b:'kuhaca',name:'CARSKA GOZBA',icon:'assets/items/burekKingCrown.png',desc:'Orbitalna gozba koja liječi.'},
 {id:'thunder_strike',a:'lopta',b:'laser',name:'THUNDER STRIKE',icon:'assets/items/perun.png',desc:'Lopta-munja skače i udara.'},
 {id:'babina_oluja',a:'noz',b:'papuca',name:'BABINA OLUJA',icon:'assets/items/papuca.png',desc:'Oluja noževa i papuča.'},
 {id:'somagedon',a:'mreza',b:'cevapi',name:'SOMAGEDON',icon:'assets/foods/cevapi.png',desc:'Mreža ćevapa vuče hordu.'},
 {id:'apokalipsa',a:'svijeca',b:'zvono',name:'APOKALIPSA',icon:'assets/items/svijeca.png',desc:'Zvono + vječni plamen.'},
 {id:'vatromet_pakla',a:'petarda',b:'rakija',name:'VATROMET PAKLA',icon:'assets/items/bozicnaRakija.png',desc:'Eksplozivni vatromet.'},
 {id:'legenda_kafane',a:'gusle',b:'gemist',name:'LEGENDA KAFANE',icon:'assets/items/gusle.png',desc:'Ep + gemišt: val koji opija.'}
];
function injectFusions(){
  try{var T=SURVIVING._test;FUSIONS.forEach(function(f){
    if(!T.WEAPONS[f.id])T.WEAPONS[f.id]={name:'🔀 '+f.name,icon:f.icon,desc:'FUSION: '+f.desc};});}catch(e){}
}

/* ---------- 8. PET EVOLUTION ---------- */
var PET_EVO={macka:['Mijo','Veliki Mijo','Kralj Mijo'],tux:['Tux','Cyber Tux','Tux Overlord'],
 pas:['Rex','Alpha Rex','Primal Rex'],sova:['Sova','Noćna Sova','Oracle Sova'],
 svinja:['Pepa','Vatrena Pepa','Phoenix Pepa'],kokos:['Kata','Baka Kata','Witch Kata'],
 zmija:['Zmija','Kraljevska Zmija','Zmaj Zmija'],vuk:['Vuk','Alpha Vuk','Drevni Vuk'],
 papiga:['Pero','Ratnik Pero','Zlatni Pero'],koza:['Koza','Planinska Koza','Demonska Koza']};

/* ---------- 9. ENVIRONMENTAL EVENTS (8) ---------- */
var ENV_EVENTS=[
 {id:'rain',name:'🌧 Jaka kiša',desc:'Neprijatelji sporiji, klizav pod.'},
 {id:'storm',name:'⛈ Oluja',desc:'Munje udaraju označena područja (telegraph).'},
 {id:'fog',name:'🌫 Magla',desc:'Smanjena vidljivost.'},
 {id:'heat',name:'🔥 Toplinski val',desc:'Neprijatelji gore.'},
 {id:'snow',name:'❄ Snježna oluja',desc:'Svi sporiji, snijeg.'},
 {id:'bloodmoon',name:'🌕 Krvavi mjesec',desc:'Više elite, veći loot.'},
 {id:'quake',name:'🌍 Potres',desc:'Pukotine tresu arenu, šteta hordi.'},
 {id:'goldrain',name:'🪙 Zlatna kiša',desc:'Više gemova i novčića.'}
];
/* ---------- 10. RARE ROOM EVENTS (12) ---------- */
var RARE_EVENTS=[
 {id:'lucky',name:'🍀 Sretan stol',desc:'Izaberi nagradu: novci / ključ / bomba.'},
 {id:'haunted',name:'👻 Ukleta škrinja',desc:'Škrinja bježi — uhvati je za loot.'},
 {id:'merchant',name:'🧳 Stari trgovac',desc:'Rijetka ponuda po posebnoj cijeni.'},
 {id:'gambler',name:'🎲 Kockar',desc:'Kockanje za dupli loot.'},
 {id:'altar',name:'🕯 Slomljeni oltar',desc:'Zamjena HP-a za bonus.'},
 {id:'traveller',name:'🚶 Izgubljeni putnik',desc:'NPC traži pomoć, daje quest.'},
 {id:'festival',name:'🍲 Festival hrane',desc:'Privremeni food buff.'},
 {id:'mirror',name:'🪞 Ukleto ogledalo',desc:'Kopija igrača kao neprijatelj.'},
 {id:'toilet',name:'🚽 Zlatni WC',desc:'Poseban heal ili curse.'},
 {id:'recipe',name:'📖 Tajni recept',desc:'Otključava food synergy.'},
 {id:'machine',name:'🎰 Kockarska mašina',desc:'Nasumični rezultat.'},
 {id:'door',name:'🚪 Mistična vrata',desc:'Bonus loot iza vrata.'},
 {id:'slotbigwin',name:'🎰 SLOT — BIG WIN!',desc:'Mašina svijetli zeleno. Povuci ručicu: veliki dobitak ili ništa.',img:'assets/photos/slot_bigwin.png'},
 {id:'partyguy',name:'😴 Paro spava',desc:'Paro spava na krevetu s bocom u ruci. Tiho uzmi sitniš s noćnog ormarića — buka ga budi, a budan je jači od bossa.',img:'assets/photos/party_guy.png'}
];
/* ---------- lore ---------- */
var LORE=[
 ['Kafana na kraju svijeta','Zadnja kafana ne zatvara. Gazda broji dugove, Zmaj pije na veresiju.'],
 ['Burek zakon','Tko zadnji uzme burek, plaća rundu. Stari zakon, nitko ga ne krši.'],
 ['Deda Mrazov dug','Deda je jednom izgubio na pokeru. Zato svake godine dolazi po osvetu.'],
 ['Sava pamti','Som u Savi zna sva imena. Posebno tvoja.'],
 ['Gazda Tame','Ispod kafane je podrum. Ispod podruma je tama. U tami sjedi Gazda.'],
 ['Zlatni Sob','Rijedak gost. Tko ga ulovi, ne plaća više nikad. Skoro.']
];

/* ---------- 5. RELATIONSHIPS (Descent parovi -100..100) ---------- */
function relKey(a,b){return [a,b].sort().join('+');}
function relVal(a,b){return save.rel[relKey(a,b)]||0;}
function relName(v){return v<=-60?'Enemies':v<=-20?'Distrust':v<20?'Neutral':v<60?'Friendly':'Close Friends';}
function relAdd(a,b,d,why){
  if(!a||!b||a===b)return;
  var k=relKey(a,b),before=relName(save.rel[k]||0);
  save.rel[k]=clamp((save.rel[k]||0)+d,-100,100);persist();
  var after=relName(save.rel[k]);
  if(after!==before)toast('💛 Odnos '+a+' + '+b+': '+after+(why?' ('+why+')':''));
}
var COMBOS=[
 {id:'double',a:'garfield',b:'konobar',name:'Double Trouble',desc:'Dvostruki udarac'},
 {id:'babina',a:'baba',b:'filip',name:'Babina Kazna',desc:'Damage + debuff'},
 {id:'blood',a:'vampir',b:'kralj',name:'Blood Feast',desc:'Lifesteal napad'},
 {id:'heavy',a:'filip',b:'konobar',name:'Heavy Industry',desc:'Armor break'},
 {id:'royal',a:'kralj',b:'baba',name:'Royal Execution',desc:'Veliki single-target'},
 {id:'kafana',a:'ivek',b:'filip',name:'Kafanska Gozba',desc:'Heal + damage'}
];

/* ---------- weekly mutator (deterministicki po tjednu) ---------- */
function weekly(){
  var d=new Date(),onejan=new Date(d.getFullYear(),0,1);
  var wk=Math.ceil((((d-onejan)/86400000)+onejan.getDay()+1)/7);
  var pool=[
    {id:'ljuta',name:'🌶 Tjedan ljutog ajvara',desc:'Neprijatelji +15% HP, +25% novčića'},
    {id:'gost',name:'🍺 Tjedan gosta',desc:'Elite češće, bolji loot'},
    {id:'snijeg',name:'❄ Tjedan snijega',desc:'Svi sporiji, +XP'},
    {id:'gazda',name:'👑 Gazdin tjedan',desc:'Bossovi jači, mastery x2'}];
  return {week:d.getFullYear()+'-W'+wk,mut:pool[wk%pool.length]};
}

/* ---------- 11. CHARACTER MAKER (rebuild na TRENUTNIM likovima) ----------
   Slojevi: assets/maker/*.png, generator alati-za-crtanje/art_maker_template.py: slojevi izvedeni iz
   maski p_ivek.png (ogromna okrugla glava, velike polu-spustene oci,
   sicusno tijelo, debeli obrub) — isti stil kao postojeci likovi. Kategorije/brojevi po Matijinoj referenci:
   koža 7, boja kose 12, frizure 12, brada/brkovi 8, oči/izrazi 7,
   torzo 11 (+boja), hlače 8 (+boja), obuća 7, kape 12, dodaci 12,
   stil napada 10 (utječe na oružje/statove/trag u igri). */
var MAKER={
  skin:['#ffe0bd','#f2c79b','#e2b2a0','#e0a878','#c68642','#8d5524','#5c3a21'],
  hairColor:['#523022','#3a2415','#14100e','#6b4423','#b5651d','#d9a441','#d9d9d9','#c0392b','#e67e22','#e84393','#7d3c98','#2e5aa8'],
  hairStyle:['kratka','duga','ćelava','mohawk','rep','kovrčava','valovita','zalizana','gusta','bodljikava','vampirska','poslovna'],
  beard:['bez brade','brkovi','brada','kratka brada','kozja bradica','brkovi + brada','duga brada','sijeda brada'],
  eyes:['normalne','osmijeh','ljute','naočale','sunčane','zatvorene','XX'],
  shirt:['majica','trenirka','dres','nošnja','gazda','kuhar','sako','božićna','oklop','plašt','kuta'],
  shirtColor:['#aa7428','#222222','#c0392b','#2471a3','#229954','#7d3c98','#f5f5f5','#e67e22'],
  pants:['hlače','trenirka','kratke','suknja','traperice','oklopne','svečane','seljačke'],
  pantsColor:['#343442','#222222','#6e2c00','#145a32','#7d6608'],
  shoes:['cipele','papuče','tenisice','čizme','bos','oklopne','zlatne'],
  hat:['bez kape','božićna kapa','kruna','kaciga','slamnati šešir','kaubojski','cilindar','lovačka','majstorska','vojna','stražarska','vatrogasna'],
  accessory:['ništa','lanac','šal','medalja','cvijet','naušnica','cigareta','pivo','lopta','torba','mač','štap']
};
var MAKER_LABELS={skin:'BOJE KOŽE',hairColor:'BOJE KOSE',hairStyle:'FRIZURE',
  beard:'BRADA / BRKOVI',eyes:'OČI / IZRAZI',shirt:'ODJEĆA (TORZO)',
  shirtColor:'BOJA MAJICE',pants:'HLAČE',pantsColor:'BOJA HLAČA',
  shoes:'OBUĆA',hat:'KAPE / POKRIVALA',accessory:'DODACI'};
var ARCHETYPES={
  heroj:{name:'Kafanski heroj',weapon:'dim',hp:0,spd:1,dmg:1,role:'Damage',desc:'Balansiran'},
  tank:{name:'Tank',weapon:'burek',hp:35,spd:0.92,dmg:1,role:'Tank',desc:'+HP, sporiji'},
  brzi:{name:'Brzi',weapon:'noz',hp:-10,spd:1.14,dmg:1.05,role:'Damage',desc:'Brz, krhak'},
  kuhar:{name:'Kuhar',weapon:'kuhaca',hp:20,spd:0.96,dmg:1.08,role:'Tank',desc:'Kuhača, +HP'},
  gazda:{name:'Gazda',weapon:'zvono',hp:25,spd:0.94,dmg:1.15,role:'Specialist',desc:'+damage'},
  podrska:{name:'Podrška',weapon:'papuca',hp:5,spd:1,dmg:0.95,role:'Support',desc:'Regen trait'}
};
/* stil napada: oružje + statovi + boja traga (Surviving), donor karata
   za Descent odred, dmg/spd mnozitelji za Campaign */
var ATTACK_STYLES={
  macevacki:{name:'Mačevački',icon:'⚔',weapon:'noz',hp:0,spd:1.02,dmg:1.12,trail:'#cfd8ff',vfx:'atk_macevacki',role:'Napadač',donor:'ivek',desc:'Noževi, +12% damage'},
  boksacki:{name:'Boksački',icon:'🥊',weapon:'gusle',hp:15,spd:1.08,dmg:1.15,trail:'#ff5a3c',vfx:'atk_boksacki',role:'Štit',donor:'ivboksac',desc:'Valovi, +HP i damage'},
  brzi:{name:'Brzi',icon:'💨',weapon:'noz',hp:-10,spd:1.18,dmg:1.05,trail:'#7ae0ff',vfx:'atk_brzi',role:'Napadač',donor:'bajker',desc:'+18% brzina, krhak'},
  teski:{name:'Teški',icon:'🪨',weapon:'burek',hp:40,spd:0.9,dmg:1.2,trail:'#ffb35e',vfx:'atk_teski',role:'Štit',donor:'filip',desc:'Orbitalni bureci, tank'},
  magijski:{name:'Magijski',icon:'⚡',weapon:'zvono',hp:0,spd:1,dmg:1.15,trail:'#ffe97a',vfx:'atk_magijski',role:'Ometač',donor:'znanstvenik',desc:'Munje ⚡ +15% damage'},
  vatreni:{name:'Vatreni',icon:'🔥',weapon:'rakija',hp:0,spd:1,dmg:1.12,trail:'#ff6a2a',vfx:'atk_vatreni',role:'Napadač',donor:'ivek',desc:'Rakija molotov, vatra'},
  ledeni:{name:'Ledeni',icon:'❄',weapon:'mreza',hp:5,spd:1.03,dmg:1.02,trail:'#9fe8ff',vfx:'atk_ledeni',role:'Ometač',donor:'duh',desc:'Mreže usporavaju hordu'},
  otrovni:{name:'Otrovni',icon:'☠',weapon:'ajvar',hp:0,spd:1.04,dmg:1.08,trail:'#7ae05a',vfx:'atk_otrovni',role:'Ometač',donor:'kemicar',desc:'Ajvar aura, otrov'},
  sveti:{name:'Sveti',icon:'✝',weapon:'svijeca',hp:15,spd:0.98,dmg:1.05,trail:'#ffe97a',vfx:'atk_sveti',role:'Iscjelitelj',donor:'svecenik',desc:'Homing plamenovi, +HP'},
  divlji:{name:'Divlji',icon:'🐾',weapon:'cevapi',hp:10,spd:1.1,dmg:1.18,trail:'#ff3c6e',vfx:'atk_divlji',role:'Napadač',donor:'vampir',desc:'Ćevapi na ražnju, bijes'}
};
function attackOf(c){return ATTACK_STYLES[c&&c.attack]||ATTACK_STYLES.macevacki;}
/* VFX stilova napada: originalni stripovi 8 okvira 128px
   (alati-za-crtanje/art_attack_vfx.py -> assets/anim-surviving/atk_*.png).
   Dijele ih Maker preview, Surviving (VFX tablica), Campaign i Descent odred. */
var ATK_VFX={frames:8,fps:18,dir:'assets/anim-surviving/',
  upright:{teski:1,ledeni:1,otrovni:1,sveti:1,magijski:1}};
var atkVfxImgs={};
var ATK_REDUCED=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function attackVfxImg(style){
  if(!ATTACK_STYLES[style])style='macevacki';
  if(!atkVfxImgs[style]){var im=new Image();
    im.src=ATK_VFX.dir+'atk_'+style+'.png';atkVfxImgs[style]=im;}
  return atkVfxImgs[style];
}
/* crta jedan okvir stila additive; (x,y)=centar, size=promjer, rot=samo
   usmjereni stilovi (ostali stoje uspravno). Vraca false dok se ne ucita. */
function drawAttackVfx(ctx,style,x,y,size,frame,rot,alpha){
  var im=attackVfxImg(style);
  if(!im.complete||!im.naturalWidth)return false;
  var f=Math.max(0,Math.min(ATK_VFX.frames-1,frame|0));
  ctx.save();
  ctx.translate(x,y);
  if(rot&&!ATK_VFX.upright[style])ctx.rotate(rot);
  ctx.globalCompositeOperation='source-over'; /* bez additive bloba */
  ctx.globalAlpha=alpha===undefined?1:alpha;
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(im,f*128,0,128,128,-size/2,-size/2,size,size);
  ctx.restore();
  return true;
}
function defaultLook(){return {v:2,skin:2,hairColor:0,hairStyle:0,beard:0,eyes:0,
  shirt:0,shirtColor:0,pants:0,pantsColor:0,shoes:0,hat:0,accessory:0};}
/* stari look (v1: face/accessory s kapama) -> v2, indeksi se mapiraju */
function migrateLook(look){
  if(!look||typeof look!=='object')return defaultLook();
  if(look.v===2){var d=defaultLook();Object.keys(d).forEach(function(k){
    if(typeof look[k]==='number')d[k]=look[k];});return clampLook(d);}
  var skinMap=[1,3,4,5,0],hairMap=[1,2,3,4,6,7,11];
  var faceBeard=[0,1,2,0,0,0,0],faceEyes=[0,0,0,1,2,3,4];
  var accHat=[0,0,1,2,3,0,0,0],accAcc=[0,1,0,0,0,2,3,4];
  return clampLook({v:2,
    skin:skinMap[look.skin]!==undefined?skinMap[look.skin]:2,
    hairColor:hairMap[look.hairColor]!==undefined?hairMap[look.hairColor]:0,
    hairStyle:look.hairStyle||0,
    beard:faceBeard[look.face]||0,eyes:faceEyes[look.face]||0,
    shirt:look.shirt||0,shirtColor:look.shirtColor||0,
    pants:look.pants||0,pantsColor:look.pantsColor||0,
    shoes:look.shoes||0,
    hat:accHat[look.accessory]||0,accessory:accAcc[look.accessory]||0});
}
function clampLook(look){
  Object.keys(MAKER).forEach(function(k){
    var v=Math.floor(look[k]||0);
    look[k]=((v%MAKER[k].length)+MAKER[k].length)%MAKER[k].length;});
  look.v=2;return look;
}
var MAKER_SHEETS={
  skin:'assets/maker/maker_skin.png',
  hair:'assets/maker/maker_hair.png',
  beard:'assets/maker/maker_beard.png',
  eyes:'assets/maker/maker_eyes.png',
  shirt:'assets/maker/maker_shirt.png',
  pants:'assets/maker/maker_pants.png',
  shoes:'assets/maker/maker_shoes.png',
  hat:'assets/maker/maker_hat.png',
  acc:'assets/maker/maker_acc.png'
};
var makerImgs={},makerReady=false,refImgs={};
function loadMakerImgs(cb){
  if(makerReady){if(cb)cb();return;}
  var pending=0;
  Object.keys(MAKER_SHEETS).forEach(function(k){
    if(makerImgs[k])return;
    pending++;
    var im=new Image();
    im.onload=function(){ if(--pending<=0)makerLoaded(cb); };
    im.onerror=function(){ if(--pending<=0)makerLoaded(cb); };
    im.src=MAKER_SHEETS[k]; makerImgs[k]=im;
  });
  ['ivek','gazda','baba'].forEach(function(id){
    if(refImgs[id])return;
    var im=new Image(); im.src='assets/surviving/p_'+id+'.png'; refImgs[id]=im;
  });
  if(!pending)makerLoaded(cb);
}
function makerLoaded(cb){
  if(makerReady){if(cb)cb();return;}
  makerReady=true; lookCache={}; thumbCache={};
  var changed=false;
  save.customChars.forEach(function(c){
    c.look=migrateLook(c.look);
    if(!c.attack)c.attack='macevacki';
    c.img=lookDataUrl(c.look); changed=true;
  });
  if(changed)persist();
  injectCustomChars();
  if(cb)cb();
  if(curTab==='maker'&&ov.classList.contains('on'))renderMaker();
}
var ANIM_FRAMES=[
  [0,0,1.00,1.00,0,0,null,0,0,1],[0,0,1.01,0.98,0,0,null,0,0,1],
  [0,-1,1.00,1.01,1,0,null,0,0,1],[0,0,1.015,0.985,0,0,null,0,0,1],
  [0,-1,1.00,1.01,1,0,null,0,0,1],[0,0,1.015,0.985,0,0,null,0,0,1],
  [0,0,1,1,0,0,null,0,0,1],[0,0,1,1,0,0,null,0,0,1], /* attack: stabilan lik, mice se samo VFX */
  [2,0,1.20,0.87,17,-3,null,0,0,1],[-3,0,0.97,0.95,-13,2,'220,40,40',0.38,0,1],
  [0,0,1.10,0.82,6,1,null,0,0,1],[0,-8,0.97,1.06,-5,-1,'255,210,80',0.16,0,1],
  [0,-2,1.06,0.91,5,1,'255,210,80',0.16,0,1],[10,0,1.00,1.00,-52,0,null,0,0.45,1],
  [20,1,1.02,0.96,-84,0,null,0,0.72,0.96]
];
var lookCache={},thumbCache={};
function lookKey(look){look=migrateLook(look);
  return [look.skin,look.hairColor,look.hairStyle,look.beard,look.eyes,
  look.shirt,look.shirtColor,look.pants,look.pantsColor,look.shoes,
  look.hat,look.accessory].join(',');}
function compositeLook(look){
  look=migrateLook(look);
  var key='c:'+lookKey(look);
  if(lookCache[key])return lookCache[key];
  var c=document.createElement('canvas'); c.width=44; c.height=48;
  var x=c.getContext('2d'); x.imageSmoothingEnabled=false;
  function cell(sheet,col,row){
    var im=makerImgs[sheet];
    if(!im||!im.complete||!im.naturalWidth)return;
    x.drawImage(im,col*44,row*48,44,48,0,0,44,48);
  }
  cell('pants',look.pantsColor,look.pants);
  cell('shoes',look.shoes,0);
  cell('shirt',look.shirtColor,look.shirt);
  cell('skin',look.skin,0);
  cell('hair',look.hairColor,look.hairStyle);
  cell('beard',look.hairColor,look.beard);
  cell('eyes',look.eyes,0);
  cell('hat',look.hat,0);
  cell('acc',look.accessory,0);
  if(makerReady)lookCache[key]=c;
  return c;
}
function lookFrameCanvas(look,frame){
  var key='f:'+lookKey(look)+':'+frame;
  if(lookCache[key])return lookCache[key];
  var spec=ANIM_FRAMES[frame]||ANIM_FRAMES[0];
  var comp=compositeLook(look);
  var c=document.createElement('canvas'); c.width=56; c.height=56;
  var x=c.getContext('2d'); x.imageSmoothingEnabled=false;
  x.translate(28,52);
  x.rotate(spec[4]*Math.PI/180);
  if(spec[8]){ try{ x.filter='grayscale('+spec[8]+')'; }catch(e){} }
  var dx=spec[0],dy=spec[1],sx=spec[2],sy=spec[3],top=spec[5];
  x.drawImage(comp,0,30,44,18,dx-22*sx,dy-18*sy,44*sx,18*sy);
  x.drawImage(comp,0,0,44,30,dx+top-22*sx,dy-48*sy,44*sx,30*sy);
  try{ x.filter='none'; }catch(e){}
  if(spec[6]&&spec[7]){
    x.globalCompositeOperation='source-atop';
    x.fillStyle='rgba('+spec[6]+','+spec[7]+')';
    x.fillRect(-56,-56,112,112);
    x.globalCompositeOperation='source-over';
  }
  if(makerReady)lookCache[key]=c;
  return c;
}
/* crta custom lika tocno kao u igri: size = velicina celije 56, (x,y) = dno */
function drawLookFrame(ctx,look,x,y,size,frame,flip){
  loadMakerImgs();
  var spec=ANIM_FRAMES[frame]||ANIM_FRAMES[0];
  var cv=lookFrameCanvas(look,frame);
  ctx.save();
  ctx.translate(x,y);
  if(flip)ctx.scale(-1,1);
  ctx.globalAlpha=spec[9];
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(cv,-size/2,-size,size,size);
  ctx.restore();
}
function animFrameFor(anim,t){
  if(anim==='walk')return 2+(Math.floor(t*7)%4);
  if(anim==='attack')return (t%0.55)<0.24?6:7;
  if(anim==='dash')return 8;
  if(anim==='hurt')return 9;
  if(anim==='pickup')return (t%0.8)<0.45?10:0;
  if(anim==='victory')return Math.floor(t*5)%2?11:12;
  if(anim==='death')return (t%1.6)<0.5?13:14;
  return (t%3.4)<0.16?1:0;
}
function drawLook(ctx,look,x,y,s,anim,t){
  drawLookFrame(ctx,look,x,y,s*56/48,animFrameFor(anim,t||0),false);
}
/* portret 144x144 (lik 132x144 centriran) — select kartice ne rezu */
function lookDataUrl(look){
  var c=document.createElement('canvas'); c.width=144; c.height=144;
  var x=c.getContext('2d'); x.imageSmoothingEnabled=false;
  x.drawImage(compositeLook(look),6,0,132,144);
  return c.toDataURL('image/png');
}
/* 6 okvira 44x48 za Descent odred (idle,blink,windup,atk,hurt,death) */
function lookAnimDataUrl(look){
  var c=document.createElement('canvas'); c.width=264; c.height=48;
  var x=c.getContext('2d'); x.imageSmoothingEnabled=false;
  [0,1,6,7,9,14].forEach(function(fr,i){
    x.drawImage(lookFrameCanvas(look,fr),6,4,44,48,i*44,0,44,48);
  });
  return c.toDataURL('image/png');
}
function customById(id){
  return save.customChars.filter(function(c){return c.id===id;})[0]||null;
}
function customImg(id,kind){
  var c=customById(id); if(!c)return '';
  return kind==='anim'?lookAnimDataUrl(c.look):lookDataUrl(c.look);
}
var PRESET_NAMES=['Gazda Mile','Baba Kata','Konobar Pero','Mafijaš Đuro','Kuhar Stipe','Dresić Luka','Trenirka Aco','Nošnja Mara','Kralj Burek','Vampir Vlado','Boksač Ivo','Božićni Deda','Seljak Jovo','Student Tin','Ribar Ante','Pjevač Željko','Bakica Ruža','Lovac Franjo','DJ Merak','Zlatni Gazda'];
function presets(){
  return PRESET_NAMES.map(function(name,i){
    var look=defaultLook(),keys=Object.keys(MAKER);
    keys.forEach(function(k,j){look[k]=(i*(j+3)+j)%MAKER[k].length;});
    look.hat=i%3?look.hat:0;
    var atk=Object.keys(ATTACK_STYLES);
    return {name:name,look:look,archetype:Object.keys(ARCHETYPES)[i%6],
      attack:atk[i%atk.length]};
  });
}
function grantOdred(id){
  /* custom lik postaje regrut u Descent odredu (vlasnistvo razina 1) */
  try{
    var raw=localStorage.getItem('smoringOdredV1');
    if(!raw)return;
    var meta=JSON.parse(raw);
    if(!meta||meta.v!==1)return;
    if(!meta.lv)meta.lv={};
    if(!meta.lv[id]){meta.lv[id]=1;
      localStorage.setItem('smoringOdredV1',JSON.stringify(meta));}
  }catch(e){}
}
function injectCustomChars(){
  var alive={};
  save.customChars.forEach(function(c){alive[c.id]=true;c.look=migrateLook(c.look);});
  try{var T=SURVIVING._test;
    Object.keys(T.CHARACTERS).forEach(function(id){
      if(id.indexOf('custom_')===0&&!alive[id])delete T.CHARACTERS[id];});
    save.customChars.forEach(function(c){
      var a=attackOf(c);
      T.CHARACTERS[c.id]={name:c.name.toUpperCase(),cls:'Custom · '+a.name,
        spr:c.img,port:c.img,look:c.look,custom:true,attack:c.attack,
        weapon:a.weapon,hp:a.hp,spd:a.spd,dmg:a.dmg,
        trait:a.desc+' (Character Maker)',unlock:null};
    });}catch(e){}
  try{var D=window.DESCENT&&DESCENT._test;
    if(D&&D.CHARS){
      Object.keys(D.CHARS).forEach(function(id){
        if(id.indexOf('custom_')===0&&!alive[id])delete D.CHARS[id];});
      save.customChars.forEach(function(c){
        var a=attackOf(c);
        D.CHARS[c.id]={name:c.name.toUpperCase(),role:a.role,spr:c.img,
          look:c.look,hp:100+a.hp,dmg:12*a.dmg,spd:175*a.spd,rate:2.4,
          trait:a.desc,cost:0};
      });}}catch(e){}
  try{var C=window.ODRED_CORE;
    if(C&&C.HEROES){
      Object.keys(C.HEROES).forEach(function(id){
        if(id.indexOf('custom_')===0&&!alive[id])delete C.HEROES[id];});
      save.customChars.forEach(function(c){
        var a=attackOf(c),donor=C.HEROES[a.donor]||C.HEROES.ivek;
        C.HEROES[c.id]={n:c.name,role:a.role,grp:'kafana',rar:'gost',price:0,
          use:'Custom lik iz Character Makera. Stil napada: '+a.name+'.',
          hp:Math.round(donor.hp*(1+a.hp/200)),spd:donor.spd.slice(),
          pas:donor.pas,pasn:donor.pasn,past:donor.past,
          sk:donor.sk,sp:donor.sp,custom:true,attack:c.attack};
        grantOdred(c.id);
      });
      C.HERO_IDS=Object.keys(C.HEROES);
    }}catch(e){}
  /* ODRED.open ucitava meta iz localStoragea: grant prije otvaranja */
  try{
    if(window.ODRED&&!window.ODRED.__makerWrapped){
      var origOpen=window.ODRED.open;
      window.ODRED.open=function(){
        save.customChars.forEach(function(c){grantOdred(c.id);});
        var r=origOpen.apply(this,arguments);
        try{var m=window.ODRED._t.meta();
          save.customChars.forEach(function(c){if(m&&m.lv&&!m.lv[c.id])m.lv[c.id]=1;});
        }catch(e2){}
        return r;
      };
      window.ODRED.__makerWrapped=true;
    }
  }catch(e){}
}
/* ---------- UI overlay (gothic, mobile scroll) ---------- */
var css='.expOv{position:fixed;inset:0;z-index:9998;background:rgba(8,4,10,.88);display:none;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:calc(14px + env(safe-area-inset-top,0px)) 12px calc(20px + env(safe-area-inset-bottom,0px))}'
+'.expOv.on{display:block}.expBox{max-width:760px;margin:0 auto;background:linear-gradient(180deg,#24101c,#150a12);border:2px solid #d4af37;border-radius:18px;padding:16px;color:#f0ddbb;font:15px system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.7)}'
+'.expBox h2{color:#ffe97a;text-align:center;margin:4px 0 10px;letter-spacing:.06em}'
+'.expTabs{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:12px}'
+'.expTab{background:#2a1420;color:#f0ddbb;border:2px solid rgba(212,175,55,.55);border-radius:10px;padding:9px 12px;font:700 13px system-ui;cursor:pointer;min-height:42px}'
+'.expTab.on{background:#4a2a10;color:#ffe97a;border-color:#ffe97a}'
+'.expGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}'
+'.expCard{background:#1d0f18;border:1px solid rgba(212,175,55,.35);border-radius:12px;padding:9px;text-align:center}'
+'.expCard img{width:52px;height:52px;object-fit:contain;image-rendering:pixelated}'
+'.expCard.unknown{opacity:.55}.expCard.mastered{border-color:#ffe97a;box-shadow:0 0 12px rgba(255,233,122,.25)}'
+'.expBar{height:10px;background:#120810;border-radius:6px;overflow:hidden;border:1px solid rgba(212,175,55,.4)}'
+'.expBar i{display:block;height:100%;background:linear-gradient(90deg,#b8860b,#ffe97a)}'
+'.expBtn{background:linear-gradient(180deg,#4a2a10,#2a1420);color:#ffe9b8;border:2px solid #d4af37;border-radius:12px;padding:11px 16px;font:800 14px system-ui;cursor:pointer;min-height:46px;margin:4px}'
+'.expRow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center}'
+'.expSel{background:#2a1420;color:#ffe9b8;border:1px solid rgba(212,175,55,.6);border-radius:8px;padding:8px;font:700 13px system-ui;min-height:42px}'
+'.expIn{background:#120810;color:#ffe9b8;border:1px solid #d4af37;border-radius:8px;padding:10px;font:700 15px system-ui;width:min(280px,90%)}'
+'.expFog{position:fixed;inset:0;z-index:60;pointer-events:none;background:radial-gradient(circle at 50% 50%,transparent 32%,rgba(190,200,215,.55) 78%);display:none}'
+'.expUlt{position:fixed;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(196px + env(safe-area-inset-bottom,0px));z-index:70;width:74px;height:74px;border-radius:50%;border:3px solid #ffe97a;background:radial-gradient(circle,#6b1f3a,#2a0f1c);color:#ffe97a;font:900 12px system-ui;display:none;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.6)}'
+'.mkTitle{text-align:center;color:#ffe97a;font:900 22px system-ui;letter-spacing:.08em;margin:2px 0 10px;text-shadow:0 2px 0 #6b1f3a}'
+'.mkWrap{display:grid;grid-template-columns:236px minmax(0,1fr);gap:10px;align-items:start}'
+'@media(max-width:640px){.mkWrap{grid-template-columns:1fr}.mkPreview{margin:0 auto}}'
+'.mkPreview{background:linear-gradient(180deg,#24101c,#150a12);border:2px solid #d4af37;border-radius:14px;padding:10px;text-align:center}'
+'.mkPreview canvas{max-width:100%;height:auto;image-rendering:pixelated}'
+'.mkNameRow{display:flex;gap:6px;align-items:center;justify-content:center;margin:6px 0}'
+'.mkNameRow .expIn{width:130px;text-align:center}'
+'.mkSave{width:100%;font-size:16px}'
+'.mkHint{font-size:12px;opacity:.85;margin-top:6px}'
+'.mkCats{display:grid;gap:8px;min-width:0}'
+'.mkTwo{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
+'@media(max-width:640px){.mkTwo{grid-template-columns:1fr}}'
+'.mkPanel{background:#1d0f18;border:2px solid rgba(212,175,55,.65);border-radius:12px;padding:8px 10px}'
+'.mkPanel h4{margin:2px 0 6px;color:#ffe97a;font-size:13px;letter-spacing:.05em}'
+'.mkVal{color:#f0ddbb;font-weight:600;letter-spacing:0}'
+'.mkOpts{display:flex;flex-wrap:wrap;gap:5px}'
+'.mkSw{width:34px;height:34px;border-radius:8px;border:2px solid rgba(212,175,55,.45);cursor:pointer;padding:0}'
+'.mkSw.on{border-color:#ffe97a;box-shadow:0 0 0 2px #6b1f3a,0 0 10px rgba(255,233,122,.7)}'
+'.mkOpt{background:#2a1420;border:2px solid rgba(212,175,55,.4);border-radius:9px;cursor:pointer;padding:3px;min-width:44px;min-height:44px;color:#f0ddbb;font:700 11px system-ui}'
+'.mkOpt img{display:block;margin:0 auto;image-rendering:pixelated;max-height:56px;max-width:68px;width:auto;height:auto}'
+'.mkOpt.on{border-color:#ffe97a;background:#4a2a10;box-shadow:0 0 10px rgba(255,233,122,.55)}'
+'.mkAttack{margin-top:10px}'
+'.mkAtkRow{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:6px}'
+'.mkAtk{background:#2a1420;color:#f0ddbb;border:2px solid rgba(212,175,55,.5);border-radius:11px;padding:8px 5px;cursor:pointer;font:700 12px system-ui}'
+'.mkAtk small{display:block;font-weight:500;opacity:.85;margin-top:2px}'
+'.mkAtkIcon{display:block;font-size:22px}'
+'.mkAtk.on{border-color:#ffe97a;background:#4a2a10;color:#ffe97a;box-shadow:0 0 12px rgba(255,233,122,.5)}'

var styleEl=document.createElement('style');styleEl.textContent=css;document.head.appendChild(styleEl);
var ov=document.createElement('div');ov.className='expOv';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Expansion');
ov.innerHTML='<div class="expBox" id="expBox"></div>';document.body.appendChild(ov);
var fog=document.createElement('div');fog.className='expFog';document.body.appendChild(fog);
var ultBtn=document.createElement('button');ultBtn.className='expUlt';ultBtn.type='button';document.body.appendChild(ultBtn);
var curTab='collection';
function openOv(tab){curTab=tab||curTab;ov.classList.add('on');renderOv();}
function closeOv(){ov.classList.remove('on');stopMakerAnim();}
ov.addEventListener('click',function(e){if(e.target===ov)closeOv();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov.classList.contains('on'))closeOv();});
function tabsHtml(){
  var tabs=[['collection','📖 Zbirka'],['mastery','🏆 Mastery'],['quests','📜 Questovi'],
    ['maker','🎨 Character Maker'],['rel','💛 Odnosi'],['lore','📚 Lore'],['replay','▶ Replay'],['weekly','🗓 Tjedni']];
  return '<div class="expTabs">'+tabs.map(function(t){
    return '<button type="button" class="expTab'+(curTab===t[0]?' on':'')+'" data-exptab="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div>';
}
function renderOv(){
  var box=document.getElementById('expBox');if(!box)return;
  stopMakerAnim();
  var h='<h2>🌟 EXPANSION</h2>'+tabsHtml();
  if(curTab==='collection'){
    var entries=collectionEntries(),pct=collectionPct();
    var reward=pct>=100?'Golden Collector skin':pct>=75?'Rare cosmetic':pct>=50?'Poseban kostim':pct>=25?'Collection badge':'Sljedeća nagrada na 25%';
    h+='<p style="text-align:center">Otkriveno <b>'+pct+'%</b> · '+reward+'</p><div class="expBar"><i style="width:'+pct+'%"></i></div>';
    var cats={};entries.forEach(function(e){(cats[e.cat]=cats[e.cat]||[]).push(e);});
    Object.keys(cats).forEach(function(cat){
      h+='<h3 style="color:#ffe97a">'+esc(cat)+' ('+cats[cat].filter(function(e){return e.state!=='unknown';}).length+'/'+cats[cat].length+')</h3><div class="expGrid">';
      cats[cat].forEach(function(e){
        h+='<div class="expCard '+e.state+'">'+(e.icon&&e.state!=='unknown'?'<img alt="" src="'+esc(e.icon)+'">':'<div style="font-size:34px">❓</div>')
          +'<div><b>'+(e.state==='unknown'?'???':esc(e.name))+'</b></div>'
          +'<div style="font-size:12px;opacity:.85">'+(e.state==='unknown'?'Još neotkriveno':esc(e.desc))+'</div>'
          +'<div style="font-size:11px;color:#ffe97a">'+e.state+(e.count?' · x'+e.count:'')+'</div></div>';
      });h+='</div>';});
  }
  if(curTab==='mastery'){
    h+='<div class="expGrid">'+QUEST_CHARS.concat(save.customChars.map(function(c){return c.id;})).map(function(id){
      var xp=charXp(id),ri=rankIdx(xp),next=RANKS[ri+1];
      var pct=next?Math.round(100*(xp-RANKS[ri][0])/(next[0]-RANKS[ri][0])):100;
      return '<div class="expCard"><div style="font-size:26px">'+['❓','🥟','🍺','🎻','👑','🏆','☠'][ri]+'</div><b>'+esc(id.toUpperCase())+'</b>'
        +'<div>'+RANKS[ri][1]+' · '+xp+' XP</div><div class="expBar"><i style="width:'+pct+'%"></i></div>'
        +'<div style="font-size:12px">'+(next?'Sljedeće: '+next[1]+' ('+next[0]+') — '+RANK_REWARDS[ri+1]:'MAX — '+RANK_REWARDS[6])+'</div></div>';
    }).join('')+'</div>';
  }
  if(curTab==='quests'){
    checkQuests();var s=sources();
    h+=QUEST_CHARS.map(function(c){
      return '<h3 style="color:#ffe97a">'+esc(c.toUpperCase())+' · '+rankName(c)+'</h3>'+questDefs(c).map(function(q){
        var cur=Math.min(q.get(s),q.goal),done=!!save.quests[q.id];
        return '<div class="expCard" style="text-align:left;margin-bottom:6px"><b>'+(done?'✔ ':'')+esc(q.name)+'</b> — '+esc(q.desc)
          +' <span style="color:#ffe97a">'+cur+'/'+q.goal+'</span><div class="expBar"><i style="width:'+Math.round(100*cur/q.goal)+'%"></i></div>'
          +'<div style="font-size:12px">Nagrada: '+esc(q.reward)+'</div></div>';
      }).join('');
    }).join('');
  }
  if(curTab==='rel'){
    var pairs=Object.keys(save.rel);
    h+='<p>Odnosi u Descent odredu (-100..100). Friendly = +5% synergy damage, Close Friends otključava combo.</p>';
    h+=pairs.length?pairs.map(function(k){
      var v=save.rel[k];return '<div class="expCard" style="text-align:left;margin-bottom:6px"><b>'+esc(k)+'</b>: '+v+' · '+relName(v)
        +'<div class="expBar"><i style="width:'+((v+100)/2)+'%"></i></div></div>';}).join('')
      :'<p>Još nema odnosa — igraj Descent s ekipom od 2+ lika.</p>';
    h+='<h3 style="color:#ffe97a">Combo napadi</h3>'+COMBOS.map(function(c){
      return '<div class="expCard" style="text-align:left;margin-bottom:6px"><b>'+esc(c.name)+'</b> ('+c.a+' + '+c.b+') — '+esc(c.desc)
        +' · odnos: '+relVal(c.a,c.b)+'</div>';}).join('');
  }
  if(curTab==='lore'){
    var pct2=collectionPct();
    h+=LORE.map(function(l,i){
      var un=pct2>=i*15||save.lore[i];
      return '<div class="expCard" style="text-align:left;margin-bottom:6px"><b>'+(un?esc(l[0]):'???')+'</b><div>'
        +(un?esc(l[1]):'Otključava se collection napretkom ('+(i*15)+'%).')+'</div></div>';}).join('');
  }
  if(curTab==='replay'){
    h+=save.replay.length?save.replay.slice().reverse().map(function(r){
      return '<div class="expCard" style="text-align:left;margin-bottom:6px"><b>'+esc(r.mode)+'</b> · '+esc(r.char||'')
        +' · '+(r.wave?'wave '+r.wave:'kat '+(r.floor||'?'))+' · killovi '+(r.kills||0)
        +' · vrijeme '+Math.round(r.time||0)+'s'+(r.seed?' · seed '+esc(r.seed):'')
        +'<div style="font-size:12px">'+new Date(r.at).toLocaleString('hr-HR')+'</div></div>';}).join('')
      :'<p>Još nema snimljenih runova.</p>';
  }
  if(curTab==='weekly'){
    var w=weekly();
    h+='<div class="expCard"><div style="font-size:30px">🗓</div><b>'+esc(w.mut.name)+'</b><div>'+esc(w.mut.desc)
      +'</div><div style="font-size:12px">'+w.week+' · vrijedi u Survivingu</div></div>'
      +'<h3 style="color:#ffe97a">Boss rematch evidencija</h3>'
      +CAMPAIGN_BOSSES.map(function(b){var r=save.boss[b]||{};
        return '<div class="expCard" style="text-align:left;margin-bottom:4px"><b>'+esc(b)+'</b>: Normal '+(r.normal?'✔':'—')
          +' · Elite '+(r.elite?'✔':'—')+' · Corrupted '+(r.corrupted?'✔':'—')+'</div>';}).join('');
  }
  if(curTab==='maker'){box.innerHTML=h+'<div id="expMaker"></div><div class="expRow"><button type="button" class="expBtn" id="expClose">Zatvori</button></div>';bindOv(box);renderMaker();return;}
  h+='<div class="expRow"><button type="button" class="expBtn" id="expClose">Zatvori</button></div>';
  box.innerHTML=h;bindOv(box);
}
function bindOv(box){
  Array.prototype.forEach.call(box.querySelectorAll('[data-exptab]'),function(b){
    b.onclick=function(){openOv(b.getAttribute('data-exptab'));};});
  var c=document.getElementById('expClose');if(c)c.onclick=closeOv;
}

/* ---------- Character Maker UI (gothic zlatni paneli, referenca) ----------
   Lijevo preview "Moj Lik" + usporedba s Ivek/Gazda/Baba u istoj skali,
   desno kategorije s thumbnailima/swatchevima, dolje stil napada.
   Promjena opcije NE renderira sve ponovno (scroll/fokus ostaju). */
var maker={look:defaultLook(),name:'Moj Lik',archetype:'heroj',
  attack:'macevacki',anim:'idle',undo:[],redo:[],raf:0,presetIdx:-1};
function makerState(){return JSON.stringify({look:maker.look,name:maker.name,
  archetype:maker.archetype,attack:maker.attack});}
function makerApply(s){var o=JSON.parse(s);maker.look=migrateLook(o.look);
  maker.name=o.name;maker.archetype=o.archetype;maker.attack=o.attack;}
function makerPush(){maker.undo.push(makerState());
  if(maker.undo.length>40)maker.undo.shift();maker.redo=[];}
/* thumbnail = cijeli relevantni dio, bez rezanja glave/dijela */
var THUMB_CROP={hairStyle:[5,0,34,32],beard:[7,15,30,22],eyes:[8,11,28,20],
  shirt:[8,29,28,13],pants:[8,33,28,15],shoes:[8,35,28,13],
  hat:[4,0,36,17],accessory:[0,0,44,48]};
function thumbFor(key,i){
  var ck=key+':'+i+':'+lookKey(maker.look);
  if(thumbCache[ck])return thumbCache[ck];
  if(!makerReady)return '';
  var look=JSON.parse(JSON.stringify(maker.look));look[key]=i;
  var comp=compositeLook(look),crop=THUMB_CROP[key]||[0,0,44,48];
  var c=document.createElement('canvas');
  c.width=crop[2]*2;c.height=crop[3]*2;
  var x=c.getContext('2d');x.imageSmoothingEnabled=false;
  x.drawImage(comp,crop[0],crop[1],crop[2],crop[3],0,0,c.width,c.height);
  var url=c.toDataURL('image/png');
  thumbCache[ck]=url;return url;
}
function swatchRow(key){
  return '<div class="mkOpts" data-mkrow="'+key+'">'+MAKER[key].map(function(v,i){
    return '<button type="button" class="mkSw'+(maker.look[key]===i?' on':'')
      +'" data-mkopt="'+key+':'+i+'" title="'+esc(MAKER_LABELS[key])+' '+(i+1)
      +'" aria-label="'+esc(MAKER_LABELS[key])+' '+(i+1)
      +'" style="background:'+v+'"></button>';}).join('')+'</div>';
}
function thumbRow(key){
  return '<div class="mkOpts" data-mkrow="'+key+'">'+MAKER[key].map(function(v,i){
    var t=thumbFor(key,i);
    return '<button type="button" class="mkOpt'+(maker.look[key]===i?' on':'')
      +'" data-mkopt="'+key+':'+i+'" title="'+esc(v)+'" aria-label="'
      +esc(MAKER_LABELS[key])+': '+esc(v)+'">'
      +(t?'<img alt="" src="'+t+'">':'<span>'+esc(v)+'</span>')+'</button>';
  }).join('')+'</div>';
}
function mkPanel(key,inner,extra){
  return '<section class="mkPanel"><h4>'+esc(MAKER_LABELS[key])
    +' <span class="mkVal" data-mkval="'+key+'"></span></h4>'+inner+(extra||'')+'</section>';
}
function renderMaker(){
  var host=document.getElementById('expMaker');if(!host)return;
  loadMakerImgs();
  var h='<div class="mkTitle">👑 CHARACTER MAKER 👑</div>'
    +'<div class="mkWrap">'
    +'<div class="mkPreview">'
    +'<canvas id="mkCv" width="220" height="252"></canvas>'
    +'<div class="mkNameRow"><button type="button" class="expTab" id="mkPrevPreset" aria-label="Prethodni preset">◀</button>'
    +'<input class="expIn" id="mkName" maxlength="24" value="'+esc(maker.name)+'" aria-label="Ime lika">'
    +'<button type="button" class="expTab" id="mkNextPreset" aria-label="Sljedeći preset">▶</button></div>'
    +'<canvas id="mkRef" width="220" height="86" aria-label="Usporedba s Ivekom, Gazdom i Babom"></canvas>'
    +'<div class="expRow">'+['idle','walk','attack','dash','hurt','pickup','victory','death'].map(function(a){
      return '<button type="button" class="expTab mkAnim'+(maker.anim===a?' on':'')+'" data-mkanim="'+a+'">'+a+'</button>';}).join('')+'</div>'
    +'<div class="expRow">'
    +'<button type="button" class="expBtn" id="mkRand">🎲 Random</button>'
    +'<button type="button" class="expBtn" id="mkUndo">↩ Undo</button>'
    +'<button type="button" class="expBtn" id="mkRedo">↪ Redo</button>'
    +'<button type="button" class="expBtn" id="mkReset">Reset</button></div>'
    +'<button type="button" class="expBtn mkSave" id="mkSave">💾 Spremi lika</button>'
    +'<div class="mkHint">Izgled je odvojen od statova — stil napada dolje određuje oružje, statove i trag. Lik igra u Survivingu, Descent odredu i Campaignu.</div>'
    +'</div>'
    +'<div class="mkCats">'
    +'<div class="mkTwo">'+mkPanel('skin',swatchRow('skin'))
    +mkPanel('hairColor',swatchRow('hairColor'))+'</div>'
    +mkPanel('hairStyle',thumbRow('hairStyle'))
    +'<div class="mkTwo">'+mkPanel('beard',thumbRow('beard'))
    +mkPanel('eyes',thumbRow('eyes'))+'</div>'
    +mkPanel('shirt',thumbRow('shirt'),
      '<h4>'+esc(MAKER_LABELS.shirtColor)+' <span class="mkVal" data-mkval="shirtColor"></span></h4>'+swatchRow('shirtColor'))
    +'<div class="mkTwo">'+mkPanel('pants',thumbRow('pants'),
      '<h4>'+esc(MAKER_LABELS.pantsColor)+' <span class="mkVal" data-mkval="pantsColor"></span></h4>'+swatchRow('pantsColor'))
    +mkPanel('shoes',thumbRow('shoes'))+'</div>'
    +mkPanel('hat',thumbRow('hat'))
    +mkPanel('accessory',thumbRow('accessory'))
    +'</div></div>'
    +'<section class="mkPanel mkAttack"><h4>⚔ STIL NAPADA</h4><div class="mkAtkRow">'
    +Object.keys(ATTACK_STYLES).map(function(k){var a=ATTACK_STYLES[k];
      return '<button type="button" class="mkAtk'+(maker.attack===k?' on':'')
        +'" data-mkatk="'+k+'"><span class="mkAtkIcon">'+a.icon+'</span>'
        +'<b>'+esc(a.name)+'</b><small>'+esc(a.desc)+'</small></button>';}).join('')
    +'</div></section>'
    +'<h3 style="color:#ffe97a">Preseti (20)</h3><div class="expRow">'
    +presets().map(function(p,i){return '<button type="button" class="expTab" data-mkpreset="'+i+'">'+esc(p.name)+'</button>';}).join('')+'</div>'
    +'<h3 style="color:#ffe97a">Moji likovi ('+save.customChars.length+')</h3>'
    +'<div class="expGrid" id="mkSaved"></div>';
  host.innerHTML=h;
  renderSaved();
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkopt]'),function(b){
    b.onclick=function(){
      var parts=b.getAttribute('data-mkopt').split(':');
      if(maker.look[parts[0]]===+parts[1])return;
      makerPush();maker.look[parts[0]]=+parts[1];updateMakerUI();};});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkatk]'),function(b){
    b.onclick=function(){
      if(maker.attack===b.getAttribute('data-mkatk'))return;
      makerPush();maker.attack=b.getAttribute('data-mkatk');
      maker.anim='attack';updateMakerUI();};});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkanim]'),function(b){
    b.onclick=function(){maker.anim=b.getAttribute('data-mkanim');updateMakerUI();};});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkpreset]'),function(b){
    b.onclick=function(){loadPreset(+b.getAttribute('data-mkpreset'));};});
  document.getElementById('mkPrevPreset').onclick=function(){cyclePreset(-1);};
  document.getElementById('mkNextPreset').onclick=function(){cyclePreset(1);};
  document.getElementById('mkName').oninput=function(e){maker.name=e.target.value;};
  document.getElementById('mkRand').onclick=function(){makerPush();
    Object.keys(MAKER).forEach(function(k){
      maker.look[k]=Math.floor(Math.random()*MAKER[k].length);});
    var atk=Object.keys(ATTACK_STYLES);
    maker.attack=atk[Math.floor(Math.random()*atk.length)];
    thumbCache={};renderMaker();};
  document.getElementById('mkUndo').onclick=function(){
    if(!maker.undo.length)return;
    maker.redo.push(makerState());makerApply(maker.undo.pop());
    thumbCache={};renderMaker();};
  document.getElementById('mkRedo').onclick=function(){
    if(!maker.redo.length)return;
    maker.undo.push(makerState());makerApply(maker.redo.pop());
    thumbCache={};renderMaker();};
  document.getElementById('mkReset').onclick=function(){makerPush();
    maker.look=defaultLook();maker.name='Moj Lik';maker.attack='macevacki';
    thumbCache={};renderMaker();};
  document.getElementById('mkSave').onclick=function(){
    var name=(maker.name||'Moj Lik').trim()||'Moj Lik';
    var id='custom_'+Date.now().toString(36);
    save.customChars.push({id:id,name:name,
      look:JSON.parse(JSON.stringify(maker.look)),
      archetype:maker.archetype,attack:maker.attack,
      img:lookDataUrl(maker.look)});
    persist();injectCustomChars();awardXp(id,10,'maker:'+id,'Character Maker');
    toast('🎨 Lik spremljen: '+name+' — Surviving, Descent odred i Campaign');
    renderMaker();};
  updateMakerUI();
  startMakerAnim();
}
function loadPreset(i){
  var p=presets()[i];if(!p)return;
  makerPush();maker.presetIdx=i;
  maker.look=JSON.parse(JSON.stringify(p.look));
  maker.name=p.name;maker.archetype=p.archetype;maker.attack=p.attack;
  thumbCache={};renderMaker();
}
function cyclePreset(dir){
  var all=presets().concat(save.customChars.map(function(c){
    return {name:c.name,look:c.look,archetype:c.archetype,attack:c.attack};}));
  if(!all.length)return;
  maker.presetIdx=((maker.presetIdx+dir)%all.length+all.length)%all.length;
  var p=all[maker.presetIdx];
  makerPush();
  maker.look=migrateLook(JSON.parse(JSON.stringify(p.look)));
  maker.name=p.name;maker.archetype=p.archetype||'heroj';
  maker.attack=p.attack||'macevacki';
  thumbCache={};renderMaker();
}
function renderSaved(){
  var host=document.getElementById('mkSaved');if(!host)return;
  host.innerHTML=save.customChars.map(function(c){
    var a=attackOf(c);
    return '<div class="expCard"><img alt="" src="'+c.img+'"><div><b>'+esc(c.name)
      +'</b></div><div style="font-size:12px">'+a.icon+' '+esc(a.name)+' · '
      +rankName(c.id)+'</div>'
      +'<div class="expRow">'
      +'<button type="button" class="expTab" data-mkload="'+c.id+'">✏ Učitaj</button>'
      +'<button type="button" class="expTab" data-mkplay="'+c.id+'">▶ Surviving</button>'
      +'<button type="button" class="expTab" data-mkcamp="'+c.id+'">▶ Campaign</button>'
      +'<button type="button" class="expTab" data-mkdescent="'+c.id+'">▶ Descent</button>'
      +'<button type="button" class="expTab" data-mkdup="'+c.id+'">Dupliciraj</button>'
      +'<button type="button" class="expTab" data-mkdel="'+c.id+'">Obriši</button>'
      +'</div></div>';}).join('')
    ||'<p>Još nema spremljenih likova — složi ga i klikni Spremi lika.</p>';
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkload]'),function(b){
    b.onclick=function(){var c=customById(b.getAttribute('data-mkload'));if(!c)return;
      makerPush();maker.look=migrateLook(JSON.parse(JSON.stringify(c.look)));
      maker.name=c.name;maker.archetype=c.archetype||'heroj';
      maker.attack=c.attack||'macevacki';thumbCache={};renderMaker();
      toast('✏ Učitan lik: '+c.name);};});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkplay]'),function(b){
    b.onclick=function(){var id=b.getAttribute('data-mkplay');
      try{var meta=SURVIVING._test.getMeta();meta.sel.char=id;
        localStorage.setItem('smoring-surviving-meta',JSON.stringify(meta));}catch(e){}
      closeOv();try{SURVIVING.open();}catch(e){}};});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkcamp]'),function(b){
    b.onclick=function(){var id=b.getAttribute('data-mkcamp');
      closeOv();
      try{if(window.openCharSelect)openCharSelect();
        if(window.pickChar)pickChar(id);}catch(e){}};});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkdescent]'),function(b){
    b.onclick=function(){var id=b.getAttribute('data-mkdescent');
      injectCustomChars();grantOdred(id);closeOv();
      try{if(window.ODRED)ODRED.open();}catch(e){}};});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkdup]'),function(b){
    b.onclick=function(){var c=customById(b.getAttribute('data-mkdup'));if(!c)return;
      var copy=JSON.parse(JSON.stringify(c));
      copy.id='custom_'+Date.now().toString(36);
      copy.name=c.name+' kopija';
      save.customChars.push(copy);persist();injectCustomChars();renderMaker();};});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkdel]'),function(b){
    b.onclick=function(){
      save.customChars=save.customChars.filter(function(x){
        return x.id!==b.getAttribute('data-mkdel');});
      persist();injectCustomChars();renderMaker();};});
}
function updateMakerUI(){
  var host=document.getElementById('expMaker');if(!host)return;
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkopt]'),function(b){
    var parts=b.getAttribute('data-mkopt').split(':');
    b.classList.toggle('on',maker.look[parts[0]]===+parts[1]);});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkatk]'),function(b){
    b.classList.toggle('on',maker.attack===b.getAttribute('data-mkatk'));});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkanim]'),function(b){
    b.classList.toggle('on',maker.anim===b.getAttribute('data-mkanim'));});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkval]'),function(el){
    var k=el.getAttribute('data-mkval');
    var v=MAKER[k][maker.look[k]]||'';
    el.textContent='— '+(v.charAt(0)==='#'?'boja '+(maker.look[k]+1):v);});
  var u=document.getElementById('mkUndo'),r=document.getElementById('mkRedo');
  if(u)u.disabled=!maker.undo.length;
  if(r)r.disabled=!maker.redo.length;
  var nm=document.getElementById('mkName');
  if(nm&&document.activeElement!==nm)nm.value=maker.name;
}
function startMakerAnim(){
  stopMakerAnim();var t0=performance.now();
  function frame(now){
    var cv=document.getElementById('mkCv');if(!cv)return;
    var t=(now-t0)/1000;
    var x=cv.getContext('2d');x.clearRect(0,0,220,252);
    /* gothic luk + podij */
    var g=x.createRadialGradient(110,110,20,110,120,150);
    g.addColorStop(0,'#3a1626');g.addColorStop(1,'#150a12');
    x.fillStyle=g;x.fillRect(0,0,220,252);
    x.strokeStyle='rgba(212,175,55,.65)';x.lineWidth=5;
    x.beginPath();x.arc(110,122,88,Math.PI,0);x.stroke();
    x.fillStyle='#2c1a26';
    x.fillRect(17,118,12,92);x.fillRect(191,118,12,92);
    x.strokeStyle='rgba(212,175,55,.5)';x.lineWidth=2;
    x.strokeRect(17,118,12,92);x.strokeRect(191,118,12,92);
    x.fillStyle='#7c1f2e';
    x.beginPath();x.moveTo(20,44);x.lineTo(38,44);x.lineTo(38,84);
    x.lineTo(29,76);x.lineTo(20,84);x.closePath();x.fill();
    x.beginPath();x.moveTo(182,44);x.lineTo(200,44);x.lineTo(200,84);
    x.lineTo(191,76);x.lineTo(182,84);x.closePath();x.fill();
    x.fillStyle='#ffe97a';x.font='900 13px system-ui';x.textAlign='center';
    x.fillText('✚',29,64);x.fillText('✚',191,64);
    x.fillStyle='rgba(212,175,55,.22)';
    x.beginPath();x.ellipse(110,208,64,13,0,0,7);x.fill();
    x.strokeStyle='#d4af37';x.lineWidth=2;
    x.beginPath();x.ellipse(110,208,64,13,0,0,7);x.stroke();
    /* lik u istoj skali kao u igri: 44x48 x3 = 132x144.
       Attack preview: BEZ dummy mete — tear putuje desno s trailom
       u boji/obliku stila, na kraju mali jasan impact (zvijezda/slash),
       pa loop. Kao u igri: VFX na pogotku, ne preko lika. */
    var _atkPrev=maker.anim==='attack';
    drawLook(x,maker.look,_atkPrev?56:110,210,_atkPrev?118:144,maker.anim,t);
    if(_atkPrev){
      var _st=ATTACK_STYLES[maker.attack]||ATTACK_STYLES.macevacki;
      var _shape={macevacki:'line',boksacki:'square',brzi:'line',teski:'square',
        magijski:'bolt',vatreni:'circle',ledeni:'square',otrovni:'circle',
        sveti:'star',divlji:'line'}[maker.attack]||'circle';
      var _x0=104,_x1=192,_ty=150,_cyc=ATK_REDUCED?0:(t%1.25);
      function _trailPt(px,py,r,alpha){
        x.save();x.globalAlpha=alpha;x.fillStyle=_st.trail;
        x.strokeStyle=_st.trail;x.lineWidth=2.4;x.lineCap='round';
        if(_shape==='bolt'){x.beginPath();x.moveTo(px-r*2.6,py-r*1.1);x.lineTo(px-r*1.2,py+r*0.7);x.lineTo(px-r*1.7,py+r*0.8);x.lineTo(px,py-r*0.4);x.stroke();
          x.strokeStyle='#b45eff';x.beginPath();x.moveTo(px-r*1.8,py+r*1.3);x.lineTo(px-r*0.6,py+r*0.2);x.stroke();}
        else if(_shape==='line'){x.beginPath();x.moveTo(px-r*2.4,py);x.lineTo(px,py);x.stroke();}
        else if(_shape==='square'){x.fillRect(px-r,py-r,r*2,r*2);}
        else if(_shape==='star'){x.beginPath();
          x.moveTo(px,py-r*1.7);x.lineTo(px+r*0.45,py-r*0.45);x.lineTo(px+r*1.7,py);
          x.lineTo(px+r*0.45,py+r*0.45);x.lineTo(px,py+r*1.7);x.lineTo(px-r*0.45,py+r*0.45);
          x.lineTo(px-r*1.7,py);x.lineTo(px-r*0.45,py-r*0.45);x.closePath();x.fill();}
        else{x.beginPath();x.arc(px,py,r,0,7);x.fill();}
        x.restore();
      }
      if(ATK_REDUCED||_cyc<0.62){
        var _p=ATK_REDUCED?0.55:(_cyc/0.62), _e=1-Math.pow(1-_p,2);
        var _tx=_x0+(_x1-_x0)*_e;
        for(var _i=6;_i>=1;_i--){
          var _bp=Math.max(0,_e-_i*0.055);
          _trailPt(_x0+(_x1-_x0)*_bp,_ty+(maker.attack==='vatreni'||maker.attack==='sveti'?-_i*1.6:maker.attack==='magijski'?(_i%2?2.2:-2.2):maker.attack==='teski'||maker.attack==='ledeni'?_i*1.4:0),
            4.6-_i*0.45,0.85-_i*0.11);
        }
        /* tear: mala kaplja u boji stila, tamni obrub, bijeli odsjaj */
        x.save();
        if(maker.attack==='magijski'){ /* tear = mala munja */
          x.fillStyle='#ffe97a';x.strokeStyle='#2a0a4a';x.lineWidth=2;x.lineJoin='round';
          x.beginPath();x.moveTo(_tx+7,_ty-15);x.lineTo(_tx-6,_ty+1);x.lineTo(_tx,_ty+1);
          x.lineTo(_tx-7,_ty+15);x.lineTo(_tx+6,_ty-1);x.lineTo(_tx,_ty-1);x.closePath();x.fill();x.stroke();
          x.strokeStyle='#ffffff';x.lineWidth=1.6;x.beginPath();x.moveTo(_tx+2,_ty-7);x.lineTo(_tx-1,_ty);x.lineTo(_tx-2,_ty+6);x.stroke();
        }else{
          x.fillStyle=_st.trail;x.strokeStyle='#160a0a';x.lineWidth=2.4;
          x.beginPath();x.arc(_tx,_ty,8,0,7);x.fill();x.stroke();
          x.fillStyle='rgba(255,255,255,.9)';
          x.beginPath();x.arc(_tx-2.4,_ty-2.6,2.1,0,7);x.fill();
        }
        x.restore();
      }else if(_cyc<1.0){
        /* impact: mala 4-kraka zvijezda + slash, raste i blijedi */
        var _ip=(_cyc-0.62)/0.38, _ir=8+_ip*15;
        if(maker.attack==='magijski'){ /* udar munje odozgo na tocku pogotka */
          x.save();x.globalAlpha=1-_ip*0.8;x.lineJoin='round';x.lineCap='round';
          var _bx=_x1+10,_by=_ty-58;
          x.strokeStyle='#b45eff';x.lineWidth=6;x.beginPath();
          x.moveTo(_bx,_by);x.lineTo(_x1-4,_ty-30);x.lineTo(_x1+5,_ty-28);x.lineTo(_x1,_ty);x.stroke();
          x.strokeStyle='#ffe97a';x.lineWidth=3.4;x.beginPath();
          x.moveTo(_bx,_by);x.lineTo(_x1-4,_ty-30);x.lineTo(_x1+5,_ty-28);x.lineTo(_x1,_ty);x.stroke();
          x.strokeStyle='#ffffff';x.lineWidth=1.6;x.beginPath();
          x.moveTo(_bx,_by);x.lineTo(_x1-4,_ty-30);x.lineTo(_x1+5,_ty-28);x.lineTo(_x1,_ty);x.stroke();
          x.strokeStyle='#ffe97a';x.lineWidth=2;
          [[-13,-6],[13,-9],[-9,7],[11,6]].forEach(function(_d){
            x.beginPath();x.moveTo(_x1,_ty);x.lineTo(_x1+_d[0]*(0.5+_ip),_ty+_d[1]*(0.5+_ip));x.stroke();});
          x.restore();
        }else{
        x.save();x.translate(_x1,_ty);x.globalAlpha=1-_ip*0.85;
        x.fillStyle=_st.trail;x.strokeStyle='#160a0a';x.lineWidth=2;
        x.beginPath();
        x.moveTo(0,-_ir);x.quadraticCurveTo(2.6,-2.6,_ir,0);
        x.quadraticCurveTo(2.6,2.6,0,_ir);x.quadraticCurveTo(-2.6,2.6,-_ir,0);
        x.quadraticCurveTo(-2.6,-2.6,0,-_ir);x.closePath();x.fill();x.stroke();
        x.strokeStyle='#ffffff';x.lineWidth=3;x.lineCap='round';
        x.beginPath();x.moveTo(-_ir*0.62,_ir*0.55);x.lineTo(_ir*0.62,-_ir*0.55);x.stroke();
        x.restore();}

      }
      /* 1.0-1.25s: pauza pa loop */
    }
    var a=ATTACK_STYLES[maker.attack];
    x.fillStyle='#ffe97a';x.font='800 15px system-ui';x.textAlign='center';
    x.fillText((maker.name||'Moj Lik').slice(0,24),110,232);
    x.font='700 12px system-ui';x.fillStyle=a.trail;
    x.fillText(a.icon+' '+a.name+' · '+a.desc,110,248);
    /* usporedba: custom vs Ivek/Gazda/Baba, svi 44x48 u istoj skali */
    var rc=document.getElementById('mkRef');
    if(rc){
      var rx=rc.getContext('2d');rx.clearRect(0,0,220,86);
      rx.fillStyle='#150a12';rx.fillRect(0,0,220,86);
      rx.imageSmoothingEnabled=false;
      var labels=['TI','IVEK','GAZDA','BABA'];
      rx.drawImage(compositeLook(maker.look),8,4,44,48);
      ['ivek','gazda','baba'].forEach(function(id,i){
        var im=refImgs[id];
        if(im&&im.complete&&im.naturalWidth)
          rx.drawImage(im,0,0,44,48,62+i*54,4,44,48);
      });
      rx.fillStyle='#ffe97a';rx.font='700 10px system-ui';rx.textAlign='center';
      labels.forEach(function(lb,i){rx.fillText(lb,30+i*54,66);});
      rx.fillStyle='rgba(240,221,187,.75)';rx.font='10px system-ui';
      rx.fillText('ista skala kao likovi u igri (44x48)',110,80);
    }
    maker.raf=requestAnimationFrame(frame);
  }
  maker.raf=requestAnimationFrame(frame);
}
function stopMakerAnim(){if(maker.raf)cancelAnimationFrame(maker.raf);maker.raf=0;}
/* ---------- gameplay tick: SURVIVING ---------- */
var sv={lastKills:0,lastWave:0,env:null,envNext:75,ultCd:0,fusionCd:0,treasureWave:0,
        invasionNext:420,rematchSeen:{},overSeen:false,goldenSeen:{},streakMark:0,endlessMark:0,photoNext:150};
function survState(){try{return SURVIVING._test.getState();}catch(e){return null;}}
function survTick(dt){
  var S=survState();var root=document.getElementById('survRoot');
  var open=root&&root.style.display!=='none'&&S&&!S.over&&!S.paused;
  ultBtn.style.display=open?'block':'none';
  /* trag + VFX stila napada custom lika (cap: cooldown + mjesto u S.vfx) */
  try{var _cc=customById(S.char);
    if(open&&_cc&&S.p.moving)SURVIVING._test.burst(S.p.x,S.p.y+10,attackOf(_cc).trail,3);
    /* attack-style VFX se NE spawna na igracu: impact ide na neprijatelja
       u damageEnemy (surviving.js), ovdje ostaje samo trail u kretanju. */
    }catch(e){}
  if(!open){fog.style.display='none';return;}
  var T=SURVIVING._test;
  /* ultimate po liku */
  sv.ultCd-=dt;
  ultBtn.textContent=sv.ultCd>0?'ULT '+Math.ceil(sv.ultCd):'⭐ ULT';
  ultBtn.onclick=function(){
    if(sv.ultCd>0)return;sv.ultCd=45;
    var names={ivek:'Dimna bomba',garfield:'Kandža oluja',pivek:'Fanta eksplozija',mafija:'Lopta apokalipsa',
      baba:'Babin gnjev',konobar:'Runda za sve',filip:'Kotao pasulja',vampir:'Krvavi mjesec',
      kralj:'Kraljevska zapovijed',zlatni:'Zlatna kiša',gazda:'FAJRONT!',bozicni:'Snježna oluja',boksac:'Knockout'};
    toast('⭐ ULTIMATE: '+(names[S.char]||'Custom ultimate'));
    S.enemies.slice().forEach(function(e){
      var d=Math.hypot(e.x-S.p.x,e.y-S.p.y);
      if(d<420)T.damageEnemy(e,220+18*S.level,Math.atan2(e.y-S.p.y,e.x-S.p.x),520);});
    try{T.spawnVfx('explosion',S.p.x,S.p.y-30,520);T.burst(S.p.x,S.p.y,'#ffe97a',60);}catch(e){}
    awardXp(S.char,5,'ult:'+S.seedCode+':'+Math.floor(S.time/60));
  };
  /* fusion: oba evoluirana -> ponudi gumb u toastu / auto na chest */
  sv.fusionCd-=dt;
  if(sv.fusionCd<=0){sv.fusionCd=2;
    FUSIONS.forEach(function(f){
      if(S.evolved[f.a]&&S.evolved[f.b]&&!S.weapons[f.id]){
        delete S.weapons[f.a];delete S.weapons[f.b];
        S.weapons[f.id]=8;S.evolved[f.id]=true;S.cds[f.id]=0;
        save.fusion[f.id]=Date.now();persist();
        toast('🔀 WEAPON FUSION: '+f.name+'! '+f.desc);
        try{T.spawnVfx({balkan_inferno:'fusion_inferno',carska_gozba:'fusion_gozba',thunder_strike:'fusion_thunder',babina_oluja:'fusion_oluja',somagedon:'fusion_oluja',apokalipsa:'fusion_inferno',vatromet_pakla:'fusion_inferno',legenda_kafane:'fusion_gozba'}[f.id]||'evo_burst',S.p.x,S.p.y-40,460);}catch(e){}
        awardXp(S.char,30,'fusion:'+f.id+':'+S.seedCode,'Fusion '+f.name);
      }});}
  /* fusion damage aura (framework: damageEnemy) */
  Object.keys(S.weapons).forEach(function(id){
    var f=FUSIONS.filter(function(x){return x.id===id;})[0];if(!f)return;
    S.enemies.forEach(function(e){
      var d=Math.hypot(e.x-S.p.x,e.y-S.p.y);
      if(d<260)T.damageEnemy(e,(26+4*S.level)*dt*4,Math.atan2(e.y-S.p.y,e.x-S.p.x),60);});
  });
  /* pet evolution Lv5/Lv15 */
  if(S.pet&&PET_EVO[S.pet.id]){
    var stage=S.pet.lv>=15?2:S.pet.lv>=5?1:0;
    var prev=(save.pets[S.pet.id]&&save.pets[S.pet.id].stage)||0;
    if(stage>prev){save.pets[S.pet.id]={stage:stage};persist();
      toast('🐾 PET EVOLUCIJA: '+PET_EVO[S.pet.id][stage]+'!');
      try{T.spawnVfx('pet_evo',S.pet.x,S.pet.y-26,340);}catch(e){}
      S.pet.lv+=0;S.p.hp=Math.min(S.p.maxhp,S.p.hp+20);}
    if(stage===2&&Math.random()<dt*0.05){ /* legendary ultimate */
      S.enemies.slice(0,8).forEach(function(e){T.damageEnemy(e,90,0,300);});
      toast('🐾 '+PET_EVO[S.pet.id][2]+' ultimate!');}
  }
  /* golden enemies + kill streak + boss DNA */
  S.enemies.forEach(function(e){
    if(!e._expSeen){e._expSeen=true;
      if(!e.boss&&!e.elite&&Math.random()<0.012){e.golden=true;e.hp*=1.6;e.maxhp*=1.6;}
      if(e.boss){save.collection['boss:'+e.name]=1;
        var tier=e.final?(Math.random()<0.35?'corrupted':Math.random()<0.5?'elite':'normal'):'normal';
        e._rematch=tier;
        if(tier!=='normal'){e.hp*=tier==='corrupted'?1.8:1.4;e.maxhp=e.hp;e.dmg*=1.2;
          e.name=(tier==='corrupted'?'☠ CORRUPTED ':'⭐ ELITE ')+e.name;
          toast('⚔ BOSS REMATCH: '+e.name);}
      }
    }
    if(e.golden&&e.hp<=0&&!sv.goldenSeen[e]){sv.goldenSeen[e]=true;S.coins+=25;toast('✨ Zlatni neprijatelj +25🪙');}
    if(e.boss&&e.hp<=0&&!e._dna){e._dna=true;
      var dna=e.name.replace(/[^A-Za-zČĆŽŠĐčćžšđ ]/g,'').trim();
      if(!save.dna[dna]){save.dna[dna]=Date.now();persist();
        toast('🧬 BOSS DNA: '+dna+' — +5% damage trajno (stacka se)');}
      var rec=save.boss[dna]||{};rec[e._rematch||'normal']=true;save.boss[dna]=rec;persist();
      awardXp(S.char,25,'boss:'+dna+':'+S.seedCode+':'+S.floor,'Boss '+dna);
    }
  });
  var dnaBonus=Object.keys(save.dna).length;
  if(dnaBonus&&!S._dnaApplied){S._dnaApplied=true;S.p.hp=Math.min(S.p.maxhp+5*dnaBonus,S.p.hp+5*dnaBonus);S.p.maxhp+=5*dnaBonus;}
  if(S.streak>=25&&Math.floor(S.streak/25)>sv.streakMark){sv.streakMark=Math.floor(S.streak/25);
    toast('🔥 KILL STREAK x'+S.streak+'!');S.coins+=10;}
  if(S.streak<25)sv.streakMark=0;
  /* treasure waves + mini-boss invasions */
  if(S.wave>sv.lastWave){sv.lastWave=S.wave;
    if(S.wave%20===0&&S.wave<100){toast('💰 TREASURE WAVE!');
      for(var i=0;i<6;i++){var g=T.spawnEnemy('zohar',false);if(g){g.golden=true;g.hp*=1.4;g.maxhp=g.hp;}}
      S.chests.push({x:S.p.x+120,y:S.p.y,kind:'bosschest',cost:0,warnT:0,canEvolve:S.time>=600});}
    awardXp(S.char,2,'wave:'+S.seedCode+':'+S.floor+':'+S.wave);
  }
  sv.invasionNext-=dt;
  if(sv.invasionNext<=0){sv.invasionNext=rnd(360,540);
    var mb=T.spawnEnemy(pick(['krampus','drekavac','vampir_e','kuga']),true);
    if(mb){mb.name='⚔ INVAZIJA: '+mb.name;mb.hp*=2.2;mb.maxhp=mb.hp;toast('⚔ MINI-BOSS INVAZIJA!');}}
  /* environmental events */
  sv.envNext-=dt;
  if(sv.envNext<=0&&!sv.env){sv.env=pick(ENV_EVENTS);sv.envT=45;sv.envNext=rnd(100,150);
    save.collection['env:'+sv.env.id]=1;persist();
    toast(sv.env.name+' — '+sv.env.desc);}
  if(sv.env){sv.envT-=dt;
    fog.style.display=sv.env.id==='fog'?'block':'none';
    if(sv.env.id==='rain'||sv.env.id==='snow')S.enemies.forEach(function(e){e.slowT=Math.max(e.slowT||0,0.4);});
    if(sv.env.id==='heat'&&Math.random()<dt*2)S.enemies.slice(0,5).forEach(function(e){T.damageEnemy(e,12,0,0);});
    if(sv.env.id==='storm'&&Math.random()<dt*0.5){
      var tgt=pick(S.enemies);if(tgt){toast('⛈ Munja udara označeno područje!');
        setTimeout(function(){try{S.enemies.forEach(function(e){
          if(Math.hypot(e.x-tgt.x,e.y-tgt.y)<160)T.damageEnemy(e,140,0,200);});
          T.spawnVfx('explosion',tgt.x,tgt.y-20,300);}catch(e){}},900);}}
    if(sv.env.id==='quake'&&Math.random()<dt*0.4){S.shake=Math.max(S.shake,8);
      S.enemies.slice(0,10).forEach(function(e){T.damageEnemy(e,18,0,120);});}
    if(sv.env.id==='goldrain'&&Math.random()<dt*1.5){T.dropGem(S.p.x+rnd(-200,200),S.p.y+rnd(-200,200),5);S.coins+=2;}
    if(sv.env.id==='bloodmoon'&&Math.random()<dt*0.15){var be=T.spawnEnemy('drekavac',true);}
    if(sv.envT<=0){sv.env=null;fog.style.display='none';}
  }
  /* photo eventi: slot BIG WIN / Paro spava (originalni pixel spriteovi) */
  sv.photoNext-=dt;
  if(sv.photoNext<=0){sv.photoNext=rnd(240,360);
    var ph=Math.random()<0.5?'slot':'party';
    save.collection['rare:'+(ph==='slot'?'slotbigwin':'partyguy')]=1;persist();
    var img=document.createElement('img');
    img.src=ph==='slot'?'assets/photos/slot_bigwin.png':'assets/photos/party_guy.png';
    img.style.cssText='position:fixed;left:50%;top:18%;transform:translateX(-50%);image-rendering:pixelated;pointer-events:none;z-index:60;max-width:220px;filter:drop-shadow(0 8px 18px rgba(0,0,0,.7))';
    document.body.appendChild(img);setTimeout(function(){img.remove();},2600);
    if(ph==='slot'){var w=Math.random()<0.5?101:33;S.coins+=w;toast('🎰 SLOT BIG WIN! +'+w+' 🪙');
      try{T.burst(S.p.x,S.p.y-40,'#ffe97a',50);}catch(e){}}
    else{S.p.hp=Math.min(S.p.maxhp,S.p.hp+25);S.coins+=12;toast('😴 Paro spava: +25 HP, +12 🪙');}
  }
  /* endless modifiers */
  if(S.endless&&S.floorTime>sv.endlessMark+120){sv.endlessMark=S.floorTime;
    toast('♾ ENDLESS MODIFIER: horde +brzina, +loot');
    S.enemies.forEach(function(e){e.spd*=1.05;});S.coins+=20;}
  /* replay zapis na kraju */
  if(S.over&&!sv.overSeen){sv.overSeen=true;
    save.replay.push({mode:'Surviving',char:S.char,wave:S.wave,kills:S.kills,time:S.time,seed:S.seedCode,at:Date.now()});
    save.replay=save.replay.slice(-10);persist();checkQuests();}
  if(!S.over)sv.overSeen=false;
}

/* ---------- gameplay tick: CAMPAIGN ---------- */
var cp={roomKey:'',eventDone:{},envNext:120,env:null,npcDone:{},mimicDone:{},overSeen:false};
function campTick(dt){
  try{
    if(typeof state==='undefined'||state!=='playing'||!window.player)return;
    var key=floorIdx+':'+room.c+','+room.r;
    if(key!==cp.roomKey){cp.roomKey=key;
      /* mimic pedestal */
      if(window.pedestals&&pedestals.length&&Math.random()<0.06&&!cp.mimicDone[key]){
        cp.mimicDone[key]=true;var pd=pedestals[0];
        toast('😈 MIMIC! Pedestal je neprijatelj!');
        if(window.makeEnemy&&window.enemies){var m=makeEnemy('drekavac',pd.x,pd.y);m.hp*=2;m.maxhp=m.hp;enemies.push(m);}
        pedestals.splice(0,1);
      }
      /* cursed treasure */
      if(Math.random()<0.05&&!cp.eventDone['curse'+key]){cp.eventDone['curse'+key]=true;
        player.coins+=30;player.coinsEarned=(player.coinsEarned||0)+30;
        if(player.hp>2)player.hp-=1;
        toast('☠ CURSED TREASURE: +30 KM, -1 HP');}
      /* rare room event / secret NPC */
      if(Math.random()<0.14&&!cp.eventDone[key]){cp.eventDone[key]=true;
        var ev=pick(RARE_EVENTS);save.collection['rare:'+ev.id]=1;persist();
        showRareEvent(ev);}
      /* boss invasion */
      if(Math.random()<0.03&&floorIdx>=2&&window.enemies&&!enemies.some(function(e){return e.boss;})){
        toast('⚔ BOSS INVAZIJA u običnoj sobi!');
        if(window.makeEnemy){var b=makeEnemy('krampus',player.x+180,player.y-120);b.hp*=3;b.maxhp=b.hp;b.boss=true;enemies.push(b);}
      }
      /* food combinations */
      var owned=Object.keys(player.owned||{});
      var combos=[['burek','jogurt','Burek + Jogurt: +regen'],['cevapi','ajvar','Ćevapi + Ajvar: +damage'],
        ['sarma','grah','Sarma + Grah: +max HP'],['pivo','cevapi','Pivo + Ćevapi: kafanski buff']];
      combos.forEach(function(c){
        if(owned.indexOf(c[0])>=0&&owned.indexOf(c[1])>=0&&!cp.eventDone['combo'+c[0]+c[1]]){
          cp.eventDone['combo'+c[0]+c[1]]=true;toast('🍽 FOOD COMBO: '+c[2]);
          player.tempDmg=(player.tempDmg||0)+0.2;player.tempDmgT=60;}});
    }
    /* environmental kills: spike/pool zone damage neprijateljima */
    if(window.enemies)enemies.forEach(function(e){
      if(e.hp>0&&window.spikes&&spikes.some(function(s){return Math.hypot(e.x-s.x,e.y-s.y)<26;})){
        if(!e._envCd||e._envCd<Date.now()){e._envCd=Date.now()+700;
          if(window.damageEnemy)damageEnemy(e,1,0,null);
          if(e.hp<=0)toast('🪤 ENVIRONMENTAL KILL!');}}
    });
    /* stand familiar napad */
    campStand.cd-=dt;
    if(campStand.cd<=0){var sdef=selStandDef();
      if(sdef&&window.enemies&&enemies.length){
        campStand.cd=sdef.cd||7;
        var tgt=null,bd=1e12;
        enemies.forEach(function(e){if(e.hp>0){var dd=Math.hypot(e.x-player.x,e.y-player.y);
          if(dd<bd){bd=dd;tgt=e;}}});
        if(tgt&&bd<340){
          if(window.damageEnemy)damageEnemy(tgt,2,0,null);
          else tgt.hp-=2;
          campStand.attT=0.34; campStand.finT=0.62;
          toast('👤 '+sdef.name+': SMORSMOR! '+sdef.ability+'!');
          if(window.parts)for(var spi=0;spi<14;spi++)
            parts.push({x:tgt.x+(Math.random()-0.5)*36,y:tgt.y-20+(Math.random()-0.5)*36,
              vx:(Math.random()-0.5)*90,vy:-40-Math.random()*60,life:0.6,t:0,
              color:sdef.color||'#b45eff',r:4});
        }
      } else campStand.cd=1;
    }
    /* env event campaign */
    cp.envNext-=dt;
    if(cp.envNext<=0){cp.envNext=rnd(140,220);cp.env=pick(ENV_EVENTS);
      save.collection['env:'+cp.env.id]=1;persist();
      toast(cp.env.name+' — '+cp.env.desc);
      fog.style.display=cp.env.id==='fog'?'block':'none';
      setTimeout(function(){fog.style.display='none';},20000);
      if(cp.env.id==='goldrain'){player.coins+=15;toast('🪙 +15 KM');}
      if(cp.env.id==='quake'&&window.enemies)enemies.forEach(function(e){if(window.damageEnemy)damageEnemy(e,1,0,null);});
    }
  }catch(e){}
}
function showRareEvent(ev){
  var box=document.getElementById('expBox');
  ov.classList.add('on');
  box.innerHTML='<h2>'+esc(ev.name)+'</h2>'+(ev.img?'<div style="text-align:center"><img src="'+ev.img+'" alt="" style="image-rendering:pixelated;max-width:min(320px,80vw);max-height:240px"></div>':'')+'<p style="text-align:center">'+esc(ev.desc)+'</p>'
    +'<div class="expRow"><button type="button" class="expBtn" id="rareYes">Prihvati rizik</button>'
    +'<button type="button" class="expBtn" id="rareNo">Odbij</button></div>';
  document.getElementById('rareNo').onclick=closeOv;
  document.getElementById('rareYes').onclick=function(){
    try{
      var r=Math.random();
      if(ev.id==='gambler'||ev.id==='machine'){if(r<0.5){player.coins+=40;toast('🎲 Dobitak +40 KM');}else{player.coins=Math.max(0,player.coins-15);toast('🎲 Gubitak -15 KM');}}
      else if(ev.id==='altar'){if(player.hp>2)player.hp-=1;player.tempDmg=(player.tempDmg||0)+0.3;player.tempDmgT=90;toast('🕯 Oltar: -1 HP, +damage buff');}
      else if(ev.id==='toilet'){if(r<0.6){player.hp=Math.min(player.maxHp,player.hp+2);toast('🚽 Zlatni WC: +2 HP');}else toast('🚽 Curse: ništa... ovaj put');}
      else if(ev.id==='traveller'){player.keys+=1;toast('🚶 Putnik: +1 ključ, quest zapisan');awardXp(window.CHAR||'ivek',15,'npc:'+Date.now(),'Secret NPC');}
      else if(ev.id==='festival'){player.regenT=60;toast('🍲 Festival: regen buff');}
      else if(ev.id==='mirror'){if(window.makeEnemy&&window.enemies){var m=makeEnemy('domovoj',player.x+140,player.y);m.hp*=2.5;m.maxhp=m.hp;enemies.push(m);}toast('🪞 Kopija te napada!');}
      else if(ev.id==='slotbigwin'){var win=r<0.45?101:r<0.8?33:0;if(win){player.coins+=win;player.coinsEarned=(player.coinsEarned||0)+win;toast('🎰 BIG WIN! +'+win+' KM 🪙🪙🪙');}else toast('🎰 Mašina šuti... sreća drugi put');}
      else if(ev.id==='partyguy'){if(r<0.6){player.hp=Math.min(player.maxHp,player.hp+2);player.coins+=12;toast('😴 Paro spava: „još pet minuta...“ +2 HP, +12 KM');}else{player.tempDmg=(player.tempDmg||0)+0.2;player.tempDmgT=60;toast('🍾 Boca je prazna, ali inat je pun: +damage buff');}}
      else if(ev.id==='recipe'){player.tempFireT=60;toast('📖 Tajni recept: +fire rate');}
      else{player.coins+=20;player.bombs+=1;toast('✨ Nagrada: +20 KM, +1 bomba');}
      if(window.updateHUD)updateHUD();
    }catch(e){}
    closeOv();
  };
}

/* ---------- gameplay tick: DESCENT (relationships/combo/campfire/scars) ---------- */
var ds={fightSeen:false,comboCd:0,campNext:180,lastRooms:0};
function descentTick(dt){
  try{
    var D=window.DESCENT&&DESCENT._test;if(!D)return;
    var meta=D.getMeta(),run=D.getRun(),fight=D.getFight();
    if(meta&&meta.lineup&&meta.lineup.length>1&&run&&run.rooms!==ds.lastRooms){
      ds.lastRooms=run.rooms;
      for(var i=0;i<meta.lineup.length;i++)for(var j=i+1;j<meta.lineup.length;j++)
        relAdd(meta.lineup[i],meta.lineup[j],2,'zajednička soba');
    }
    /* campfire event */
    ds.campNext-=dt;
    if(run&&ds.campNext<=0){ds.campNext=rnd(240,360);
      if(meta.lineup.length>1){relAdd(meta.lineup[0],meta.lineup[1],8,'campfire razgovor');
        toast('🔥 CAMPFIRE: '+meta.lineup[0]+' i '+meta.lineup[1]+' razgovaraju (+odnos, -stres)');
        run.stress=Math.max(0,(run.stress||0)-10);}}
    /* combo button tijekom borbe */
    if(fight&&meta.lineup.length>1){
      ds.comboCd-=dt;
      if(!document.getElementById('expCombo')){
        var b=document.createElement('button');b.id='expCombo';b.type='button';b.className='expUlt';
        b.style.display='block';b.style.bottom='calc(210px + env(safe-area-inset-bottom,0px))';
        b.textContent='💥 COMBO';document.body.appendChild(b);
        b.onclick=function(){
          if(ds.comboCd>0){toast('Combo cooldown '+Math.ceil(ds.comboCd)+'s');return;}
          var pair=COMBOS.filter(function(c){
            return meta.lineup.indexOf(c.a)>=0&&meta.lineup.indexOf(c.b)>=0;})[0];
          var name=pair?pair.name:'Kafanski Combo';
          var rel=pair?relVal(pair.a,pair.b):relVal(meta.lineup[0],meta.lineup[1]);
          ds.comboCd=rel>=60?18:30;
          var sdef2=selStandDef();
          toast('💥 COMBO: '+name+'!'+(rel>=20?' (Friendly +5% synergy)':'')
            +(sdef2?' + 👤 '+sdef2.name+': '+sdef2.ability:''));
          fight.enemies.slice().forEach(function(e){
            var dmg=(run.dmg||12)*(rel>=60?4:3)*(rel>=20?1.05:1)*(selStandDef()?1.35:1);
            e.hp-=dmg;e.flash=0.2;if(e.hp<=0)e.dead=true;});
          if(window.SmorStandArrow)SmorStandArrow.roll(0.005,'Descent combo');
          relAdd(meta.lineup[0],meta.lineup[1],3,'combo'); try{if(window.SMORING_STATS)SMORING_STATS.record('combos');}catch(e){}
          awardXp(meta.lineup[0],5,'combo:'+Date.now());
        };
      }
      var cb=document.getElementById('expCombo');
      if(cb)cb.textContent=ds.comboCd>0?'COMBO '+Math.ceil(ds.comboCd):'💥 COMBO';
    }else{
      var old=document.getElementById('expCombo');if(old)old.remove();
    }
    /* injuries/scars na kraju runa */
    if(!run&&ds.fightSeen){ds.fightSeen=false;
      if(meta.lineup&&meta.lineup[0]){
        save.scars[meta.lineup[0]]=(save.scars[meta.lineup[0]]||0)+1;
        save.injuries[meta.lineup[0]]='Ožiljak x'+save.scars[meta.lineup[0]];
        persist();}}
    if(run)ds.fightSeen=true;
  }catch(e){}
}

/* ---------- WEAPON/STAND PACK: campaign + descent ---------- */
function selStandId(){
  try{var m=readJSON('smoring-surviving-meta');return m&&m.sel&&m.sel.stand;}catch(e){return null;}
}
function selStandDef(){
  var id=selStandId();
  return id&&window.SMORING_WS&&SMORING_WS.STANDS?SMORING_WS.STANDS[id]:null;
}
/* podskup oruzja kao campaign pedestal itemi (treasure pool, pravi sprite) */
(function registerCampaignWeapons(){
  try{
    if(!window.SMORING_WS||!window.ITEMS||!window.POOL)return;
    var ids=Object.keys(SMORING_WS.WEAPONS).filter(function(id,i){return i%3===0;});
    ids.forEach(function(id){
      var d=SMORING_WS.WEAPONS[id], cid='ws_'+id;
      if(ITEMS[cid])return;
      ITEMS[cid]={name:d.name,col:d.color||'#d4af37',sym:'⚔',
        desc:d.desc+' (+DMG, oruzje iz Weapon Packa)'};
      POOL.push(cid);
      if(window.BONUS32)BONUS32[cid]={dmg:0.25};
      if(window.ITEMIMG32){var im=new Image();im.src=d.icon;ITEMIMG32[cid]=im;}
    });
  }catch(e){}
})();
/* stand familiar u campaignu: lebdi iza igraca, povremeno udara */
var campStand={x:0,y:0,cd:3,img:null,sheet:'',attT:0,finT:0};
(function wrapDrawPlayer(){
  try{
    if(typeof drawPlayer!=='function'||drawPlayer._standWrapped)return;
    var orig=drawPlayer;
    var wrapped=function(){
      orig();
      try{
        var def=selStandDef();
        if(!def||!window.player||typeof ctx==='undefined')return;
        if(campStand.sheet!==def.sheet){campStand.sheet=def.sheet;
          campStand.img=new Image();campStand.img.src=def.sheet;
          campStand.x=player.x-46;campStand.y=player.y-30;}
        campStand.x+=(player.x-46-campStand.x)*0.08;
        campStand.y+=(player.y-34+Math.sin(Date.now()/280)*4-campStand.y)*0.08;
        var im=campStand.img;
        if(im&&im.complete&&im.naturalWidth){
          var fw=def.frameW||48,fh=def.frameH||56;
          var nowMs=Date.now();
          if(campStand.attT>0)campStand.attT-=1/60;
          if(campStand.finT>0)campStand.finT-=1/60;
          var srow2=0,fr=Math.floor(nowMs/160)%(def.frames||6),sc2=1;
          if(campStand.finT>0&&campStand.finT<0.28){srow2=5;fr=7;sc2=1.18;}
          else if(campStand.attT>0){srow2=3;fr=Math.floor(nowMs/38)%8;}
          ctx.save();ctx.globalAlpha=0.92;ctx.imageSmoothingEnabled=false;
          if(campStand.attT>0||srow2===5){ctx.strokeStyle=def.color||'#b45eff';
            ctx.globalAlpha=0.75;ctx.lineWidth=3;ctx.beginPath();
            ctx.ellipse(campStand.x,campStand.y+16,34*sc2,12*sc2,0,0,6.29);ctx.stroke();
            ctx.globalAlpha=0.92;}
          ctx.drawImage(im,fr*fw,srow2*fh,fw,fh,campStand.x-30*sc2,campStand.y-52*sc2,60*sc2,70*sc2);
          ctx.restore();
        }
      }catch(e){}
    };
    wrapped._standWrapped=true;
    window.drawPlayer=wrapped;
  }catch(e){}
})();

/* ---------- menu gumb + init ---------- */
function init(){
  loadMakerImgs();
  injectFusions();injectCustomChars();checkQuests();
  var ovStart=document.getElementById('ovStart');
  if(ovStart&&!document.getElementById('expBtn')){
    var b=document.createElement('button');b.id='expBtn';b.type='button';
    b.className='menubtn';b.textContent='🌟 EXPANSION · ZBIRKA · MAKER';
    b.onclick=function(){openOv('collection');};
    ovStart.appendChild(b);
  }
  var last=performance.now();
  setInterval(function(){
    var now=performance.now(),dt=Math.min(0.5,(now-last)/1000);last=now;
    try{survTick(dt);}catch(e){}
    try{campTick(dt);}catch(e){}
    try{descentTick(dt);}catch(e){}
  },200);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

return {__v:1,save:save,ASSETS:ASSETS,RANKS:RANKS,charXp:charXp,rankName:rankName,
  awardXp:awardXp,questDefs:questDefs,checkQuests:checkQuests,
  collectionEntries:collectionEntries,collectionPct:collectionPct,
  FUSIONS:FUSIONS,PET_EVO:PET_EVO,ENV_EVENTS:ENV_EVENTS,RARE_EVENTS:RARE_EVENTS,
  COMBOS:COMBOS,relVal:relVal,relAdd:relAdd,relName:relName,weekly:weekly,
  MAKER:MAKER,MAKER_LABELS:MAKER_LABELS,ARCHETYPES:ARCHETYPES,ATTACK_STYLES:ATTACK_STYLES,attackOf:attackOf,
  ATK_VFX:ATK_VFX,attackVfxImg:attackVfxImg,drawAttackVfx:drawAttackVfx,migrateLook:migrateLook,defaultLook:defaultLook,customById:customById,customImg:customImg,customChars:function(){return save.customChars;},drawLook:drawLook,drawLookFrame:drawLookFrame,
  ANIM_FRAMES:ANIM_FRAMES,animFrameFor:animFrameFor,compositeLook:compositeLook,
  loadMakerImgs:loadMakerImgs,makerReady:function(){return makerReady;},lookDataUrl:lookDataUrl,
  presets:presets,open:openOv,close:closeOv,
  _test:{survTick:survTick,campTick:campTick,descentTick:descentTick,renderOv:renderOv,
    maker:maker,sv:sv,injectCustomChars:injectCustomChars}};
})();

/* Stand Arrow: campaign/descent drop sources */
(function(){
  /* Stand Arrow drop sources: campaign boss rooms + descent combo */
  try{
    var arrowSeen={};
    setInterval(function(){
      try{
        if(!window.SmorStandArrow)return;
        if(typeof state!=='undefined'&&state==='playing'&&window.enemies&&window.room){
          var key=(window.floorIdx||0)+':'+(room.gx||0)+','+(room.gy||0);
          if(room.type==='boss'&&!enemies.some(function(e){return e.boss&&e.hp>0;})&&!arrowSeen['boss'+key]){
            arrowSeen['boss'+key]=1; SmorStandArrow.roll(0.02,'campaign boss'); }
          if(room.type==='secret'&&!arrowSeen['sec'+key]){ arrowSeen['sec'+key]=1; SmorStandArrow.roll(0.03,'campaign tajna'); }
          if(room.type==='treasure'&&!arrowSeen['tr'+key]){ arrowSeen['tr'+key]=1; SmorStandArrow.roll(0.007,'campaign škrinja'); }
        }
      }catch(e){}
    },1500);
  }catch(e){}
})();
