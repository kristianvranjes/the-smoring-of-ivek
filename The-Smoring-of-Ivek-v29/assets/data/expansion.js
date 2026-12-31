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
function toast(msg){try{if(window.SMORING_MASTERY)SMORING_MASTERY.toast(msg);}catch(e){}}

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
 {id:'door',name:'🚪 Mistična vrata',desc:'Bonus loot iza vrata.'}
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

/* ---------- 11. CHARACTER MAKER ---------- */
var MAKER={
  skin:['#f2c79b','#e0a878','#c68642','#8d5524','#ffe0bd'],
  hairStyle:['kratka','duga','celava','mohawk','rep','kovrcava'],
  hairColor:['#3a2415','#000000','#6b4423','#b5651d','#d9d9d9','#c0392b','#2e5aa8'],
  face:['normal','brkovi','brada','osmijeh','ljut','naocale','sunce'],
  shirt:['majica','trenirka','dres','nosnja','gazda','kuhar','sako','bozicna'],
  shirtColor:['#d9a441','#222222','#c0392b','#2471a3','#229954','#7d3c98','#f5f5f5','#e67e22'],
  pants:['hlace','trenirka','kratke','suknja','traperice'],
  pantsColor:['#222222','#2e4053','#6e2c00','#145a32','#7d6608'],
  shoes:['cipele','papuce','tenisice','cizme','bos'],
  accessory:['nista','lanac','kapa','kruna','kuharska','sal','medalja','cvijet']
};
var ARCHETYPES={
  heroj:{name:'Kafanski heroj',weapon:'dim',hp:0,spd:1,dmg:1,role:'Damage',desc:'Balansiran'},
  tank:{name:'Tank',weapon:'burek',hp:35,spd:0.92,dmg:1,role:'Tank',desc:'+HP, sporiji'},
  brzi:{name:'Brzi',weapon:'noz',hp:-10,spd:1.14,dmg:1.05,role:'Damage',desc:'Brz, krhak'},
  kuhar:{name:'Kuhar',weapon:'kuhaca',hp:20,spd:0.96,dmg:1.08,role:'Tank',desc:'Kuhača, +HP'},
  gazda:{name:'Gazda',weapon:'zvono',hp:25,spd:0.94,dmg:1.15,role:'Specialist',desc:'+damage'},
  podrska:{name:'Podrška',weapon:'papuca',hp:5,spd:1,dmg:0.95,role:'Support',desc:'Regen trait'}
};
function defaultLook(){return {skin:0,hairStyle:0,hairColor:0,face:0,shirt:0,shirtColor:0,pants:0,pantsColor:0,shoes:0,accessory:0};}
function drawLook(ctx,look,x,y,s,anim,t){
  /* s = visina u px; anim: idle|walk|attack|hurt; t sekunde */
  var u=s/48,bob=anim==='walk'?Math.abs(Math.sin(t*10))*2*u:Math.sin(t*2)*0.7*u;
  var lean=anim==='attack'?3*u:anim==='hurt'?-3*u:0;
  ctx.save();ctx.translate(x+lean,y-bob);
  function R(cx,cy,w,h,col){ctx.fillStyle=col;ctx.fillRect((cx-w/2)*u,-cy*u,w*u,h*u);}
  function O(cx,cy,w,h,col){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(cx*u,-(cy-h/2)*u,w*u/2,h*u/2,0,0,7);ctx.fill();}
  var skin=MAKER.skin[look.skin],hc=MAKER.hairColor[look.hairColor],
      sc=MAKER.shirtColor[look.shirtColor],pc=MAKER.pantsColor[look.pantsColor];
  var legSwing=anim==='walk'?Math.sin(t*10)*3:0;
  /* noge + cipele */
  R(-4+legSwing,14,6,14,pc);R(4-legSwing,14,6,14,pc);
  var shoeCol=look.shoes===1?'#8b5a2b':look.shoes===2?'#f5f5f5':look.shoes===3?'#4a2c14':skin;
  if(look.shoes!==4){R(-4+legSwing,3,7,3,shoeCol);R(4-legSwing,3,7,3,shoeCol);}
  /* torzo po stilu majice */
  R(0,32,20,19,sc);
  if(look.shirt===1){R(-8,32,3,19,'#f5f5f5');R(8,32,3,19,'#f5f5f5');} /* trenirka pruge */
  if(look.shirt===2){R(0,30,20,5,'#f5f5f5');} /* dres */
  if(look.shirt===3){R(0,32,20,19,'#f5f0e0');R(0,26,20,4,'#c0392b');R(-6,32,3,12,'#c0392b');R(6,32,3,12,'#c0392b');} /* nosnja */
  if(look.shirt===4){R(0,32,20,19,'#1a1a2e');R(0,28,6,12,'#f5f5f5');R(0,26,3,8,'#c0392b');} /* gazda sako+kravata */
  if(look.shirt===5){R(0,32,20,19,'#f5f5f5');R(0,24,14,8,'#d9d9d9');} /* kuhar */
  if(look.shirt===7){R(0,32,20,19,'#a93226');R(0,27,20,4,'#229954');} /* bozicna */
  /* ruke */
  var armY=anim==='attack'?34:28;
  R(-12,armY,5,13,sc);R(12,anim==='attack'?38:28,5,13,sc);
  O(-12,armY-13,5,5,skin);O(12,(anim==='attack'?38:28)-13,5,5,skin);
  /* glava */
  O(0,46,19,17,skin);
  /* kosa */
  var hs=MAKER.hairStyle[look.hairStyle];
  if(hs==='kratka')O(0,48.5,19,8,hc);
  if(hs==='duga'){O(0,48.5,20,9,hc);R(-10,42,4,16,hc);R(10,42,4,16,hc);}
  if(hs==='mohawk')R(0,52,5,8,hc);
  if(hs==='rep'){O(0,48.5,19,8,hc);R(11,44,4,14,hc);}
  if(hs==='kovrcava'){[-7,-3,1,5].forEach(function(cx){O(cx,49,7,7,hc);});}
  /* lice */
  var fc=MAKER.face[look.face];
  if(fc==='naocale'||fc==='sunce'){R(-4.5,43,7,4,fc==='sunce'?'#111':'rgba(180,220,255,.8)');R(4.5,43,7,4,fc==='sunce'?'#111':'rgba(180,220,255,.8)');}
  else{O(-4,42.5,3.4,4.4,'#1a1a1a');O(4,42.5,3.4,4.4,'#1a1a1a');}
  if(fc==='brkovi')R(0,38.5,11,2.6,hc);
  if(fc==='brada'){O(0,37,15,9,hc);R(0,39.5,6,2,skin);}
  if(fc==='osmijeh')R(0,37.8,7,1.8,'#7b241c');
  if(fc==='ljut'){R(-4,45,6,1.6,'#1a1a1a');R(4,45,6,1.6,'#1a1a1a');R(0,37.8,6,1.6,'#7b241c');}
  if(anim==='hurt'){O(-4,42.5,3.6,2,'#c0392b');O(4,42.5,3.6,2,'#c0392b');}
  /* dodaci */
  var acc=MAKER.accessory[look.accessory];
  if(acc==='lanac'){ctx.strokeStyle='#f7dc6f';ctx.lineWidth=2*u;ctx.beginPath();ctx.arc(0,-31*u,6*u,0.2,Math.PI-0.2);ctx.stroke();O(0,24,4,4,'#f7dc6f');}
  if(acc==='kapa'){O(0,49,19,7,'#2471a3');R(0,46.5,22,2.4,'#1a5276');}
  if(acc==='kruna'){R(0,51,14,5,'#f7dc6f');[-6,0,6].forEach(function(cx){R(cx,54,3,4,'#f7dc6f');});}
  if(acc==='kuharska'){R(0,52,15,7,'#f5f5f5');O(0,54,17,7,'#ffffff');}
  if(acc==='sal')R(0,34.5,17,4,'#c0392b');
  if(acc==='medalja'){R(0,27,4,5,'#f7dc6f');}
  if(acc==='cvijet')O(9,47,5,5,'#e91e63');
  ctx.restore();
}
function lookDataUrl(look){
  var c=document.createElement('canvas');c.width=96;c.height=112;
  var x=c.getContext('2d');drawLook(x,look,48,106,96,'idle',0);
  return c.toDataURL('image/png');
}
var PRESET_NAMES=['Gazda Mile','Baba Kata','Konobar Pero','Mafijaš Đuro','Kuhar Stipe','Dresić Luka','Trenirka Aco','Nošnja Mara','Kralj Burek','Vampir Vlado','Boksač Ivo','Božićni Deda','Seljak Jovo','Student Tin','Ribar Ante','Pjevač Željko','Bakica Ruža','Lovac Franjo','DJ Merak','Zlatni Gazda'];
function presets(){
  return PRESET_NAMES.map(function(name,i){
    var look=defaultLook(),keys=Object.keys(MAKER);
    keys.forEach(function(k,j){look[k]=(i*(j+3)+j)%MAKER[k].length;});
    return {name:name,look:look,archetype:Object.keys(ARCHETYPES)[i%6]};
  });
}
function injectCustomChars(){
  try{var T=SURVIVING._test;
    save.customChars.forEach(function(c){
      var a=ARCHETYPES[c.archetype]||ARCHETYPES.heroj;
      T.CHARACTERS[c.id]={name:c.name.toUpperCase(),cls:'Custom · '+a.name,spr:c.img,port:c.img,
        weapon:a.weapon,hp:a.hp,spd:a.spd,dmg:a.dmg,trait:a.desc+' (Character Maker)',unlock:null};
    });}catch(e){}
  try{var D=window.DESCENT&&DESCENT._test;
    if(D&&D.CHARS)save.customChars.forEach(function(c){
      var a=ARCHETYPES[c.archetype]||ARCHETYPES.heroj;
      D.CHARS[c.id]={name:c.name.toUpperCase(),role:a.role,spr:c.img,hp:100+a.hp,dmg:12*a.dmg,
        spd:175*a.spd,rate:2.4,trait:a.desc,cost:0};
    });}catch(e){}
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
+'.expUlt{position:fixed;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(196px + env(safe-area-inset-bottom,0px));z-index:70;width:74px;height:74px;border-radius:50%;border:3px solid #ffe97a;background:radial-gradient(circle,#6b1f3a,#2a0f1c);color:#ffe97a;font:900 12px system-ui;display:none;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.6)}';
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

/* ---------- Character Maker UI ---------- */
var maker={look:defaultLook(),name:'Moj Lik',archetype:'heroj',anim:'idle',undo:[],redo:[],raf:0};
function makerPush(){maker.undo.push(JSON.stringify(maker.look));if(maker.undo.length>40)maker.undo.shift();maker.redo=[];}
function renderMaker(){
  var host=document.getElementById('expMaker');if(!host)return;
  var h='<p style="text-align:center">Složi vlastitog lika — izgled je odvojen od statova (arhetip). Igra u Survivingu, Descentu i Campaignu.</p>'
    +'<div class="expRow"><canvas id="mkCv" width="220" height="240" style="background:radial-gradient(circle,#3a1626,#150a12);border:2px solid #d4af37;border-radius:16px"></canvas></div>'
    +'<div class="expRow">'+['idle','walk','attack','hurt'].map(function(a){
      return '<button type="button" class="expTab'+(maker.anim===a?' on':'')+'" data-mkanim="'+a+'">'+a+'</button>';}).join('')+'</div>'
    +'<div class="expRow"><input class="expIn" id="mkName" maxlength="24" value="'+esc(maker.name)+'" aria-label="Ime lika">'
    +'<select class="expSel" id="mkArch">'+Object.keys(ARCHETYPES).map(function(k){
      return '<option value="'+k+'"'+(maker.archetype===k?' selected':'')+'>'+ARCHETYPES[k].name+' — '+ARCHETYPES[k].desc+'</option>';}).join('')+'</select></div>'
    +'<div class="expGrid">';
  Object.keys(MAKER).forEach(function(k){
    h+='<label class="expCard" style="text-align:left"><b>'+k+'</b><br><select class="expSel" data-mk="'+k+'" style="width:100%">'
      +MAKER[k].map(function(v,i){
        var label=(k==='skin'||k.indexOf('Color')>=0)?'Boja '+(i+1):v;
        return '<option value="'+i+'"'+(maker.look[k]===i?' selected':'')+'>'+esc(label)+'</option>';}).join('')
      +'</select>'+((k==='skin'||k.indexOf('Color')>=0)?'<div style="height:14px;border-radius:6px;margin-top:6px;background:'+MAKER[k][maker.look[k]]+'"></div>':'')+'</label>';
  });
  h+='</div><div class="expRow">'
    +'<button type="button" class="expBtn" id="mkRand">🎲 Random</button>'
    +'<button type="button" class="expBtn" id="mkUndo">↩ Undo</button>'
    +'<button type="button" class="expBtn" id="mkRedo">↪ Redo</button>'
    +'<button type="button" class="expBtn" id="mkReset">Reset</button>'
    +'<button type="button" class="expBtn" id="mkSave">💾 Spremi lika</button></div>'
    +'<h3 style="color:#ffe97a">Preseti (20)</h3><div class="expRow">'
    +presets().map(function(p,i){return '<button type="button" class="expTab" data-mkpreset="'+i+'">'+esc(p.name)+'</button>';}).join('')+'</div>'
    +'<h3 style="color:#ffe97a">Moji likovi ('+save.customChars.length+')</h3><div class="expGrid">'
    +save.customChars.map(function(c){
      return '<div class="expCard"><img alt="" src="'+c.img+'"><div><b>'+esc(c.name)+'</b></div><div style="font-size:12px">'
        +esc((ARCHETYPES[c.archetype]||{}).name||c.archetype)+' · '+rankName(c.id)+'</div>'
        +'<div class="expRow"><button type="button" class="expTab" data-mkplay="'+c.id+'">▶ Surviving</button>'
        +'<button type="button" class="expTab" data-mkdup="'+c.id+'">Dupliciraj</button>'
        +'<button type="button" class="expTab" data-mkdel="'+c.id+'">Obriši</button></div></div>';}).join('')
    +'</div>';
  host.innerHTML=h;
  Array.prototype.forEach.call(host.querySelectorAll('[data-mk]'),function(sel){
    sel.onchange=function(){makerPush();maker.look[sel.getAttribute('data-mk')]=+sel.value;renderMaker();};});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkanim]'),function(b){
    b.onclick=function(){maker.anim=b.getAttribute('data-mkanim');renderMaker();};});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkpreset]'),function(b){
    b.onclick=function(){var p=presets()[+b.getAttribute('data-mkpreset')];makerPush();
      maker.look=JSON.parse(JSON.stringify(p.look));maker.name=p.name;maker.archetype=p.archetype;renderMaker();};});
  document.getElementById('mkName').oninput=function(e){maker.name=e.target.value;};
  document.getElementById('mkArch').onchange=function(e){maker.archetype=e.target.value;};
  document.getElementById('mkRand').onclick=function(){makerPush();
    Object.keys(MAKER).forEach(function(k){maker.look[k]=Math.floor(Math.random()*MAKER[k].length);});renderMaker();};
  document.getElementById('mkUndo').onclick=function(){if(!maker.undo.length)return;
    maker.redo.push(JSON.stringify(maker.look));maker.look=JSON.parse(maker.undo.pop());renderMaker();};
  document.getElementById('mkRedo').onclick=function(){if(!maker.redo.length)return;
    maker.undo.push(JSON.stringify(maker.look));maker.look=JSON.parse(maker.redo.pop());renderMaker();};
  document.getElementById('mkReset').onclick=function(){makerPush();maker.look=defaultLook();renderMaker();};
  document.getElementById('mkSave').onclick=function(){
    var name=(maker.name||'Moj Lik').trim()||'Moj Lik';
    var id='custom_'+Date.now().toString(36);
    save.customChars.push({id:id,name:name,look:JSON.parse(JSON.stringify(maker.look)),
      archetype:maker.archetype,img:lookDataUrl(maker.look)});
    persist();injectCustomChars();awardXp(id,10,'maker:'+id,'Character Maker');
    toast('🎨 Lik spremljen: '+name+' — dostupan u Survivingu, Descentu i Campaignu (mastery/questovi)');
    renderMaker();};
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkplay]'),function(b){
    b.onclick=function(){var id=b.getAttribute('data-mkplay');
      try{var meta=SURVIVING._test.getMeta();meta.sel.char=id;
        localStorage.setItem('smoring-surviving-meta',JSON.stringify(meta));}catch(e){}
      closeOv();try{SURVIVING.open();}catch(e){}};});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkdup]'),function(b){
    b.onclick=function(){var c=save.customChars.filter(function(x){return x.id===b.getAttribute('data-mkdup');})[0];
      if(!c)return;var copy=JSON.parse(JSON.stringify(c));copy.id='custom_'+Date.now().toString(36);
      copy.name=c.name+' kopija';save.customChars.push(copy);persist();injectCustomChars();renderMaker();};});
  Array.prototype.forEach.call(host.querySelectorAll('[data-mkdel]'),function(b){
    b.onclick=function(){save.customChars=save.customChars.filter(function(x){return x.id!==b.getAttribute('data-mkdel');});
      persist();renderMaker();};});
  startMakerAnim();
}
function startMakerAnim(){
  stopMakerAnim();var t0=performance.now();
  function frame(now){
    var cv=document.getElementById('mkCv');if(!cv)return;
    var x=cv.getContext('2d');x.clearRect(0,0,220,240);
    x.fillStyle='rgba(212,175,55,.25)';x.beginPath();x.ellipse(110,222,58,12,0,0,7);x.fill();
    drawLook(x,maker.look,110,224,190,maker.anim,(now-t0)/1000);
    maker.raf=requestAnimationFrame(frame);
  }
  maker.raf=requestAnimationFrame(frame);
}
function stopMakerAnim(){if(maker.raf)cancelAnimationFrame(maker.raf);maker.raf=0;}

/* ---------- gameplay tick: SURVIVING ---------- */
var sv={lastKills:0,lastWave:0,env:null,envNext:75,ultCd:0,fusionCd:0,treasureWave:0,
        invasionNext:420,rematchSeen:{},overSeen:false,goldenSeen:{},streakMark:0,endlessMark:0};
function survState(){try{return SURVIVING._test.getState();}catch(e){return null;}}
function survTick(dt){
  var S=survState();var root=document.getElementById('survRoot');
  var open=root&&root.style.display!=='none'&&S&&!S.over&&!S.paused;
  ultBtn.style.display=open?'block':'none';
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
  box.innerHTML='<h2>'+esc(ev.name)+'</h2><p style="text-align:center">'+esc(ev.desc)+'</p>'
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
          toast('💥 COMBO: '+name+'!'+(rel>=20?' (Friendly +5% synergy)':''));
          fight.enemies.slice().forEach(function(e){
            var dmg=(run.dmg||12)*(rel>=60?4:3)*(rel>=20?1.05:1);
            e.hp-=dmg;e.flash=0.2;if(e.hp<=0)e.dead=true;});
          relAdd(meta.lineup[0],meta.lineup[1],3,'combo');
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

/* ---------- menu gumb + init ---------- */
function init(){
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
  MAKER:MAKER,ARCHETYPES:ARCHETYPES,drawLook:drawLook,lookDataUrl:lookDataUrl,
  presets:presets,open:openOv,close:closeOv,
  _test:{survTick:survTick,campTick:campTick,descentTick:descentTick,renderOv:renderOv,
    maker:maker,sv:sv,injectCustomChars:injectCustomChars}};
})();
