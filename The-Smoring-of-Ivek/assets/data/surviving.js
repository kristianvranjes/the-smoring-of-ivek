"use strict";
/* ============ SURVIVING IVEK: novi game mode (samo Muse verzija) ============
   Vampire Survivors / Risk of Rain / Megabonk stil: Ivek sam puca,
   ti se samo kreces i izbjegavas. Valovi, XP gemovi, level-up 1 od 3,
   skrinje za novce, elite, mini-boss svakih ~2.5 min, veliki boss u 10. minuti.
   Best u localStorage (smoring-surviving-best); bankirani novci + PowerUps u smoring-surviving-meta. Run se ne sprema usred puta.
   Megabonk/VS spec: zeljanica/sirnica/burek XP, 6+6 slotova, max Lv8, evolucije, arkane, stage itemi, baklje, PowerUps.
   Originalna igra, Christmas i THE DESCENT se ne diraju.
   Mega pass: 3 oruzja + evolucije, 5 mehanika-pasiva, 4 neprijatelja s telegrafima,
   eventi (kisa gemova/gozba/pomrcina), spatial grid + entity caps, build summary/DPS,
   statistika u localStorage 'smoring-stats', postignuca dijele SMORING_MASTERY.
   Hrana na podu: Karsiori (CC0). Medalje: vlastite. */
var SURVIVING = (function(){
var BEST_KEY = 'smoring-surviving-best';
var META_KEY = 'smoring-surviving-meta';
var MAXLV = 8, MAXW = 6, MAXP = 6;
function $(id){ return document.getElementById(id); }
function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
/* seeded RNG: kad je seed upisan, spawni/ponude/skrinje/stage itemi/tajne/eventi
   i rollovi idu kroz isti stream pa isti seed+setup daje isti redoslijed ponuda i spawna.
   Nije frame-perfect replay: tajming igraca mijenja koliko se streama potrosi. */
var rngFn=Math.random;
function R(){ return rngFn(); }
function hashSeed(str){ var h=2166136261; str=String(str||''); for(var i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function rnd(a,b){ return a + R()*(b-a); }
function irnd(a,b){ return Math.floor(rnd(a,b+1)); }
function pick(arr){ return arr[Math.floor(R()*arr.length)]; }
function d2(ax,ay,bx,by){ var dx=ax-bx, dy=ay-by; return dx*dx+dy*dy; }
var IMG_CACHE={};
function img(src){ if(!IMG_CACHE[src]){ var i=new Image(); i.src=src; IMG_CACHE[src]=i; } return IMG_CACHE[src]; }
function fmtTime(s){ s=Math.max(0,s||0); var m=Math.floor(s/60), ss=Math.floor(s%60); return m+':'+(ss<10?'0':'')+ss; }
/* ===== JUICE (Juice it or lose it): feel/feedback only ===== */
var REDUCED=false; try{ REDUCED=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){}
/* vizualni sat: animacije ne smiju stati kad gameplay stane (pauza/panel/
   hitStop) — VT uvijek ide, u panelu sporije (suptilno iza level-upa) */
var VT=0;
function easeOutBack(t){ t=clamp(t,0,1); var c=1.70158; return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2); }
function juiceShake(n){ if(S&&!REDUCED)S.shake=Math.max(S.shake,(window.SMORING_MASTERY&&SMORING_MASTERY.opts().lessShake)?n*0.35:n); }
function hitStop(sec){ if(S&&!REDUCED)S.hitStop=Math.max(S.hitStop||0,sec); }
function flashFx(color,a){ if(S&&!REDUCED){ S.flashColor=color; S.flashA=Math.max(S.flashA||0,a); } }

/* ---------- oruzja i pasivi (max lv 5) ---------- */
var WEAPONS = {
  dim:    {name:'DIM IZ CIGARETE', icon:'assets/descent/i_smoke.png', desc:'Auto-puffovi dima na najblizeg neprijatelja.'},
  burek:  {name:'ORBITALNI BURECI', icon:'assets/foods34/burek.png', desc:'Bureci kruze oko Iveka i mlate sve sto dotaknu.'},
  ajvar:  {name:'AJVAR AURA', icon:'assets/foods34/ajvar.png', desc:'Ljuta aura oko Iveka: damage + slow neprijateljima unutra.'},
  rakija: {name:'RAKIJA MOLOTOV', icon:'assets/descent/i_rakija.png', desc:'Baca boce rakije koje gore na podu (AoE).'},
  lopta:  {name:'NOGOMETNA LOPTA', icon:'assets/descent/i_ricochet.png', desc:'Lopta se odbija od neprijatelja do neprijatelja.'},
  zvono:  {name:'ZVONČIĆ MUNJA', icon:'assets/items/zvoncic.png', desc:'Munja udara neprijatelje, skace na susjede.'},
  noz:    {name:'LEPEZA NOŽEVA', icon:'assets/items/noz.png', desc:'Baca nozeve u smjeru kretanja.'},
  gusle:  {name:'GUSLE', icon:'assets/items/gusle.png', desc:'Zvucni valovi oko Iveka guraju i ranjavaju hordu.'},
  laser:  {name:'LASER', icon:'assets/items/laser.png', desc:'Snop koji probija liniju neprijatelja.'},
  papuca: {name:'PAPUČA', icon:'assets/items/papuca.png', desc:'Bumerang papuca: leti i vraca se, udara dvaput.'},
  kuhaca: {name:'KUHAČA', icon:'assets/items/kuhaca.png', desc:'Siroki luk kuhace ispred Iveka, jak knockback.'},
  mreza:  {name:'MREŽA', icon:'assets/items/mreza.png', desc:'Baca mreze koje usporavaju i ranjavaju grupu.'},
  petarda:{name:'PETARDE', icon:'assets/items/petarda.png', desc:'Eksplozivne petarde u svim smjerovima.'},
  svijeca:{name:'SVIJEĆA', icon:'assets/items/svijeca.png', desc:'Plamenovi sami traze neprijatelje (homing) i probijaju.'},
  cevapi: {name:'ĆEVAPI NA RAŽNJU', icon:'assets/foods34/cevapi.png', desc:'Raznjevi cevapa u smjeru kretanja, probijaju hordu.'},
  gemist: {name:'GEMIŠT', icon:'assets/items/gemist.png', desc:'Baca gemist: lokva usporava i pali grupu (kontrola horde).'}
};
var PASSIVES = {
  brzina: {name:'BRZE NOGE', icon:'assets/descent/i_speed.png', desc:'+10% brzina kretanja.'},
  snaga:  {name:'TEŠKE SUZE', icon:'assets/descent/i_crit.png', desc:'+15% damage svih oruzja.'},
  haste:  {name:'BRZE RUKE', icon:'assets/descent/i_haste.png', desc:'-10% cooldown oruzja.'},
  magnet: {name:'MAGNET', icon:'assets/descent/i_magnet.png', desc:'+45% radijus skupljanja XP-a.'},
  oklop:  {name:'GRAH OKLOP', icon:'assets/descent/i_shield.png', desc:'-2 primljenog damagea (min 1).'},
  regen:  {name:'DOMAĆA JUHA', icon:'assets/descent/i_heart.png', desc:'+0.6 HP/s regeneracija.'},
  crit:   {name:'KRITIČNI UDAR', icon:'assets/descent/i_vamp.png', desc:'+10% sansa za 2x crit.'},
  multi:  {name:'DUPLE SUZE', icon:'assets/descent/i_multi.png', desc:'+1 projektil (dim, nozevi, lopte).'},
  srce:   {name:'SRCE OD BUREKA', icon:'assets/descent/i_heart.png', desc:'+25 max HP i heal 25.'},
  sreca:  {name:'SREĆA', icon:'assets/descent/i_luck.png', desc:'+12% šansa za 4. kartu i bolje škrinje.'},
  rast:   {name:'RAST (GROWTH)', icon:'assets/items/energy.png', desc:'+12% XP iz gemova.'},
  vampir: {name:'VAMPIRIZAM', icon:'assets/surviving/i_krv.png', desc:'Killovi lijecce malo HP.'},
  pohlepa:{name:'POHLEPA', icon:'assets/surviving/i_km.png', desc:'+20% novcica.'},
  dashcd: {name:'LAGANE NOGE', icon:'assets/surviving/i_brzina.png', desc:'-18% dash cooldown.'},
  podrucje:{name:'VELIKO PODRUČJE', icon:'assets/surviving/i_merak.png', desc:'+14% radijus oruzja/aure.'},
  trnje:  {name:'TRNJE', icon:'assets/surviving/i_ubod.png', desc:'Kontakt vraca damage neprijatelju.'},
  oklop2: {name:'ŽELJEZNI STIT', icon:'assets/surviving/i_stit.png', desc:'+1 stit koji blokira udarac (obnavlja se).'},
  trag:   {name:'🔥 VATRENI TRAG', icon:'assets/descent/i_rakija.png', desc:'MEHANIKA: dash ostavlja vatreni trag koji pali hordu.'},
  bomba:  {name:'💣 PUNJENJE BOMBE', icon:'assets/items/petarda.png', desc:'MEHANIKA: killovi pune bombu — puna eksplodira oko Iveka.'},
  mir:    {name:'🧘 MIRNA SNAGA', icon:'assets/items/deka.png', desc:'MEHANIKA: stajanje puni damage (do +60%), kretanje ga prazni.'},
  zamak:  {name:'🏃 ZAMAK', icon:'assets/surviving/i_brzina.png', desc:'MEHANIKA: kretanje gradi brzinu (do +35%), stajanje je gubi.'},
  aura2:  {name:'🩸 KRVAVA AURA', icon:'assets/surviving/i_krv.png', desc:'MEHANIKA: ispod 50% HP aura ozljeđuje i liječi Iveka.'},
  gembum: {name:'💎 GEM EKSPLOZIJA', icon:'assets/items/energy.png', desc:'MEHANIKA: skupljeni XP gemovi ponekad eksplodiraju.'},
  petheal:{name:'🐾 PET LIJEČI', icon:'assets/descent/i_heart.png', desc:'MEHANIKA: killovi blizu peta liječe Iveka.'},
  critburek:{name:'🥟 KRIT BUREK', icon:'assets/foods34/burek.png', desc:'MEHANIKA: critovi ponekad izbace mini burek (heal).'},
  posljednja:{name:'🍺 POSLJEDNJA RUNDA', icon:'assets/items/pivo.png', desc:'MEHANIKA: ispod 30% HP +8% damage i +4% brzina po levelu.'},
  kolo:   {name:'💃 KOLO', icon:'assets/surviving/i_sevdah.png', desc:'MEHANIKA: svakih ~11s kolo val oko Iveka gura i ranjjava hordu.'},
  kotlic: {name:'🍲 KOTLIĆ', icon:'assets/foods34/corba.png', desc:'MEHANIKA: killovi ponekad izbace hranu (heal), elite uvijek.'},
  baksa:  {name:'🪙 BAKŠIŠ', icon:'assets/surviving/i_zeton.png', desc:'MEHANIKA: skupljeni novcici pune +damage buff (do 5 stackova).'},
  nocna:  {name:'🌙 NOĆNA SMJENA', icon:'assets/surviving/i_osamucen.png', desc:'MEHANIKA: dash kroz neprijatelje ih ranjjava i usporava.'}
};
/* evolucije: oružje Lv8 + pasiv + boss škrinja nakon 10:00 */
var EVOLUTIONS = {
  dim:    {passive:'haste',  name:'PEPELJARA',           icon:'assets/items/cigare.png'},
  burek:  {passive:'srce',   name:'KRALJEVSKI BUREK',    icon:'assets/items/burekKingCrown.png'},
  ajvar:  {passive:'regen',  name:'PAKLENI AJVAR',       icon:'assets/items/ajvarJar.png'},
  rakija: {passive:'snaga',  name:'BOŽIĆNA RAKIJA',      icon:'assets/items/bozicnaRakija.png'},
  lopta:  {passive:'brzina', name:'ZLATNA LOPTA',        icon:'assets/items/matijaFootball.png'},
  zvono:  {passive:'crit',   name:'ZVONO SUDNJEG DANA',  icon:'assets/items/perun.png'},
  noz:    {passive:'multi',  name:'KIŠA NOŽEVA',         icon:'assets/items/noz.png'},
  gusle:  {passive:'podrucje',name:'EP O IVEKU',         icon:'assets/items/gusle.png'},
  laser:  {passive:'crit',   name:'PERUNOV ZRAK',        icon:'assets/items/perun.png'},
  papuca: {passive:'brzina', name:'BABINA PAPUČA',       icon:'assets/items/papuca.png'},
  kuhaca: {passive:'snaga',  name:'FILIPOVA KUHAČA',     icon:'assets/items/pasuljLadle.png'},
  mreza:  {passive:'magnet', name:'RIBARSKA MREŽA',      icon:'assets/items/mreza.png'},
  petarda:{passive:'sreca',  name:'NOVA GODINA',         icon:'assets/items/petarda.png'},
  svijeca:{passive:'mir',    name:'VJEČNO SVJETLO',      icon:'assets/items/svijeca.png'},
  cevapi: {passive:'pohlepa',name:'ĆEVAPDŽINICA',        icon:'assets/foods34/cevapi.png'},
  gemist: {passive:'vampir', name:'GAZDIN GEMIŠT',       icon:'assets/items/gemist.png'}
};
var ARCANAS = {
  duplo:  {name:'ARKANA: DUPLO',        icon:'assets/items/duplo.png',              desc:'+1 projektil svim oružjima.'},
  magnet: {name:'ARKANA: VELIKI MAGNET',icon:'assets/items/magnet.png',             desc:'Magnet radijus x3.'},
  boom:   {name:'ARKANA: EKSPLOZIJE',   icon:'assets/items/eksplozivniPoklon.png', desc:'Critovi eksplodiraju (AoE).'},
  novci:  {name:'ARKANA: DUPLE PARE',   icon:'assets/items/kartica.png',            desc:'Dupli novci iz svega.'},
  uskrs:  {name:'ARKANA: USKRSNUĆE',    icon:'assets/items/jesusCross.png',         desc:'Jednom oživiš s 50% HP.'},
  aura:   {name:'ARKANA: VELIKA AURA',  icon:'assets/items/vijenacSrece.png',       desc:'+50% radijus aure i orbitalnih bureca.'},
  rast:   {name:'ARKANA: RAST',         icon:'assets/items/energy.png',             desc:'+50% XP (Growth).'},
  deka:   {name:'ARKANA: DEKA',         icon:'assets/items/deka.png',               desc:'-3 primljenog damagea, +1 HP/s regen.'},
  brzina2:{name:'ARKANA: VJETAR',       icon:'assets/surviving/i_brzina.png',      desc:'+25% brzina, dash bez cooldowna svaki 3. put.'},
  krv:    {name:'ARKANA: KRVAVI MERAK', icon:'assets/surviving/i_krv.png',         desc:'+40% damage ispod 50% HP.'},
  stit:   {name:'ARKANA: ZLATNI ŠTIT',  icon:'assets/surviving/i_stit.png',        desc:'Štit se obnavlja 3x brze, +2 max stita.'},
  kaos:   {name:'ARKANA: KAOS',         icon:'assets/surviving/i_inat.png',        desc:'Svaki level-up daje i random +1 pasiv.'}
};
/* ===== WEAPON + STAND PACK (weapons-stands.js, originalni crtezi) =====
   24 klasicna + 24 Ivek specijalna oruzja ulaze u isti WEAPONS/EVOLUTIONS
   sustav; po runu je u ponudi podskup (S.wsPool) da pool ne potopi stare. */
var WS_WEAPONS=(window.SMORING_WS&&SMORING_WS.WEAPONS)||{};
var STANDS=(window.SMORING_WS&&SMORING_WS.STANDS)||{};
Object.keys(WS_WEAPONS).forEach(function(k){ var d=WS_WEAPONS[k];
  if(!WEAPONS[k])WEAPONS[k]={name:d.name,icon:d.icon,desc:d.desc,ws:true};
  if(d.evoName&&!EVOLUTIONS[k])EVOLUTIONS[k]={passive:d.evoPassive||'snaga',name:d.evoName,icon:d.icon};
});
/* permanentni PowerUps (kupuju se bankiranim novcima između runova) */
var POWERUPS = {
  snaga:  {name:'SNAGA',    icon:'assets/descent/i_crit.png',   desc:'+5% damage / rank',        max:5, cost:40},
  srce:   {name:'SRCE',     icon:'assets/descent/i_heart.png',  desc:'+10 max HP / rank',        max:5, cost:40},
  brzina: {name:'BRZINA',   icon:'assets/descent/i_speed.png',  desc:'+3% brzina / rank',        max:5, cost:35},
  magnet: {name:'MAGNET',   icon:'assets/descent/i_magnet.png', desc:'+15% magnet / rank',       max:5, cost:30},
  sreca:  {name:'SREĆA',    icon:'assets/descent/i_luck.png',  desc:'+4% sreća / rank',         max:5, cost:60},
  rast:   {name:'RAST',     icon:'assets/items/energy.png',     desc:'+5% XP / rank',            max:5, cost:50},
  oklop:  {name:'OKLOP',    icon:'assets/descent/i_shield.png', desc:'-1 damage / rank',         max:3, cost:80},
  reroll: {name:'REROLL',   icon:'assets/items/kocka6.png',     desc:'+1 reroll u runu / rank',  max:3, cost:70},
  uskrs:  {name:'USKRSNUĆE',icon:'assets/items/jesusHalo.png',  desc:'Oživi jednom s 50% HP',    max:1, cost:300}
};
var meta = {coins:0, power:{}, spent:0};
try{ var mm=JSON.parse(localStorage.getItem(META_KEY)||'null'); if(mm&&mm.power)meta=mm; }catch(e){}
function saveMeta(){ try{ localStorage.setItem(META_KEY,JSON.stringify(meta)); }catch(e){} }
function power(k){ return meta.power[k]||0; }
function powerCost(k){ return Math.round(POWERUPS[k].cost*Math.pow(1.9,power(k))); }
/* ===== statistika svih runova (zaseban kljuc, stari saveovi se ne diraju) ===== */
var STATS_KEY='smoring-stats';
var stats={runs:0,kills:0,wins:0,deaths:0,bestWave:1,bestTime:0,totalTime:0,events:0,evolutions:0,coins:0};
try{ var st0=JSON.parse(localStorage.getItem(STATS_KEY)||'null');
  if(st0)for(var sk in stats)if(typeof st0[sk]==='number')stats[sk]=st0[sk]; }catch(e){}
function saveStats(){ try{ var o={}; try{ o=JSON.parse(localStorage.getItem(STATS_KEY)||'{}')||{}; }catch(e2){} for(var k in stats)o[k]=stats[k]; localStorage.setItem(STATS_KEY,JSON.stringify(o)); }catch(e){} }
function statsLine(){ return '📊 Ukupno: '+stats.runs+' runova · 💀 '+stats.kills+' killova · 👑 '+stats.wins
  +' pobjeda · 🌊 best wave '+Math.min(50,stats.bestWave)+'/50 · ⏱ best '+fmtTime(stats.bestTime)
  +' · ukupno igranja '+fmtTime(stats.totalTime); }
/* Karsiori CC0 hrana: heal dropovi, gozba, ukras na stage pedestalima */
var FOOD_SPRITES=['burger','meatballs','mushroom_stew','tomato_stew','carrot_stew','pumpkin_soup',
 'strawberry_cake','cheese','croissant','chocolate_croissant','jam_doughnut','chocolate_doughnut',
 'pistachio_doughnut','strawberry_doughnut','milk_and_cookies','cup_of_coffee','cup_of_tea',
 'bacon_toast','egg_toast','jam_toast','avocado_toast','toast','jam_pastrie',
 'peanut_butter_and_jelly_toast'].map(function(n){ return 'assets/foods-karsiori/'+n+'.png'; });
function foodSpr(){ return pick(FOOD_SPRITES); }
/* entity caps (mobitel): meki capovi u spawnovima, tvrdi u spawnEnemy/pushProj */
var CAPS={enemies:210,enemiesHard:240,projs:240,eprojs:260,parts:420,nums:70,gems:320,drops:160,pools:60,rings:40,vfx:36};
function pushProj(pr){ if(S.projs.length>=CAPS.projs)return false; S.projs.push(pr); return true; }
function pushEproj(pr){ if(S.eprojs.length>=CAPS.eprojs)return false; S.eprojs.push(pr); return true; }
function pushDrop(dr){ if(S.drops.length>=CAPS.drops)return false; if(dr.kind==='food'&&!dr.spr)dr.spr=foodSpr(); S.drops.push(dr); return true; }
/* ===== ROGUELIKE PASS: mutatori (opt-in rizik/nagrada), postignuca, recap ===== */
var MUTATORS={
  none:{name:'BEZ MUTATORA',desc:'Cist run.',hp:1,dmg:1,coin:1,xp:1,spd:1},
  ljuta:{name:'🌶 LJUTA KAFANA',desc:'Neprijatelji +20% HP i +15% brzina, ali +40% novcica.',hp:1.2,dmg:1,coin:1.4,xp:1,spd:1.15},
  glad:{name:'🍽 VELIKA GLAD',desc:'Neprijatelji +25% damage, ali +35% XP.',hp:1,dmg:1.25,coin:1,xp:1.35,spd:1},
  gazdina:{name:'👑 GAZDINA VOLJA',desc:'Sve jace: +35% HP, +20% damage — dupli novcici i +20% XP.',hp:1.35,dmg:1.2,coin:2,xp:1.2,spd:1.05},
  mirna:{name:'☕ MIRNA SMJENA',desc:'Lakse: -20% HP i damage neprijatelja, -30% novcica.',hp:0.8,dmg:0.8,coin:0.7,xp:1,spd:0.95}
};
if(!meta.sel)meta.sel={char:'ivek',map:'kafana',diff:'normal',pet:'macka'};
if(!meta.sel.mutator||!MUTATORS[meta.sel.mutator])meta.sel.mutator='none';
if(!meta.ach)meta.ach={};
if(!meta.dex)meta.dex={weapons:{},passives:{},enemies:{},secrets:{},arcanas:{},stands:{}};
if(!meta.secrets)meta.secrets={};
function dexAdd(kind,id){ if(!meta.dex[kind])meta.dex[kind]={}; if(!meta.dex[kind][id]){ meta.dex[kind][id]=1; saveMeta(); } }
function mut(){ return MUTATORS[(S&&S.mutator)||meta.sel.mutator]||MUTATORS.none; }
var SECRETS={
  kafana:{name:'🎵 KAFANSKI JUKEBOX',icon:'assets/items/gusle.png',hint:'Negdje u kafani svira jukebox...'},
  bozic:{name:'🎁 SKRIVENI POKLON',icon:'assets/items/eksplozivniPoklon.png',hint:'Deda je sakrio jedan poklon...'},
  kuhinja:{name:'🧊 FILIPOV HLADNJAK',icon:'assets/foods34/burek.png',hint:'U kuhinji zuji stari hladnjak...'},
  sava:{name:'🍾 PORUKA U BOCI',icon:'assets/descent/i_rakija.png',hint:'Sava nosi bocu s porukom...'},
  pakao:{name:'🕯 PAKLENI OLTAR',icon:'assets/items/jesusCross.png',hint:'U paklu gori oltar...'},
  svemir:{name:'🔮 SVEMIRSKI KRISTAL',icon:'assets/items/energy.png',hint:'Kristal pjeva u svemiru...'}
};
var ELITE_AFFIXES=[
 {id:'brzi',icon:'⚡',name:'BRZI'},{id:'oklopni',icon:'🛡',name:'OKLOPNI'},
 {id:'eksplozivni',icon:'💣',name:'EKSPLozivni'.toUpperCase()},{id:'bijesni',icon:'😡',name:'BIJESNI'},
 {id:'divovski',icon:'🦣',name:'DIVOVSKI'}];
function medalImg(n,size){ return '<img src="assets/design/medals/medal_'+clamp(n,1,6)+'.png" alt="" style="width:'
  +(size||26)+'px;height:'+(size||26)+'px;object-fit:contain;vertical-align:middle;image-rendering:pixelated">'; }
function masteryMedal(){ var t=window.SMORING_MASTERY?SMORING_MASTERY.total():0;
  var th=[0,50,150,350,700,1200],n=1; th.forEach(function(v,i){ if(t>=v)n=i+1; }); return n; }
var ACHIEVEMENTS=[
 {id:'kills1k',medal:1,name:'💀 1.000 killova ukupno',test:function(){return (meta.totalKills||0)>=1000;},prog:function(){return Math.min(1000,meta.totalKills||0)+'/1000';}},
 {id:'kills10k',medal:3,name:'💀 10.000 killova ukupno',test:function(){return (meta.totalKills||0)>=10000;},prog:function(){return Math.min(10000,meta.totalKills||0)+'/10000';}},
 {id:'wave50',medal:2,name:'🌊 Dosegni WAVE 25',test:function(){return best.wave>=25;},prog:function(){return Math.min(25,best.wave)+'/25';}},
 {id:'wave100',medal:5,name:'☠ Dosegni WAVE 50 (final boss)',test:function(){return best.wave>=50;},prog:function(){return Math.min(50,best.wave)+'/50';}},
 {id:'lv20',medal:2,name:'⬆ Dosegni Level 20 u runu',test:function(){return best.level>=20;},prog:function(){return best.level+'/20';}},
 {id:'lv40',medal:4,name:'⬆ Dosegni Level 40 u runu',test:function(){return best.level>=40;},prog:function(){return best.level+'/40';}},
 {id:'win1',medal:4,name:'👑 Pobijedi finalnog bossa',test:function(){return best.wins>=1;},prog:function(){return best.wins+'/1';}},
 {id:'floor3',medal:4,name:'⬇ Dosegni Floor 3',test:function(){return best.floor>=3;},prog:function(){return best.floor+'/3';}},
 {id:'evo1',medal:3,name:'🌟 Napravi evoluciju oruzja',test:function(){return !!meta.achEvo;},prog:function(){return meta.achEvo?'1/1':'0/1';}},
 {id:'coins5k',medal:3,name:'🪙 Zaradi 5.000 novcica ukupno',test:function(){return (meta.lifetimeCoins||0)>=5000;},prog:function(){return Math.min(5000,meta.lifetimeCoins||0)+'/5000';}},
 {id:'runs10',medal:1,name:'🏃 10 runova ukupno',test:function(){return stats.runs>=10;},prog:function(){return Math.min(10,stats.runs)+'/10';}},
 {id:'evo3',medal:5,name:'🌟 3 evolucije ukupno',test:function(){return (meta.evoCount||0)>=3;},prog:function(){return Math.min(3,meta.evoCount||0)+'/3';}},
 {id:'events5',medal:2,name:'🎉 5 dogadaja (eventova) ukupno',test:function(){return stats.events>=5;},prog:function(){return Math.min(5,stats.events)+'/5';}},
 {id:'dash25',medal:3,name:'💨 25 savrsenih dashova ukupno',test:function(){return !!(window.SMORING_MASTERY&&(SMORING_MASTERY.meta.perfectDash||0)>=25);},prog:function(){return Math.min(25,window.SMORING_MASTERY?(SMORING_MASTERY.meta.perfectDash||0):0)+'/25';}}
];
if(meta.achEvo&&!meta.evoCount)meta.evoCount=1;
/* postignuca se dijele kroz SMORING_MASTERY (isti zapis za sve modove) */
function syncAchToMastery(fresh){
  if(!window.SMORING_MASTERY)return;
  if(!SMORING_MASTERY.meta.ach)SMORING_MASTERY.meta.ach={};
  var changed=false;
  ACHIEVEMENTS.forEach(function(a){ var k='surv_'+a.id;
    if(meta.ach[a.id]&&!SMORING_MASTERY.meta.ach[k]){ SMORING_MASTERY.meta.ach[k]=meta.ach[a.id]; changed=true; } });
  if(changed)SMORING_MASTERY.save();
  (fresh||[]).forEach(function(a){ SMORING_MASTERY.record('surviving',15,S?S.char:null,'Postignuce: '+a.name); });
}
function checkAchievements(){
  var fresh=[];
  ACHIEVEMENTS.forEach(function(a){ if(!meta.ach[a.id]&&a.test()){ meta.ach[a.id]=Date.now(); fresh.push(a); } });
  if(fresh.length){ saveMeta();
    if(S)S.newAch=(S.newAch||[]).concat(fresh.map(function(a){ return a.name; }));
    if(S&&!S.over)toast('🏆 POSTIGNUCE: '+fresh[0].name); }
  syncAchToMastery(fresh);
  return fresh.map(function(a){ return a.name; });
}
function nextGoal(){ for(var i=0;i<ACHIEVEMENTS.length;i++){ var a=ACHIEVEMENTS[i];
  if(!meta.ach[a.id])return a.name+' ('+a.prog()+')'; } return 'Sva postignuca osvojena! 👑'; }
function runSeedCode(){ if(!S)return '';
  return 'SMORING-'+S.seedCode+'-'+S.char+'-'+S.map+'-'+S.diff+'-'+(meta.sel.pet||'none')+'-'+S.mutator; }
/* ---------- glazba + zvuk (recepti su u surviving-zvuk.js) ---------- */
if(!meta.audio)meta.audio={muted:false,vol:0.55};
if(meta.audio.sfx==null)meta.audio.sfx=0.7;
var audioMenu=true;
function audioOn(){ return !meta.audio.muted; }
function applyVol(){ var on=audioOn(); SURVZVUK.setVol(on?meta.audio.vol*(S&&S.paused&&!audioMenu?0.45:1):0,on?meta.audio.sfx:0); }
function stopMusic(){ SURVZVUK.music(''); }
function desiredMusic(){
  if(!openFlag)return '';
  if(audioMenu)return 'menu';
  if(S&&S.over)return S.won?'victory':'menu';
  if(S&&S.floorWon&&S.paused)return 'victory';
  if(S&&S.enemies){ for(var i=0;i<S.enemies.length;i++){ var e=S.enemies[i];
    if(e.final&&e.hp>0)return (e.phase>=3)?'spellcard':'boss'; } }
  if(S&&S.boss&&S.boss.hp>0)return 'midboss';
  if(S&&(S.floor>=2||S.wave>=25))return 'stage2';
  return 'stage1';
}
function updateMusic(){ SURVZVUK.music(desiredMusic()); applyVol(); }
function sfx(kind,o){ if(audioOn())SURVZVUK.sfx(kind,o); }
/* zvuk s mjesta u svijetu: lijevo/desno i tise kad je daleko */
function sfxAt(kind,x,y,v){ var dx=x-S.p.x, dy=y-S.p.y; sfx(kind,{x:dx/600,v:(v||1)*clamp(1.25-Math.sqrt(dx*dx+dy*dy)/900,0.25,1)}); }
/* uzastopno skupljanje penje se po pentatonici */
var XP_LJESTVICA=[0,2,4,7,9,12,14,16,19,21,24], xpNiz=0, xpKad=0;
function sfxXp(){ var now=performance.now(); xpNiz=now-xpKad<700?Math.min(xpNiz+0.5,10):0; xpKad=now;
  sfx('xp',{r:Math.pow(2,(XP_LJESTVICA[Math.floor(xpNiz)]-12)/12),cisto:true}); }
/* juice imena zvukova -> Claudeov SURVZVUK bank */
var SFX_ALIAS={crit:'krit',hit:'boli',kill:'smrt0',coin:'novcic',pickup:'hrana',levelup:'level',chest:'skrinja',ui:'klik',hover:'klik',pop:'klik',shoot:'pucanj'};
var _sfxOrig=sfx;
sfx=function(kind,o){ _sfxOrig(SFX_ALIAS[kind]||kind,o); };
function cue(name,vol){ var m={hit:'boli',powerup1:'level',powerup2:'arkana',bossdown:'bossdolje',bomb:'bomba'};
  if(audioOn())SURVZVUK.sfx(m[name]||name,{v:vol==null?0.7:vol}); }
function toggleMute(){
  meta.audio.muted=!meta.audio.muted; saveMeta();
  var b=$('survMuteBtn'); if(b)b.textContent=meta.audio.muted?'🔇':'🔊';
  updateMusic();
}
function volHtml(){ return '<div style="display:flex;flex-wrap:wrap;gap:8px 22px;justify-content:center;font-size:15px">'
  +[['vol','🎵 Glazba'],['sfx','🔔 Zvukovi']].map(function(v){ return '<label style="display:flex;align-items:center;gap:8px">'+v[1]
    +'<input type="range" min="0" max="1" step="0.05" value="'+meta.audio[v[0]]+'" data-vol="'+v[0]+'" style="width:130px;accent-color:#d4af37"></label>'; }).join('')+'</div>'; }


/* ===== likovi/klase, mape, tezina (najnovije odred grafike iz ZIP-a) ===== */
var CHARACTERS = {
  ivek:    {name:'IVEK JR.', cls:'Kafanski heroj', spr:'assets/surviving/h_ivek.png', port:'assets/surviving/p_ivek.png', weapon:'dim', hp:0, spd:1, dmg:1, trait:'Balansiran. Dim iz cigarete.', unlock:null},
  bozicni: {name:'BOŽIĆNI IVEK', cls:'Deda pomocnik', spr:'assets/surviving/h_bozicni.png', port:'assets/surviving/p_bozicni.png', weapon:'petarda', hp:10, spd:1, dmg:1.05, trait:'+10 HP, petarde, sreca.', unlock:{coins:150}},
  garfield:{name:'GARFICH MAČAK', cls:'Garfich mačak', spr:'assets/surviving/h_garfield.png', port:'assets/surviving/p_garfield.png', weapon:'kuhaca', hp:-10, spd:1.12, dmg:1.1, trait:'Brz i jak, manje HP.', unlock:{kills:500}},
  pivek:   {name:'PIVEK', cls:'Fanta ratnik', spr:'assets/surviving/h_pivek.png', port:'assets/surviving/p_pivek.png', weapon:'rakija', hp:0, spd:1.05, dmg:1, trait:'Rakija molotov od starta.', unlock:{coins:200}},
  mafija:  {name:'MAFIJA', cls:'Gazda ulice', spr:'assets/surviving/h_mafija.png', port:'assets/surviving/p_mafija.png', weapon:'lopta', hp:15, spd:0.97, dmg:1.12, trait:'Tanky, lopta, +damage.', unlock:{time:600}},
  baba:    {name:'BABA MARA', cls:'Podrska', spr:'assets/surviving/h_baba.png', port:'assets/surviving/p_baba.png', weapon:'papuca', hp:5, spd:0.95, dmg:0.95, trait:'Papuca + regen trait.', unlock:{coins:120}},
  konobar: {name:'KONOBAR ŽELJKO', cls:'Tank', spr:'assets/surviving/h_konobar.png', port:'assets/surviving/p_konobar.png', weapon:'burek', hp:35, spd:0.92, dmg:1, trait:'+35 HP, orbitalni bureci.', unlock:{kills:1000}},
  filip:   {name:'PASULJ FILIP', cls:'Kuhar', spr:'assets/surviving/h_filip.png', port:'assets/surviving/p_filip.png', weapon:'kuhaca', hp:20, spd:0.95, dmg:1.08, trait:'Kuhaca, +HP i damage.', unlock:{time:900}},
  boksac:  {name:'IVEK BOKSAČ', cls:'Borac', spr:'assets/surviving/h_ivboksac.png', port:'assets/surviving/p_ivboksac.png', weapon:'gusle', hp:15, spd:1.08, dmg:1.15, trait:'Brzi valovi, jak udarac.', unlock:{coins:300}},
  vampir:  {name:'VAMPIR', cls:'Nocni lovac', spr:'assets/surviving/h_vampir.png', port:'assets/surviving/p_vampir.png', weapon:'noz', hp:-15, spd:1.1, dmg:1.18, trait:'Glass cannon, vampirizam.', unlock:{wins:1}},
  kralj:   {name:'KRALJ', cls:'Vladar', spr:'assets/surviving/h_kralj.png', port:'assets/surviving/p_kralj.png', weapon:'zvono', hp:25, spd:0.94, dmg:1.1, trait:'Zvoncic munja, +sve pomalo.', unlock:{wins:2}},
  zlatni:  {name:'ZLATNI IVEK', cls:'Legenda', spr:'assets/surviving/h_zlatni.png', port:'assets/surviving/p_zlatni.png', weapon:'laser', hp:20, spd:1.05, dmg:1.25, trait:'Laser, +25% damage, +novci.', unlock:{wins:3}},
  gazda:   {name:'GAZDA', cls:'Vlasnik kafane', spr:'assets/surviving/h_gazda.png', port:'assets/surviving/p_gazda.png', weapon:'zvono', hp:30, spd:0.93, dmg:1.18, trait:'Zvoncic munja, +30 HP, +18% damage. Spor ali gazda.', unlock:{finalEnd:true}}
};
var MAPS = {
  kafana:  {size:[4200,3200], accent:'#e8a33d',name:'ZADNJA KAFANA', bg:'assets/surviving/bg_zadnja.png', floor:['#2a1c26','#211521'], diff:1, coin:1, xp:1, boss:'assets/surviving/boss_zmaj.png', bossName:'ZMAJ IZ KAFANE', bias:['pijani','konobar_e','kockar','izbacivac'], unlock:null, desc:'Klasik. Balansirana horda.'},
  bozic:   {size:[4000,3400], accent:'#9fd8ff',name:'🎄 BOŽIĆ', bg:'assets/surviving/bg_bozic.png', floor:['#1c2a33','#16222b'], diff:1.15, coin:1.15, xp:1.1, boss:'assets/surviving/boss_deda.png', bossName:'DEDA MRAZ', bias:['sob','snjegolovac','krampus','zohar'], unlock:{coins:100}, desc:'Snijeg, sobovi, pokloni.'},
  kuhinja: {size:[3800,3000], accent:'#ffb35e',name:'FILIPOVA KUHINJA', bg:'assets/surviving/bg_kuhinja.png', floor:['#33241c','#2a1d16'], diff:1.3, coin:1.25, xp:1.15, boss:'assets/surviving/boss_mesar.png', bossName:'SMRZNUTI MESAR', bias:['lubenica','kuga','farmer','seljak'], unlock:{time:600}, desc:'Hrana te napada. Brza horda.'},
  sava:    {size:[4600,3000], accent:'#4fc3d8',name:'FLOODED SAVA', bg:'assets/surviving/bg_sava.png', floor:['#16262e','#101d24'], diff:1.5, coin:1.4, xp:1.25, boss:'assets/surviving/boss_som.png', bossName:'SAVA SOM', bias:['duh','vjestica','lovac','stranac'], unlock:{wins:1}, desc:'Mocvara, duhovi, teleporterke.'},
  pakao:   {size:[4200,3600], accent:'#ff6a2a',name:'PAKAO', bg:'assets/surviving/bg_pakao.png', floor:['#331414','#281010'], diff:1.8, coin:1.7, xp:1.4, boss:'assets/surviving/boss_davo.png', bossName:'KAFANSKI ĐAVO', bias:['krampus','drekavac','vampir_e','grobar'], unlock:{wins:2}, desc:'Vatra i eksploderi.'},
  svemir:  {size:[4400,3600], accent:'#b45eff',name:'SVEMIR', bg:'assets/surviving/bg_svemir.png', floor:['#141426','#0f0f1e'], diff:2.2, coin:2.2, xp:1.7, boss:'assets/surviving/boss_nepoznati.png', bossName:'NEPOZNATI', bias:['znanstvenik','kemicar','duh','zombi'], unlock:{wins:3}, desc:'Krajnji powerscaling test.'}
};
var DIFFS = {
  normal:{name:'NORMAL', hp:1, dmg:1, spd:1, count:1, coin:1, xp:1, unlock:null},
  hard:{name:'HARD 🔥', hp:1.7, dmg:1.45, spd:1.08, count:1.35, coin:1.6, xp:1.35, unlock:{time:600}},
  nightmare:{name:'NIGHTMARE ☠', hp:2.8, dmg:2.1, spd:1.16, count:1.8, coin:2.6, xp:1.9, unlock:{wins:1}}
};

/* ===== petovi (ljubimci): 1 prati Iveka, vlastita sposobnost + pasiv ===== */
var PETS = {
  macka: {name:'MAČAK MIJO', spr:'assets/surviving/pet_macka.png', role:'Lovacka macka',
    desc:'Grebe najblizeg (jak crit). Pasiv: +5% crit.', unlock:null, cd:1.5, dmg:15, range:200,
    synergy:['garfield','baba'], synText:'Garfich Mačak/Baba Mara: +25% pet damage, +regen'},
  tux:   {name:'TUX MAČKA', spr:'assets/surviving/pet_tux.png', role:'Gazdarica',
    desc:'Magnet puls skuplja gemove. Pasiv: +25% magnet, +10% novci.', unlock:{coins:120}, cd:6, dmg:8, range:260,
    synergy:['mafija','gazda'], synText:'Mafija/Gazda: +25% pet damage, +novci'},
  pas:   {name:'PAS REX', spr:'assets/surviving/pet_pas.png', role:'Cuvar kafane',
    desc:'Lavez: AoE knockback + stun. Pasiv: +10 max HP.', unlock:{kills:400}, cd:5, dmg:12, range:230,
    synergy:['konobar'], synText:'Konobar Zeljko: +25% pet damage, +20 HP'},
  sova:  {name:'SOVA MUDRA', spr:'assets/surviving/pet_sova.png', role:'Nocna straza',
    desc:'Zalet probija neprijatelje. Pasiv: +12% XP, skrinje na minimapi.', unlock:{time:600}, cd:2.6, dmg:16, range:460, leti:true,
    synergy:['bozicni'], synText:'Bozicni Ivek: +25% pet damage, +XP'},
  svinja:{name:'SVINJA PEPA', spr:'assets/surviving/pet_svinja.png', role:'Prasica srece',
    desc:'Rovi: iskopa novce/heal. Pasiv: +10% novci.', unlock:{coins:180}, cd:9, dmg:10, range:180,
    synergy:['filip'], synText:'Pasulj Filip: +25% pet damage, bolji loot'},
  kokos: {name:'KOKOŠ KATA', spr:'assets/surviving/pet_kokos.png', role:'Nosilja',
    desc:'Kljuca i snese jaje (heal pickup). Pasiv: +0.4 HP/s.', unlock:{kills:800}, cd:2.2, dmg:13, range:300,
    synergy:['filip','baba'], synText:'Filip/Baba Mara: +25% pet damage, veca jaja'},
  zmija: {name:'ZMIJA LJUTA', spr:'assets/surviving/pet_zmija.png', role:'Otrovnica',
    desc:'Otrovni ugriz: damage kroz vrijeme. Pasiv: +8% damage.', unlock:{time:900}, cd:2.4, dmg:11, range:280,
    synergy:['vampir'], synText:'Vampir: +25% pet damage, jaci otrov'},
  vuk:   {name:'VUK SIVI', spr:'assets/surviving/pet_vuk.png', role:'Alfa',
    desc:'Zavijanje: +damage/+brzina buff. Pasiv: +5% brzina.', unlock:{wins:1}, cd:11, dmg:14, range:240,
    synergy:['kralj'], synText:'Kralj: +25% pet damage, duzi buff'},
  papiga:{name:'PAPIGA PERO', spr:'assets/surviving/pet_papiga.png', role:'Podrazavatelj',
    desc:'Kopira tvoj dim (slabije). Pasiv: +10% sreca za kartu.', unlock:{coins:300}, cd:1.1, dmg:10, range:440, leti:true,
    synergy:['pivek'], synText:'Pivek: +25% pet damage, brzi dim'},
  koza:  {name:'KOZA ROGA', spr:'assets/surviving/pet_koza.png', role:'Rogata jurisnica',
    desc:'Jurisa glavom kroz hordu. Pasiv: -8% dash cooldown.', unlock:{wins:2}, cd:4.5, dmg:20, range:380,
    synergy:['boksac'], synText:'Ivek Boksac: +25% pet damage, jaci juris'}
};
if(!meta.sel)meta.sel={char:'ivek',map:'kafana',diff:'normal',pet:'macka'};
if(!meta.sel.pet)meta.sel.pet='macka';
if(!meta.sel.stand)meta.sel.stand='none';
function curStand(){ return meta.sel.stand&&meta.sel.stand!=='none'?STANDS[meta.sel.stand]:null; }
if(!meta.standsOwned)meta.standsOwned={};
if(meta.arrowsFound==null)meta.arrowsFound=0;
function standRarity(id){ var u=(STANDS[id]||{}).unlock||{};
  var score=(u.wins||0)*3+(u.kills||0)/1000+(u.coins||0)/700+(u.timeSec||0)/1800;
  if(score>=7)return{label:'👑 LEGENDARNI',w:6,color:'#ffd23e'};
  if(score>=4)return{label:'💜 EPIČKI',w:18,color:'#b45eff'};
  if(score>=2)return{label:'💙 RIJETKI',w:45,color:'#4fc3d8'};
  return{label:'🤍 OBIČNI',w:100,color:'#cfd3da'}; }
function rollStandArrow(chance,source){
  if(Math.random()>=chance)return false;
  meta.arrowsFound++; saveMeta();
  var pool=Object.keys(STANDS).filter(function(id){return !meta.standsOwned[id];});
  if(!pool.length){ meta.coins+=500; saveMeta();
    if(typeof banner==='function')banner('🏹 STAND ARROW! Svi standovi već tvoji → +500 🪙'); return true; }
  var tot=0; pool.forEach(function(id){tot+=standRarity(id).w;});
  var r=Math.random()*tot,pickId=pool[0];
  for(var i=0;i<pool.length;i++){ r-=standRarity(pool[i]).w; if(r<=0){pickId=pool[i];break;} }
  meta.standsOwned[pickId]=Date.now(); meta.sel.stand=pickId; saveMeta();
  if(typeof dexAdd==='function')dexAdd('stands',pickId);
  showStandAwakening(pickId,source);
  if(S&&S.p&&!S.over){ S.stand={id:pickId,x:S.p.x+64,y:S.p.y-10,face:1,cd:2.5,walkT:0,attT:0,abilT:0,moving:false,summonT:0.95}; }
  return true;
}
function showStandAwakening(id,source){ var st=STANDS[id],rar=standRarity(id);
  try{
    var old=document.getElementById('standAwake'); if(old)old.remove();
    var d=document.createElement('div'); d.id='standAwake';
    d.setAttribute('style','position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,rgba(60,25,95,.88),rgba(5,3,10,.98) 70%);font-family:inherit;text-align:center');
    d.innerHTML='<style>@keyframes saArrow{0%{transform:translate(-46vw,-30vh) rotate(38deg) scale(.6);opacity:0}55%{opacity:1}72%{transform:translate(0,0) rotate(38deg) scale(1.15)}100%{transform:translate(6px,6px) rotate(38deg) scale(1);opacity:.9}}'
      +'@keyframes saStand{0%{transform:scale(.4) translateY(30px);opacity:0;filter:brightness(4)}45%{transform:scale(1.18) translateY(-8px);opacity:1}62%{transform:scale(1.12)}100%{transform:scale(1) translateY(0);filter:brightness(1)}}'
      +'@keyframes saFlash{0%,58%{opacity:0}64%{opacity:.95}100%{opacity:0}}</style>'
      +'<div style="position:absolute;inset:0;background:#fff;pointer-events:none;animation:saFlash 1.6s ease-out both"></div>'
      +'<div><div style="font-size:64px;animation:saArrow .85s cubic-bezier(.2,1.4,.4,1) both">🏹</div>'
      +'<img src="'+st.icon+'" alt="" style="width:150px;height:150px;image-rendering:pixelated;animation:saStand 1.5s .55s cubic-bezier(.2,1.6,.4,1) both;filter:drop-shadow(0 0 26px '+rar.color+')">'
      +'<div style="color:'+rar.color+';letter-spacing:3px;font-weight:700">'+rar.label+' STAND PROBUĐEN</div>'
      +'<div style="color:#ffe97a;font-size:34px;font-weight:900;text-shadow:0 3px 0 #000">'+st.name+'</div>'
      +'<div style="color:#fff;max-width:82vw;margin:6px auto">'+st.ability+' — '+st.desc+'</div>'
      +'<div style="color:#cfd3da;font-size:13px">🏹 Stand Arrow ('+(source||'drop')+') · trajno tvoj · novi arrow = novi stand</div>'
      +'<button id="saOk" type="button" style="margin-top:14px;font-size:18px;padding:10px 34px;border-radius:12px;border:2px solid #d4af37;background:#2a1420;color:#ffe97a;cursor:pointer">👤 IDEMO!</button></div>';
    document.body.appendChild(d);
    /* pauza iza modala; resume samo ako smo mi pauzirali i nema drugog panela */
    var _saPaused=false;
    if(S&&!S.over&&!S.paused){ S.paused=true; _saPaused=true; }
    var _saClose=function(){ if(!d.parentNode)return; d.remove();
      if(_saPaused&&S&&!S.over&&!S.chestOpen&&!(S.pendingLevels>0)){ S.paused=false; startLoop(); } };
    document.getElementById('saOk').onclick=_saClose;
    setTimeout(_saClose,9000);
  }catch(e){}
  if(typeof banner==='function'&&S)banner('🏹 STAND ARROW → '+st.name+'!');
}
window.SmorStandArrow={roll:rollStandArrow,rarity:standRarity,owned:function(){return meta.standsOwned;}};
if(!meta.unlocked)meta.unlocked={};
if(!meta.totalKills)meta.totalKills=0;
if(!meta.lifetimeCoins)meta.lifetimeCoins=0;
if(!meta.highestFloor)meta.highestFloor=1;
function unlockMet(u){
  if(!u)return true;
  if(u.coins)return meta.lifetimeCoins>=u.coins||meta.coins>=u.coins;
  if(u.kills)return (meta.totalKills||0)>=u.kills||best.kills>=u.kills;
  if(u.time)return best.time>=u.time;
  if(u.wins)return best.wins>=u.wins;
  if(u.floor)return (best.floor||1)>=u.floor;
  if(u.finalEnd)return !!meta.unlocked['char:gazda'];
  return true;
}
function unlockText(u){
  if(!u)return 'Otkljucano';
  if(u.coins)return '🔒 '+u.coins+' 🪙 ukupno ili kupi';
  if(u.kills)return '🔒 '+u.kills+' killova ukupno';
  if(u.time)return '🔒 prezivi '+fmtTime(u.time);
  if(u.wins)return '🔒 '+u.wins+' pobjeda';
  if(u.floor)return '🔒 dosegni Floor '+u.floor;
  if(u.finalEnd)return '🔒 Završi run nakon final bossa (wave 50)';
  if(u.arrow)return '🔒 🏹 Stand Arrow drop';
  return '🔒';
}
function isUnlocked(kind,id,obj){ if(kind==='stand')return id==='none'||!!(meta.standsOwned&&meta.standsOwned[id]); return !obj.unlock||meta.unlocked[kind+':'+id]||unlockMet(obj.unlock); }
function curChar(){ return CHARACTERS[meta.sel.char]||CHARACTERS.ivek; }
var MAP_ORDER=['kafana','bozic','kuhinja','sava','pakao','svemir'];
function curMap(){ return (S&&S.map&&MAPS[S.map])?MAPS[S.map]:(MAPS[meta.sel.map]||MAPS.kafana); }
function selMap(){ return MAPS[meta.sel.map]||MAPS.kafana; }
/* floor skaliranje: sljedeci floor = sljedeca mapa, neprijatelji kao da je run vec duboko odmakao */
function floorMults(f){ f=f||(S?S.floor:1); return {hp:Math.pow(1.35,f-1),dmg:Math.pow(1.25,f-1),
  count:Math.pow(1.18,f-1),coin:Math.pow(1.6,f-1),xp:Math.pow(1.3,f-1)}; }
function effTime(){ return S?S.floorTime+(S.floor-1)*1000:0; } /* efektivno vrijeme za tezinu */
function nextMapId(id){ var i=MAP_ORDER.indexOf(id); return MAP_ORDER[(i+1)%MAP_ORDER.length]; }
function curDiff(){ return DIFFS[meta.sel.diff]||DIFFS.normal; }
function curPet(){ return meta.sel.pet&&meta.sel.pet!=='none'?PETS[meta.sel.pet]:null; }
var ENEMY_TYPES = {
  drekavac:{spr:'assets/sprites/v31/e_drekavac.png', name:'Drekavac', hp:18, dmg:8,  spd:78,  r:16, xp:1, kind:'chase'},
  zohar:   {spr:'assets/sprites/v31/e_zohar.png',    name:'Zohar',    hp:9,  dmg:6,  spd:128, r:12, xp:1, kind:'fast', from:35},
  krampus: {spr:'assets/sprites/v31/e_krampus.png',  name:'Krampus',  hp:85, dmg:16, spd:56,  r:24, xp:4, kind:'tank', from:75},
  kuga:    {spr:'assets/sprites/v31/e_kuga.png',     name:'Kuga',     hp:26, dmg:10, spd:64,  r:16, xp:3, kind:'spitter', from:110},
  lubenica:{spr:'assets/sprites/v31/e_lubenica.png', name:'Lubenica', hp:34, dmg:10, spd:72,  r:19, xp:2, kind:'splitter', from:150},
  sob:     {spr:'assets/christmas/enemies/e_sob.png',name:'Ljuti sob',hp:40, dmg:14, spd:84,  r:18, xp:3, kind:'charger', from:200},
  vjestica:{spr:'assets/sprites/v31/e_vjestica.png', name:'Vještica', hp:44, dmg:13, spd:92,  r:17, xp:4, kind:'zigzag', from:270},
  zombi:   {spr:'assets/surviving/h_zombi.png', name:'Zombi', hp:30, dmg:10, spd:62, r:17, xp:2, kind:'chase', from:20, frames:3},
  pijani:  {spr:'assets/surviving/h_pijani.png', name:'Pijani', hp:24, dmg:9, spd:76, r:16, xp:2, kind:'zigzag', from:45, frames:3},
  lopov:   {spr:'assets/surviving/h_lopov.png', name:'Lopov', hp:20, dmg:11, spd:138, r:15, xp:3, kind:'fast', from:70, frames:3},
  grobar:  {spr:'assets/surviving/h_grobar.png', name:'Grobar', hp:70, dmg:15, spd:58, r:20, xp:5, kind:'tank', from:100, frames:3},
  strazar: {spr:'assets/surviving/h_strazar.png', name:'Stražar', hp:55, dmg:13, spd:74, r:18, xp:4, kind:'shielded', from:130, frames:3},
  izbacivac:{spr:'assets/surviving/h_izbacivac.png', name:'Izbacivač', hp:95, dmg:18, spd:66, r:22, xp:6, kind:'charger', from:160, frames:3},
  kockar:  {spr:'assets/surviving/h_kockar.png', name:'Kockar', hp:34, dmg:12, spd:88, r:16, xp:5, kind:'spitter', from:180, frames:3},
  konobar_e:{spr:'assets/surviving/h_konobar.png', name:'Ludi konobar', hp:40, dmg:12, spd:96, r:17, xp:4, kind:'charger', from:200, frames:3},
  duh:     {spr:'assets/surviving/h_duh.png', name:'Duh', hp:36, dmg:14, spd:84, r:16, xp:6, kind:'teleporter', from:230, frames:3},
  farmer:  {spr:'assets/surviving/h_farmer.png', name:'Farmer', hp:48, dmg:12, spd:72, r:18, xp:4, kind:'splitter', from:240, frames:3},
  seljak:  {spr:'assets/surviving/h_seljak.png', name:'Seljak', hp:42, dmg:11, spd:80, r:17, xp:4, kind:'chase', from:260, frames:3},
  vojnik:  {spr:'assets/surviving/h_vojnik.png', name:'Vojnik', hp:66, dmg:16, spd:78, r:18, xp:6, kind:'spitter', from:300, frames:3},
  miner:   {spr:'assets/surviving/h_miner.png', name:'Miner', hp:52, dmg:20, spd:82, r:17, xp:7, kind:'exploder', from:330, frames:3},
  doktor:  {spr:'assets/surviving/h_doktor.png', name:'Doktor', hp:58, dmg:10, spd:76, r:17, xp:9, kind:'healer', from:360, frames:3},
  svecenik:{spr:'assets/surviving/h_svecenik.png', name:'Svećenik', hp:62, dmg:13, spd:72, r:17, xp:9, kind:'summoner', from:400, frames:3},
  lovac:   {spr:'assets/surviving/h_lovac.png', name:'Lovac', hp:56, dmg:17, spd:104, r:17, xp:8, kind:'fast', from:430, frames:3},
  vampir_e:{spr:'assets/surviving/h_vampir.png', name:'Vampir', hp:78, dmg:19, spd:112, r:18, xp:10, kind:'teleporter', from:470, frames:3},
  znanstvenik:{spr:'assets/surviving/h_znanstvenik.png', name:'Znanstvenik', hp:64, dmg:16, spd:80, r:17, xp:10, kind:'summoner', from:510, frames:3},
  kemicar: {spr:'assets/surviving/h_kemicar.png', name:'Kemičar', hp:60, dmg:22, spd:86, r:17, xp:10, kind:'exploder', from:550, frames:3},
  stranac: {spr:'assets/surviving/h_stranac.png', name:'Stranac', hp:72, dmg:18, spd:98, r:17, xp:11, kind:'burrower', from:590, frames:3},
  zatvorenik:{spr:'assets/surviving/h_zatvorenik.png', name:'Zatvorenik', hp:110, dmg:20, spd:70, r:21, xp:12, kind:'tank', from:630, frames:3},
  bajker:  {spr:'assets/surviving/h_bajker.png', name:'Bajker', hp:84, dmg:21, spd:126, r:19, xp:12, kind:'charger', from:670, frames:3},
  kauboj:  {spr:'assets/surviving/h_kauboj.png', name:'Kauboj', hp:76, dmg:20, spd:94, r:17, xp:13, kind:'spitter', from:710, frames:3},
  vitez:   {spr:'assets/surviving/h_vitez.png', name:'Vitez', hp:170, dmg:24, spd:64, r:23, xp:18, kind:'shielded', from:780, frames:3},
  vatrogasac:{spr:'assets/surviving/h_vatrogasac.png', name:'Vatrogasac', hp:120, dmg:18, spd:84, r:20, xp:15, kind:'healer', from:840, frames:3},
  snjegolovac:{spr:'assets/surviving/h_snjegolovac.png', name:'Snjegolovac', hp:90, dmg:19, spd:88, r:19, xp:13, kind:'charger', from:500, frames:3},
  mehanicar:{spr:'assets/surviving/h_mehanicar.png', name:'Mehaničar', hp:88, dmg:17, spd:82, r:18, xp:12, kind:'summoner', from:620, frames:3},
  trgovac: {spr:'assets/surviving/h_trgovac.png', name:'Trgovac', hp:68, dmg:14, spd:90, r:17, xp:16, kind:'fast', from:460, frames:3},
  poslovni:{spr:'assets/surviving/h_poslovni.png', name:'Poslovni', hp:96, dmg:18, spd:86, r:18, xp:16, kind:'shielded', from:760, frames:3},
  svirac:  {spr:'assets/surviving/h_svirac.png', name:'Svirac', hp:70, dmg:15, spd:92, r:17, xp:14, kind:'zigzag', from:680, frames:3},
  segrt:   {spr:'assets/surviving/h_segrt.png', name:'Šegrt', hp:26, dmg:12, spd:118, r:15, xp:4, kind:'skok', from:140, frames:3},
  nogometas:{spr:'assets/surviving/h_nogometas.png', name:'Nogometaš', hp:48, dmg:15, spd:88, r:17, xp:7, kind:'kicker', from:300, frames:3},
  mafijas: {spr:'assets/surviving/h_mafijas.png', name:'Mafijaš', hp:58, dmg:18, spd:82, r:18, xp:9, kind:'sniper', from:380, frames:3},
  kafanski:{spr:'assets/surviving/h_kafanski.png', name:'Kafanski gost', hp:64, dmg:16, spd:70, r:19, xp:8, kind:'burp', from:460, frames:3}
};
var MINI_BOSSES = [
  {spr:'assets/surviving/boss_zmaj.png', name:'ZMAJ IZ KAFANE'},
  {spr:'assets/surviving/boss_deda.png', name:'MRAČNI DEDA MRAZ'},
  {spr:'assets/surviving/boss_mesar.png', name:'SMRZNUTI MESAR'},
  {spr:'assets/surviving/boss_som.png', name:'SAVA SOM'},
  {spr:'assets/surviving/boss_davo.png', name:'KAFANSKI ĐAVO'},
  {spr:'assets/surviving/boss_nepoznati.png', name:'NEPOZNATI'},
  {spr:'assets/surviving/boss_gazdatame.png', name:'GAZDA TAME'},
  {spr:'assets/surviving/boss_cuvac.png', name:'LJUBIČASTI ČUVAR'}
];
/* bossovi s animacijom: hod 0-3, zamah 4-5, napad 6-7, pad 8-10; drugi red = 3. faza. napad = kljuc u NAPAD */
var BOSS_LIST={};
[['zmaj','vatra'],['deda','pokloni'],['mesar','satara'],['som','val'],['davo','trozub'],['nepoznati','rupa']].forEach(function(b){
  BOSS_LIST['assets/surviving/boss_'+b[0]+'.png']={src:'assets/surviving/boss_'+b[0]+'_list.png',w:128,h:108,tlo:4,s:1.95,napad:b[1]}; });
var VATRA_KUT=0.34;
function vatraDomet(e){ return e.phase===3?430:370; }
function valRed(e){ var o=[]; for(var i=-6;i<=6;i++)if(Math.abs(i-e.rupaI)>1)o.push(i*48); return o; }
function pustiVal(e){ var c=Math.cos(e.fa), s=Math.sin(e.fa);
  valRed(e).forEach(function(o){ pushEproj({kind:'val',x:e.x+c*50-s*o,y:e.y+s*50+c*o,vx:c*330,vy:s*330,dmg:e.dmg*0.75,r:19,t:2.3}); }); }
function kutoviSatare(e){ return e.phase===3?[-0.42,0,0.42]:[0]; }
/* Posebni napadi finalnih bossova. t = [zamah, zamah u 3. fazi, napad, napad u 3. fazi]. Zamah uvijek pokazuje sto dolazi. */
var NAPAD={
  vatra:{t:[1.05,0.85,1.35,1.7],z1:'pije',z2:'vatra',
    traje:function(e,dt,d,da,ph){ e.fa+=clamp(da,-1,1)*(ph===3?0.8:0.5)*dt;
      var R=vatraDomet(e), lij=Math.cos(e.fa)<0?-1:1, mx=e.x+lij*84, my=e.y-112;
      for(var i=0;i<2&&S.parts.length<CAPS.parts-40;i++){ var fa=e.fa+rnd(-VATRA_KUT,VATRA_KUT)*0.9, fd=rnd(0.55,1)*R, ft=rnd(0.4,0.6);
        S.parts.push({x:mx,y:my,vx:(e.x+Math.cos(fa)*fd-mx)/ft,vy:(e.y+Math.sin(fa)*fd-my)/ft,t:ft,t0:ft,vatra:rnd(70,120)}); }
      if(Math.abs(da)<VATRA_KUT+0.04&&d<R)hurtPlayer(e.dmg*0.45); }},
  pokloni:{t:[0.8,0.6,1.1,1.1],z1:'zvono',z2:'juris',
    kreni:function(e,ph){ for(var i=0;i<[5,6,8][ph-1];i++){ var a=rnd(0,6.28), r=i?rnd(110,270):0;
      S.rings.push({x:S.p.x+Math.cos(a)*r,y:S.p.y+Math.sin(a)*r,r:92,t:0.95+i*0.13,dmg:e.dmg*0.7,poklon:i%3}); } }},
  satara:{t:[0.95,0.75,1.6,1.6],z1:'juris',z2:'papuca',
    kreni:function(e){ kutoviSatare(e).forEach(function(k){ var a=e.fa+k;
      pushEproj({kind:'satara',vrati:e,x:e.x+Math.cos(a)*40,y:e.y-20+Math.sin(a)*40,vx:Math.cos(a)*640,vy:Math.sin(a)*640,dmg:e.dmg*0.8,r:30,t:1.7}); }); }},
  val:{t:[1.05,0.85,0.9,1.5],z1:'pije',z2:'val',
    cilj:function(e){ e.rupaI=pick([-3,-2,2,3]); }, kreni:function(e){ e.drugi=false; pustiVal(e); },
    traje:function(e,dt,d,da,ph){ if(ph===3&&!e.drugi&&e.stateT<0.7){ e.drugi=true; e.rupaI=0; sfxAt('val',e.x,e.y); pustiVal(e); } }},
  trozub:{t:[0.8,0.6,1.1,1.1],z1:'juris',z2:'vatra',
    kreni:function(e,ph){ for(var k=ph===3?-2:-1;k<=(ph===3?2:1);k++)for(var i=1;i<=6;i++){ var a=e.fa+k*0.42;
      S.rings.push({x:e.x+Math.cos(a)*i*98,y:e.y+Math.sin(a)*i*98,r:54,t:0.4+i*0.13,dmg:e.dmg*0.75,plamen:true}); } }},
  rupa:{t:[1.05,0.85,2.1,2.8],z1:'arkana',z2:'bossdolje',
    cilj:function(e){ e.rx=S.p.x; e.ry=S.p.y; },
    traje:function(e,dt,d,da,ph){ var p=S.p, dx=e.rx-p.x, dy=e.ry-p.y, r=Math.sqrt(dx*dx+dy*dy)||1;
      if(r<430&&p.dashT<=0){ var v=Math.min(r,(ph===3?150:120)*dt); p.x+=dx/r*v; p.y+=dy/r*v; }
      if(r<72)hurtPlayer(e.dmg*0.6); }}
};
/* Boss zamahne ('pije'), pa napadne ('bljuje'). Dok to radi, stoji. Vraca true ako je zauzet. */
function bossNapad(e,dt,d){
  var p=S.p, ph=e.phase||1, tri=ph===3?1:0, a=Math.atan2(p.y-e.y,p.x-e.x), n=NAPAD[BOSS_LIST[e.spr].napad];
  if(e.fireT==null)e.fireT=5;
  if(e.state==='chase'){ e.fireT-=dt; if(e.fireT>0||d>480)return false;
    e.state='pije'; e.stateT=n.t[tri]; e.fa=a; if(n.cilj)n.cilj(e); sfxAt(n.z1,e.x,e.y); return true; }
  if(e.state!=='pije'&&e.state!=='bljuje')return false;
  e.stateT-=dt; e.shootT=Math.max(e.shootT,0.5); e.slamT=Math.max(e.slamT,0.5);
  if(e.state==='pije'){ if(e.stateT>0.35)e.fa=a;
    if(e.stateT<=0){ e.state='bljuje'; e.stateT=e.napT=n.t[2+tri]; sfxAt(n.z2,e.x,e.y); if(n.kreni)n.kreni(e,ph); } return true; }
  if(n.traje)n.traje(e,dt,d,Math.atan2(Math.sin(a-e.fa),Math.cos(a-e.fa)),ph);
  if(e.stateT<=0){ e.state='chase'; e.fireT=[8,7,5.5][ph-1]; e.chargeT=Math.max(e.chargeT,1.2); }
  return true;
}
var PHASES = [
  {t:0,   name:'MIRNA KAFANA'}, {t:90,  name:'GUŽVA'}, {t:180, name:'TUČA'},
  {t:270, name:'KAOS'}, {t:360, name:'APOKALIPSA'}, {t:480, name:'PAKAO'},
  {t:600, name:'DUBLJI PAKAO'}, {t:690, name:'SMRT'}, {t:735, name:'KRAJ SVIJETA'}
];
function AW(){ return curMap().size?curMap().size[0]:4200; }
function AH(){ return curMap().size?curMap().size[1]:3200; }
var ARENA = 4200; /* legacy, ne koristi se za granice */

var root=null, cv=null, ctx=null, raf=0, lastT=0, openFlag=false;
var keys={}, joy={active:false,id:null,ox:0,oy:0,dx:0,dy:0};
var S=null; /* state runa */
var best={time:0,kills:0,level:0,wins:0,floor:1,floorWins:{},wave:1};
try{ var b=JSON.parse(localStorage.getItem(BEST_KEY)||'null'); if(b)best=b; }catch(e){}
if(!best.floor)best.floor=1; if(!best.floorWins)best.floorWins={}; if(!best.wins)best.wins=0; if(!best.wave)best.wave=1;

function saveBest(){
  if(S.time>best.time)best.time=Math.floor(S.time);
  if(S.kills>best.kills)best.kills=S.kills;
  if(S.level>best.level)best.level=S.level;
  if(S.floor>best.floor)best.floor=S.floor;
  if(S.wave&&S.wave>best.wave)best.wave=S.wave;
  try{ localStorage.setItem(BEST_KEY,JSON.stringify(best)); }catch(e){}
}
function phaseName(t){ var n=PHASES[0].name; PHASES.forEach(function(p){ if(t>=p.t)n=p.name; }); return n; }
/* HP krivulja: ista do 10:00, zatim eksponencijalno strmija da build ne pregazi hordu */
function diffScale(t){ if(t==null)t=effTime(); /* sim: kasna krivulja -15% (85.6x -> 72.6x na 25:00), rana gotovo ista */
  return (1 + t/60*0.32 + Math.pow(t/300,2)*0.82) * Math.exp(Math.max(0,t-600)/1000)
    * curMap().diff * curDiff().hp * floorMults().hp * mut().hp; }
function playerPowerScale(){ if(!S)return 1;
  var wlv=0; Object.keys(S.weapons).forEach(function(k){ wlv+=S.weapons[k]; });
  return 1 + S.level*0.035 + Object.keys(S.evolved).length*0.45
    + Object.keys(S.arcanas).length*0.08 + wlv*0.012 + (S.pet?S.pet.lv*0.01:0); }
function bossHp(base){ return base*(1+S.floorTime/300)*Math.pow(curMap().diff,0.7)
  *floorMults().hp*playerPowerScale(); }
function enemyArmor(e){ var a=Math.max(0,effTime()-900)/1800+(S.floor-1)*0.12
  +(e.boss?0.15:0)+(e.elite?0.08:0)+(e.final?0.25:0); return Math.min(a,0.8); } /* cap: floor3+ inace dijeli damage s 10 */


/* ===== mape: zone, namjestaj, opasnosti (logicne, vece) ===== */
function seededRand(seed){ var t=seed>>>0; return function(){ t+=0x6D2B79F5; var r=Math.imul(t^t>>>15,1|t);
  r^=r+Math.imul(r^r>>>7,61|r); return ((r^r>>>14)>>>0)/4294967296; }; }
function buildLayout(mapId){
  var W=AW(),H=AH(),R=seededRand(mapId.length*7919+W+H);
  var L={zones:[],solids:[],hazards:[],slows:[],decor:[],lights:[],label:''};
  function zone(x,y,w,h,type,label){ L.zones.push({x:x*W,y:y*H,w:w*W,h:h*H,type:type,label:label||''}); }
  function solid(x,y,r,spr,w,h,kind){ L.solids.push({x:x*W,y:y*H,r:r,spr:spr||'',w:w||r*2.4,h:h||r*2.4,kind:kind||'prop'}); }
  function sire(x,y,r,o){ [-o,o].forEach(function(k){ solid(x+k,y,r,'',1,1,'nista'); }); } /* nevidljivi krugovi prate sirinu slike */
  function light(x,y,color,r){ L.lights.push({x:x*W,y:y*H,color:color,r:r||260}); }
  var i,j;
  if(mapId==='kafana'){
    L.label='Šank gore · stolovi sa strane · bina dolje';
    zone(.30,.30,.40,.42,'rug','PLESNI POD'); zone(.06,.06,.88,.16,'bar','ŠANK');
    zone(.04,.30,.20,.46,'tables','STOLOVI'); zone(.76,.30,.20,.46,'tables','STOLOVI');
    zone(.32,.82,.36,.13,'stage','BINA'); zone(.42,.72,.16,.10,'path','');
    for(i=0;i<7;i++)solid(.14+i*.12,.155,46,'assets/design/rooms/prop_bottle_shelf.png',150,80,'counter');
    for(i=0;i<7;i++)[-.013,.013].forEach(function(o){ solid(.14+i*.12+o,.155,42,'',1,1,'nista'); }); /* sirina pulta */
    [-.026,.026].forEach(function(o){ solid(.50+o,.875,50,'',1,1,'nista'); });
    for(i=0;i<3;i++)for(j=0;j<4;j++){ solid(.095+i*.055,.36+j*.105,42,'',96,96,'table');
      solid(.815+i*.055,.36+j*.105,42,'',96,96,'table'); }
    solid(.50,.875,54,'assets/surviving/b_kafana_3.png',300,150,'stage');
    [.08,.92].forEach(function(x){[.26,.80].forEach(function(y){
      solid(x,y,34,'assets/design/rooms/prop_barrel.png',76,86,'barrel'); light(x,y,'255,170,80',300); });});
    for(i=0;i<5;i++)light(.2+i*.15,.5,'255,180,90',320);
  } else if(mapId==='bozic'){
    L.label='Kafana gore · trg u sredini · ledeno jezero dolje desno';
    zone(.28,.05,.44,.20,'building','KAFANA'); zone(.22,.34,.56,.36,'plaza','TRG');
    zone(.465,.25,.07,.62,'path',''); zone(.08,.74,.34,.18,'snowfield','');
    zone(.60,.72,.32,.20,'ice','LEDENO JEZERO');
    solid(.50,.14,95,'assets/surviving/b_kafana_3.png',560,300,'building');
    sire(.50,.14,80,.028);
    for(i=0;i<26;i++){ var tx=.05+R()*.9, ty=.28+R()*.66;
      if(tx>.4&&tx<.6)continue; if(tx>.58&&ty>.7)continue;
      solid(tx,ty,30,'',86,150,'pine'); }
    for(i=0;i<6;i++)solid(.16+i*.14,.31,22,'',54,54,'gift');
    for(i=0;i<7;i++)light(.14+i*.12,.30,'255,210,120',280);
    L.slows.push({x:.76*W,y:.82*H,r:.15*W,f:0.55,type:'ice'});
  } else if(mapId==='kuhinja'){
    L.label='Štednjaci gore · radni stolovi u sredini · smočnica desno';
    zone(.05,.05,.62,.17,'counters','ŠTEDNJACI'); zone(.72,.05,.23,.55,'pantry','SMOČNICA');
    zone(.08,.34,.56,.40,'prep','PRIPREMA'); zone(.08,.82,.84,.12,'path','POSLUŽIVANJE');
    for(i=0;i<5;i++){ solid(.13+i*.12,.13,48,'',150,110,'stove');
      L.hazards.push({x:(.13+i*.12)*W,y:.205*H,r:52,type:'hot',dps:7}); light(.13+i*.12,.13,'255,130,60',240); }
    for(i=0;i<3;i++)for(j=0;j<3;j++){ solid(.17+i*.19,.42+j*.14,46,'',210,92,'prep-table'); sire(.17+i*.19,.42+j*.14,42,.017); }
    for(i=0;i<4;i++){ solid(.80,.14+i*.12,40,'assets/design/rooms/prop_fridge.png',96,128,'shelf');
      solid(.90,.14+i*.12,36,'assets/design/rooms/prop_crate.png',84,84,'crate'); }
    for(i=0;i<6;i++)solid(.12+i*.15,.88,30,'assets/design/rooms/prop_barrel.png',70,80,'barrel');
  } else if(mapId==='sava'){
    L.label='Sava teče sredinom · most u sredini · obale gore i dolje';
    zone(0,.40,1,.20,'river','RIJEKA SAVA'); zone(.4775,.34,.045,.32,'bridge','MOST');
    zone(0,.335,1,.065,'bank',''); zone(0,.60,1,.065,'bank','');
    zone(.06,.06,.34,.22,'meadow','LIVADA'); zone(.62,.06,.32,.22,'forest','ŠUMA');
    zone(.08,.72,.36,.20,'village','SELO'); zone(.64,.72,.30,.20,'meadow','POLJE');
    L.slows.push({x:.2325*W,y:.50*H,w:.465*W,h:.20*H,f:0.42,type:'water'});
    L.slows.push({x:.7675*W,y:.50*H,w:.465*W,h:.20*H,f:0.42,type:'water'});
    for(i=0;i<30;i++){ var fx=.04+R()*.92, fy=R()<.5?.06+R()*.24:.70+R()*.24;
      if(fx>.43&&fx<.57)continue; solid(fx,fy,30,'',88,150,'tree'); }
    for(i=0;i<10;i++)solid(.08+i*.09,.355,20,'',52,52,'rock');
    for(i=0;i<10;i++)solid(.08+i*.09,.645,20,'',52,52,'rock');
    solid(.20,.80,60,'assets/surviving/b_farma_3.png',260,190,'building');
    solid(.82,.16,60,'assets/surviving/b_farma_2.png',260,190,'building');
    sire(.20,.80,60,.026); sire(.82,.16,60,.026);
    light(.50,.50,'160,220,255',360);
  } else if(mapId==='pakao'){
    L.label='Lava bazeni · obsidijanske staze · vrata gore';
    zone(.40,0,.20,1,'path',''); zone(0,.42,1,.16,'path','');
    zone(.36,.04,.28,.16,'gate','VRATA PAKLA'); zone(.36,.80,.28,.15,'altar','ŽRTVENIK');
    [[.18,.22,210],[.82,.22,240],[.18,.78,240],[.82,.78,210],[.50,.61,150]].forEach(function(z){
      L.hazards.push({x:z[0]*W,y:z[1]*H,r:z[2],type:'lava',dps:13});
      light(z[0],z[1],'255,90,30',z[2]*2.2); });
    for(i=0;i<22;i++){ var px=.05+R()*.9, py=.05+R()*.9;
      if(Math.abs(px-.5)<.13||Math.abs(py-.5)<.11)continue;
      solid(px,py,34,'',84,150,'pillar'); }
    solid(.50,.115,70,'assets/surviving/b_groblje_3.png',340,220,'building');
    solid(.50,.875,54,'',220,110,'altar');
    sire(.50,.115,66,.03); sire(.50,.875,48,.017);
  } else { /* svemir */
    L.label='Platforme u praznini · asteroidi · kristali';
    zone(.34,.34,.32,.32,'platform','GLAVNA PLATFORMA');
    zone(.05,.08,.26,.24,'platform',''); zone(.69,.08,.26,.24,'platform','');
    zone(.05,.68,.26,.24,'platform',''); zone(.69,.68,.26,.24,'platform','');
    zone(.44,.20,.12,.60,'path',''); zone(.20,.44,.60,.12,'path','');
    for(i=0;i<26;i++){ var ax=.04+R()*.92, ay=.04+R()*.92;
      if(Math.abs(ax-.5)<.18&&Math.abs(ay-.5)<.18)continue;
      solid(ax,ay,34,'',96,96,'asteroid'); }
    for(i=0;i<8;i++){ var cx=.12+R()*.76, cy=.12+R()*.76;
      solid(cx,cy,24,'',54,110,'crystal'); light(cx,cy,'180,110,255',300); }
    light(.5,.5,'140,170,255',520);
  }
  for(i=0;i<420;i++)L.decor.push({x:R()*W,y:R()*H,r:1+R()*3.2,a:.12+R()*.4,seed:R()*9});
  return L;
}
function zoneSlow(x,y){
  if(!S||!S.layout)return 1;
  var f=1;
  S.layout.slows.forEach(function(z){
    var inside=z.w? (Math.abs(x-z.x)<z.w/2&&Math.abs(y-z.y)<z.h/2)
                   : d2(x,y,z.x,z.y)<z.r*z.r;
    if(inside)f=Math.min(f,z.f);
  });
  return f;
}
function resolveSolids(ent,rad){
  if(!S||!S.layout)return;
  S.layout.solids.forEach(function(sol){
    var dx=ent.x-sol.x, dy=ent.y-sol.y, rr=sol.r+rad;
    if(dx>rr||dx<-rr||dy>rr||dy<-rr)return; /* early-out bez sqrt */
    var d=Math.sqrt(dx*dx+dy*dy);
    if(d<rr&&d>0.01){ ent.x=sol.x+dx/d*rr; ent.y=sol.y+dy/d*rr; }
    else if(d<=0.01){ ent.x=sol.x+rr; }
  });
  ent.x=clamp(ent.x,34,AW()-34); ent.y=clamp(ent.y,34,AH()-34);
}
function pointBlocked(x,y,pad){
  if(!S||!S.layout)return false;
  pad=pad||30;
  for(var i=0;i<S.layout.solids.length;i++){ var sol=S.layout.solids[i], rr=sol.r+pad;
    if(Math.abs(x-sol.x)<rr&&Math.abs(y-sol.y)<rr&&d2(x,y,sol.x,sol.y)<rr*rr)return true; }
  for(var j=0;j<S.layout.hazards.length;j++){ var hz=S.layout.hazards[j], hr=hz.r+pad;
    if(Math.abs(x-hz.x)<hr&&Math.abs(y-hz.y)<hr&&d2(x,y,hz.x,hz.y)<hr*hr)return true; }
  return zoneSlow(x,y)<0.6;
}
function freePoint(x,y){
  for(var i=0;i<24&&pointBlocked(x,y,36);i++){ x+=rnd(-180,180); y+=rnd(-180,180);
    x=clamp(x,90,AW()-90); y=clamp(y,90,AH()-90); }
  return {x:x,y:y};
}
/* BFS flow-field (r/roguelikedev: BFS je dovoljan, A* ne treba): grid od igraca,
   neprijatelji prate gradijent kad im solid blokira direktnu liniju. */
var FLOW={cell:140,gw:0,gh:0,dist:null,t:0};
function flowRecompute(){
  var cell=FLOW.cell; FLOW.gw=Math.ceil(AW()/cell); FLOW.gh=Math.ceil(AH()/cell);
  var dist=new Int32Array(FLOW.gw*FLOW.gh).fill(-1), q=[];
  var sx=clamp(Math.floor(S.p.x/cell),0,FLOW.gw-1), sy=clamp(Math.floor(S.p.y/cell),0,FLOW.gh-1);
  dist[sy*FLOW.gw+sx]=0; q.push(sx,sy);
  for(var qi=0;qi<q.length;qi+=2){ var cx=q[qi],cy=q[qi+1],cd=dist[cy*FLOW.gw+cx];
    var nb=[[cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]];
    for(var ni=0;ni<4;ni++){ var nx=nb[ni][0],ny=nb[ni][1];
      if(nx<0||ny<0||nx>=FLOW.gw||ny>=FLOW.gh)continue;
      var idx=ny*FLOW.gw+nx; if(dist[idx]>=0)continue;
      if(pointBlocked(nx*cell+cell/2,ny*cell+cell/2,10)&&!(nx===sx&&ny===sy))continue;
      dist[idx]=cd+1; q.push(nx,ny); } }
  FLOW.dist=dist;
}
function flowDir(e){
  if(!FLOW.dist)return null; var cell=FLOW.cell;
  var cx=clamp(Math.floor(e.x/cell),0,FLOW.gw-1), cy=clamp(Math.floor(e.y/cell),0,FLOW.gh-1);
  var best=FLOW.dist[cy*FLOW.gw+cx], bx=0,by=0;
  [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(o){ var nx=cx+o[0],ny=cy+o[1];
    if(nx<0||ny<0||nx>=FLOW.gw||ny>=FLOW.gh)return;
    var d=FLOW.dist[ny*FLOW.gw+nx]; if(d>=0&&(best<0||d<best)){best=d;bx=o[0];by=o[1];} });
  return (bx||by)?{x:bx,y:by}:null;
}
function losBlocked(x1,y1,x2,y2){ for(var i=1;i<6;i++){ var t=i/6;
  if(pointBlocked(x1+(x2-x1)*t,y1+(y2-y1)*t,6))return true; } return false; }

function newRun(){
  rngFn=meta.sel.seed?seededRand(hashSeed(meta.sel.seed+'|'+meta.sel.char+'|'+meta.sel.map+'|'+meta.sel.diff+'|'+(meta.sel.pet||'none')+'|'+(meta.sel.mutator||'none'))):Math.random;
  S=null;
  S={ time:0, floor:1, floorTime:0, floorWon:false, bankedCoins:0, bankedKills:0, vampWindow:0, vampHealed:0, kills:0, level:1, xp:0, xpFrac:0, xpNext:5, coins:0, streak:0, streakT:0, bestStreak:0,
    rerolls:1+power('reroll'), banishes:2, banished:{}, limitBreak:0, shopDue:0, shopLock:null, shopRerollCost:5, quest:null, questIdx:0, noHitQuest:0, revives:power('uskrs'), banked:false, frozenT:0,
    paused:false, over:false, won:false, endless:false, pendingLevels:0,
    p:{x:AW()/2,y:AH()/2,vx:0,vy:0,r:18,hp:100+10*power('srce'),maxhp:100+10*power('srce'),spd:215,face:1,fx:1,fy:0,
       dashCd:0,dashT:0,invuln:0,walkT:0,moving:false,atkT:0,hurtT:0,pickT:0},
    char:meta.sel.char, map:meta.sel.map, diff:meta.sel.diff, shields:0, shieldT:0, formT:50, layout:buildLayout(meta.sel.map), hazardT:0,
    weapons:{}, passives:{}, stageBonus:{}, evolved:{}, arcanas:{}, cds:{dim:0,burek:0,rakija:0,lopta:0,zvono:0,noz:0,gusle:0,laser:0,papuca:0,kuhaca:0,mreza:0,petarda:0,svijeca:0,cevapi:0,gemist:0},
    enemies:[], projs:[], eprojs:[], gems:[], drops:[], pools:[], parts:[], nums:[], chests:[], vfx:[],
    braziers:[], stageItems:[],
    spawnT:0.6, eliteT:70, corpses:[], deathT:0, petStage:0, weaponVfxCd:{}, pickVfxCd:0, miniT:150, bossEvents:[300,600], finalT:750, endlessBossT:0, wave:1, banner:'', bannerT:0, rings:[], tijela:[], winT:0,
    purpleEvents:[330,630], chestT:40, shrineT:95, shake:0, boss:null, hitStop:0, flashA:0, flashColor:'#fff', bossIntroT:0, xpPulse:0, bannerPop:0,
    buildLog:[], toast:'', toastT:0, auraTick:0, orbitA:0, pet:null, petUp:{dmg:0,spd:0,cd:0}, petBuffT:0, synergy:false,
    mutator:meta.sel.mutator||'none', seedCode:(meta.sel.seed?String(meta.sel.seed).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8)||'SEED':Math.random().toString(36).slice(2,6).toUpperCase()),
    dmgTaken:0, biggestHit:0, waveHit:false, perfectDash:0, dashRewardCd:0, ritualNext:180, masteryDone:false, lastHitBy:'', killedBy:'', inatUsed:false, inatT:0, newAch:[], secret:null, secretsFound:0, eventT:rnd(150,240), eventDone:false, bombCharge:0, stillT:0, moveStacks:0, aura2T:0, gemBoomCd:0, burekCd:0, sinceSynergy:0, busted:'',
    eventNext:rnd(200,290), eclipseT:0, koloT:6, baksaStacks:0, baksaT:0, petHealWindow:0, petHealed:0, statsCounted:false, statsBankedKills:0, statsBankedTime:0, statsBankedCoins:0, statsWinCounted:false, grid:null };
  var ch=curChar();
  S.weapons[ch.weapon]=1;
  S.buildLog=[ch.name+' ('+ch.cls+')', WEAPONS[ch.weapon].name+' Lv1', curMap().name, curDiff().name, mut().name];
  S.p.maxhp+=ch.hp; S.p.hp=S.p.maxhp; S.p.spd*=ch.spd;
  if(meta.sel.char==='baba')S.passives.regen=1;
  if(meta.sel.char==='vampir')S.passives.vampir=1;
  if(meta.sel.char==='zlatni')S.passives.pohlepa=1;
  if(meta.sel.char==='bozicni')S.passives.sreca=1;
  var petDef=curPet();
  if(petDef){
    S.pet={id:meta.sel.pet,x:AW()/2-56,y:AH()/2+26,face:1,lv:1,xp:0,xpNext:25,cd:1.2,walkT:0,stunT:0,kx:0,ky:0,chargeT:0,cdx:0,cdy:0,hitSet:{},mode:'stoji',modeT:0.6,gx:0,gy:0,ox:0,oy:0,skok:null,skokT:0,stigao:false,mirT:0,attT:0,glasT:2,z:0,hoda:false};
    S.synergy=petDef.synergy.indexOf(meta.sel.char)>=0;
    S.buildLog.push('🐾 '+petDef.name+(S.synergy?' ⭐ SINERGIJA':''));
    if(meta.sel.pet==='pas')S.p.maxhp+=10+(S.synergy?20:0);
    if(meta.sel.pet==='pas')S.p.hp=S.p.maxhp;
  }
  var standDef=curStand();
  if(standDef){ S.stand={id:meta.sel.stand,x:AW()/2+64,y:AH()/2-10,face:1,cd:2.5,walkT:0,attT:0,abilT:0,moving:false,summonT:0.95};
    S.buildLog.push('👤 STAND: '+standDef.name+' — '+standDef.ability); dexAdd('stands',meta.sel.stand); }
  /* podskup novih oruzja po runu (seeded R) + vec posjedovana uvijek */
  var wsIds=Object.keys(WS_WEAPONS), wsPool={};
  for(var wi=0;wi<Math.min(14,wsIds.length);wi++){ var wk2=wsIds.splice(Math.floor(R()*wsIds.length),1)[0]; wsPool[wk2]=1; }
  S.wsPool=wsPool;
  S.wave=1; S.rings=[];
  S.props=[]; /* namjestaj je sad u layout.solids */
  spawnStageAndBraziers(); spawnSecret();
  resolveSolids(S.p,S.p.r);
}
function spawnSecret(){
  var def=SECRETS[S.map]||SECRETS.kafana;
  var ang=rnd(0,Math.PI*2), dist=rnd(1150,1650);
  var fp=freePoint(clamp(AW()/2+Math.cos(ang)*dist,110,AW()-110),clamp(AH()/2+Math.sin(ang)*dist,110,AH()-110));
  S.secret={x:fp.x,y:fp.y,def:def,found:false};
}
function spawnStageAndBraziers(){
  S.stageItems=[]; S.braziers=[];
  var stagePool=Object.keys(PASSIVES);
  for(var si=0;si<3;si++){
    var sid=stagePool.splice(Math.floor(R()*stagePool.length),1)[0];
    var ang=si*(Math.PI*2/3)+rnd(-0.4,0.4), dist=rnd(950,1450);
    S.stageItems.push({id:sid,x:clamp(AW()/2+Math.cos(ang)*dist,90,AW()-90),
      y:clamp(AH()/2+Math.sin(ang)*dist,90,AH()-90)});
  }
  for(var bi=0;bi<44;bi++){
    var bx=rnd(120,AW()-120), by=rnd(120,AH()-120);
    if(d2(bx,by,AW()/2,AH()/2)<200*200){ bi--; continue; }
    S.braziers.push({x:bx,y:by,hp:30,seed:rnd(0,9)});
  }
  S.stageItems.forEach(function(si){ var fp=freePoint(si.x,si.y); si.x=fp.x; si.y=fp.y; });
  S.braziers.forEach(function(br){ var fp=freePoint(br.x,br.y); br.x=fp.x; br.y=fp.y; });
}
function waveDur(){ return S.finalT/50; }
function curWave(){ return S.endless?50:Math.min(50,Math.floor(S.floorTime/waveDur())+1); }
function banner(txt){ /* samo vazno; nista u prvih 30s runa (Matija) */
  if(!S||S.time<30)return;
  if(!/STAND|BOSS|WAVE (40|49|50)|TAJNA PRONA|FLOOR|GAZDINA RUNDA|ZLATNI SOB|KIŠA GEMOVA|KAFANSKA GOZBA|POMRČINA|FAZA|BUSTED|EVOLUCIJA/i.test(txt||''))return;
  if(VT-(S._bannerAt||-99)<15&&!/STAND|BOSS|WAVE 50/.test(txt||''))return;
  S._bannerAt=VT; S.banner=txt; S.bannerT=3.2; S.bannerPop=1; }
function setupFloorTimeline(){
  S.floorTime=0; S.floorWon=false; S.finalSpawned=false; S.endless=false; S.boss=null; S.wave=1; S.rings=[];
  S.spawnT=0.6; S.formT=50; S.chestT=40; S.shrineT=95;
  if(S.floor<=1){ S.eliteT=70; S.miniT=150; S.bossEvents=[300,600];
    S.purpleEvents=[330,630]; S.finalT=750; }
  else { S.eliteT=45; S.miniT=120; S.bossEvents=[210];
    S.purpleEvents=[240]; S.finalT=450; }
}
function resumeRun(){
  panel('');
  if(S.pendingLevels>0){ showLevelUp(); return; }
  S.paused=false; startLoop();
}
function nextFloor(){
  S.floor++;
  S.map=nextMapId(S.map);
  S.layout=buildLayout(S.map);
  S.enemies=[]; S.projs=[]; S.eprojs=[]; S.gems=[]; S.drops=[]; S.pools=[]; S.chests=[]; S.nums=[]; S.tijela=[]; S.winT=0;
  S.p.x=AW()/2; S.p.y=AH()/2; S.p.invuln=2.5;
  S.p.hp=Math.min(S.p.maxhp,S.p.hp+S.p.maxhp*0.5);
  if(S.pet){ S.pet.x=S.p.x-56; S.pet.y=S.p.y+26; S.pet.stunT=0; S.pet.skok=null; S.pet.chargeT=0; S.pet.mode='stoji'; }
  spawnStageAndBraziers(); spawnSecret();
  resolveSolids(S.p,S.p.r);
  setupFloorTimeline(); S.inatUsed=false; S.inatT=0;
  if(S.floor>(meta.highestFloor||1))meta.highestFloor=S.floor;
  saveBest(); saveMeta();
  S.buildLog.push('FLOOR '+S.floor+': '+curMap().name);
  renderBuild();
  banner('⬇ FLOOR '+S.floor+' — '+curMap().name+'! Finalni boss na WAVE 50!'); spawnVfx('mega_transition_vrtlog',S.p.x,S.p.y-40,220); spawnVfx('mega_spawn_prsten',S.p.x,S.p.y+4,180);
  resumeRun();
}
function stat(k){ return (S.passives[k]||0)+(S.stageBonus[k]||0); }
function evo(k){ return S.evolved[k]?1:0; }
function luckStat(){ return 0.12*stat('sreca')+0.04*power('sreca')+(S&&S.pet&&S.pet.id==='papiga'?0.10:0); }
function growthMult(){
  var g=mut().xp*(1+0.12*stat('rast')+(S.pet&&S.pet.id==='sova'?0.12:0)+0.05*power('rast')+(S.arcanas.rast?0.5:0))*curMap().xp*curDiff().xp*floorMults().xp;
  if(S.level===20||S.level===40)g+=1; /* +100% Growth na Lv20/40 dok ih ne prođeš */
  return g;
}
function xpForLevel(lv){ /* XP potrebno s lv na lv+1 */
  var need=5+(lv-1)*4+Math.floor(Math.pow(lv,1.6));
  if(lv===20||lv===40)need*=4; /* veliki skok na 20 i 40 */
  return need;
}
function addCoins(n){ n=Math.round(n); if(S)S.coins=Math.round(S.coins)+n; return n; }
function coinMult(){ return (S.eclipseT>0?1.5:1)*mut().coin*(S.arcanas.novci?2:1)*curMap().coin*curDiff().coin*floorMults().coin*(1+0.2*stat('pohlepa')+(S.pet&&(S.pet.id==='tux'||S.pet.id==='svinja')?0.10:0)+(S.synergy&&S.pet&&S.pet.id==='tux'?0.10:0)); }
function bankCoins(){ /* bankira samo nebankirani dio (victory pa sljedeci floor ne duplira) */
  { /* statistika: delta, da quit/restart/victory ne dupliraju (preview run ima 0 pa je bezopasno) */
    stats.kills+=Math.max(0,S.kills-(S.statsBankedKills||0)); S.statsBankedKills=S.kills;
    stats.totalTime+=Math.max(0,Math.floor(S.time)-(S.statsBankedTime||0)); S.statsBankedTime=Math.floor(S.time);
    S.coins=Math.floor(S.coins); stats.coins+=Math.max(0,S.coins-(S.statsBankedCoins||0)); S.statsBankedCoins=S.coins;
    if((S.wave||1)>stats.bestWave)stats.bestWave=S.wave;
    if(Math.floor(S.time)>stats.bestTime)stats.bestTime=Math.floor(S.time);
    saveStats();
  }
  var dc=S.coins-(S.bankedCoins||0), dk=S.kills-(S.bankedKills||0);
  dc=Math.floor(dc); if(dc>0){ meta.coins=Math.floor(meta.coins)+dc; meta.lifetimeCoins=(meta.lifetimeCoins||0)+dc; S.bankedCoins=S.coins; }
  if(dk>0){ meta.totalKills=(meta.totalKills||0)+dk; S.bankedKills=S.kills; }
  S.banked=true; saveMeta();
}
function dmgMult(){ var sg=stat('snaga'); var inat=(S.inatT>0)?1.3:1;
  var lowHp=S.p.hp<S.p.maxhp*0.3?0.08*stat('posljednja'):0;
  var baksa=(S.baksaT>0)?0.02*stat('baksa')*Math.min(5,S.baksaStacks||0):0;
  var multiOver=0.04*Math.max(0,stat('multi')-2); /* multi cap je 2 projektila, visak = +damage */
  var m=(1 + Math.min(0.6,(S.stillT||0)*0.09*stat('mir')) + 0.15*Math.min(sg,5) + 0.06*Math.max(0,sg-5) + 0.05*power('snaga') + (S.pet&&S.pet.id==='zmija'?0.08:0) + (S.petBuffT>0?0.20:0) + lowHp + baksa + multiOver)*curChar().dmg*inat;
  if(S.arcanas.krv&&S.p.hp<S.p.maxhp*0.5)m*=1.4;
  if(S.eclipseT>0)m*=1.25; /* pomrcina: rizik/nagrada */
  m*=1+0.02*(S.limitBreak||0); /* VS limit break: maxed build i dalje raste */
  return m; }
function critChance(){ return Math.min(0.35,0.05+0.10*stat('crit')+(S.pet&&S.pet.id==='macka'?0.05:0)); }
function cdMult(){ return Math.max(0.58, Math.pow(0.93, stat('haste'))); } /* prije: haste Lv5+ bez ucinka (pod 0.68) */
function magnetR(){ return Math.min(900, 95 * (1 + 0.45*stat('magnet') + 0.15*power('magnet') + (S.pet&&S.pet.id==='tux'?0.25:0)) * (S.arcanas.magnet?3:1)); } /* cap 900px (prije 1525) */
function toast(msg){ /* samo vazno, nista u prvih 30s runa, max 1/12s */
  if(!S||S.time<30)return;
  var imp=/STAND|EVOLUCIJA|FUSION|ARKANA|BOSS|WAVE (40|49|50)|USKRS|POSTIGNUCE|POSTIGNUĆE|GAZDA otključan|TAJNA|INVAZIJA|MIMIC/.test(msg||'');
  if(!imp)return;
  if(VT-(S._toastAt||-99)<12&&!/STAND|BOSS/.test(msg||''))return;
  S._toastAt=VT; S.toast=msg; S.toastT=2.6; }
function areaMult(){ var a=stat('podrucje'); return Math.min(1.9, 1+0.14*Math.min(a,5)+0.05*Math.max(0,a-5)); } /* diminishing, Lv6+ vise nije mrtav */
function multiEff(){ return Math.min(2, stat('multi')); }

/* ---------- DOM / overlay ---------- */
function ensureRoot(){
  if(root)return;
  var st=document.createElement('style');
  st.textContent='#survRoot{position:fixed;inset:0;z-index:10000;background:#100c14;color:#f2e8d8;font-family:inherit;display:none;overflow:hidden}'
    +'#survRoot canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}'
    +'.survHud{position:absolute;left:0;right:0;top:0;pointer-events:none;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 6px) calc(env(safe-area-inset-right,0px) + 10px) 0 calc(env(safe-area-inset-left,0px) + 10px)}'
    +'.survBar{height:12px;background:rgba(10,8,16,.62);border:1px solid rgba(212,175,55,.75);border-radius:99px;overflow:hidden;box-shadow:0 4px 18px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.14)}'
    +'.survBar i{display:block;height:100%;background:linear-gradient(90deg,#4fc3d8,#9be7ff,#ffe97a);transition:width .15s;border-radius:99px}'
    +'.survBar.hp{height:16px;margin-top:4px}.survBar.hp i{background:linear-gradient(90deg,#8f1420,#e33,#ff8a5e)}'
    +'.survRow{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:4px;font-weight:800;text-shadow:0 2px 3px #000;font-size:15px;flex-wrap:nowrap;white-space:nowrap}'
    +'#survPhase{flex:1 1 auto;text-align:center;overflow:hidden;text-overflow:ellipsis;font-size:12px;opacity:.92}'
    +'#survToast{flex:1 1 auto;text-align:right;overflow:hidden;text-overflow:ellipsis}'
    +'#survMuteBtn,#survPauseBtn{width:42px;height:42px;padding:0;flex:0 0 auto;font-size:17px}'
    +'#survRoot.panelOpen .survHud,#survRoot.panelOpen #survDash,#survRoot.panelOpen #survPet,#survRoot.panelOpen #survBuild{display:none !important}'
    +'.survBtn{box-sizing:border-box;pointer-events:auto;background:linear-gradient(180deg,rgba(48,50,66,.92),rgba(24,25,36,.92));color:#f2e8d8;border:1px solid rgba(212,175,55,.85);border-radius:12px;padding:8px 15px;font-weight:800;font-family:inherit;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.4)}'
    +'.survBtn.gold{background:linear-gradient(180deg,#ffe97a,#d4af37 55%,#a97f1f);color:#14101e}'
    +'#survBuild{position:absolute;left:calc(env(safe-area-inset-left,0px) + 6px);bottom:calc(env(safe-area-inset-bottom,0px) + 48px);display:flex;gap:3px;flex-wrap:wrap;max-width:196px;pointer-events:none;opacity:.92}'
    +'.survSlot{box-sizing:border-box;width:29px;background:rgba(12,10,20,.58);border:1px solid rgba(212,175,55,.65);border-radius:8px;padding:1px 2px;font-size:9px;line-height:1.1;font-weight:800;text-align:center;box-shadow:0 3px 10px rgba(0,0,0,.35)}'
    +'.survSlot img{width:18px;height:18px;object-fit:contain;display:block;margin:0 auto;image-rendering:pixelated}'
    +'#survDash{touch-action:none;position:absolute;right:calc(env(safe-area-inset-right,0px) + 16px);bottom:calc(env(safe-area-inset-bottom,0px) + 20px);width:72px;height:72px;border-radius:50%;font-size:13px;z-index:5}'
    +'#survJoy{position:absolute;width:110px;height:110px;border-radius:50%;border:2px solid rgba(212,175,55,.7);background:rgba(0,0,0,.3);display:none;pointer-events:none;z-index:4}'
    +'#survJoy i{position:absolute;left:35px;top:35px;width:40px;height:40px;border-radius:50%;background:rgba(212,175,55,.8)}'
    +'.survPanel{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:12px;background:radial-gradient(ellipse at 50% 38%,rgba(52,38,18,.94),rgba(8,6,12,.97) 72%);z-index:8;box-sizing:border-box;text-align:center;overflow:auto;overscroll-behavior:contain;padding:calc(env(safe-area-inset-top,0px) + 18px) calc(env(safe-area-inset-right,0px) + 14px) calc(env(safe-area-inset-bottom,0px) + 20px) calc(env(safe-area-inset-left,0px) + 14px)}'
    +'@media (max-width:640px){.survRow{font-size:13px;gap:6px}#survPhase,#survStreak{display:none}.survPanel{gap:10px}.survPanel h2{font-size:25px}.survPanel>img{width:64px !important}.survCard{width:44vw;max-width:172px;padding:12px 8px}#survPet{max-width:60vw}.survSlot img{width:16px;height:16px}.survSlot{width:27px;font-size:9px}#survBuild{max-width:177px;bottom:calc(env(safe-area-inset-bottom,0px) + 46px)}.survPanel{font-size:14px}}'
    +'@media (orientation:landscape) and (max-height:500px){.survRow{font-size:13px}.survPanel{gap:8px}.survPanel h2{font-size:22px}.survPanel>img{display:none}.survCard{width:150px;padding:10px 8px}#survDash{width:60px;height:60px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px)}#survBuild{bottom:calc(env(safe-area-inset-bottom,0px) + 8px);max-width:44vw}#survPet{bottom:calc(env(safe-area-inset-bottom,0px) + 52px) !important}}'
    +'.survPanel h2{margin:0;font-size:34px;letter-spacing:1px;color:#e8cf8a}'
    +'.survCards{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;max-width:760px}'
    +'.survCard{box-sizing:border-box;background:linear-gradient(180deg,rgba(38,40,54,.96),rgba(18,19,28,.96));border:1px solid rgba(212,175,55,.8);border-radius:18px;padding:16px 12px;width:190px;max-width:82vw;cursor:pointer;color:#f2e8d8;font-family:inherit;box-shadow:0 12px 34px rgba(0,0,0,.5);transition:transform .12s}'
    +'.survCard:hover{transform:translateY(-3px);background:linear-gradient(180deg,rgba(52,54,72,.97),rgba(24,25,38,.97))}.survCard img{width:56px;height:56px;object-fit:contain;image-rendering:pixelated}'
    +'.survCard b{display:block;font-size:16px;margin:8px 0 2px}.survCard span{font-size:13px;opacity:.9}'
    +'.survCard .lv{color:#e8cf8a;font-weight:800}'
    +'.survPanel{background:radial-gradient(ellipse at 50% 34%,rgba(58,18,28,.96),rgba(8,4,8,.98) 74%)}'
    +'.survPanel::before{content:"";position:fixed;z-index:3;inset:6px;pointer-events:none;border:16px solid transparent;border-image:url(assets/surviving/ui_frame_gold.png) 16 stretch;opacity:.9;image-rendering:pixelated}'
    +'.survPanel>*{position:relative;z-index:1}'
    +'.survCard{border:8px solid transparent;border-image:url(assets/surviving/ui_frame_antique.png) 16 stretch;border-radius:4px;background:linear-gradient(180deg,rgba(44,16,24,.97),rgba(18,8,14,.97))}'
    +'.survCard:hover{background:linear-gradient(180deg,rgba(62,22,34,.97),rgba(26,10,18,.97));box-shadow:0 12px 34px rgba(0,0,0,.55),0 0 24px rgba(255,170,60,.35)}'
    +'.survBtn{border:6px solid transparent;border-image:url(assets/surviving/ui_frame_antique.png) 16 stretch;border-radius:4px;background:linear-gradient(180deg,rgba(52,18,28,.94),rgba(24,8,14,.94));color:#f3dcc0}'
    +'.survBtn.gold{border-image:url(assets/surviving/ui_frame_gold.png) 16 stretch}'
    +'.survBar{border:5px solid transparent;border-image:url(assets/surviving/ui_frame_burgundy.png) 16 stretch;border-radius:3px;background:rgba(10,4,8,.72)}'
    +'.survSlot{border:3px solid transparent;border-image:url(assets/surviving/ui_frame_antique.png) 16 stretch;border-radius:3px;background:rgba(20,8,14,.78)}'
    +'@media (max-width:640px){.survPanel::before{inset:3px;border-width:11px}}'
    /* JUICE: bounce easing, stagger ulaz, press squash */
    +'.survBtn,.survCard{transition:transform .18s cubic-bezier(.34,1.56,.64,1),box-shadow .18s,filter .15s;will-change:transform}'
    +'@media (hover:hover) and (pointer:fine){.survBtn:hover{transform:translateY(-2px) scale(1.04);filter:brightness(1.12)}.survCard:hover{transform:translateY(-5px) scale(1.045) rotate(-.6deg)}}'
    +'.survBtn:active,.survCard:active{transform:scale(.93);transition-duration:.06s}'
    +'@keyframes survPopIn{0%{opacity:0;transform:translateY(16px) scale(.9)}60%{opacity:1;transform:translateY(-3px) scale(1.03)}100%{opacity:1;transform:none}}'
    +'.survPanel>*{animation:survPopIn .38s cubic-bezier(.34,1.56,.64,1) both}'
    +'.survPanel>*:nth-child(2){animation-delay:.05s}.survPanel>*:nth-child(3){animation-delay:.1s}.survPanel>*:nth-child(4){animation-delay:.15s}.survPanel>*:nth-child(5){animation-delay:.2s}.survPanel>*:nth-child(6){animation-delay:.25s}'
    +'.survCards .survCard{animation:survPopIn .42s cubic-bezier(.34,1.56,.64,1) both}'
    +'.survCards .survCard:nth-child(2){animation-delay:.07s}.survCards .survCard:nth-child(3){animation-delay:.14s}.survCards .survCard:nth-child(4){animation-delay:.21s}'
    +'@keyframes survBannerPop{0%{transform:scale(.6);opacity:0}55%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}'
    +'#survBanner.pop{animation:survBannerPop .45s cubic-bezier(.34,1.56,.64,1)}'
    +'@keyframes survConfetti{0%{transform:translateY(-6vh) rotate(0);opacity:1}100%{transform:translateY(105vh) rotate(560deg);opacity:.9}}'
    +'.survConfetti{position:absolute;top:0;pointer-events:none;z-index:0;opacity:.85;animation:survConfetti linear both}'
    +'#survDash{transition:transform .15s cubic-bezier(.34,1.56,.64,1),opacity .15s}'
    +'@media (prefers-reduced-motion: reduce){.survPanel>*,.survCards .survCard,#survBanner.pop,.survConfetti{animation:none !important}.survBtn,.survCard{transition:none}}'
    /* DESIGN POLISH: typography hierarchy, readable panels */
    +'.survPanel{color:#f0dfc2;font-size:15px;line-height:1.55}'
    +'.survPanel h2{color:#f3d27a;text-shadow:0 3px 0 #000,0 0 30px rgba(255,160,60,.35);letter-spacing:.03em}'
    +'.survPanel>div,.survPanel>p{max-width:580px}'
    +'.survPanel b{color:#ffe9b0}'
    +'.survCard{min-height:172px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px}'
    +'.survCard img{width:64px;height:64px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.6))}'
    +'.survCard b{letter-spacing:.03em;color:#ffe9b0}'
    +'.survCard span{color:#e2d2b2;line-height:1.45}'
    +'.survBtn{letter-spacing:.03em;text-shadow:0 1px 0 rgba(0,0,0,.5)}'
    +'.survPanel code,.survPanel .seed{word-break:break-all}'
    /* odabir: gumbi uvijek na dnu, a na mobitelu jedan odjeljak odjednom */
    +'.survSek{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%}.survTabs{display:none}'
    +'.survPanel>.survDolje{position:sticky;bottom:0;margin-top:auto;z-index:2;display:flex;gap:8px;justify-content:center;align-items:center;width:100%;padding:8px 0;background:linear-gradient(180deg,rgba(14,5,9,0),rgba(14,5,9,.96) 30%)}'
    +'@media (max-width:640px),(orientation:landscape) and (max-height:500px){.survSek:not(.on),.survSek>h2,.survPanel>.survNaslov{display:none}'
    +'.survPanel>.survTabs{position:sticky;top:0;z-index:2;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;width:100%;max-width:620px;padding-bottom:6px;background:rgba(24,8,13,.97);box-shadow:0 -30px 0 rgba(24,8,13,.97)}'
    +'.survTabs .survBtn{padding:4px 2px;min-height:48px;font-size:13px;min-width:0}.survTabs small{display:block;font-size:11px;font-weight:600;opacity:.85;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    +'.survTabs .on{background:linear-gradient(180deg,#ffe97a,#d4af37 55%,#a97f1f);color:#14101e}'
    +'.survPanel>.survDolje{box-shadow:0 30px 0 rgba(14,5,9,.96)}.survDolje .survBtn{min-height:48px}}'
    +'@media (max-width:640px){.survPanel .survCard{width:44vw;max-width:172px;padding:10px 6px}}@media (orientation:landscape) and (max-height:500px){.survPanel .survCard{width:150px;padding:8px 6px}}';
  document.head.appendChild(st);
  root=document.createElement('div'); root.id='survRoot';
  root.innerHTML='<canvas id="survCv"></canvas>'
    +'<div class="survHud"><div class="survBar"><i id="survXp"></i></div>'
    +'<div class="survRow"><span id="survLvl">Lv 1</span><span id="survTimer">0:00</span>'
    +'<span id="survWave" style="color:#ffe97a">🌊 WAVE 1/50</span><span id="survPhase">MIRNA KAFANA</span><span id="survKills">💀 0</span><span id="survCoins">🪙 0</span>'
    +'<button class="survBtn" id="survMuteBtn" type="button" title="Glazba/zvuk (M)">'+(meta.audio.muted?'🔇':'🔊')+'</button><button class="survBtn" id="survPauseBtn" type="button">⏸</button></div>'
    +'<div class="survBar hp"><i id="survHp"></i></div>'
    +'<div class="survRow"><span id="survHpTxt">100/100</span><span id="survStreak"></span><span id="survToast" style="color:#e8cf8a"></span></div>'
    +'<div id="survBoss" style="display:none;margin-top:6px"><div style="text-align:center;font-weight:900;color:#ff9a9a;text-shadow:0 2px 3px #000" id="survBossName">BOSS</div>'
    +'<div class="survBar hp"><i id="survBossHp" style="background:#ff4040"></i></div></div></div>'
    +'<div id="survPet" style="position:absolute;left:calc(env(safe-area-inset-left,0px) + 8px);bottom:calc(env(safe-area-inset-bottom,0px) + 8px);display:none;align-items:center;gap:6px;background:rgba(12,10,20,.68);border:1px solid rgba(126,231,135,.7);border-radius:12px;padding:2px 8px 2px 3px;font-size:11px;font-weight:800;pointer-events:none"><img id="survPetImg" alt="" style="width:24px;height:24px;object-fit:contain;image-rendering:pixelated"><span id="survPetTxt"></span><span style="display:inline-block;width:44px;height:7px;background:rgba(255,255,255,.18);border-radius:99px;overflow:hidden;vertical-align:middle"><i id="survPetCd" style="display:block;height:100%;background:#7ee787;width:100%"></i></span></div>'
    +'<div id="survBanner" style="position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 128px);text-align:center;font-size:clamp(26px,6vw,52px);font-weight:900;color:#ffe97a;text-shadow:0 3px 0 #7a2a00,0 6px 24px #000;pointer-events:none;display:none"></div>'
    +'<div id="survBuild"></div><div id="survJoy"><i></i></div>'
    +'<button class="survBtn gold" id="survDash" type="button">DASH</button>'
    +'<div id="survPanel"></div>';
  document.body.appendChild(root);
  cv=$('survCv'); ctx=stepCircles(cv.getContext('2d'));
  root.addEventListener('pointerdown',function(e){
    if(e.target.closest&&e.target.closest('.survBtn,.survCard'))sfx('ui'); });
  root.addEventListener('mouseover',function(e){
    if(e.target.closest&&e.target.closest('.survBtn,.survCard'))sfx('hover'); });
  $('survPauseBtn').onclick=function(){ if(S&&!S.over)togglePause(); };
  $('survMuteBtn').onclick=function(){ toggleMute(); };
  root.addEventListener('click',function(e){ if(e.target.closest('button'))sfx('klik'); });
  root.addEventListener('input',function(e){ var k=e.target.getAttribute('data-vol'); if(!k)return;
    meta.audio[k]=+e.target.value; saveMeta(); applyVol(); if(k==='sfx')sfx('novcic'); });
  $('survDash').addEventListener('pointerdown',function(e){ e.preventDefault(); tryDash(); });
  cv.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse')return;
    joy.active=true; joy.id=e.pointerId; joy.ox=e.clientX; joy.oy=e.clientY; joy.dx=0; joy.dy=0;
    var j=$('survJoy'); j.style.display='block'; j.style.left=(e.clientX-55)+'px'; j.style.top=(e.clientY-55)+'px';
  });
  window.addEventListener('pointermove',function(e){
    if(!joy.active||e.pointerId!==joy.id)return;
    var dx=e.clientX-joy.ox, dy=e.clientY-joy.oy, m=Math.sqrt(dx*dx+dy*dy);
    if(m>8){ joy.dx=dx/Math.max(m,42); joy.dy=dy/Math.max(m,42); }
    var knob=$('survJoy').firstChild;
    knob.style.left=(35+clamp(dx,-35,35))+'px'; knob.style.top=(35+clamp(dy,-35,35))+'px';
  });
  function joyEnd(e){ if(e.pointerId===joy.id){ joy.active=false; joy.dx=0; joy.dy=0; $('survJoy').style.display='none'; } }
  window.addEventListener('pointerup',joyEnd); window.addEventListener('pointercancel',joyEnd);
  document.addEventListener('keydown',function(e){
    if(!openFlag)return;
    var k=e.key.toLowerCase(); keys[k]=true;
    if([' ','arrowup','arrowdown','arrowleft','arrowright'].indexOf(k)>=0)e.preventDefault();
    if(k===' '||k==='shift')tryDash();
    if((k==='escape'||k==='p')&&S&&!S.over&&!S.pendingLevels)togglePause();
    if(k==='m')toggleMute();
  });
  document.addEventListener('keyup',function(e){ keys[e.key.toLowerCase()]=false; });
  window.addEventListener('resize',resize);
}
function resize(){
  if(!cv)return;
  var dpr=Math.min(window.devicePixelRatio||1,1.5);
  cv.width=Math.floor(window.innerWidth*dpr); cv.height=Math.floor(window.innerHeight*dpr);
}
function open(){ ensureRoot(); root.style.display='block'; openFlag=true; audioMenu=true; resize(); newRun(); renderBuild(); showIntro(); updateMusic(); SURVZVUK.pripremi(); }
function close(){ openFlag=false; stopMusic(); if(root)root.style.display='none'; cancelAnimationFrame(raf); keys={}; joy.active=false; }
function startLoop(){ lastT=performance.now(); cancelAnimationFrame(raf); raf=requestAnimationFrame(loop);
  if(S&&!S.statsCounted&&!S.over){ S.statsCounted=true; stats.runs++; saveStats(); if(S.mutator&&S.mutator!=='none'&&window.SMORING_STATS)SMORING_STATS.record('mutatorRuns'); checkAchievements(); } }

/* mjesto: ostani na istoj visini kad se isti ekran samo osvjezi */
function panel(html,mjesto){ var st=$('survPanel').firstChild, top=mjesto&&st?st.scrollTop:0; $('survPanel').innerHTML=html?'<div class="survPanel">'+html+'</div>':''; if(top)$('survPanel').firstChild.scrollTop=top; if(root)root.classList.toggle('panelOpen',!!html); }
function showIntro(){ audioMenu=true; updateMusic();
  panel((stats.runs>0?'':'<div style="font-size:15px;color:#ffe97a;font-weight:800">👋 Prvi put? Samo se kreći i skupljaj hranu — Ivek puca sam!</div>')
    +'<img src="assets/sprites/v31/portrait_ivek.png" alt="Ivek Jr." style="width:110px;image-rendering:pixelated">'
    +'<h2>🏃 SURVIVING IVEK</h2>'
    +'<div style="max-width:560px">Ivek puca sam — ti se samo krećeš i izbjegavaš.<br>'
    +'<b>WASD / strelice / joystick</b> kretanje · <b>Space</b> dash · <b>Esc</b> pauza<br>'
    +'Skupljaj XP, biraj upgradeove, otvaraj škrinje za novce.<br>'
    +'🌊 50 waveova po flooru (wave = 15s) · mini-boss svakih 2:30 · boss 5:00 i 10:00 · arkane 5:30 i 10:30 · <b>FINAL BOSS na WAVE 50</b> — dosta je težak, 3 faze!<br>Ubiješ ga → biraš: Floor 2 ili <b>završi run i otključaj GAZDU</b>.<br>'
    +'Pobijedi finalnog bossa pa biraj: <b>završi level</b>, <b>idi na Floor 2</b> (sljedeća mapa, jači neprijatelji, više novčića) ili endless.<br>'
    +'⚠ Neprijatelji kasnije dobivaju oklop i puno više HP-a — build mora rasti do kraja!<br>'
    +'Zeljanica/sirnica/burek = XP · oružje Lv8 + pasiv + boss škrinja = EVOLUCIJA!<br>'
    +'🍺 Svakih 10 waveova KAFANA PAUZA: shop za novčiće (kamata na neprotresene!) · 🚫 banish briše kartu iz runa · 🏆 mini-questovi daju reroll/banish/novčiće.</div>'
    +'<div>🏆 Best: '+fmtTime(best.time)+' · 💀 '+best.kills+' killova · Lv '+best.level+(best.wins?' · 👑 '+best.wins+' pobjeda':'')+(best.floor>1?' · ⬇ Floor '+best.floor:'')+'</div>'
    +'<div>Lik: <b>'+curChar().name+'</b> · Pet: <b>'+(curPet()?curPet().name:'bez peta')+'</b> · Mapa: <b>'+selMap().name+'</b> ('+selMap().size[0]+'x'+selMap().size[1]+') · Tezina: <b>'+curDiff().name+'</b></div>'
    +'<div style="font-size:13px;opacity:.9">'+(S.layout?S.layout.label:'')+'</div>'
    +'<div>🪙 Bankirano: <b>'+Math.floor(meta.coins)+'</b> novčića za PowerUps</div>'
    +(window.SMORING_MASTERY?'<div>'+SMORING_MASTERY.line()+' · Lik: '+SMORING_MASTERY.charRank(meta.sel.char)+'</div>'+SMORING_MASTERY.optsHtml():'')
    +'<div>'+medalImg(masteryMedal(),30)+' Postignuca: <b>'+Object.keys(meta.ach).length+'/'+ACHIEVEMENTS.length+'</b> · 🎯 Sljedeci cilj: '+nextGoal()+'</div>'
    +'<div style="font-size:13px;opacity:.9">'+statsLine()+'</div>'
    +'<div style="font-size:14px;color:#e8cf8a">🔎 Tajne: '+Object.keys(meta.secrets).length+'/6 pronađeno — svaka mapa skriva jednu. '+(SECRETS[meta.sel.map]?SECRETS[meta.sel.map].hint:'')+'</div>'
    +'<div style="font-size:12px;opacity:.75">✨ VFX/UI: vlastito · 🍽 Hrana: Karsiori (CC0) · 🏅 Medalje: vlastite · 🔊/M = mute</div>'
    +'<button class="survBtn gold" id="survStart" type="button" style="font-size:20px;padding:12px 34px">▶ KRENI</button>'
    +'<button class="survBtn" id="survPowerBtn" type="button">⬆ POWERUPS (trajni upgradeovi)</button>'
    +'<button class="survBtn" id="survDexBtn" type="button">📖 ZBIRKA (otkriveno)</button>'
    +'<button class="survBtn" type="button" onclick="window.smoringInstall&&window.smoringInstall()" style="font-size:14px;padding:7px 18px">📱 INSTALIRAJ APP (offline)</button>'
    +volHtml()
    +'<button class="survBtn" id="survBack" type="button">✕ Natrag u meni</button>');
  if(window.SMORING_MASTERY)SMORING_MASTERY.bindOpts($('survPanel'),function(){showIntro();});
  $('survStart').onclick=showSelect;
  $('survPowerBtn').onclick=showPowerUps;
  $('survDexBtn').onclick=showDex;
  $('survBack').onclick=close;
  draw();
}

function showDex(){
  function names(dict,found){ var ks=Object.keys(dict);
    return ks.map(function(k){ return found[k]?dict[k].name:'???'; }).join(' · '); }
  var en={}; Object.keys(ENEMY_TYPES).forEach(function(k){ en[k]={name:ENEMY_TYPES[k].name}; });
  var sec={}; Object.keys(SECRETS).forEach(function(k){ sec[k]={name:SECRETS[k].name}; });
  panel('<h2>📖 ZBIRKA</h2><div style="max-width:640px;text-align:left;line-height:1.7;font-size:15px">'
    +'<b style="color:#e8cf8a">Oružja '+Object.keys(meta.dex.weapons).length+'/'+Object.keys(WEAPONS).length+':</b> '+names(WEAPONS,meta.dex.weapons)+'<br>'
    +'<b style="color:#e8cf8a">Pasivi '+Object.keys(meta.dex.passives).length+'/'+Object.keys(PASSIVES).length+':</b> '+names(PASSIVES,meta.dex.passives)+'<br>'
    +'<b style="color:#e8cf8a">Arkane '+Object.keys(meta.dex.arcanas).length+'/'+Object.keys(ARCANAS).length+':</b> '+names(ARCANAS,meta.dex.arcanas)+'<br>'
    +'<b style="color:#e8cf8a">Neprijatelji '+Object.keys(meta.dex.enemies).length+'/'+Object.keys(ENEMY_TYPES).length+':</b> '+names(en,meta.dex.enemies)+'<br>'
    +'<b style="color:#e8cf8a">Tajne '+Object.keys(meta.secrets).length+'/6:</b> '+names(sec,meta.secrets)+'<br>'
    +'<b style="color:#e8cf8a">Postignuca '+Object.keys(meta.ach).length+'/'+ACHIEVEMENTS.length+':</b><br>'
    +ACHIEVEMENTS.map(function(a){ var un=!!meta.ach[a.id];
      return '<span style="'+(un?'':'opacity:.45;filter:grayscale(1)')+'">'+medalImg(a.medal||1,24)+' '+a.name+' ('+a.prog()+')</span>'; }).join('<br>')
    +'<br><span style="font-size:12px;opacity:.8">🍽 Hrana: Karsiori (CC0) · 🏅 Medalje: vlastite</span></div>'
    +'<button class="survBtn gold" id="survDexBack" type="button">✕ Natrag</button>');
  $('survDexBack').onclick=function(){ showIntro(); };
}
function selCard(kind,id,obj,extra){
  var un=isUnlocked(kind,id,obj), sel=meta.sel[kind]===id;
  var imgSrc=obj.port||obj.bg||'';
  return '<button class="survCard" type="button" data-sel="'+kind+':'+id+'" style="width:150px;padding:10px 8px;'
    +(sel?'border-color:#ffe97a;background:#2a2410;':'')+(un?'':'opacity:.55')+'">'
    +(imgSrc?'<img src="'+imgSrc+'" alt="" style="width:'+(kind==='map'?'128px':'56px')+';height:'+(kind==='map'?'60px':'56px')+';object-fit:cover">':'')
    +'<b style="font-size:14px">'+obj.name+'</b>'+extra
    +(un?(sel?'<br><span class="lv">✔ ODABRANO</span>':''):'<br><span>'+unlockText(obj.unlock)+(obj.unlock&&obj.unlock.coins?' (klik = kupi)':'')+'</span>')
    +'</button>';
}
var selSek='char';
function sekcija(id,naslov){ return '<section class="survSek'+(selSek===id?' on':'')+'" data-sek="'+id+'"><h2 style="font-size:24px">'+naslov+'</h2><div class="survCards" style="max-width:900px">'; }
function showSelect(ostani){
  var html='<h2 class="survNaslov">ODABERI RUN</h2><nav class="survTabs">'+[['char','Lik',curChar().name],['map','Mapa',selMap().name],['diff','Težina',curDiff().name],['pet','Pet',curPet()?curPet().name:'Bez peta'],['stand','Stand',curStand()?curStand().name:'Bez standa']].map(function(t){
    return '<button class="survBtn'+(selSek===t[0]?' on':'')+'" type="button" data-tab="'+t[0]+'">'+t[1]+'<small>'+t[2]+'</small></button>'; }).join('')+'</nav>'+sekcija('char','🎭 LIK / KLASA');
  Object.keys(CHARACTERS).forEach(function(id){ var c=CHARACTERS[id];
    html+=selCard('char',id,c,'<span class="lv">'+c.cls+'</span><br><span>'+(window.SMORING_MASTERY?SMORING_MASTERY.charRank(id):'')+'</span><br><span>'+c.trait+'</span><br><span>Start: '+WEAPONS[c.weapon].name+'</span>'); });
  html+='</div></section>'+sekcija('map','🗺 MAPA');
  Object.keys(MAPS).forEach(function(id){ var m=MAPS[id];
    html+=selCard('map',id,m,'<span>'+m.desc+'</span><br><span class="lv">Tezina x'+m.diff+' · 🪙x'+m.coin+' · XPx'+m.xp+'</span>'); });
  html+='</div></section>'+sekcija('diff','⚔ TEŽINA / POWERSCALING');
  Object.keys(DIFFS).forEach(function(id){ var d=DIFFS[id];
    html+=selCard('diff',id,d,'<span>HP x'+d.hp+' · dmg x'+d.dmg+' · horda x'+d.count+'</span><br><span class="lv">🪙x'+d.coin+' · XPx'+d.xp+'</span>'); });
  html+='</div></section>'+sekcija('pet','🐾 PET / LJUBIMAC');
  html+=selCard('pet','none',{name:'BEZ PETA',port:'',unlock:null},'<span>Sam protiv horde. Hrabro.</span>');
  Object.keys(PETS).forEach(function(id){ var pt=PETS[id];
    html+=selCard('pet',id,{name:pt.name,port:pt.spr,unlock:pt.unlock},
      '<span class="lv">'+pt.role+'</span><br><span>'+pt.desc+'</span><br><span>⭐ '+pt.synText+'</span>'); });
  html+='</div></section>'+sekcija('stand','👤 STAND / DUH PRATITELJ');
  html+=selCard('stand','none',{name:'BEZ STANDA',port:'',unlock:null},'<span>Solo. Bez duha iza leđa.</span>');
  Object.keys(STANDS).forEach(function(id){ var st=STANDS[id];
    var own=meta.standsOwned&&meta.standsOwned[id];
    html+=selCard('stand',id,{name:own?st.name:'???',port:own?st.icon:'',unlock:own?null:{arrow:true}},
      '<span class="lv">'+standRarity(id).label+'</span><br><span>'+(own?st.ability+' — '+st.desc:'🏹 Samo Stand Arrow ga budi. Rijedak drop: boss / škrinja / tajna.')+'</span>'); });
  html+='</div></section><div style="font-size:13px;opacity:.9">Neprijatelji skaliraju s vremenom, mapom, tezinom i floorom (kasnije: oklop + strmi HP). Floor 2+ = sljedeća mapa, finalni boss u 7:30, novčići x1.6 po flooru.</div>'
    +'<div style="font-size:13px;opacity:.92">🌱 Seed (opcionalno, isti seed = isti spawni/ponude): <input id="survSeedInput" type="text" placeholder="npr. BUREK123 ili SMORING-... kod" value="'+(meta.sel.seed||'')+'" style="background:rgba(20,14,24,.9);color:#ffe97a;border:1px solid rgba(212,175,55,.8);border-radius:10px;padding:8px 12px;font-size:16px;max-width:78vw"></div>'
    +'<div class="survDolje"><button class="survBtn" id="survMut" type="button" title="'+mut().desc+'">🎲 '+mut().name+'</button><button class="survBtn" id="survSelBack" type="button">✕ Natrag</button>'
    +'<button class="survBtn gold" id="survGo" type="button" style="font-size:20px;padding:10px 30px">▶ KRENI RUN</button></div>';
  panel(html,ostani===true);
  Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'),function(b){ b.onclick=function(){ selSek=b.getAttribute('data-tab'); showSelect(); }; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-sel]'),function(card){
    card.onclick=function(){
      var parts=card.getAttribute('data-sel').split(':'), kind=parts[0], id=parts[1];
      var obj=kind==='char'?CHARACTERS[id]:(kind==='map'?MAPS[id]:(kind==='pet'?(id==='none'?{unlock:null}:PETS[id]):(kind==='stand'?(id==='none'?{unlock:null}:STANDS[id]):DIFFS[id])));
      if(!isUnlocked(kind,id,obj)){
        if(obj.unlock&&obj.unlock.coins&&meta.coins>=obj.unlock.coins){
          meta.coins-=obj.unlock.coins; meta.unlocked[kind+':'+id]=true; saveMeta();
        } else { showSelect(true); return; }
      }
      meta.sel[kind]=id; saveMeta(); newRun(); renderBuild(); showSelect(true); draw();
    };
  });
  $('survMut').onclick=function(){ var ks=Object.keys(MUTATORS);
    meta.sel.mutator=ks[(ks.indexOf(meta.sel.mutator)+1)%ks.length]; saveMeta();
    newRun(); renderBuild(); showSelect(true); draw(); };
  $('survGo').onclick=function(){
    var raw=($('survSeedInput')?$('survSeedInput').value:'').trim();
    if(/^SMORING-/i.test(raw)){ var parts=raw.split('-');
      /* SMORING-SEED-char-map-diff-pet-mutator */
      if(parts[1])meta.sel.seed=parts[1];
      if(CHARACTERS[parts[2]])meta.sel.char=parts[2];
      if(MAPS[parts[3]])meta.sel.map=parts[3];
      if(DIFFS[parts[4]])meta.sel.diff=parts[4];
      if(parts[5]==='none'||PETS[parts[5]])meta.sel.pet=parts[5];
      if(MUTATORS[parts[6]])meta.sel.mutator=parts[6];
    } else meta.sel.seed=raw||'';
    saveMeta(); newRun(); renderBuild(); panel(''); S.paused=false; audioMenu=false; updateMusic(); startLoop();
  };
  $('survSelBack').onclick=function(){ newRun(); renderBuild(); showIntro(); draw(); };
}
function showPowerUps(ostani){
  var html='<h2>⬆ POWERUPS</h2><div>Trajni upgradeovi za bankirane novčiće.<br>🪙 Imaš: <b>'+Math.floor(meta.coins)+'</b></div><div class="survCards">';
  Object.keys(POWERUPS).forEach(function(k){
    var pu=POWERUPS[k], lv=power(k), full=lv>=pu.max, cost=powerCost(k);
    html+='<button class="survCard" type="button" data-pu="'+k+'" '+(full||meta.coins<cost?'disabled style="opacity:.45"':'')+'>'
      +'<img src="'+pu.icon+'" alt=""><b>'+pu.name+'</b><span class="lv">Rank '+lv+'/'+pu.max+'</span><br>'
      +'<span>'+pu.desc+'</span><br><span class="lv">'+(full?'MAX':'🪙 '+cost)+'</span></button>';
  });
  html+='</div><div class="survDolje"><button class="survBtn" id="survPuBack" type="button">✕ Natrag</button>'
    +'<button class="survBtn" id="survPuRefund" type="button">↩ Refund sve ('+meta.spent+' 🪙)</button></div>';
  panel(html,ostani===true);
  Array.prototype.forEach.call(document.querySelectorAll('[data-pu]'),function(card){
    card.onclick=function(){
      var k=card.getAttribute('data-pu'), cost=powerCost(k);
      if(power(k)>=POWERUPS[k].max||meta.coins<cost)return;
      meta.coins-=cost; meta.spent+=cost; meta.power[k]=power(k)+1; saveMeta();
      newRun(); renderBuild(); showPowerUps(true);
    };
  });
  $('survPuBack').onclick=function(){ newRun(); renderBuild(); showIntro(); draw(); };
  $('survPuRefund').onclick=function(){
    meta.coins+=meta.spent; meta.spent=0; meta.power={}; saveMeta();
    newRun(); renderBuild(); showPowerUps();
  };
}
function togglePause(){
  if(!S||S.over)return;
  S.paused=!S.paused;
  if(S.paused)showPause();
  else resumeRun();
}
function showPause(confirmEnd){
  panel('<h2>⏸ PAUZA — FLOOR '+S.floor+' · WAVE '+(S.wave||1)+'/50</h2><div>'+curMap().name+' · '+fmtTime(S.floorTime)
    +' (ukupno '+fmtTime(S.time)+') · Lv '+S.level+' · 💀 '+S.kills+' · 🪙 '+Math.floor(S.coins)
    +buildSummaryHtml()
    +'<br><span style="font-size:12px;opacity:.75">'+statsLine()+'</span>'
    +'<br><span style="font-size:13px;opacity:.9">📊 Neprijatelji sad: HP x'+diffScale().toFixed(1)+' · oklop '+Math.round(enemyArmor({})*100)+'% · mutator '+mut().name+' · 🌱 '+runSeedCode()+'</span></div>'
    +(confirmEnd
      ? '<div style="font-size:18px">Završiti level? Novčići se bankiraju, run završava (nije smrt).</div>'
        +'<button class="survBtn gold" id="survEndYes" type="button" style="font-size:18px;padding:12px 26px">✔ Da, završi level (END)</button>'
        +'<button class="survBtn" id="survEndNo" type="button" style="font-size:18px;padding:12px 26px">✕ Ne, nastavi igrati</button>'
      : volHtml()+'<button class="survBtn gold" id="survResume" type="button" style="font-size:18px;padding:12px 26px">▶ Nastavi (Resume)</button>'
        +'<button class="survBtn" id="survEndLevel" type="button" style="font-size:18px;padding:12px 26px">🏁 Završi level (End level)</button>'
        +'<button class="survBtn" id="survRestart" type="button">🔁 Restart run</button>'
        +'<button class="survBtn" id="survQuit" type="button">✕ Meni (bankiraj i izađi)</button>'));
  if(confirmEnd){
    $('survEndYes').onclick=function(){ endRun('🏁 LEVEL ZAVRŠEN — FLOOR '+S.floor); };
    $('survEndNo').onclick=function(){ showPause(false); };
  } else {
    $('survResume').onclick=togglePause;
    $('survEndLevel').onclick=function(){ showPause(true); };
    $('survRestart').onclick=function(){ bankCoins(); newRun(); renderBuild(); panel(''); startLoop(); };
    $('survQuit').onclick=function(){ saveBest(); bankCoins(); close(); };
  }
}
function showRitual(){ /* kafana ritual: agency vs RNG, risk/reward izbor */
  S.paused=true; sfx('arkana');
  panel('<h2>🍺 KAFANA RITUAL</h2><div style="max-width:560px">Konobar Željko pita: <b>„Što će biti, gazda?”</b><br>Runda za ekipu liječi, gazdina runda donosi novce — ali dovodi ljute goste.</div>'
    +'<button class="survBtn gold" id="ritHeal" type="button" style="font-size:18px;padding:12px 24px">🥟 RUNDA ZA EKIPU — heal 35%</button>'
    +'<button class="survBtn" id="ritCoins" type="button" style="font-size:18px;padding:12px 24px">👑 GAZDINA RUNDA — +'+(60+S.wave*2)+'🪙, dolaze elite</button>');
  $('ritHeal').onclick=function(){ S.p.hp=Math.min(S.p.maxhp,S.p.hp+S.p.maxhp*0.35);
    if(window.SMORING_MASTERY){SMORING_MASTERY.meta.rituals++;SMORING_MASTERY.save();}
    toast('🥟 Ekipa je sita! +35% HP'); burst(S.p.x,S.p.y,'#7ee787',36); resumeRun(); };
  $('ritCoins').onclick=function(){ S.coins+=60+S.wave*2;
    if(window.SMORING_MASTERY){SMORING_MASTERY.meta.rituals++;SMORING_MASTERY.save();}
    banner('👑 GAZDINA RUNDA — ljuti gosti dolaze!');
    for(var i=0;i<3;i++)spawnEnemy(pick(Object.keys(ENEMY_TYPES).filter(function(k){return effTime()>=(ENEMY_TYPES[k].from||0);})),true);
    resumeRun(); };
}
function endRun(title){
  if(!S.masteryDone&&window.SMORING_MASTERY){ S.masteryDone=true;
    SMORING_MASTERY.record('surviving',Math.round(S.kills/25+S.wave/2+(S.perfectDash||0)*3),S.char); }
  S.over=true; S.paused=false; saveBest(); bankCoins(); checkAchievements();
  panel(summaryHtml(title)
    +'<button class="survBtn gold" id="survAgain" type="button" style="font-size:18px">🔁 Opet!</button>'
    +'<button class="survBtn" id="survMenu" type="button">✕ Meni</button>');
  var cp=$('survCopySeed'); if(cp)cp.onclick=function(){ var t=runSeedCode();
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t);
    cp.textContent='✔ Kopirano'; };
  $('survAgain').onclick=function(){ newRun(); renderBuild(); panel(''); startLoop(); };
  $('survMenu').onclick=close;
}

/* ===== spatial grid: upiti (nearest/AoE/separacija/projektili) bez O(n^2) skeniranja ===== */
var GRID_CELL=140;
function buildGrid(){
  var g={};
  for(var i=0;i<S.enemies.length;i++){ var e=S.enemies[i]; e._gi=i;
    var k=Math.floor(e.x/GRID_CELL)+','+Math.floor(e.y/GRID_CELL);
    (g[k]||(g[k]=[])).push(e); }
  S.grid=g;
}
function gridQuery(x,y,r,cb){ /* cb(e) za svakog zivog u radijusu (grubo, celije); vrati false iz cb za prekid */
  if(!S.grid){ for(var i=0;i<S.enemies.length;i++){ var e0=S.enemies[i];
      if(e0.hp>0&&cb(e0)===false)return; } return; }
  var x0=Math.floor((x-r)/GRID_CELL), x1=Math.floor((x+r)/GRID_CELL),
      y0=Math.floor((y-r)/GRID_CELL), y1=Math.floor((y+r)/GRID_CELL);
  for(var cx=x0;cx<=x1;cx++)for(var cy=y0;cy<=y1;cy++){
    var bucket=S.grid[cx+','+cy]; if(!bucket)continue;
    for(var i=0;i<bucket.length;i++){ var e=bucket[i];
      if(e.hp>0&&cb(e)===false)return; } }
}
/* ---------- spawn ---------- */
function spawnPos(){
  var p=S.p, a=rnd(0,Math.PI*2), d=rnd(520,680);
  return {x:clamp(p.x+Math.cos(a)*d,30,AW()-30), y:clamp(p.y+Math.sin(a)*d,30,AH()-30)};
}
function spawnEnemy(type,elite,bossDef){ if(elite&&!bossDef){ sfx('crit'); }
  if(!bossDef&&S.enemies.length>=CAPS.enemiesHard){ /* tvrdi cap: vrati mrtvog, pozivatelji sigurni */
    return {type:type,kind:'chase',x:S.p.x,y:S.p.y,hp:0,maxhp:1,r:10,seed:0,flash:0,kx:0,ky:0}; }
  var t=ENEMY_TYPES[type], pos=spawnPos(), sc=diffScale(), eff=effTime();
  var eliteMult=elite?8*(0.7+0.3*playerPowerScale()):1;
  var e={type:type,spr:t.spr,frames:t.frames||2,name:t.name,kind:t.kind,x:pos.x,y:pos.y,
    hp:t.hp*(elite?Math.pow(sc,0.7)*eliteMult:sc), maxhp:t.hp*(elite?Math.pow(sc,0.7)*eliteMult:sc),
    dmg:t.dmg*(1+eff/300)*curDiff().dmg*floorMults().dmg*mut().dmg*(elite?1.8:1),
    spd:t.spd*rnd(0.9,1.1)*curDiff().spd*mut().spd*(elite?0.85:1)
      *(1+Math.min(0.18,Math.max(0,eff-900)/4000)+(S.floor-1)*0.03),
    r:t.r*(elite?1.7:1), xp:t.xp*(elite?10:1),
    shield:t.kind==='shielded'?t.hp*sc*0.8:0, specT:rnd(2,4), buried:0,
    elite:!!elite, boss:false, kx:0,ky:0, flash:0, slowT:0, stunT:0, poisonT:0, poisonDps:0, shootT:rnd(1.2,2.2), chargeT:rnd(1.5,3),
    state:'chase', stateT:0, cdx:0, cdy:0, seed:rnd(0,9), touchCd:0, spawnT:0.45};
  if(bossDef){
    e.boss=true; e.spr=bossDef.spr; e.name=bossDef.name; e.kind='boss';
    e.final=!!bossDef.final; e.purple=!!bossDef.purple; e.bossChest=!!bossDef.bossChest;
    e.hp=e.maxhp=bossDef.hp;
    e.dmg=bossDef.dmg*(1+(S.floor-1)*0.25+Math.max(0,S.floorTime-600)/1800)*curDiff().dmg;
    e.spd=bossDef.spd; e.r=bossDef.r; e.xp=bossDef.xp;
    e.shootT=2.4; e.chargeT=4;
    S.boss=e; e.spawnT=0; sfx('najava'); spawnVfx('boss_phase',e.x,e.y-40,520); spawnVfx('mega_boss_najava',e.x,e.y-40,460); spawnVfx('mega_boss_krug',e.x,e.y+6,520); spawnVfx('mega_boss_macevi',e.x,e.y-46,380); toast('⚠ '+bossDef.name+' ⚠'); juiceShake(9); S.bossIntroT=REDUCED?0:1.6; flashFx('#ff2038',0.20); hitStop(0.06);
  }
  if(elite&&!bossDef){ spawnVfx('mega_spawn_ljubicasti',e.x,e.y+4,300); e.affix=pick(ELITE_AFFIXES);
    if(e.affix.id==='brzi')e.spd*=1.28;
    if(e.affix.id==='oklopni')e.shield=e.maxhp*0.45;
    if(e.affix.id==='bijesni')e.dmg*=1.35;
    if(e.affix.id==='divovski'){ e.hp=e.maxhp*=1.6; e.r*=1.22; e.spd*=0.85; }
  }
  dexAdd('enemies',type);
  resolveSolids(e,Math.min(e.r,30)); S.enemies.push(e); return e;
}
function spawnWave(dt){
  S.spawnT-=dt;
  if((S.spawnT>0||S.enemies.length>=CAPS.enemies)&&!(S.wave>=50&&!S.finalSpawned&&!S.floorWon))return; /* final boss ne ceka spawn timer */
  var t=S.floorTime, eff=effTime();
  S.spawnT=Math.max(0.20, 1.15 - eff*0.0016);
  if(S.boss&&S.boss.final&&S.enemies.length>55)return; /* tijekom final bossa horde su ogranicene */
  var batch=Math.round((1+Math.floor(eff/75)+Math.floor((S.wave||1)/18)+irnd(0,1))*curDiff().count*floorMults().count);
  var pool=Object.keys(ENEMY_TYPES).filter(function(k){ return eff>=(ENEMY_TYPES[k].from||0); });
  var bias=curMap().bias.filter(function(k){ return ENEMY_TYPES[k]&&eff>=(ENEMY_TYPES[k].from||0)-60; });
  for(var i=0;i<batch;i++){
    var k=(bias.length&&R()<0.45)?pick(bias):pick(pool);
    if(eff<40)k='drekavac';
    /* kasno: manje slabih, vise jakih jedinica (elite u valu) */
    var eliteChance=eff>900?Math.min(0.10,(eff-900)/9000+(S.floor-1)*0.02):0;
    spawnEnemy(k,R()<eliteChance);
  }
  S.formT-=dt;
  if(S.formT<=0&&t>60){ S.formT=rnd(42,58);
    var form=pick(['ring','line','swarm']);
    toast(form==='ring'?'⭕ FORMACIJA: PRSTEN!':(form==='line'?'➖ FORMACIJA: LINIJA!':'🐜 FORMACIJA: ROJ!'));
    var fn=form==='swarm'?26:16, fa=rnd(0,6.28);
    for(var fi=0;fi<fn&&S.enemies.length<CAPS.enemies+10;fi++){
      var fe=spawnEnemy(form==='swarm'?'zohar':pick(pool),false);
      if(form==='ring'){ fe.x=clamp(S.p.x+Math.cos(fa+fi/fn*6.28)*460,30,AW()-30);
        fe.y=clamp(S.p.y+Math.sin(fa+fi/fn*6.28)*460,30,AH()-30); }
      else if(form==='line'){ fe.x=clamp(S.p.x+Math.cos(fa)*520-Math.sin(fa)*(fi-fn/2)*44,30,AW()-30);
        fe.y=clamp(S.p.y+Math.sin(fa)*520+Math.cos(fa)*(fi-fn/2)*44,30,AH()-30); }
      else { fe.x=clamp(S.p.x+Math.cos(fa)*560+rnd(-90,90),30,AW()-30);
        fe.y=clamp(S.p.y+Math.sin(fa)*560+rnd(-90,90),30,AH()-30); }
    } }
  if(t>S.eliteT){ S.eliteT=t+Math.max(26,rnd(55,80)-Math.max(0,eff-600)/28-(S.floor-1)*8);
    spawnEnemy(pick(pool),true); toast('⭐ ELITA!'); }
  if(t>S.miniT){ S.miniT=t+150;
    var mb=pick(MINI_BOSSES.filter(function(m){ return m.spr!==curMap().boss; })); /* finalni boss mape ostaje iznenadenje */
    spawnEnemy('krampus',false,{spr:mb.spr,name:mb.name,hp:bossHp(1800),dmg:22,spd:62,r:44,xp:60}); }
  if(S.bossEvents.length&&t>=S.bossEvents[0]){ var bt=S.bossEvents.shift();
    spawnEnemy('krampus',false,{spr:'assets/surviving/boss_gazdatame.png',
      name:'GAZDA TAME',hp:bossHp(6500),dmg:30,spd:70,r:56,xp:300,bossChest:true}); }
  if(S.purpleEvents.length&&t>=S.purpleEvents[0]){ S.purpleEvents.shift();
    spawnEnemy('vjestica',false,{spr:'assets/surviving/boss_cuvac.png',
      name:'LJUBIČASTI ČUVAR',hp:bossHp(2000),dmg:24,spd:76,r:42,xp:80,purple:true});
    toast('🟣 LJUBIČASTI ČUVAR — arkana!'); }
  if(!S.floorWon&&S.wave>=50&&!S.finalSpawned){ S.finalSpawned=true;
    var fb=spawnEnemy('krampus',false,{spr:curMap().boss,
      name:curMap().bossName+' — FINAL BOSS · WAVE 50 · FLOOR '+S.floor,hp:bossHp(17000),dmg:38,spd:78,r:64,xp:900,final:true,bossChest:true});
    fb.phase=1; fb.slamT=5; fb.addT=10; fb.baseSpd=fb.spd; fb.baseDmg=fb.dmg;
    banner('☠ WAVE 50 — FINAL BOSS: '+curMap().bossName+'! ☠'); S.shake=Math.max(S.shake,16);
    burst(fb.x,fb.y-30,'#ff4040',70); }
  if(S.endless&&t>S.endlessBossT){ S.endlessBossT=t+300;
    spawnEnemy('krampus',false,{spr:'assets/surviving/boss_gazdatame.png',
      name:'GAZDA TAME — OPET',hp:bossHp(6500),dmg:34,spd:72,r:56,xp:400,bossChest:true}); }
  if(!S.eventDone&&t>S.eventT){ S.eventDone=true;
    var ge=spawnEnemy('sob',true); ge.encounter='zlatni'; ge.name='🦌 ZLATNI SOB'; ge.spd*=1.55; ge.hp=ge.maxhp*=0.55;
    banner('🦌 ZLATNI SOB! Uhvati ga prije nego pobjegne — velika nagrada!'); sfx('arkana'); }
  if(t>S.chestT){ S.chestT=t+rnd(45,65);
    var pos=spawnPos(); pos.x=clamp(S.p.x+rnd(-520,520),60,AW()-60); pos.y=clamp(S.p.y+rnd(-520,520),60,AH()-60);
    pos=freePoint(pos.x,pos.y); S.chests.push({x:pos.x,y:pos.y,kind:'chest',cost:Math.round((12+Math.floor(eff/28))*floorMults().coin),warnT:0}); toast('🧰 Škrinja se pojavila!'); }
  if(t>S.shrineT){ S.shrineT=t+rnd(85,115);
    var pos2={x:clamp(S.p.x+rnd(-520,520),60,AW()-60),y:clamp(S.p.y+rnd(-520,520),60,AH()-60)};
    pos2=freePoint(pos2.x,pos2.y); S.chests.push({x:pos2.x,y:pos2.y,kind:pick(['vacuum','heal','curse','xp']),cost:0,warnT:0}); toast('✨ Svetište se pojavilo!'); }
}

/* ===== eventi: svakih ~4-5 min jedan (ne tijekom final bossa) ===== */
function runEvent(){
  var kind=pick(['gemovi','gozba','pomrcina']);
  stats.events++; saveStats(); checkAchievements();
  if(kind==='gemovi'){
    banner('🌧 KIŠA GEMOVA! Skupljaj hranu s neba!');
    for(var i=0;i<24;i++){ var a=rnd(0,6.28), d=rnd(160,540);
      dropGem(clamp(S.p.x+Math.cos(a)*d,60,AW()-60),clamp(S.p.y+Math.sin(a)*d,60,AH()-60),irnd(2,5)); }
    burst(S.p.x,S.p.y-40,'#9be7ff',40); sfx('arkana'); spawnVfx('mega_env_kisa',S.p.x,S.p.y-60,520); spawnVfx('mega_pickup_dragulj',S.p.x,S.p.y-70,240);
  } else if(kind==='gozba'){
    banner('🍽 KAFANSKA GOZBA! Hrana oko tebe — jedi!');
    for(var j=0;j<5;j++){ var a2=j/5*6.28+rnd(-0.3,0.3);
      pushDrop({x:clamp(S.p.x+Math.cos(a2)*rnd(120,240),60,AW()-60),
        y:clamp(S.p.y+Math.sin(a2)*rnd(120,240),60,AH()-60),kind:'food',v:18,spr:foodSpr()}); }
    pushDrop({x:S.p.x+rnd(-90,90),y:S.p.y+rnd(-90,90),kind:'coinbag',v:irnd(10,18)});
    burst(S.p.x,S.p.y-24,'#7ee787',36); sfx('hrana'); spawnVfx('mega_env_latice',S.p.x,S.p.y-50,460); spawnVfx('mega_loot_eksplozija',S.p.x,S.p.y-20,360);
  } else {
    S.eclipseT=20;
    banner('🌑 POMRČINA 20s: +25% damage, +50% novcica — ali horde su brze!');
    sfx('najava'); flashFx('#2a1040',0.30); spawnVfx('mega_dark_vrtlog',S.p.x,S.p.y-50,520); spawnVfx('mega_env_magla',S.p.x,S.p.y+10,560);
  }
}
/* ---------- borba ---------- */
function nearest(x,y,maxD,exclude){
  var best=null,bd=maxD*maxD;
  gridQuery(x,y,maxD,function(e){ if(e===exclude)return;
    var dx=e.x-x; if(dx*dx>bd)return; /* early-out po osi */
    var d=dx*dx+(e.y-y)*(e.y-y); if(d<bd){bd=d;best=e;} });
  return best;
}
function addNum(x,y,txt,color,big){
  if(S.nums.length>=CAPS.nums){ if(!big)return; S.nums.shift(); } /* mali brojevi se gase kad je guzva */
  S.nums.push({x:x+rnd(-8,8),y:y-24,txt:txt,color:color||'#fff',t:0.75,age:0,big:!!big});
}
function partCap(){
  /* Aspect 112 perf cap: O(n) u jednom prolazu (prije scan+splice po
     cestici = O(n^2) bas kad je overflow najveci). Pravila ista:
     vazne (bolt/beam/arc/impact) ostaju, od ostalih ostaju najnovije;
     ako vaznih ima vise od capa, ostaju najnovije vazne. */
  var cap=REDUCED?150:CAPS.parts, a=S.parts;
  if(!a||a.length<=cap)return;
  var imp=0,i,pt;
  for(i=0;i<a.length;i++){ pt=a[i]; if(pt.bolt||pt.beam||pt.arc||pt.impact)imp++; }
  var keepImp=Math.min(imp,cap), keepRest=cap-keepImp, seenImp=0, seenRest=0, keep=new Array(a.length);
  for(i=a.length-1;i>=0;i--){ pt=a[i];
    if(pt.bolt||pt.beam||pt.arc||pt.impact){ keep[i]=seenImp<keepImp; seenImp++; }
    else { keep[i]=seenRest<keepRest; seenRest++; } }
  S.parts=a.filter(function(_,j){ return keep[j]; });
}
/* ===== VFX PRECISE: kontrolirana randomizacija =====
   Random smije mijenjati samo sitne cestice (iskre, velicina, mala
   rotacija/brzina), nikad mjesto/smjer/vrijeme udara. Za ponovljive
   efekte seed dolazi iz eventId-a napada + instance, pa isti dogadaj
   uvijek izgleda isto; bez seeda varijacija je i dalje ogranicena. */
function vfxRng(seed){
  if(seed==null)return R;
  return seededRand(hashSeed(String(seed)));
}
function burst(x,y,color,n,opts){
  opts=opts||{}; var rr=vfxRng(opts.seed!=null?opts.seed:opts.eventId);
  n=REDUCED?Math.ceil(n/3):n;
  for(var i=0;i<n;i++){ var a=rr()*Math.PI*2,sp=40+rr()*150;
    S.parts.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0.25+rr()*0.35,color:color,r:2+rr()*3,grav:260,eventId:opts.eventId||null}); }
  partCap();
}
function sparks(x,y,ang,color,n,opts){ /* hit sparks: tocno na kontaktu, u smjeru udarca */
  opts=opts||{}; var rr=vfxRng(opts.seed!=null?opts.seed:opts.eventId);
  if(REDUCED)n=Math.ceil(n/3);
  for(var i=0;i<n;i++){ var a=ang+(rr()-0.5)*1.4,sp=160+rr()*260;
    S.parts.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-40,t:0.12+rr()*0.18,color:color||'#ffe97a',r:1.6+rr()*1.8,grav:520,line:true,eventId:opts.eventId||null}); }
  partCap();
}
function crumbs(x,y,n,opts){
  opts=opts||{}; var rr=vfxRng(opts.seed!=null?opts.seed:opts.eventId);
  var cols=['#e8b96a','#c98a3e','#f2d8a0','#a85a24'];
  for(var i=0;i<(REDUCED?3:n);i++){ var a=rr()*Math.PI*2,sp=50+rr()*160;
    S.parts.push({x:x,y:y-16,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-130,t:0.35+rr()*0.4,color:cols[Math.floor(rr()*cols.length)],r:2.4+rr()*2.2,grav:640,square:true,rot:rr()*6.28,eventId:opts.eventId||null}); }
  partCap();
}
function poof(x,y,big,opts){
  opts=opts||{}; var rr=vfxRng(opts.seed!=null?opts.seed:opts.eventId);
  for(var i=0;i<(REDUCED?3:(big?16:7));i++){ var a=rr()*Math.PI*2,sp=18+rr()*(big?102:52);
    S.parts.push({x:x+(rr()-0.5)*24,y:y-4-rr()*30,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-46,t:0.4+rr()*0.45,
      color:'rgba(205,195,220,0.75)',r:7+rr()*(big?13:6),grow:26,grav:-60,eventId:opts.eventId||null}); }
  partCap();
}
function trailDot(x,y,color,r,opts){ if(REDUCED)return; opts=opts||{};
  var rr=vfxRng(opts.seed!=null?opts.seed:opts.eventId);
  if(S.parts.length<CAPS.parts-20)
  S.parts.push({x:x+(rr()-0.5)*10,y:y+(rr()-0.5)*10,vx:(rr()-0.5)*28,vy:-30+rr()*24,t:0.32,color:color,r:r||3,grav:0,eventId:opts.eventId||null}); }

/* ============ WEAPON TRAILS PER STYLE (aspect 65) ============
   One table for every projectile weapon: own silhouette + colour + motion.
   Base weapons by proj kind; weapon-pack (wsproj) by its vfx family, tinted
   with the weapon's own colour, so 48 pack weapons do not share one cream
   dot. [shape,color,r,vy,grav]; shape null = round dot (dim smoke only,
   where a soft puff IS the silhouette). Trail only while flying. */
var TRAIL65={
  dim:['ring','rgba(220,220,230,0.8)',6.5,-46,-70],
  noz:['line','#e8ecf4',2.4,0,0], lopta:['line','#f4f1e8',2.8,0,0],
  cevap:['square','#a85a24',3.2,42,360], cevapi:['square','#a85a24',3.2,42,360], petpoison:['ring','#7ae05a',3.4,26,220],
  papuca:['line','#ff8fb0',2.8,10,120], petarda:['star','#ffd23e',3.4,-16,60],
  rakija:['drop','#ff9a3e',3.8,-58,-120], gemist:['ring','#d8e26e',3.6,-40,-60],
  mreza:['ring','#c9c9c9',4.2,30,260], svijeca:['drop','#ffbe50',3.8,-64,-140]};
var TRAIL65_VFX={ /* weapon-pack vfx family -> silhouette + motion */
  rez:['line',0,0], vjetar:['line',-10,-30], munja:['bolt',0,0],
  eksplozija:['star',24,300], aura_zlatna:['star',-34,-40], aura_bordo:['ring',-20,-30],
  vatreni_stup:['drop',-66,-150], ui_iskra:['star',-12,0], sjene_ruke:['line',-6,-40],
  stit_mjehur:['ring',-26,-50], slap:['drop',36,320], buff:['star',-40,-60],
  mjehurici:['ring',-44,-70], dim:['ring',-50,-80], lisce:['leaf',20,140],
  plijen:['square',40,340], logorska_vatra:['drop',-60,-140], prizivanje:['ring',-30,-50],
  magla:['ring',-18,-40], debuff:['shard',40,360], magijski_krug_zlatni:['ring',-24,-40]};
function trail65(pr){
  if(REDUCED||S.parts.length>=CAPS.parts-30)return;
  var st=TRAIL65[pr.kind], col, shape, r, vy, grav;
  if(st){ shape=st[0]; col=st[1]; r=st[2]; vy=st[3]; grav=st[4]; }
  else if(pr.kind==='wsproj'){
    var d=pr.wid&&WS_WEAPONS[pr.wid], fam=(d&&TRAIL65_VFX[d.vfx])||['line',0,0];
    shape=fam[0]; vy=fam[1]; grav=fam[2]; r=shape==='ring'?4:3.2;
    col=(d&&d.color)||'#ffe9a8';
  } else return;
  S.parts.push({x:pr.x,y:pr.y,vx:-(pr.vx||0)*0.05,vy:vy-(pr.vy||0)*0.05,
    t:0.34,color:col,r:r,grav:grav,shape:shape,
    rot:Math.atan2(pr.vy||0,pr.vx||1),
    line:shape==='line',square:shape==='square'});
}
/* Tocna tocka kontakta: rub mete prema napadacu (ili eksplicitna
   pozicija projektila/sudara iz opts). Bez pogotka nema impacta:
   impact se spawna samo iz damageEnemy / wall-hit grane. */
function contactPoint(e,ang,opts){
  opts=opts||{};
  if(opts.x!=null&&opts.y!=null)return {x:opts.x,y:opts.y};
  var rr=Math.max(8,(e.r||24)*0.62);
  return {x:e.x-Math.cos(ang||0)*rr,y:e.y-18-Math.sin(ang||0)*rr*0.55};
}
function wallImpact(x,y,ang,color,eventId){
  /* udarac u zid/solid: efekt tocno na mjestu sudara, iskre natrag */
  sparks(x,y,(ang||0)+Math.PI,color||'#ffe9a8',REDUCED?2:5,{eventId:eventId});
  burst(x,y,color||'#c9b896',REDUCED?2:5,{eventId:eventId});
}
function projWallHit(pr,px,py){
  /* vraca {x,y,ang,nx,ny} ako je segment px,py -> pr.x,pr.y pogodio
     rub arene ili solid; inace null. Lopta se odbija, ostali stanu. */
  var W=AW(),H=AH(),m=26;
  if(pr.x<m||pr.x>W-m||pr.y<m||pr.y>H-m){
    var cx=clamp(pr.x,m,W-m),cy=clamp(pr.y,m,H-m);
    return {x:cx,y:cy,ang:Math.atan2(pr.vy,pr.vx),
      nx:pr.x<m?1:(pr.x>W-m?-1:0),ny:pr.y<m?1:(pr.y>H-m?-1:0)};
  }
  if(S.layout&&S.layout.solids){
    for(var i=0;i<S.layout.solids.length;i++){ var sol=S.layout.solids[i];
      var rr=sol.r+(pr.r||8)*0.45;
      if(Math.abs(pr.x-sol.x)>rr||Math.abs(pr.y-sol.y)>rr)continue;
      var dx=pr.x-sol.x,dy=pr.y-sol.y,d=Math.sqrt(dx*dx+dy*dy);
      if(d<rr&&d>0.01){
        /* kontakt na rubu solida prema dolazecem projektilu */
        return {x:sol.x+dx/d*sol.r,y:sol.y+dy/d*sol.r-10,
          ang:Math.atan2(pr.vy,pr.vx),nx:dx/d,ny:dy/d};
      }
    }
  }
  return null;
}
/* VFX: vlastiti generirani stripovi 128px */
var VFX={
  void_scythe:[12,30],void_singularity:[10,20],sonic_slash:[9,30],thunder:[10,30],thunder_static:[8,30],
  fire_cast:[12,30],fire_impact:[10,20],arcane_cast:[16,30],acid:[11,20],ice:[7,30],lightning:[4,30],
  poison:[8,10],curse:[8,10],curse_slash:[8,10],explosion:[12,12],slam:[12,12],slash:[8,12],crit:[8,12],
  heal:[12,12],gothic_ring:[13,24],gothic_swirl:[12,24],gothic_burst:[10,24],gothic_sun:[16,24],magic_burst:[12,24],slash_x:[17,24],
  /* novi set iz pravih stripova (art_anim_surviving.py): [okviri,fps,putanja] */
  fusion_inferno:[12,18,'assets/anim-surviving/vfx2_fusion_inferno.png'],
  fusion_thunder:[10,22,'assets/anim-surviving/vfx2_fusion_thunder.png'],
  fusion_gozba:[16,20,'assets/anim-surviving/vfx2_fusion_gozba.png'],
  fusion_oluja:[17,24,'assets/anim-surviving/vfx2_fusion_oluja.png'],
  evo_burst:[10,20,'assets/anim-surviving/vfx2_evo_burst.png'],
  pickup:[12,20,'assets/anim-surviving/vfx2_pickup.png'],
  levelup:[13,18,'assets/anim-surviving/vfx2_levelup.png'],
  dashfx:[9,26,'assets/anim-surviving/vfx2_dash.png'],
  hurtfx:[8,22,'assets/anim-surviving/vfx2_hurt.png'],
  victoryfx:[12,16,'assets/anim-surviving/vfx2_victory.png'],
  pet_evo:[16,18,'assets/anim-surviving/vfx2_pet_evo.png'],
  boss_phase:[10,18,'assets/anim-surviving/vfx2_boss_phase.png'],
  smoke:[12,16,'assets/anim-surviving/vfx2_smoke.png'],
  frost:[8,22,'assets/anim-surviving/vfx2_frost.png'],
  /* stilovi napada (art_attack_vfx.py): 8 okvira, dijele ih Maker/Campaign/odred */
  atk_macevacki:[8,18,'assets/anim-surviving/atk_macevacki.png'],
  atk_boksacki:[8,18,'assets/anim-surviving/atk_boksacki.png'],
  atk_brzi:[8,18,'assets/anim-surviving/atk_brzi.png'],
  atk_teski:[8,18,'assets/anim-surviving/atk_teski.png'],
  atk_magijski:[8,18,'assets/anim-surviving/atk_magijski.png'],
  atk_vatreni:[8,18,'assets/anim-surviving/atk_vatreni.png'],
  atk_ledeni:[8,18,'assets/anim-surviving/atk_ledeni.png'],
  atk_otrovni:[8,18,'assets/anim-surviving/atk_otrovni.png'],
  atk_sveti:[8,18,'assets/anim-surviving/atk_sveti.png'],
  atk_divlji:[8,18,'assets/anim-surviving/atk_divlji.png'],
  /* VFX MEGAPACK (art_vfx_megapack.py): najava->rast->VRH->raspad */
  mega_slash_srebrni:[8,18,'assets/anim-surviving/mega_slash_srebrni.png'],
  mega_slash_krvavi:[8,18,'assets/anim-surviving/mega_slash_krvavi.png'],
  mega_slash_dvostruki:[8,18,'assets/anim-surviving/mega_slash_dvostruki.png'],
  mega_slash_kandze:[8,18,'assets/anim-surviving/mega_slash_kandze.png'],
  mega_strike_zlatni:[8,18,'assets/anim-surviving/mega_strike_zlatni.png'],
  mega_strike_kameni:[8,18,'assets/anim-surviving/mega_strike_kameni.png'],
  mega_strike_crveni:[8,18,'assets/anim-surviving/mega_strike_crveni.png'],
  mega_projectile_zlatni:[8,18,'assets/anim-surviving/mega_projectile_zlatni.png'],
  mega_projectile_crveni:[8,18,'assets/anim-surviving/mega_projectile_crveni.png'],
  mega_projectile_ljubicasti:[8,18,'assets/anim-surviving/mega_projectile_ljubicasti.png'],
  mega_magic_pentagram:[8,18,'assets/anim-surviving/mega_magic_pentagram.png'],
  mega_magic_vrtlog:[8,18,'assets/anim-surviving/mega_magic_vrtlog.png'],
  mega_magic_stup:[8,18,'assets/anim-surviving/mega_magic_stup.png'],
  mega_fire_val:[8,18,'assets/anim-surviving/mega_fire_val.png'],
  mega_fire_kugla:[8,18,'assets/anim-surviving/mega_fire_kugla.png'],
  mega_fire_prsten:[8,18,'assets/anim-surviving/mega_fire_prsten.png'],
  mega_ice_kristali:[8,18,'assets/anim-surviving/mega_ice_kristali.png'],
  mega_ice_pahulja:[8,18,'assets/anim-surviving/mega_ice_pahulja.png'],
  mega_ice_prsten:[8,18,'assets/anim-surviving/mega_ice_prsten.png'],
  mega_poison_oblak:[8,18,'assets/anim-surviving/mega_poison_oblak.png'],
  mega_poison_lubanja:[8,18,'assets/anim-surviving/mega_poison_lubanja.png'],
  mega_holy_kriz:[8,18,'assets/anim-surviving/mega_holy_kriz.png'],
  mega_holy_krila:[8,18,'assets/anim-surviving/mega_holy_krila.png'],
  mega_holy_prsten:[8,18,'assets/anim-surviving/mega_holy_prsten.png'],
  mega_dark_vrtlog:[8,18,'assets/anim-surviving/mega_dark_vrtlog.png'],
  mega_dark_kosa:[8,18,'assets/anim-surviving/mega_dark_kosa.png'],
  mega_dark_stup:[8,18,'assets/anim-surviving/mega_dark_stup.png'],
  mega_ultimate_vrtlog:[8,18,'assets/anim-surviving/mega_ultimate_vrtlog.png'],
  mega_ultimate_stup:[8,18,'assets/anim-surviving/mega_ultimate_stup.png'],
  mega_ultimate_kruna:[8,18,'assets/anim-surviving/mega_ultimate_kruna.png'],
  mega_ultimate_oci:[8,18,'assets/anim-surviving/mega_ultimate_oci.png'],
  mega_impact_zvijezda:[8,18,'assets/anim-surviving/mega_impact_zvijezda.png'],
  mega_impact_prasina:[8,18,'assets/anim-surviving/mega_impact_prasina.png'],
  mega_hit_bljesak:[8,18,'assets/anim-surviving/mega_hit_bljesak.png'],
  mega_hit_rez:[8,18,'assets/anim-surviving/mega_hit_rez.png'],
  mega_death_duh:[8,18,'assets/anim-surviving/mega_death_duh.png'],
  mega_death_grob:[8,18,'assets/anim-surviving/mega_death_grob.png'],
  mega_death_prasina:[8,18,'assets/anim-surviving/mega_death_prasina.png'],
  mega_status_otrov:[8,18,'assets/anim-surviving/mega_status_otrov.png'],
  mega_status_vatra:[8,18,'assets/anim-surviving/mega_status_vatra.png'],
  mega_status_led:[8,18,'assets/anim-surviving/mega_status_led.png'],
  mega_status_munja:[8,18,'assets/anim-surviving/mega_status_munja.png'],
  mega_status_stit:[8,18,'assets/anim-surviving/mega_status_stit.png'],
  mega_status_buff:[8,18,'assets/anim-surviving/mega_status_buff.png'],
  mega_status_debuff:[8,18,'assets/anim-surviving/mega_status_debuff.png'],
  mega_status_san:[8,18,'assets/anim-surviving/mega_status_san.png'],
  mega_status_kletva:[8,18,'assets/anim-surviving/mega_status_kletva.png'],
  mega_aura_plava:[8,18,'assets/anim-surviving/mega_aura_plava.png'],
  mega_aura_ljubicasta:[8,18,'assets/anim-surviving/mega_aura_ljubicasta.png'],
  mega_aura_zlatna:[8,18,'assets/anim-surviving/mega_aura_zlatna.png'],
  mega_aura_crvena:[8,18,'assets/anim-surviving/mega_aura_crvena.png'],
  mega_trail_crveni:[8,18,'assets/anim-surviving/mega_trail_crveni.png'],
  mega_trail_plavi:[8,18,'assets/anim-surviving/mega_trail_plavi.png'],
  mega_trail_ljubicasti:[8,18,'assets/anim-surviving/mega_trail_ljubicasti.png'],
  mega_trail_zeleni:[8,18,'assets/anim-surviving/mega_trail_zeleni.png'],
  mega_trail_zlatni:[8,18,'assets/anim-surviving/mega_trail_zlatni.png'],
  mega_env_kisa:[8,18,'assets/anim-surviving/mega_env_kisa.png'],
  mega_env_snijeg:[8,18,'assets/anim-surviving/mega_env_snijeg.png'],
  mega_env_latice:[8,18,'assets/anim-surviving/mega_env_latice.png'],
  mega_env_lisce:[8,18,'assets/anim-surviving/mega_env_lisce.png'],
  mega_env_vjetar:[8,18,'assets/anim-surviving/mega_env_vjetar.png'],
  mega_env_magla:[8,18,'assets/anim-surviving/mega_env_magla.png'],
  mega_weather_oluja:[8,18,'assets/anim-surviving/mega_weather_oluja.png'],
  mega_weather_sunce:[8,18,'assets/anim-surviving/mega_weather_sunce.png'],
  mega_ground_pukotina:[8,18,'assets/anim-surviving/mega_ground_pukotina.png'],
  mega_ground_lava:[8,18,'assets/anim-surviving/mega_ground_lava.png'],
  mega_ground_led:[8,18,'assets/anim-surviving/mega_ground_led.png'],
  mega_ground_kamenje:[8,18,'assets/anim-surviving/mega_ground_kamenje.png'],
  mega_interakcija_usklicnik:[8,18,'assets/anim-surviving/mega_interakcija_usklicnik.png'],
  mega_interakcija_upitnik:[8,18,'assets/anim-surviving/mega_interakcija_upitnik.png'],
  mega_interakcija_skrinja:[8,18,'assets/anim-surviving/mega_interakcija_skrinja.png'],
  mega_pickup_novcic:[8,18,'assets/anim-surviving/mega_pickup_novcic.png'],
  mega_pickup_dragulj:[8,18,'assets/anim-surviving/mega_pickup_dragulj.png'],
  mega_pickup_napitak:[8,18,'assets/anim-surviving/mega_pickup_napitak.png'],
  mega_pickup_kljuc:[8,18,'assets/anim-surviving/mega_pickup_kljuc.png'],
  mega_ui_levelup:[8,18,'assets/anim-surviving/mega_ui_levelup.png'],
  mega_ui_kvacica:[8,18,'assets/anim-surviving/mega_ui_kvacica.png'],
  mega_ui_krizic:[8,18,'assets/anim-surviving/mega_ui_krizic.png'],
  mega_ui_strelica:[8,18,'assets/anim-surviving/mega_ui_strelica.png'],
  mega_ui_bljesak:[8,18,'assets/anim-surviving/mega_ui_bljesak.png'],
  mega_portal_plavi:[8,18,'assets/anim-surviving/mega_portal_plavi.png'],
  mega_portal_ljubicasti:[8,18,'assets/anim-surviving/mega_portal_ljubicasti.png'],
  mega_portal_crveni:[8,18,'assets/anim-surviving/mega_portal_crveni.png'],
  mega_portal_luk:[8,18,'assets/anim-surviving/mega_portal_luk.png'],
  mega_summon_krug:[8,18,'assets/anim-surviving/mega_summon_krug.png'],
  mega_summon_duh:[8,18,'assets/anim-surviving/mega_summon_duh.png'],
  mega_summon_krila:[8,18,'assets/anim-surviving/mega_summon_krila.png'],
  mega_summon_stup:[8,18,'assets/anim-surviving/mega_summon_stup.png'],
  mega_character_teleport:[8,18,'assets/anim-surviving/mega_character_teleport.png'],
  mega_character_heal:[8,18,'assets/anim-surviving/mega_character_heal.png'],
  mega_character_stit:[8,18,'assets/anim-surviving/mega_character_stit.png'],
  mega_boss_najava:[8,18,'assets/anim-surviving/mega_boss_najava.png'],
  mega_boss_krug:[8,18,'assets/anim-surviving/mega_boss_krug.png'],
  mega_boss_kristali:[8,18,'assets/anim-surviving/mega_boss_kristali.png'],
  mega_boss_oci:[8,18,'assets/anim-surviving/mega_boss_oci.png'],
  mega_transition_magla:[8,18,'assets/anim-surviving/mega_transition_magla.png'],
  mega_transition_bljesak:[8,18,'assets/anim-surviving/mega_transition_bljesak.png'],
  mega_transition_vrtlog:[8,18,'assets/anim-surviving/mega_transition_vrtlog.png'],
  mega_special_kruna:[8,18,'assets/anim-surviving/mega_special_kruna.png'],
  mega_special_lovor:[8,18,'assets/anim-surviving/mega_special_lovor.png'],
  mega_special_zastava:[8,18,'assets/anim-surviving/mega_special_zastava.png'],
  mega_special_grb:[8,18,'assets/anim-surviving/mega_special_grb.png'],
  mega_slash_kombo:[8,18,'assets/anim-surviving/mega_slash_kombo.png'],
  mega_projectile_vatrena:[8,18,'assets/anim-surviving/mega_projectile_vatrena.png'],
  mega_projectile_ledena:[8,18,'assets/anim-surviving/mega_projectile_ledena.png'],
  mega_projectile_otrovna:[8,18,'assets/anim-surviving/mega_projectile_otrovna.png'],
  mega_holy_zraka:[8,18,'assets/anim-surviving/mega_holy_zraka.png'],
  mega_magic_val:[8,18,'assets/anim-surviving/mega_magic_val.png'],
  mega_magic_telekineza:[8,18,'assets/anim-surviving/mega_magic_telekineza.png'],
  mega_summon_vuk:[8,18,'assets/anim-surviving/mega_summon_vuk.png'],
  mega_summon_golem:[8,18,'assets/anim-surviving/mega_summon_golem.png'],
  mega_boss_macevi:[8,18,'assets/anim-surviving/mega_boss_macevi.png'],
  mega_special_bacva:[8,18,'assets/anim-surviving/mega_special_bacva.png'],
  mega_special_fenjer:[8,18,'assets/anim-surviving/mega_special_fenjer.png'],
  mega_particle_glitter:[8,18,'assets/anim-surviving/mega_particle_glitter.png'],
  mega_particle_iskre:[8,18,'assets/anim-surviving/mega_particle_iskre.png'],
  mega_smoke_dim:[8,18,'assets/anim-surviving/mega_smoke_dim.png'],
  mega_smoke_ljubicasti:[8,18,'assets/anim-surviving/mega_smoke_ljubicasti.png'],
  mega_water_prskanje:[8,18,'assets/anim-surviving/mega_water_prskanje.png'],
  mega_water_val:[8,18,'assets/anim-surviving/mega_water_val.png'],
  mega_explosion_velika:[8,18,'assets/anim-surviving/mega_explosion_velika.png'],
  mega_debris_komadi:[8,18,'assets/anim-surviving/mega_debris_komadi.png'],
  mega_weather_kisa_oblak:[8,18,'assets/anim-surviving/mega_weather_kisa_oblak.png'],
  mega_weather_snijeg_oblak:[8,18,'assets/anim-surviving/mega_weather_snijeg_oblak.png'],
  mega_screen_bljesak:[8,18,'assets/anim-surviving/mega_screen_bljesak.png'],
  mega_interakcija_govor:[8,18,'assets/anim-surviving/mega_interakcija_govor.png'],
  mega_ui_obavijest:[8,18,'assets/anim-surviving/mega_ui_obavijest.png'],
  mega_ui_bedz:[8,18,'assets/anim-surviving/mega_ui_bedz.png'],
  mega_loot_eksplozija:[8,18,'assets/anim-surviving/mega_loot_eksplozija.png'],
  mega_spawn_prsten:[8,18,'assets/anim-surviving/mega_spawn_prsten.png'],
  mega_spawn_ljubicasti:[8,18,'assets/anim-surviving/mega_spawn_ljubicasti.png'],
  mega_ambient_krijesnice:[8,18,'assets/anim-surviving/mega_ambient_krijesnice.png'],
  mega_light_zrake:[8,18,'assets/anim-surviving/mega_light_zrake.png'],
  mega_decor_svijece:[8,18,'assets/anim-surviving/mega_decor_svijece.png'],
  mega_decor_girlanda:[8,18,'assets/anim-surviving/mega_decor_girlanda.png']};
/* VFX po oruzju / evoluciji / fuziji (expansion fuzije dijele ovu tablicu) */
var WEAPON_VFX={dim:'mega_poison_oblak',noz:'mega_slash_srebrni',kuhaca:'mega_strike_kameni',papuca:'mega_impact_zvijezda',
  cevapi:'mega_slash_kandze',laser:'mega_projectile_ljubicasti',zvono:'mega_magic_pentagram',gusle:'mega_trail_zlatni',
  svijeca:'mega_holy_kriz',lopta:'mega_strike_zlatni',rakija:'mega_projectile_vatrena',mreza:'mega_ice_kristali',
  petarda:'mega_explosion_velika',gemist:'mega_ice_prsten',ajvar:'mega_poison_lubanja',burek:'mega_strike_zlatni',
  balkan_inferno:'fusion_inferno',carska_gozba:'fusion_gozba',
  thunder_strike:'fusion_thunder',babina_oluja:'fusion_oluja',
  somagedon:'fusion_oluja',apokalipsa:'fusion_inferno',
  vatromet_pakla:'fusion_inferno',legenda_kafane:'fusion_gozba'};
if(window.SMORING_WS&&SMORING_WS.VFX3)Object.keys(SMORING_WS.VFX3).forEach(function(k){
  if(!VFX[k])VFX[k]=SMORING_WS.VFX3[k]; });
Object.keys(WS_WEAPONS).forEach(function(k){ if(WS_WEAPONS[k].vfx&&!WEAPON_VFX[k])WEAPON_VFX[k]=WS_WEAPONS[k].vfx; });
/* ===== VFX P0 renderer: slojevi / blend / prioriteti (art se ne mijenja) =====
   layer: 0 ground (pod, okolina, prstenovi), 1 character (udari/status/aure),
          2 foreground (boss najave, ultimate, UI/screen efekti).
   blend: 'lighter' samo za svjetlo/vatru/munje/magiju; dim, otrov, kletva,
          tamni i zemljani efekti idu 'source-over' da zadrze boju i citljivost.
   priority: 100 kriticno (boss telegraph/faza, nikad se ne odbacuje),
             80 veliko, 55 borba, 45 pod/telegraph, 35 ostalo, 10 ambijent. */
var VFX_LAYER={GROUND:0,CHARACTER:1,FOREGROUND:2};
function vfxMeta(name,opts){
  opts=opts||{};
  var priority,layer,blend;
  if(/^(boss_phase|mega_boss_)/.test(name))priority=100;
  else if(/^(mega_ultimate_|fusion_|evo_burst|victoryfx|levelup|mega_ui_levelup|mega_explosion|explosion$|thunder|lightning|crit$|mega_screen_|mega_transition_)/.test(name))priority=80;
  else if(/^(atk_|mega_slash_|mega_strike_|mega_hit_|mega_impact_|slash|sonic_slash|hurtfx|dashfx|mega_status_|mega_aura_|heal$|mega_character_heal|mega_holy_|mega_magic_|mega_fire_|mega_ice_|mega_poison_|mega_dark_|fire_|arcane_cast|acid$|ice$|frost$|poison$|curse)/.test(name))priority=55;
  else if(/^(mega_ground_|mega_spawn_|mega_summon_krug|mega_magic_pentagram|gothic_ring)/.test(name))priority=45;
  else if(/^(mega_env_|mega_weather_|mega_ambient_|mega_decor_|mega_trail_|mega_particle_|mega_smoke_|smoke$|mega_water_)/.test(name))priority=10;
  else priority=35;
  if(/^(mega_ground_|mega_env_|mega_weather_|mega_ambient_|mega_decor_|mega_spawn_|mega_summon_krug|mega_magic_pentagram|gothic_ring|mega_boss_krug|mega_holy_prsten|mega_aura_|mega_poison_oblak|mega_smoke_|smoke$|mega_water_)/.test(name))layer=VFX_LAYER.GROUND;
  else if(/^(mega_screen_|mega_transition_|mega_ui_|mega_interakcija_|mega_boss_najava|mega_boss_oci|mega_boss_macevi|mega_boss_kristali|boss_phase|mega_ultimate_|fusion_|evo_burst|victoryfx|levelup|mega_loot_|mega_special_|void_singularity|mega_explosion|explosion$|thunder|lightning|crit$)/.test(name))layer=VFX_LAYER.FOREGROUND;
  else layer=VFX_LAYER.CHARACTER;
  if(/^(atk_|mega_slash_|mega_strike_|mega_impact_prasina|mega_death_|mega_smoke_|smoke$|mega_poison_|poison$|curse|mega_dark_|void_|gothic_|mega_env_|mega_weather_|mega_ambient_|mega_decor_|mega_ground_|mega_water_|mega_debris_|mega_status_otrov|mega_status_kletva|mega_status_debuff|mega_status_san|mega_status_led|ice$|frost$|acid$)/.test(name))blend='source-over';
  else if(/(fire|holy|light|magic|ultimate|fusion_|evo_burst|levelup|victory|boss|screen|transition|glitter|iskre|heal|thunder|lightning|explosion|crit|hit_bljesak|aura|portal|summon_duh|summon_krila|status_buff|status_stit|status_munja|status_vatra|projectile|trail|arcane|sonic|gothic_sun|pickup|loot|special|interakcija|ui_)/.test(name))blend='lighter';
  else blend='source-over';
  /* VFX3 imena bez mega_ prefiksa */
  if(/^(kisa|snijeg|lisce|vjetar|magla|krijesnice|svijece|fenjer|mjehurici|slap|logorska_vatra)$/.test(name)){ layer=VFX_LAYER.GROUND; priority=10; blend='source-over'; }
  else if(/^(aura_|magijski_krug_)/.test(name)){ layer=VFX_LAYER.GROUND; priority=45; blend='lighter'; }
  else if(/^(eksplozija|munja|level_up|zaustavljeno_vrijeme)$/.test(name)){ layer=VFX_LAYER.FOREGROUND; priority=80; blend='lighter'; }
  else if(/^(dim|otrov|debuff|sjene_ruke|led|rez|gravitacija)$/.test(name)){ layer=VFX_LAYER.CHARACTER; priority=55; blend='source-over'; }
  else if(/^(lijecenje|buff|stit_mjehur|portal|prizivanje|sveti_snop|vatreni_stup|zrake|duga|ui_iskra|novcici|plijen|xp_dragulji)$/.test(name)){ layer=VFX_LAYER.CHARACTER; priority=55; blend='lighter'; }
  if(opts.layer!=null)layer=opts.layer;
  if(opts.blend)blend=opts.blend;
  if(opts.priority!=null)priority=opts.priority;
  return {layer:layer,blend:blend,priority:priority,
          critical:!!opts.critical||priority>=100};
}
var lastAtkVfx=-9, vfxSeq=0, vfxEventSeq=0;
function nextVfxEvent(prefix){ return (prefix||'ev')+'_'+(++vfxEventSeq); }
function spawnVfx(name,x,y,size,rot,opts){
  if(!S||!VFX[name])return null;
  opts=opts||{};
  /* dedupe: isti eventId+efekt ne smije se pojaviti dvaput
     (dupli listener/poziv). Vraca postojeci efekt. */
  if(opts.eventId){
    if(!S._vfxEvents)S._vfxEvents={};
    var dk=opts.eventId+'|'+name, prev=S._vfxEvents[dk];
    if(prev&&prev.v&&S.vfx&&S.vfx.indexOf(prev.v)>=0)return prev.v;
    if(prev&&VT-prev.t<0.05)return null;
  }
  var meta=vfxMeta(name,opts);
  if(REDUCED&&!meta.critical){
    /* reduced motion pokriva SVE stripove: ambijent/tragovi/cestice se gase,
       borba se prorjeduje po imenu, veliko ostaje ali manje i krace. */
    if(meta.priority<35)return null;
    if(name.indexOf('atk_')===0){
      if(VT-lastAtkVfx<1.2)return null; lastAtkVfx=VT;
    } else if(meta.priority<80){
      if(!S._vfxCd)S._vfxCd={};
      if(VT-(S._vfxCd[name]||-9)<0.30)return null;
      S._vfxCd[name]=VT;
    }
    size=(size||190)*(meta.priority>=80?0.92:0.82);
  }
  if(!S.vfx)S.vfx=[];
  var cap=REDUCED?16:CAPS.vfx;
  if(S.vfx.length>=cap){
    var lowIdx=-1,lowPri=Infinity;
    for(var i=0;i<S.vfx.length;i++){ var old=S.vfx[i];
      var op=(old.priority!=null?old.priority:vfxMeta(old.name).priority);
      if(old.critical||op>=100)continue;
      if(op<lowPri){ lowPri=op; lowIdx=i; } }
    if(lowIdx<0){
      if(!meta.critical)return null; /* sve je kriticno: boss najava ipak ulazi */
    } else if(meta.priority<lowPri&&!meta.critical){
      return null; /* ne izbacuj vazniji efekt zbog slabijeg */
    } else S.vfx.splice(lowIdx,1);
  }
  var v={name:name,x:x,y:y,size:size||190,rot:rot||0,t:0,frame:0,
    dur:(VFX[name][0]/VFX[name][1])*(REDUCED&&!meta.critical?0.85:1),
    layer:meta.layer,blend:meta.blend,priority:meta.priority,
    critical:meta.critical,seq:++vfxSeq,
    eventId:opts.eventId||null,seed:opts.seed!=null?opts.seed:(opts.eventId||null),
    loop:!!opts.loop,
    attach:opts.attach||null,attachDx:opts.attachDx||0,attachDy:opts.attachDy||0,
    killOnDetach:!!opts.killOnDetach};
  if(v.attach){ v.x=v.attach.x+v.attachDx; v.y=v.attach.y+v.attachDy; }
  S.vfx.push(v);
  if(opts.eventId)S._vfxEvents[opts.eventId+'|'+name]={v:v,t:VT};
  return v;
}
/* Lifecycle: elapsed delta-time (ne render frameovi), attach prati
   objekt (aura/stit), loop samo gdje je namijenjen, cleanup na kraju
   + timeout zastita i ciscenje dedupe registra. */
function updateVfx(dt){
  if(!S||!S.vfx)return;
  for(var i=S.vfx.length-1;i>=0;i--){ var v=S.vfx[i];
    if(v.attach){
      if(v.attach.dead||(v.attach.hp!=null&&v.attach.hp<=0&&v.attach!==S.p)){
        if(v.killOnDetach){ S.vfx.splice(i,1); continue; }
        v.attach=null;
      } else { v.x=v.attach.x+v.attachDx; v.y=v.attach.y+v.attachDy; }
    }
    v.t+=dt;
    if(!v.loop&&v.t>=v.dur){ S.vfx.splice(i,1); continue; }
    if(v.t>30){ S.vfx.splice(i,1); } /* nikad zauvijek */
  }
  if(S._vfxEvents){
    for(var k in S._vfxEvents){
      var rec=S._vfxEvents[k];
      if(VT-rec.t>2&&(!rec.v||S.vfx.indexOf(rec.v)<0))delete S._vfxEvents[k];
    }
  }
}
function drawVfxLayer(layer,inView){
  if(!S.vfx||!S.vfx.length)return;
  var list=S.vfx.filter(function(v){
    var vl=(v.layer!=null?v.layer:vfxMeta(v.name).layer);
    return vl===layer;
  }).sort(function(a,b){
    return ((a.priority||0)-(b.priority||0))||((a.seq||0)-(b.seq||0));
  });
  if(!list.length)return;
  ctx.save();
  ctx.imageSmoothingEnabled=false; /* pixel-art stripovi: bez zagladivanja */
  list.forEach(function(v){ var def=VFX[v.name];
    if(!def||!inView(v.x,v.y,v.size/2))return;
    var im=img(def[2]||('assets/surviving/vfx_'+v.name+'.png'));
    if(!im.complete||!im.naturalWidth)return;
    if(v.attach&&!v.attach.dead){ v.x=v.attach.x+v.attachDx; v.y=v.attach.y+v.attachDy; }
    var frame;
    if(v.loop)frame=Math.floor(v.t*def[1])%def[0];
    else if(REDUCED&&!v.critical){
      /* mirniji korak: svaki drugi okvir, ali animacija i dalje zavrsi */
      frame=Math.min(def[0]-1,Math.floor(clamp(v.t/v.dur,0,0.999)*def[0]/2)*2);
    } else frame=Math.min(def[0]-1,Math.floor(v.t*def[1]));
    if(!v.loop)frame=Math.max(v.frame||0,frame); /* nikad natrag/preskakanje unatrag */
    v.frame=frame;
    /* atlas validacija: sirina framea iz stvarne slike, ne pretpostavka
       128 — krivi source rect rasteze sprite */
    var fw=im.naturalWidth/def[0], fh=im.naturalHeight;
    ctx.save(); ctx.translate(v.x,v.y); if(v.rot)ctx.rotate(v.rot);
    ctx.globalCompositeOperation=v.blend||vfxMeta(v.name).blend;
    ctx.globalAlpha=(v.loop?1:clamp(1.15-v.t/v.dur,0,1))*(REDUCED&&!v.critical?0.85:1);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(im,frame*fw,0,fw,fh,-v.size/2,-v.size/2,v.size,v.size);
    ctx.restore();
  });
  ctx.restore(); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
}
function damageEnemy(e,amount,ang,kb,opts){
  opts=opts||{}; var contact=contactPoint(e,ang,opts);
  if(e.hp<=0)return;
  var crit=R()<critChance();
  var dmg=amount*dmgMult()*(crit?2:1)*rnd(0.9,1.1)/(1+enemyArmor(e));
  if(e.shield>0){ var absorbed=Math.min(e.shield,dmg); e.shield-=absorbed; dmg-=absorbed;
    addNum(e.x,e.y,'🛡','#7ec8e3'); if(dmg<=0){ e.flash=0.09; return; } }
  if(e.buried)dmg*=0.25;
  e.hp-=dmg;
  var praviHit=crit||(kb||0)>=60; /* aura/lokva tickovi ne smiju drzati metu stalno bijelom i spljostenom */
  e.flash=Math.max(e.flash||0,praviHit?0.09:0.035);
  e.squash=praviHit?1:Math.max(e.squash||0,0.4);
  sparks(contact.x,contact.y,ang||0,crit?'#ffd23e':'#fff2c8',crit?10:4,{eventId:opts.eventId});
  /* IMPACT VFX na neprijatelju (ne na napadacu): stil custom lika ili
     zadnje oruzje koje je pucalo; throttle global + po neprijatelju,
     samo pravi hitovi (kb>=60), ne aura/DoT tickovi. */
  if((kb||0)>=60&&VT>=(S._impactCd||0)&&VT>=(e._ivfx||0)){
    var _chI=CHARACTERS[S.char], _iv=null;
    if(_chI&&_chI.attack&&VFX['atk_'+_chI.attack])_iv='atk_'+_chI.attack;
    else if(S._impactVfx&&VT-S._impactVfx.t<1.2)_iv=S._impactVfx.name;
    if(_iv){ S._impactCd=VT+0.14; e._ivfx=VT+0.35;
      spawnVfx(_iv,contact.x,contact.y,crit?80:64,ang||0,{eventId:opts.eventId?opts.eventId+'_impact':null}); }
  }
  if(kb&&!e.boss){ e.kx+=Math.cos(ang)*kb; e.ky+=Math.sin(ang)*kb; }
  if(crit)sfxAt('krit',e.x,e.y); else if(kb>=60)sfxAt('hit'+irnd(0,2),e.x,e.y); /* tihe stete kroz vrijeme (aura, lokva) nemaju zvuk */
  addNum(e.x,e.y,Math.round(dmg),crit?'#ffd23e':'#ffffff',crit);
  if(crit&&stat('critburek')&&S.burekCd<=0&&R()<0.10+0.05*stat('critburek')){ S.burekCd=2.5;
    pushDrop({x:e.x+rnd(-20,20),y:e.y+rnd(-14,14),kind:'food',v:8+4*stat('critburek')}); addNum(e.x,e.y,'🥟','#ffe97a'); }
  if(crit){ sfx('crit');
    /* crit hit-stop/shake najvise svakih 0.45s: inace 35% crit + 6 oruzja
       drzi igru u stalnom slow-mou i jitteru */
    if(VT>=(S._critJuiceCd||0)){ S._critJuiceCd=VT+0.45;
      juiceShake(e.boss?4:2.5); if(e.elite||e.boss)hitStop(0.03); }
    if(R()<0.55)spawnVfx(R()<0.5?'crit':'mega_hit_bljesak',contact.x,contact.y,88,ang||0,{eventId:opts.eventId?opts.eventId+'_crit':null}); }
  if(crit&&S.arcanas.boom&&!S._exploding){ S._exploding=true;
    burst(e.x,e.y,'#ff9a3e',16);
    gridQuery(e.x,e.y,150,function(o){ if(o!==e&&d2(e.x,e.y,o.x,o.y)<120*120)
      damageEnemy(o,amount*0.6,Math.atan2(o.y-e.y,o.x-e.x),160); });
    S._exploding=false; }
  if(e.hp<=0)killEnemy(e);
}
function faza3(e){ return (e.final&&(e.phase||1)>=3)||(!e.final&&e.hp<e.maxhp*0.33); }
function killEnemy(e){
  sfxAt(e.boss?'bossdolje':(e.elite?'elita':'smrt'+irnd(0,2)),e.x,e.y);
  S.kills++; if(S.pet)petGainXp(e.boss?60:(e.elite?12:1)); S.streak++; S.streakT=3;
  if(e.boss)rollStandArrow(0.02,'boss'); else if(e.elite)rollStandArrow(0.003,'elita');
  if(stat('bomba')){ S.bombCharge+=1+0.6*(stat('bomba')-1);
    if(S.bombCharge>=50){ S.bombCharge=0; sfx('bomba'); juiceShake(9); hitStop(0.05);
      banner('💣 BOMBA!'); spawnVfx('mega_explosion_velika',S.p.x,S.p.y-24,480); spawnVfx('mega_screen_bljesak',S.p.x,S.p.y-40,560); burst(S.p.x,S.p.y,'#ff9a3e',60);
      S.enemies.slice().forEach(function(o){ if(o!==e&&o.hp>0&&d2(S.p.x,S.p.y,o.x,o.y)<300*300)
        damageEnemy(o,130+45*stat('bomba'),Math.atan2(o.y-S.p.y,o.x-S.p.x),420); }); } }
  if(stat('petheal')&&S.pet&&d2(S.pet.x,S.pet.y,e.x,e.y)<240*240){
    if(S.time-(S.petHealWindow||0)>=1){ S.petHealWindow=S.time; S.petHealed=0; }
    var ph2=Math.min(Math.min(2.2,0.45*stat('petheal')),Math.max(0,3.5-(S.petHealed||0))); /* cap ~3.5 HP/s */
    S.petHealed=(S.petHealed||0)+ph2; S.p.hp=Math.min(S.p.maxhp,S.p.hp+ph2); }
  if(stat('kotlic')&&(e.elite||e.boss||R()<0.05+0.02*stat('kotlic')))
    pushDrop({x:e.x+rnd(-18,18),y:e.y+rnd(-12,12),kind:'food',v:(e.elite||e.boss?22:6+2*stat('kotlic'))});
  if(e.encounter==='zlatni'){ var reward=Math.round(160*coinMult()); S.coins+=reward;
    banner('🦌 ZLATNI SOB ULOVLJEN! +'+reward+' 🪙'); S.chests.push({x:e.x,y:e.y,kind:'bosschest',cost:0,warnT:0,canEvolve:S.time>=600}); }
  if(e.affix&&e.affix.id==='eksplozivni'){ burst(e.x,e.y,'#ff6a2a',44); spawnVfx('explosion',e.x,e.y-24,300);
    if(d2(S.p.x,S.p.y,e.x,e.y)<150*150)hurtPlayer(e.dmg*1.2,'eksplozivne elite'); }
  if(stat('vampir')){ /* heal cap: max ~3 HP/s iz vampirizma */
    if(S.time-S.vampWindow>=1){ S.vampWindow=S.time; S.vampHealed=0; }
    var vh=Math.min(0.35*stat('vampir'),Math.max(0,3-S.vampHealed));
    S.vampHealed+=vh; S.p.hp=Math.min(S.p.maxhp,S.p.hp+vh); }
  if(S.streak>S.bestStreak){ S.bestStreak=S.streak; if(window.SMORING_STATS)SMORING_STATS.setBest('bestStreak',S.bestStreak); }
  burst(e.x,e.y,e.elite||e.boss?'#ffd23e':'#c9a0ff',e.boss?60:(e.elite?26:10));
  poof(e.x,e.y,e.elite||e.boss); crumbs(e.x,e.y,e.boss?22:(e.elite?12:5));
  sfx('kill');
  if(e.boss){ hitStop(0.11); flashFx('#ffe97a',0.30); }
  else if(e.elite){ hitStop(0.045); juiceShake(5); }
  else if(S.streak>0&&S.streak%25===0){ hitStop(0.04); juiceShake(3); spawnVfx('mega_slash_kombo',e.x,e.y-30,170); }
  if(e.boss){ spawnVfx('void_singularity',e.x,e.y-40,430); spawnVfx('mega_ultimate_kruna',e.x,e.y-60,420); spawnVfx('mega_death_duh',e.x,e.y-30,340); spawnVfx('mega_loot_eksplozija',e.x,e.y-10,420); }
  else if(e.elite){ spawnVfx('mega_explosion_velika',e.x,e.y-24,280); spawnVfx('mega_death_prasina',e.x,e.y-10,260); }
  else if(R()<0.07)spawnVfx('mega_death_duh',e.x,e.y-24,190);
  else if(R()<0.10)spawnVfx('mega_particle_iskre',e.x,e.y-20,170);
  if(e.boss)S.shake=Math.max(S.shake,10);
  dropGem(e.x,e.y,e.xp);
  if(R()<(e.elite?1:0.14)||e.boss)
    pushDrop({x:e.x+rnd(-16,16),y:e.y+rnd(-16,16),kind:'coin',v:e.boss?40:(e.elite?12:irnd(1,3))});
  if(R()<0.012||e.elite)
    pushDrop({x:e.x,y:e.y,kind:'food',v:25});
  if(e.kind==='splitter'&&!e.elite&&S.enemies.length<CAPS.enemies+10){
    for(var i=0;i<2;i++){ var z=spawnEnemy('zohar',false); z.x=e.x+rnd(-24,24); z.y=e.y+rnd(-24,24); }
  }
  if(e.boss||e.elite){
    S.chests.push({x:e.x,y:e.y,kind:e.purple?'purple':'bosschest',cost:0,warnT:0,
      canEvolve:S.time>=600});
  }
  if(BOSS_LIST[e.spr])S.tijela.push({l:BOSS_LIST[e.spr],x:e.x,y:e.y,k:e.r/64,flip:S.p.x<e.x,red:faza3(e)?1:0,t:0});
  else if(S.corpses){ if(S.corpses.length>=40)S.corpses.shift();
    S.corpses.push({spr:e.spr,boss:!!e.boss,x:e.x,y:e.y,r:e.r,flip:S.p.x<e.x,red:faza3(e)?1:0,t:0}); }
  if(e===S.boss){ S.boss=null;
    if(e.final&&!S.floorWon){ S.floorWon=true; S.won=true; best.wins++;
      if(!S.statsWinCounted){ S.statsWinCounted=true; stats.wins++; saveStats(); if(S.mutator&&S.mutator!=='none'&&window.SMORING_STATS)SMORING_STATS.record('mutatorWins'); }
      best.floorWins[S.floor]=(best.floorWins[S.floor]||0)+1;
      saveBest(); bankCoins(); S.winT=1.8; toast('🏆 '+e.name.split(' — ')[0]+' JE PAO!'); }
    else { toast('🏆 '+e.name+' PAO! Otvori škrinju!'); }
  }
}
function gemTier(v){ return v<=2?'zeljanica':(v<=9?'sirnica':'burek'); }
function dropGem(x,y,v){
  if(S.gems.length>=CAPS.gems){ /* overflow ide u burek gem */
    for(var i=0;i<S.gems.length;i++)
      if(S.gems[i].tier==='burek'){ S.gems[i].v+=v; return; }
    var g0=S.gems[0]; g0.v+=v; g0.tier='burek'; return;
  }
  S.gems.push({x:x,y:y,v:v,tier:gemTier(v),vx:rnd(-40,40),vy:rnd(-40,40)});
}
function vacuumGems(){
  sfx('dash',{r:0.7});
  S.gems.forEach(function(g){ g.vacuum=true; });
  toast('🧲 VAKUUM — svi gemovi dolaze!'); burst(S.p.x,S.p.y,'#7ec8e3',30); spawnVfx('mega_magic_telekineza',S.p.x,S.p.y-40,340);
}
function hurtPlayer(dmg,source){
  var p=S.p;
  if(p.dashT>0&&!S.over&&S.dashRewardCd<=0){ /* mastery: dash kroz napad = savrsen dash */
    S.dashRewardCd=1.2; S.perfectDash=(S.perfectDash||0)+1; S.coins+=5;
    addNum(p.x,p.y,'💨 SAVRŠEN DASH +5🪙','#ffe97a',true); hitStop(0.04); sfx('arkana');
    if(window.SMORING_MASTERY){SMORING_MASTERY.meta.perfectDash=(SMORING_MASTERY.meta.perfectDash||0)+1;SMORING_MASTERY.save();}
  }
  if(p.invuln>0||p.dashT>0||S.over||S.winT>0)return;
  S.waveHit=true;
  if(S.shields>0){ S.shields--; p.invuln=0.7; sfx('stit'); addNum(p.x,p.y,'🛡 BLOK','#7ec8e3',true); burst(p.x,p.y,'#7ec8e3',14); spawnVfx('mega_status_stit',p.x,p.y-36,220,0,{attach:p,attachDx:0,attachDy:-36,killOnDetach:true}); return; }
  dmg=Math.max(1,dmg-2*stat('oklop')-power('oklop')-(S.arcanas.deka?3:0));
  if(window.SMORING_MASTERY&&SMORING_MASTERY.opts().assist)dmg*=0.75;
  dmg=Math.min(dmg,Math.max(12,p.maxhp*0.38)); /* no-beheading rule: jedan udarac ne ubija iz punog HP */
  if(!source){ var ne=nearest(p.x,p.y,260); source=ne?ne.name:'horde'; }
  S.lastHitBy=source; S.dmgTaken+=dmg; if(dmg>S.biggestHit)S.biggestHit=Math.round(dmg);
  p.hp-=dmg;
  if(p.hp>0&&p.hp<p.maxhp*0.25&&!S.inatUsed){ S.inatUsed=true; S.inatT=6;
    banner('🔥 INAT! +30% damage i brzina 6s — ne daj se, Ivek!'); sfx('arkana'); spawnVfx('mega_aura_crvena',p.x,p.y+6,320,0,{attach:p,attachDx:0,attachDy:6,killOnDetach:true}); spawnVfx('mega_status_buff',p.x,p.y-60,220,0,{attach:p,attachDx:0,attachDy:-60,killOnDetach:true}); } p.invuln=0.55; p.squash=1; p.hurtT=0.32; spawnVfx('hurtfx',p.x,p.y-30,190); juiceShake(6); flashFx('#ff2038',0.22); sfx('boli');
  addNum(p.x,p.y,'-'+Math.round(dmg),'#ff6b6b',true);
  burst(p.x,p.y,'#ff6b6b',8);
  if(p.hp<=0){
    if(S.revives>0){ S.revives--; p.hp=Math.floor(p.maxhp*0.5); p.invuln=2.5;
      sfx('arkana'); toast('✨ USKRSNUO SI!'); burst(p.x,p.y,'#ffe97a',50); spawnVfx('mega_holy_krila',p.x,p.y-40,420); spawnVfx('mega_character_heal',p.x,p.y-30,300); spawnVfx('mega_light_zrake',p.x,p.y-30,420);
      S.enemies.forEach(function(e){ var a=Math.atan2(e.y-p.y,e.x-p.x); e.kx+=Math.cos(a)*520; e.ky+=Math.sin(a)*520; });
    } else { p.hp=0; S.killedBy=source; gameOver(); }
  }
}
function gainXp(v){
  var total=v*growthMult()+S.xpFrac;
  var whole=Math.floor(total); S.xpFrac=total-whole;
  S.xp+=whole; S.xpPulse=1;
  while(S.xp>=S.xpNext){ S.xp-=S.xpNext; S.level++; S.pendingLevels++;
    S.xpNext=xpForLevel(S.level); }
  if(S.pendingLevels>0&&!S.over&&!S.chestOpen)showLevelUp();
}
function tryDash(){
  if(!S||S.paused||S.over||S.pendingLevels)return;
  var p=S.p;
  if(p.dashCd>0)return;
  sfx('dash'); p.stretch=1;
  for(var di=0;di<(REDUCED?0:7);di++)
    S.parts.push({x:p.x+rnd(-16,16),y:p.y-rnd(4,52),vx:-(p.fx||p.face)*rnd(240,420),vy:-(p.fy||0)*rnd(240,420),
      t:rnd(0.14,0.26),color:'rgba(255,240,200,0.85)',r:2.2,grav:0,line:true});
  p.dashT=0.18; spawnVfx('dashfx',p.x,p.y-26,220,Math.atan2(p.fy||0,p.fx||p.face)); if(!REDUCED)spawnVfx('mega_trail_zlatni',p.x,p.y-30,200,Math.atan2(p.fy||0,p.fx||p.face)); p.dashCd=2.1*Math.pow(0.82,stat('dashcd'))*(S.pet&&S.pet.id==='koza'?0.92:1); p.invuln=Math.max(p.invuln,0.28);
  burst(p.x,p.y,'#e8cf8a',10);
}


/* ---------- petovi update ---------- */
function petDmg(base){
  var pt=S.pet; if(!pt)return 0;
  return base*(1+0.20*(pt.lv-1)+0.05*S.level)*(1+0.28*S.petUp.dmg)
    *(S.synergy?1.25:1)*(1+Math.min(1.6,effTime()/420));
}
function petGainXp(v){
  var pt=S.pet; if(!pt||pt.lv>=15)return;
  pt.xp+=v;
  while(pt.xp>=pt.xpNext&&pt.lv<15){ pt.xp-=pt.xpNext; pt.lv++;
    pt.xpNext=Math.round(25*Math.pow(1.45,pt.lv-1));
    toast('🐾 '+PETS[pt.id].name+' Lv'+pt.lv+'!'+(pt.lv===5||pt.lv===10?' Narastao je!':''));
    burst(pt.x,pt.y-16,'#7ee787',30); addNum(pt.x,pt.y,'PET Lv'+pt.lv,'#7ee787',true); }
}
function petProj(kind,tx,ty,dmg,speed,extra){
  if(S.projs.length>=CAPS.projs)return;
  var pt=S.pet, a=Math.atan2(ty-pt.y,tx-pt.x);
  var pr={kind:kind,x:pt.x,y:pt.y-22,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
    dmg:dmg,r:14,t:1.4,pierce:0,hit:{},pet:true};
  if(extra)for(var k in extra)pr[k]=extra[k];
  pushProj(pr);
}
/* Pet zivi svoj zivot: luta oko Iveka, zastane, sjedne; potrci kad zaostane; macka i pas skoce na metu.
   mode: trci | luta | stoji | sjedi */
var PET_GLAS={macka:'mjau',tux:'mjau',pas:'vau',sova:'hu',svinja:'grok',kokos:'koko',zmija:'sss',vuk:'auu',papiga:'kre',koza:'mee'};
function petOdluka(pt,p){
  var opasno=nearest(pt.x,pt.y,280), k=R(), best=null, bd=-1;
  if(k<(opasno?0.75:0.5)){
    for(var i=0;i<5;i++){ var a=rnd(0,6.28), r=rnd(55,opasno?105:165), x=clamp(p.x+Math.cos(a)*r,40,AW()-40), y=clamp(p.y+Math.sin(a)*r,40,AH()-40);
      if(pointBlocked(x,y,18))continue; var n=nearest(x,y,400), nd=n?d2(x,y,n.x,n.y):1e6+R(); if(nd>bd){ bd=nd; best=[x,y]; } }
    if(best){ pt.mode='luta'; pt.gx=best[0]; pt.gy=best[1]; pt.modeT=2.5; return; } }
  if(k<0.72||opasno){ pt.mode='stoji'; pt.modeT=rnd(0.4,1.4); } else { pt.mode='sjedi'; pt.modeT=rnd(1.5,3.4); }
}
function petKretanje(pt,p,dt){
  var dp=Math.sqrt(d2(pt.x,pt.y,p.x,p.y)), v=0; pt.attT-=dt; pt.mirT-=dt; pt.glasT-=dt;
  if(dp>720){ pt.x=p.x-p.fx*50; pt.y=p.y-p.fy*50; pt.mode='stoji'; pt.modeT=0.5; pt.skok=null; burst(pt.x,pt.y,'#c9a0ff',16); return; }
  if(pt.chargeT>0)return;
  if(pt.skok){ pt.skokT-=dt; var e=pt.skok; pt.gx=e.x; pt.gy=e.y; v=640;
    if(e.hp<=0||pt.skokT<=0||d2(pt.x,pt.y,e.x,e.y)<(e.r+34)*(e.r+34)){ pt.skok=null; pt.stigao=true; pt.mirT=0.45; v=0; } }
  else {
    pt.modeT-=dt;
    if(dp>185&&pt.mode!=='trci'){ pt.mode='trci'; pt.ox=rnd(-70,70); pt.oy=rnd(-50,60); }
    if(pt.mode==='trci'){ pt.gx=p.x+pt.ox; pt.gy=p.y+pt.oy; v=(265+18*S.petUp.spd)*(dp>240?1.7:1);
      if(d2(pt.x,pt.y,pt.gx,pt.gy)<30*30){ pt.mode='stoji'; pt.modeT=rnd(0.2,0.7); v=0; } }
    else { if(pt.modeT<=0)petOdluka(pt,p); if(pt.mode==='luta'){ v=115; if(d2(pt.x,pt.y,pt.gx,pt.gy)<10*10){ pt.mode='stoji'; pt.modeT=rnd(0.3,1.2); v=0; } } }
    if(pt.stunT>0)v*=0.25; }
  pt.hoda=v>0;
  if(v){ var dx=pt.gx-pt.x, dy=pt.gy-pt.y, d=Math.sqrt(dx*dx+dy*dy)||1, st=Math.min(d,v*dt); pt.x+=dx/d*st; pt.y+=dy/d*st; if(Math.abs(dx)>3)pt.face=dx>0?1:-1; pt.walkT+=dt*(v>200?14:8); }
  /* ptice lete dok se krecu, a slete kad miruju */
  if(PETS[pt.id].leti)pt.z+=((v||pt.attT>0?30:0)-pt.z)*Math.min(1,dt*7);
}
function updatePet(dt){
  var pt=S.pet; if(!pt)return;
  var def=PETS[pt.id], p=S.p;
  if(S.petBuffT>0)S.petBuffT-=dt;
  if(pt.id==='kokos')p.hp=Math.min(p.maxhp,p.hp+0.4*dt);
  if(S.synergy&&(pt.id==='macka'))p.hp=Math.min(p.maxhp,p.hp+0.5*dt);
  petKretanje(pt,p,dt);
  pt.x=clamp(pt.x+pt.kx*dt,26,AW()-26); pt.y=clamp(pt.y+pt.ky*dt,26,AH()-26);
  pt.kx*=Math.pow(0.002,dt); pt.ky*=Math.pow(0.002,dt);
  resolveSolids(pt,14);
  if(pt.stunT>0)pt.stunT-=dt;
  /* neprijatelji ga mogu odgurnuti i omamiti (besmrtan je) */
  S.enemies.forEach(function(e){
    if(e.hp>0&&pt.stunT<=0&&!pt.skok&&pt.chargeT<=0&&pt.mirT<=0&&pt.z<12&&d2(pt.x,pt.y,e.x,e.y)<(e.r+16)*(e.r+16)){
      var a=Math.atan2(pt.y-e.y,pt.x-e.x);
      pt.kx+=Math.cos(a)*300; pt.ky+=Math.sin(a)*300; pt.stunT=0.8;
      addNum(pt.x,pt.y,'💫','#ffd23e');
    } });
  /* koza juris */
  if(pt.chargeT>0){
    pt.chargeT-=dt;
    pt.x=clamp(pt.x+pt.cdx*640*dt,26,AW()-26); pt.y=clamp(pt.y+pt.cdy*640*dt,26,AH()-26);
    pt.face=pt.cdx>0?1:-1; pt.walkT+=dt*16;
    S.enemies.forEach(function(e){
      if(e.hp<=0||pt.hitSet[e.seed+'_'+e.x.toFixed(0)])return;
      if(d2(pt.x,pt.y,e.x,e.y)<(e.r+26)*(e.r+26)){
        pt.hitSet[e.seed+'_'+e.x.toFixed(0)]=true;
        damageEnemy(e,petDmg(def.dmg),Math.atan2(pt.cdy,pt.cdx),420); } });
    if(S.parts.length<CAPS.parts-40)S.parts.push({x:pt.x,y:pt.y,vx:0,vy:0,t:0.3,color:'#e8cf8a',r:9});
  }
  /* sposobnost */
  pt.cd-=dt;
  if(pt.cd>0||pt.stunT>0.25||S.frozenT>0)return;
  var tgt=nearest(pt.x,pt.y,def.range);
  var cdScale=Math.pow(0.86,S.petUp.cd)*(S.synergy&&pt.id==='papiga'?0.8:1);
  function resetCd(){ pt.cd=def.cd*cdScale; pt.attT=0.34; pt.stigao=false; if(pt.mode==='sjedi')pt.mode='stoji';
    if(pt.glasT<=0){ pt.glasT=rnd(4,8); sfxAt(PET_GLAS[pt.id],pt.x,pt.y); } }
  if(pt.id==='svinja'){
    resetCd();
    var roll=R();
    if(roll<0.45)pushDrop({x:pt.x+rnd(-30,30),y:pt.y+rnd(-20,20),kind:'coinbag',v:irnd(6,14)*(S.synergy?2:1)});
    else if(roll<0.75)pushDrop({x:pt.x+rnd(-30,30),y:pt.y+rnd(-20,20),kind:'food',v:20});
    else dropGem(pt.x,pt.y,irnd(3,7));
    burst(pt.x,pt.y,'#c9a06a',18); addNum(pt.x,pt.y,'🐷 ROVI!','#f4a0af');
    if(tgt)damageEnemy(tgt,petDmg(def.dmg),Math.atan2(tgt.y-pt.y,tgt.x-pt.x),260);
    return;
  }
  if(pt.id==='vuk'){
    resetCd(); S.petBuffT=S.synergy?6:4.5;
    toast('🐺 ZAVIJANJE: +damage i brzina!');
    burst(pt.x,pt.y-20,'#aeb8cc',34); spawnVfx('magic_burst',pt.x,pt.y-26,250);
    S.enemies.forEach(function(e){
      if(d2(pt.x,pt.y,e.x,e.y)<230*230)
        damageEnemy(e,petDmg(def.dmg*0.7),Math.atan2(e.y-pt.y,e.x-pt.x),300); });
    return;
  }
  if(!tgt){ pt.cd=0.25; pt.stigao=false; return; }
  if((pt.id==='macka'||pt.id==='pas')&&!pt.stigao){ if(!pt.skok){ pt.skok=tgt; pt.skokT=0.5; pt.mode='stoji'; pt.modeT=0.6; } return; }
  var ang=Math.atan2(tgt.y-pt.y,tgt.x-pt.x);
  pt.face=Math.cos(ang)>0?1:-1;
  if(pt.id==='macka'){
    resetCd();
    S.parts.push({x:pt.x,y:pt.y,vx:0,vy:0,t:0.2,color:'#ffb35e',r:5,arc:{ang:ang,r:86}}); spawnVfx('slash',tgt.x,tgt.y-24,190,ang);
    /* samo meta: otkad skace u hordu, udarac po svima oko njega bio bi 7x jaci nego prije */
    damageEnemy(tgt,petDmg(def.dmg)*(R()<0.3?2:1),ang,200);
  } else if(pt.id==='tux'){
    resetCd();
    S.gems.forEach(function(g){ if(d2(pt.x,pt.y,g.x,g.y)<420*420)g.vacuum=true; });
    burst(pt.x,pt.y-16,'#ffd23e',22); spawnVfx('arcane_cast',pt.x,pt.y-24,260); addNum(pt.x,pt.y,'🧲','#ffd23e',true);
    damageEnemy(tgt,petDmg(def.dmg),ang,120);
  } else if(pt.id==='pas'){
    resetCd();
    pushProj({kind:'wave',x:pt.x,y:pt.y,r:20,maxR:185*areaMult(),dmg:petDmg(def.dmg),t:0.6,hit:{},pet:true});
    S.enemies.forEach(function(e){
      if(e.hp>0&&!e.boss&&d2(pt.x,pt.y,e.x,e.y)<200*200)e.stunT=Math.max(e.stunT,1.1); });
    addNum(pt.x,pt.y,'🐶 VAU!','#ffd23e',true); spawnVfx('sonic_slash',pt.x+Math.cos(ang)*44,pt.y-24+Math.sin(ang)*44,150,ang);
  } else if(pt.id==='sova'){
    resetCd(); petProj('petbolt',tgt.x,tgt.y,petDmg(def.dmg),620,{pierce:2+Math.floor(pt.lv/4),color:'#c9a0ff',spr:def.spr});
  } else if(pt.id==='kokos'){
    resetCd(); petProj('petbolt',tgt.x,tgt.y,petDmg(def.dmg),520,{color:'#ffe97a'});
    if(R()<0.4)pushDrop({x:pt.x+rnd(-24,24),y:pt.y+16,kind:'food',v:S.synergy?30:18});
  } else if(pt.id==='zmija'){
    resetCd(); petProj('petpoison',tgt.x,tgt.y,petDmg(def.dmg*0.5),560,
      {poison:petDmg(def.dmg)*(S.synergy?0.55:0.4),color:'#7ee787'}); spawnVfx('acid',tgt.x,tgt.y-16,190);
  } else if(pt.id==='papiga'){
    resetCd();
    var n=1+Math.floor(pt.lv/5);
    for(var i=0;i<n;i++)
      petProj('dim',tgt.x+rnd(-30,30),tgt.y+rnd(-30,30),petDmg(def.dmg),460,{pierce:1,r:11,t:1.1});
  } else if(pt.id==='koza'){
    resetCd(); spawnVfx('slash_x',pt.x+Math.cos(ang)*44,pt.y-24+Math.sin(ang)*44,140,ang); pt.chargeT=0.55; pt.cdx=Math.cos(ang); pt.cdy=Math.sin(ang); pt.hitSet={};
    addNum(pt.x,pt.y,'🐐 JURIŠ!','#e8cf8a',true);
  }
}

/* ---------- stand pratitelj: lebdi iza Iveka, auto-sposobnost ---------- */
function standDmg(base){ return base*(1+0.06*S.level)*(1+Math.min(1.6,effTime()/420)); }
/* IVEK battle cries (originalni, u duhu barragea) */
var STAND_CRIES={timestop:'GAZDAGAZDA!',explode:'BUREKBUREK!',smor:'SMORSMOR!',food:'ĆEVAPĆEVAP!',
  weather:'KIŠAKIŠAKIŠA!',rain:'KIŠAKIŠAKIŠA!',ice:'LEDLEDLED!',gravity:'DOLJEDOLJEDOLJE!',
  dino:'RAWRRAWR!',book:'ŽALBAŽALBA!',zipper:'ZIIIIP!',bubbles:'BUREKBUREK!',erase:'NEMANEMANEMA!',
  calamity:'AJMEAJMEAJME!',rotation:'VRTIVRTIVRTI!',spin:'VRTIVRTIVRTI!',chain:'SMORSMOR!',
  parallel:'DUPLODUPLO!',life:'ŽIVOTŽIVOT!',repair:'POPRAVIPOPRAVI!',heal:'POPRAVIPOPRAVI!',
  shield:'ŠTITŠTIT!',speed:'BRZOBRZOBRZO!',screens:'EKRANEKRAN!'};
function standCry(def,x,y,big){
  if(REDUCED&&!big)return;
  var txt=STAND_CRIES[def.abilityKind]||'SMORSMOR!';
  /* uvijek samo JEDAN krik na ekranu (prije su se slagali jedan preko drugog) */
  S.nums=S.nums.filter(function(n){return !n.cry;});
  if(S.nums.length>=CAPS.nums)S.nums.shift();
  S.nums.push({x:x,y:y-96,txt:txt,color:def.color||'#c9a0ff',t:big?0.85:0.65,age:0,big:true,cry:true,
    crySize:big?21:17,rot:-0.04});
}
function standSpeedLines(x,y,ang,color,n,spread){
  if(REDUCED)n=Math.ceil(n/3);
  for(var i=0;i<n;i++){ var a=ang+(R()-0.5)*(spread||0.5), sp=rnd(380,560);
    var ox=x+(R()-0.5)*36, oy=y-34+(R()-0.5)*44;
    S.parts.push({x:ox,y:oy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:rnd(0.07,0.12),
      color:color,r:1.6,grav:0,line:true}); }
  partCap();
}
function standImpact(x,y,color,big){
  S.parts.push({x:x,y:y,vx:0,vy:0,t:big?0.22:0.14,t0:big?0.22:0.14,color:color,r:big?17:10,impact:true,grav:0});
  sparks(x,y,R()*6.28,color,big?6:3);
}
function updateStand(dt){
  var st=S.stand; if(!st)return;
  var def=STANDS[st.id], p=S.p; if(!def)return;
  var gx=p.x-(p.fx||p.face)*76, gy=p.y-44-(p.fy||0)*30; /* stand iza i iznad, Ivek ostaje vidljiv */
  var dx=gx-st.x, dy=gy-st.y, d=Math.sqrt(dx*dx+dy*dy)||1;
  st.moving=d>26;
  if(st.moving){ var sp=Math.min(d,dt*(d>300?620:300)); st.x+=dx/d*sp; st.y+=dy/d*sp; st.walkT+=dt*10; }
  if(Math.abs(dx)>4)st.face=dx>0?1:-1;
  if(st.attT>0)st.attT-=dt; if(st.abilT>0)st.abilT-=dt; if(st.summonT>0)st.summonT-=dt;
  if(st.auraT>0)st.auraT-=dt;
  if(st.barrageT>0){ st.barrageT-=dt;
    /* barrage: mali impact na meti svakih ~0.1s, bez speed-line kiše */
    st.impT=(st.impT||0)-dt;
    if(st.impT<=0){ st.impT=0.10;
      standSpeedLines(st.x,st.y,st.barrageAng||0,def.color||'#b45eff',REDUCED?1:2,0.35);
      var reach=rnd(80,130);
      standImpact(st.x+Math.cos(st.barrageAng||0)*reach,
        st.y-34+Math.sin(st.barrageAng||0)*reach,def.color||'#b45eff',false); }
    if(st.barrageT<=0&&!st.finDone){ st.finDone=true; st.finisherT=0.26;
      hitStop(st.finPower>1.4?0.05:0.03); juiceShake(2+1.5*Math.min(2,st.finPower||1));
      standImpact(st.barrageTx||st.x+st.face*90,(st.barrageTy||st.y)-30,def.color||'#b45eff',true);
      standCry(def,st.x,st.y,true); sfx('crit'); }
  }
  if(st.finisherT>0)st.finisherT-=dt;
  st.cd-=dt; if(st.cd>0||S.frozenT>0)return;
  var tgt=nearest(st.x,st.y,560), kind=def.abilityKind||'chain';
  var dmg=standDmg(def.dmg||26);
  function done(mult){ st.cd=(def.cd||7)*(mult||1); st.attT=0.34; st.abilT=0.55; st.auraT=0.5;
    /* bez velikog additive VFX bloba i bez krika ovdje: krik ide jednom, na finisheru */ }
  function startBarrage(ang,tx,ty,power){ st.barrageT=0.34; st.barrageAng=ang; st.face=Math.cos(ang)>=0?1:-1;
    st.barrageTx=tx; st.barrageTy=ty; st.finPower=power||1; st.finDone=false; st.impT=0;
    juiceShake(1+Math.min(2,power||1)); }
  function aoe(x,y,r,dm,kb){ gridQuery(x,y,r+90,function(e){
    if(e.hp>0&&d2(x,y,e.x,e.y)<(r+e.r)*(r+e.r))damageEnemy(e,dm,Math.atan2(e.y-y,e.x-x),kb||220); }); }
  if(kind==='timestop'){ done(); startBarrage(p.face>0?0:Math.PI,p.x,p.y,2); hitStop(0.06); juiceShake(4); flashFx('#c9a0ff',0.08); S.frozenT=Math.max(S.frozenT,1.6); banner('⏱ '+def.name+': VRIJEME STOJI!'); sfx('arkana'); return; }
  if(kind==='repair'||kind==='heal'){ done(); p.hp=Math.min(p.maxhp,p.hp+18+S.level); addNum(p.x,p.y,'+HP','#7ee787',true); spawnVfx('mega_character_heal',p.x,p.y-40,154); return; }
  if(kind==='food'){ done(); pushDrop({x:p.x+rnd(-40,40),y:p.y+rnd(-30,30),kind:'food',v:24}); addNum(st.x,st.y,'🍲','#ffe97a',true); return; }
  if(kind==='shield'){ done(); S.shields=Math.min(3,S.shields+1); spawnVfx('mega_status_stit',p.x,p.y-40,143); return; }
  if(kind==='speed'){ done(); S.petBuffT=Math.max(S.petBuffT,5); toast('💨 '+def.name+': ubrzanje!'); return; }
  if(kind==='smor'){ done(); startBarrage(p.face>0?0:Math.PI,p.x,p.y,1.3); aoe(p.x,p.y,300,dmg*0.7,60);
    S.enemies.forEach(function(e){ if(d2(p.x,p.y,e.x,e.y)<320*320){ e.slowT=Math.max(e.slowT,2.4); e.stunT=Math.max(e.stunT||0,0.5); } });
    return; }
  if(kind==='weather'||kind==='rain'){ done(); startBarrage(-Math.PI/2,p.x,p.y-120,1.2);
    for(var i=0;i<7;i++){ var wx=p.x+rnd(-340,340), wy=p.y+rnd(-260,260);
      spawnVfx(kind==='rain'?'mega_env_kisa':'mega_weather_oluja',wx,wy-60,132); aoe(wx,wy,105,dmg*0.75,140); } return; }
  if(!tgt){ st.cd=0.4; return; }
  done();
  var ang=Math.atan2(tgt.y-st.y,tgt.x-st.x); st.face=Math.cos(ang)>0?1:-1;
  startBarrage(ang,tgt.x,tgt.y,tgt.boss?2:(tgt.elite?1.5:1));
  if(kind==='explode'){ aoe(tgt.x,tgt.y,170,dmg*1.7,420); spawnVfx('mega_explosion_velika',tgt.x,tgt.y-30,209); juiceShake(5); }
  else if(kind==='erase'){ aoe(tgt.x,tgt.y,150,dmg*2.1,0); spawnVfx('mega_dark_vrtlog',tgt.x,tgt.y-30,198); }
  else if(kind==='life'){ aoe(tgt.x,tgt.y,190,dmg,120);
    for(var li=0;li<3;li++)pushDrop({x:tgt.x+rnd(-60,60),y:tgt.y+rnd(-40,40),kind:'food',v:10}); }
  else if(kind==='bubbles'){ for(var bi=0;bi<5;bi++)
      pushProj({kind:'wsproj',x:st.x,y:st.y-30,vx:Math.cos(ang+(bi-2)*0.22)*380,vy:Math.sin(ang+(bi-2)*0.22)*380,
        dmg:dmg*0.55,r:16,t:1.3,pierce:1,hit:{},spr:def.icon,ang:ang,stand:true,wid:null}); }
  else if(kind==='zipper'){ S.enemies.forEach(function(e){
      if(e.hp>0&&Math.abs((e.x-st.x)*Math.sin(ang)-(e.y-st.y)*Math.cos(ang))<46&&d2(st.x,st.y,e.x,e.y)<520*520){
        e.stunT=Math.max(e.stunT||0,1.2); damageEnemy(e,dmg,ang,80); } });
    spawnVfx('mega_slash_dvostruki',st.x+Math.cos(ang)*180,st.y-30+Math.sin(ang)*180,209,ang); }
  else if(kind==='parallel'){ aoe(tgt.x,tgt.y,150,dmg,200); aoe(p.x,p.y,170,dmg*0.8,260);
    spawnVfx('mega_portal_ljubicasti',tgt.x,tgt.y-40,176); }
  else if(kind==='rotation'||kind==='spin'){ aoe(p.x,p.y,240,dmg*1.1,380); spawnVfx('mega_ultimate_vrtlog',p.x,p.y-30,190); }
  else if(kind==='book'){ tgt.stunT=Math.max(tgt.stunT||0,2); damageEnemy(tgt,dmg*1.4,ang,60);
    spawnVfx('mega_magic_pentagram',tgt.x,tgt.y-40,176); addNum(tgt.x,tgt.y,'📖','#c9a0ff',true); }
  else if(kind==='ice'){ aoe(tgt.x,tgt.y,200,dmg,80);
    S.enemies.forEach(function(e){ if(d2(tgt.x,tgt.y,e.x,e.y)<210*210){ e.slowT=Math.max(e.slowT,3); e.stunT=Math.max(e.stunT||0,0.7); } });
    spawnVfx('mega_ice_kristali',tgt.x,tgt.y-30,209); }
  else if(kind==='gravity'){ S.enemies.forEach(function(e){
      if(e.hp>0&&!e.boss&&d2(tgt.x,tgt.y,e.x,e.y)<330*330){
        var ga=Math.atan2(tgt.y-e.y,tgt.x-e.x); e.kx+=Math.cos(ga)*520; e.ky+=Math.sin(ga)*520; } });
    aoe(tgt.x,tgt.y,140,dmg,120); spawnVfx('mega_dark_vrtlog',tgt.x,tgt.y-30,231); }
  else if(kind==='calamity'){ var ct=nearest(p.x,p.y,700)||tgt;
    S.rings.push({x:ct.x,y:ct.y,r:165,t:0.9,dmg:0,standDmg:dmg*2}); spawnVfx('mega_boss_najava',ct.x,ct.y-40,176); }
  else if(kind==='dino'){ aoe(tgt.x,tgt.y,190,dmg*1.6,460); spawnVfx('mega_strike_kameni',tgt.x,tgt.y-30,220); juiceShake(6); }
  else if(kind==='screens'){ for(var si=0;si<4;si++){ var se=nearest(st.x+rnd(-200,200),st.y+rnd(-160,160),520);
      if(se){ damageEnemy(se,dmg*0.8,ang,100); spawnVfx('mega_magic_telekineza',se.x,se.y-40,132); } } }
  else { /* chain default */
    var cur=tgt, seen={};
    for(var ci=0;ci<5&&cur;ci++){ damageEnemy(cur,dmg,ang,140);
      spawnVfx('mega_hit_bljesak',cur.x,cur.y-30,80); seen[cur.seed+'_'+cur.x]=1;
      cur=nearest(cur.x,cur.y,250,cur); if(cur&&seen[cur.seed+'_'+cur.x])cur=null; } }
}
/* ---------- genericko oruzje iz weapon packa ---------- */
function fireWsWeapon(k,lv){
  var d=WS_WEAPONS[k], p=S.p, ev=evo(k)?1.55:1;
  var dmg=(d.dmg||14)*(1+0.42*(lv-1))*ev;
  S.cds[k]=Math.max(0.3,(d.cd||1.4)*(1-0.05*(lv-1)))*cdMult();
  var tgt=nearest(p.x,p.y,580), pat=d.pattern||'projectile';
  var base=tgt?Math.atan2(tgt.y-p.y,tgt.x-p.x):Math.atan2(p.fy,p.fx);
  var n=Math.min(8,1+Math.floor(lv/3)+multiEff()+(S.arcanas.duplo?1:0)+(evo(k)?2:0));
  if(pat==='melee_arc'){
    var kr=(135+15*lv)*areaMult()*(evo(k)?1.4:1), ka=Math.atan2(p.fy,p.fx);
    S.parts.push({x:p.x,y:p.y,vx:0,vy:0,t:0.2,color:d.color||'#ffd23e',r:5,arc:{ang:ka,r:kr}});
    gridQuery(p.x,p.y,kr+80,function(e){
      var dd=Math.sqrt(d2(p.x,p.y,e.x,e.y));
      var da=Math.abs(Math.atan2(Math.sin(Math.atan2(e.y-p.y,e.x-p.x)-ka),Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-ka)));
      if(dd<kr+e.r&&da<1.3)damageEnemy(e,dmg,ka,d.knockback||300); });
  } else if(pat==='aura'||pat==='shield'){
    var ar=(95+16*lv)*areaMult()*(evo(k)?1.5:1);
    gridQuery(p.x,p.y,ar+70,function(e){
      if(d2(p.x,p.y,e.x,e.y)<(ar+e.r)*(ar+e.r)){ e.slowT=Math.max(e.slowT,0.6);
        damageEnemy(e,dmg*0.55,Math.atan2(e.y-p.y,e.x-p.x),d.knockback||90); } });
    if(pat==='shield'&&S.shields<2)S.shields++;
    spawnVfx(d.vfx||'mega_aura_zlatna',p.x,p.y-16,ar*2.1,0,{attach:p,attachDx:0,attachDy:-16,killOnDetach:true});
  } else if(pat==='orbit'){
    var cnt=Math.min(9,1+lv+(evo(k)?3:0)), orad=(86+8*lv)*(S.arcanas.aura?1.4:1);
    for(var o=0;o<cnt;o++){ var oa=VT*2.4+o*(Math.PI*2/cnt), ox=p.x+Math.cos(oa)*orad, oy=p.y+Math.sin(oa)*orad;
      (function(ox2,oy2){ gridQuery(ox2,oy2,100,function(e){
        if(e.wsCd>VT)return;
        if(d2(ox2,oy2,e.x,e.y)<(32+e.r)*(32+e.r)){ e.wsCd=VT+0.42;
          damageEnemy(e,dmg,Math.atan2(e.y-p.y,e.x-p.x),d.knockback||220); } }); })(ox,oy); }
    S.cds[k]=0.42*cdMult();
  } else if(pat==='chain'){
    if(!tgt){ S.cds[k]=0.3; return; }
    var cur2=tgt, seen2={}, hops=Math.min(9,2+lv+(evo(k)?4:0));
    for(var c=0;c<hops&&cur2;c++){ burst(cur2.x,cur2.y-10,d.color||'#ffe97a',10);
      damageEnemy(cur2,dmg,-Math.PI/2,d.knockback||80);
      seen2[cur2.seed+'_'+cur2.x]=1; cur2=nearest(cur2.x,cur2.y,250,cur2);
      if(cur2&&seen2[cur2.seed+'_'+cur2.x])cur2=null; }
  } else if(pat==='beam'){
    if(!tgt){ S.cds[k]=0.3; return; }
    S.parts.push({x:p.x,y:p.y-20,vx:0,vy:0,t:0.18,color:d.color||'#7ec8e3',r:4,beam:{x:p.x,y:p.y-20,ang:base,len:620}});
    gridQuery(p.x,p.y,680,function(e){
      var ex=e.x-p.x, ey=e.y-p.y, proj=ex*Math.cos(base)+ey*Math.sin(base);
      var perp=Math.abs(-ex*Math.sin(base)+ey*Math.cos(base));
      if(proj>0&&proj<620&&perp<36+e.r)damageEnemy(e,dmg,base,d.knockback||70); });
  } else if(pat==='rain'||pat==='summon'){
    var rn=Math.min(12,4+lv+(evo(k)?4:0));
    for(var ri=0;ri<rn;ri++){ var ra=ri/rn*6.28+rnd(-0.2,0.2);
      pushProj({kind:'wsproj',x:p.x,y:p.y-16,vx:Math.cos(ra)*(d.projSpeed||340),vy:Math.sin(ra)*(d.projSpeed||340),
        dmg:dmg,r:15,t:0.75,pierce:(d.pierce||0)+Math.floor(lv/3),hit:{},spr:d.proj||d.icon,ang:ra,spin:true,kb:d.knockback||200,wid:k}); }
  } else if(pat==='lob'){
    if(!tgt){ S.cds[k]=0.3; return; }
    for(var qi=0;qi<Math.min(4,1+Math.floor(lv/3)+(evo(k)?1:0));qi++)
      pushProj({kind:'rakija',x:p.x,y:p.y-16,tx:tgt.x+rnd(-55,55),ty:tgt.y+rnd(-55,55),t:0,dur:0.62,
        dmg:dmg,r:(66+9*lv)*(evo(k)?1.45:1),sx:p.x,sy:p.y-16});
  } else { /* projectile / boomerang / homing */
    if(!tgt&&pat!=='boomerang'){ S.cds[k]=0.3; return; }
    for(var i=0;i<n;i++){ var a=base+(i-(n-1)/2)*0.16, sp=d.projSpeed||520;
      pushProj({kind:'wsproj',x:p.x+Math.cos(base)*28,y:p.y-16+Math.sin(base)*28,
        vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg:dmg,r:15,t:pat==='boomerang'?1.8:0.95,
        pierce:(d.pierce||0)+Math.floor(lv/3)+(evo(k)?2:0),hit:{},spr:d.proj||d.icon,ang:a,
        spin:pat==='boomerang',boomerang:pat==='boomerang',homing:pat==='homing',phase:0,kb:d.knockback||160,wid:k}); }
  }
  sfx('noz');
}

/* ---------- oruzja update ---------- */
function fireWeapons(dt){
  var p=S.p, w=S.weapons;
  var cdsBefore={}; Object.keys(S.cds).forEach(function(k){ cdsBefore[k]=S.cds[k]; });
  buildGrid(); /* svjezi grid za ovaj frame (nearest/AoE/projektili/separacija) */
  Object.keys(w).forEach(function(k){ if(S.cds[k]==null)S.cds[k]=0; });
  Object.keys(S.cds).forEach(function(k){ S.cds[k]-=dt; });
  if(w.dim&&S.cds.dim<=0){
    var tgt=nearest(p.x,p.y,470);
    if(tgt){ sfx('dim'); S.cds.dim=Math.max(0.32,0.52-0.04*w.dim)*cdMult();
      var n=Math.min(5,1+Math.floor(w.dim/3)+multiEff()+(S.arcanas.duplo?1:0)+2*evo('dim'));
      for(var i=0;i<n;i++){ var a=Math.atan2(tgt.y-p.y,tgt.x-p.x)+(i-(n-1)/2)*0.14;
        pushProj({kind:'dim',x:p.x,y:p.y-14,vx:Math.cos(a)*460,vy:Math.sin(a)*460,
          dmg:(11+4.5*w.dim)*(evo('dim')?1.55:1),r:13+5*evo('dim'),t:1.15,pierce:Math.floor(w.dim/2)+3*evo('dim'),hit:{}}); } }
  }
  if(w.noz&&S.cds.noz<=0){ sfx('noz');
    S.cds.noz=Math.max(0.42,0.95-0.09*w.noz)*cdMult();
    var nn=Math.min(8,2+w.noz+multiEff()+(S.arcanas.duplo?1:0)+4*evo('noz')), base=Math.atan2(p.fy,p.fx);
    for(var j=0;j<nn;j++){ var a2=base+(j-(nn-1)/2)*0.17;
      pushProj({kind:'noz',x:p.x+Math.cos(base)*30,y:p.y-16+Math.sin(base)*30,vx:Math.cos(a2)*560,vy:Math.sin(a2)*560,
        dmg:(9+4*w.noz)*(evo('noz')?1.45:1),r:11,t:0.85,pierce:1+Math.floor(w.noz/2)+2*evo('noz'),hit:{},ang:a2}); }
  }
  if(w.rakija&&S.cds.rakija<=0){
    var rt=nearest(p.x,p.y,520);
    if(rt){ sfx('rakija'); S.cds.rakija=Math.max(0.9,2.4-0.22*w.rakija)*cdMult();
      for(var q=0;q<Math.min(4,1+Math.floor(w.rakija/2)+evo('rakija'));q++)
        pushProj({kind:'rakija',x:p.x,y:p.y-16,tx:rt.x+rnd(-50,50),ty:rt.y+rnd(-50,50),
          t:0,dur:0.65,dmg:(16+8*w.rakija)*(evo('rakija')?1.65:1),r:(62+9*w.rakija)*(evo('rakija')?1.5:1),sx:p.x,sy:p.y-16}); }
  }
  if(w.lopta&&S.cds.lopta<=0){
    var lt=nearest(p.x,p.y,500);
    if(lt){ sfx('lopta'); S.cds.lopta=Math.max(0.8,1.7-0.14*w.lopta)*cdMult();
      for(var b=0;b<Math.min(3,1+multiEff()+(S.arcanas.duplo?1:0)+evo('lopta'));b++){ var a3=Math.atan2(lt.y-p.y,lt.x-p.x)+b*0.5;
        pushProj({kind:'lopta',x:p.x,y:p.y-12,vx:Math.cos(a3)*400,vy:Math.sin(a3)*400,
          dmg:(13+6*w.lopta)*(evo('lopta')?1.5:1),r:15+5*evo('lopta'),t:2.6,bounces:2+w.lopta+5*evo('lopta'),hitCd:{}}); } }
  }
  if(w.zvono&&S.cds.zvono<=0){
    var zt=nearest(p.x,p.y,560);
    if(zt){ sfxAt('zvono',zt.x,zt.y); S.cds.zvono=Math.max(0.85,1.9-0.18*w.zvono)*cdMult();
      var cur=zt, chain=Math.min(9,1+w.zvono+5*evo('zvono')), seen={};
      for(var c=0;c<chain&&cur;c++){
        burst(cur.x,cur.y-10,'#ffe97a',12);
        S.parts.push({x:cur.x,y:cur.y-90,vx:0,vy:0,t:0.16,color:'#fff6b0',r:3,bolt:cur});
        damageEnemy(cur,(17+8*w.zvono)*(evo('zvono')?1.55:1),-Math.PI/2,60); if(evo('zvono'))spawnVfx('lightning',cur.x,cur.y-34,240);
        seen[cur.seed+'_'+cur.x]=true;
        cur=nearest(cur.x,cur.y,240,cur);
        if(cur&&seen[cur.seed+'_'+cur.x])cur=null;
      } }
  }
  if(w.gusle&&S.cds.gusle<=0){ sfx('gusle'); S.cds.gusle=Math.max(1.0,2.2-0.18*w.gusle)*cdMult();
    if(evo('gusle'))spawnVfx('sonic_slash',p.x+(p.fx||p.face)*70,p.y-24,180,Math.atan2(p.fy,p.fx)); pushProj({kind:'wave',x:p.x,y:p.y,r:24,maxR:(190+26*w.gusle)*areaMult()*(evo('gusle')?1.5:1),
      dmg:(15+8*w.gusle)*(evo('gusle')?1.55:1),t:0.75,hit:{}}); }
  if(w.laser&&S.cds.laser<=0){ var lt2=nearest(p.x,p.y,640);
    if(lt2){ sfx('laser'); S.cds.laser=Math.max(0.75,1.6-0.13*w.laser)*cdMult();
      var la=Math.atan2(lt2.y-p.y,lt2.x-p.x); if(evo('laser')){ spawnVfx('thunder',lt2.x,lt2.y-30,280,la); spawnVfx('mega_holy_zraka',lt2.x,lt2.y-30,300,la); } var beams=Math.min(3,1+Math.floor(w.laser/3)+evo('laser'));
      for(var bi2=0;bi2<beams;bi2++){ var ba=la+(bi2-(beams-1)/2)*0.22;
        S.parts.push({x:p.x,y:p.y-20,vx:0,vy:0,t:0.18,color:'#7ec8e3',r:4,beam:{x:p.x,y:p.y-20,ang:ba,len:640}});
        gridQuery(p.x,p.y,700,function(e){
          var ex=e.x-p.x, ey=e.y-p.y, proj=ex*Math.cos(ba)+ey*Math.sin(ba);
          var perp=Math.abs(-ex*Math.sin(ba)+ey*Math.cos(ba));
          if(proj>0&&proj<640&&perp<34+e.r)damageEnemy(e,(19+9*w.laser)*(evo('laser')?1.55:1),ba,60); }); } } }
  if(w.papuca&&S.cds.papuca<=0){ var pt2=nearest(p.x,p.y,540);
    if(pt2){ sfx('papuca'); S.cds.papuca=Math.max(0.85,1.8-0.15*w.papuca)*cdMult();
      for(var pp=0;pp<Math.min(4,1+Math.floor(w.papuca/2)+evo('papuca'));pp++){ var pa=Math.atan2(pt2.y-p.y,pt2.x-p.x)+pp*0.6;
        pushProj({kind:'papuca',x:p.x,y:p.y-16,vx:Math.cos(pa)*430,vy:Math.sin(pa)*430,
          dmg:(16+8*w.papuca)*(evo('papuca')?1.55:1),r:18,t:1.7,phase:0,hit:{}}); } } }
  if(w.kuhaca&&S.cds.kuhaca<=0){ sfx('kuhaca'); S.cds.kuhaca=Math.max(0.6,1.25-0.1*w.kuhaca)*cdMult();
    var ka=Math.atan2(p.fy,p.fx), kr=(130+16*w.kuhaca)*areaMult()*(evo('kuhaca')?1.45:1);
    S.parts.push({x:p.x,y:p.y,vx:0,vy:0,t:0.2,color:'#ffd23e',r:5,arc:{ang:ka,r:kr}});
    gridQuery(p.x,p.y,kr+80,function(e){
      var d=Math.sqrt(d2(p.x,p.y,e.x,e.y));
      var da=Math.abs(Math.atan2(Math.sin(Math.atan2(e.y-p.y,e.x-p.x)-ka),Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-ka)));
      if(d<kr+e.r&&da<1.25)damageEnemy(e,(18+9*w.kuhaca)*(evo('kuhaca')?1.55:1),ka,340); }); }
  if(w.mreza&&S.cds.mreza<=0){ var mt=nearest(p.x,p.y,560);
    if(mt){ sfx('mreza'); S.cds.mreza=Math.max(1.1,2.6-0.22*w.mreza)*cdMult();
      pushProj({kind:'mreza',x:p.x,y:p.y-16,tx:mt.x,ty:mt.y,t:0,dur:0.6,
        dmg:(10+6*w.mreza)*(evo('mreza')?1.5:1),r:(95+14*w.mreza)*areaMult()*(evo('mreza')?1.5:1),sx:p.x,sy:p.y-16}); } }
  if(w.petarda&&S.cds.petarda<=0){ S.cds.petarda=Math.max(0.95,2.0-0.17*w.petarda)*cdMult();
    var pn=Math.min(12,4+w.petarda+4*evo('petarda'));
    for(var pe=0;pe<pn;pe++){ var pea=pe/pn*6.28+rnd(-0.2,0.2);
      pushProj({kind:'petarda',x:p.x,y:p.y-16,vx:Math.cos(pea)*330,vy:Math.sin(pea)*330,
        dmg:(14+7*w.petarda)*(evo('petarda')?1.55:1),r:44,t:0.62,hit:{}}); } }
  if(w.svijeca&&S.cds.svijeca<=0){
    var st2=nearest(p.x,p.y,520);
    if(st2){ sfx('zvono'); S.cds.svijeca=Math.max(0.45,0.9-0.06*w.svijeca)*cdMult();
      var sn=Math.min(5,1+Math.floor(w.svijeca/3)+multiEff()+(S.arcanas.duplo?1:0)+2*evo('svijeca'));
      for(var si2=0;si2<sn;si2++){ var sa=Math.atan2(st2.y-p.y,st2.x-p.x)+(si2-(sn-1)/2)*0.35;
        pushProj({kind:'svijeca',x:p.x,y:p.y-26,vx:Math.cos(sa)*300,vy:Math.sin(sa)*300,
          dmg:(11+5*w.svijeca)*(evo('svijeca')?1.55:1),r:14+4*evo('svijeca'),t:1.6,
          pierce:1+Math.floor(w.svijeca/3)+3*evo('svijeca'),hit:{}}); } }
  }
  if(w.cevapi&&S.cds.cevapi<=0){ sfx('noz');
    S.cds.cevapi=Math.max(0.6,1.15-0.07*w.cevapi)*cdMult();
    var cn=Math.min(7,2+Math.floor(w.cevapi/2)+multiEff()+(S.arcanas.duplo?1:0)+2*evo('cevapi')), cb2=Math.atan2(p.fy,p.fx);
    for(var cj=0;cj<cn;cj++){ var ca=cb2+(cj-(cn-1)/2)*0.13;
      pushProj({kind:'cevap',x:p.x+Math.cos(cb2)*30,y:p.y-16+Math.sin(cb2)*30,vx:Math.cos(ca)*600,vy:Math.sin(ca)*600,
        dmg:(12+4.5*w.cevapi)*(evo('cevapi')?1.5:1),r:13,t:0.8,pierce:2+Math.floor(w.cevapi/2)+3*evo('cevapi'),hit:{},ang:ca}); }
  }
  if(w.gemist&&S.cds.gemist<=0){
    var gt=nearest(p.x,p.y,540);
    if(gt){ sfx('rakija'); S.cds.gemist=Math.max(1.0,2.3-0.16*w.gemist)*cdMult();
      for(var gq=0;gq<Math.min(3,1+Math.floor(w.gemist/4)+evo('gemist'));gq++)
        pushProj({kind:'gemist',x:p.x,y:p.y-16,tx:gt.x+rnd(-60,60),ty:gt.y+rnd(-60,60),
          t:0,dur:0.6,dmg:(20+9*w.gemist)*(evo('gemist')?1.6:1),
          r:(80+11*w.gemist)*areaMult()*(evo('gemist')?1.45:1),sx:p.x,sy:p.y-16}); }
  }
  Object.keys(w).forEach(function(k){
    if(WS_WEAPONS[k]&&S.cds[k]<=0)fireWsWeapon(k,w[k]); });
  /* ajvar aura */
  if(w.ajvar){
    S.auraTick-=dt;
    if(S.auraTick<=0){ S.auraTick=0.4;
      var ar=(78+17*w.ajvar)*areaMult()*(evo('ajvar')?1.6:1)*(S.arcanas.aura?1.5:1);
      gridQuery(p.x,p.y,ar+60,function(e){
        if(d2(p.x,p.y,e.x,e.y)<(ar+e.r)*(ar+e.r)){ e.slowT=0.7; damageEnemy(e,(7+5*w.ajvar)*0.4*(evo('ajvar')?1.65:1),Math.atan2(e.y-p.y,e.x-p.x),24); }
      }); }
  }
  /* orbitalni bureci */
  if(w.burek){
    S.orbitA+=dt*(2.1+0.22*w.burek);
    var count=Math.min(10,1+w.burek+3*evo('burek')), orad=(82+8*w.burek+20*evo('burek'))*(S.arcanas.aura?1.5:1);
    for(var o=0;o<count;o++){
      var oa=S.orbitA+o*(Math.PI*2/count), ox=p.x+Math.cos(oa)*orad, oy=p.y+Math.sin(oa)*orad;
      gridQuery(ox,oy,110,function(e){
        if(e.burekCd>0)return;
        if(d2(ox,oy,e.x,e.y)<(30+e.r)*(30+e.r)){ e.burekCd=0.42;
          damageEnemy(e,(13+7*w.burek)*(evo('burek')?1.55:1),Math.atan2(e.y-p.y,e.x-p.x),230); }
      });
    }
  }
  /* napad animacija + VFX oruzja: cd koji je skocio = oruzje je upravo pucalo */
  Object.keys(S.cds).forEach(function(k){
    if(S.cds[k]>(cdsBefore[k]||0)+0.01&&w[k]){
      p.atkT=Math.max(p.atkT||0,meta.sel.char==='garfield'?0.80:0.24); /* Garfich: najdulji napad */
      if((S.weaponVfxCd[k]||0)<=VT){
        S.weaponVfxCd[k]=VT+(S.evolved[k]?0.55:0.8);
        var vn=S.evolved[k]?'evo_burst':(WEAPON_VFX[k]||'magic_burst');
        /* custom lik: pocetno oruzje nosi VFX njegovog stila napada */
        var _ch=CHARACTERS[S.char];
        if(!S.evolved[k]&&_ch&&_ch.attack&&k===_ch.weapon&&VFX['atk_'+_ch.attack])
          vn='atk_'+_ch.attack;
        /* na napadacu samo mali muzzle/cast; puni VFX ide na hit (damageEnemy) */
        S._impactVfx={name:(WEAPON_VFX[k]||vn),t:VT};
        spawnVfx(vn,p.x+(p.fx||p.face)*46,p.y-30,S.evolved[k]?96:72,
          Math.atan2(p.fy||0,p.fx||p.face));
      }
    }});
}

/* ---------- update ---------- */
function update(dt){
  var p=S.p;
  S.time=Math.max(0,S.time+dt); S.floorTime=Math.max(0,S.floorTime+dt);
  if(S.bannerT>0)S.bannerT-=dt;
  var nw=curWave();
  if(nw!==S.wave){ if(nw>1&&!S.waveHit&&!S.over){ var _b=3+Math.floor(nw/10); S.coins+=_b;
      toast('✨ WAVE BEZ ŠTETE +'+_b+'🪙'); if(window.SMORING_MASTERY){SMORING_MASTERY.meta.noHitWaves=(SMORING_MASTERY.meta.noHitWaves||0)+1;SMORING_MASTERY.save();} }
    if(nw>1&&!S.waveHit)S.noHitQuest=(S.noHitQuest||0)+1;
    S.waveHit=false; S.wave=nw; if(nw>best.wave){best.wave=nw;}
    if(nw%10===0&&nw<50)S.shopDue=nw; /* Brotato kafana pauza */
    if(nw%10===0&&nw<50){ /* wave banner samo 40/49/50 */
      for(var we=0;we<Math.min(6,2+nw/20);we++)spawnEnemy(pick(Object.keys(ENEMY_TYPES).filter(function(k){return effTime()>=(ENEMY_TYPES[k].from||0);})),we<2);
    } else if(nw===40)banner('🌊 WAVE 40 — final boss za 10 waveova!');
    else if(nw===49)banner('⚠ WAVE 49 — FINAL BOSS SLJEDEĆI WAVE! ⚠');
  }
  /* final boss slam prstenovi (telegrafirani) */
  if(S.rings&&S.rings.length){ if(S.rings.length>CAPS.rings)S.rings.splice(0,S.rings.length-CAPS.rings); S.rings.forEach(function(rg){ rg.t-=dt;
    if(rg.t<=0&&!rg.done){ rg.done=true; sfxAt('slam',rg.x,rg.y);
      if(rg.plamen){ for(var pl=0;pl<5;pl++)S.parts.push({x:rg.x+rnd(-26,26),y:rg.y+rnd(-8,8),vx:0,vy:rnd(-190,-70),t:0.5,t0:0.5,vatra:rnd(60,100)}); S.shake=Math.max(S.shake,3); }
      else { burst(rg.x,rg.y,'#ff6a2a',36); spawnVfx('slam',rg.x,rg.y,rg.r*2.5); spawnVfx('mega_ground_lava',rg.x,rg.y,rg.r*2.2); spawnVfx('mega_debris_komadi',rg.x,rg.y-16,rg.r*1.8); S.shake=Math.max(S.shake,7); }
      if(rg.standDmg){ gridQuery(rg.x,rg.y,rg.r+90,function(e){
          if(e.hp>0&&d2(rg.x,rg.y,e.x,e.y)<(rg.r+e.r)*(rg.r+e.r))
            damageEnemy(e,rg.standDmg,Math.atan2(e.y-rg.y,e.x-rg.x),300); }); }
      else if(d2(p.x,p.y,rg.x,rg.y)<rg.r*rg.r)hurtPlayer(rg.dmg); } });
    S.rings=S.rings.filter(function(rg){return !rg.done;}); }
  if(S.toastT>0)S.toastT-=dt; if(S.inatT>0)S.inatT-=dt; if(S.dashRewardCd>0)S.dashRewardCd-=dt;
  FLOW.t-=dt; if(FLOW.t<=0){ FLOW.t=0.45; flowRecompute(); }
  if(!S.over&&!S.paused&&S.floorTime>=S.ritualNext&&!S.boss){ S.ritualNext+=240; showRitual(); return; }
  if(S.streakT>0){ S.streakT-=dt; if(S.streakT<=0)S.streak=0; }
  S.shake=Math.max(0,S.shake-dt*34); /* shake decay ~150-250ms */
  if(S.flashA>0)S.flashA=Math.max(0,S.flashA-dt*2.6);
  if(S.bossIntroT>0)S.bossIntroT-=dt;
  if(S.xpPulse>0)S.xpPulse=Math.max(0,S.xpPulse-dt*3.2);
  if(p.squash>0)p.squash=Math.max(0,p.squash-dt*7);
  if(p.atkT>0)p.atkT-=dt; if(p.hurtT>0)p.hurtT-=dt; if(p.pickT>0)p.pickT-=dt;
  if(S.pet){ var pst=S.pet.lv>=15?2:(S.pet.lv>=5?1:0);
    if(pst>(S.petStage||0)){ S.petStage=pst;
      spawnVfx('pet_evo',S.pet.x,S.pet.y-26,300); spawnVfx('mega_summon_krila',S.pet.x,S.pet.y-30,320); burst(S.pet.x,S.pet.y-16,'#ffe97a',36); } }
  if(p.stretch>0)p.stretch=Math.max(0,p.stretch-dt*5.5);
  /* kretanje */
  var mx=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0);
  var my=(keys['s']||keys['arrowdown']?1:0)-(keys['w']||keys['arrowup']?1:0);
  if(joy.active&&(Math.abs(joy.dx)>0.12||Math.abs(joy.dy)>0.12)){ mx=joy.dx; my=joy.dy; }
  var mm=Math.sqrt(mx*mx+my*my);
  p.moving=mm>0.12;
  if(p.moving){ mx/=Math.max(mm,1); my/=Math.max(mm,1); p.fx=mx; p.fy=my; if(mx)p.face=mx>0?1:-1; p.walkT+=dt*9; }
  if(p.moving){ S.stillT=0; S.moveStacks=Math.min(35,(S.moveStacks||0)+dt*14); }
  else { S.stillT=(S.stillT||0)+dt; S.moveStacks=Math.max(0,(S.moveStacks||0)-dt*26); }
  if(S.burekCd>0)S.burekCd-=dt; if(S.gemBoomCd>0)S.gemBoomCd-=dt;
  var spdMult=Math.min(2.1,1+(stat('zamak')?Math.min(0.35,S.moveStacks/100*stat('zamak')):0)+0.10*stat('brzina')+0.03*power('brzina')+(S.arcanas.brzina2?0.25:0)+(S.pet&&S.pet.id==='vuk'?0.05:0)+(S.petBuffT>0?0.12:0)+(p.hp<p.maxhp*0.3?0.04*stat('posljednja'):0)); /* cap 2.1x prije dasha/inata */
  var spd=p.spd*spdMult*(p.dashT>0?3.1:1)*(S.inatT>0?1.25:1);
  p.x=clamp(p.x+mx*spd*dt*zoneSlow(p.x,p.y),34,AW()-34);
  p.y=clamp(p.y+my*spd*dt*zoneSlow(p.x,p.y),34,AH()-34);
  resolveSolids(p,p.r);
  S.hazardT-=dt;
  S.layout.hazards.forEach(function(hz){
    if(d2(p.x,p.y/0.78,hz.x,hz.y/0.78)<hz.r*hz.r){ /* elipsa, kao na slici */
      if(R()<0.4)S.parts.push({x:p.x+rnd(-16,16),y:p.y-rnd(0,30),vx:0,vy:-60,t:0.45,color:'#ff9a3e',r:5});
      if(S.hazardT<=0){ S.hazardT=0.5; p.invuln=0; hurtPlayer(hz.dps*0.5,hz.type==='lava'?'lave':'vruceg stednjaka');
        toast(hz.type==='lava'?'🔥 LAVA! Makni se!':'♨ Vruće!'); }
    } });
  if(p.dashT>0){ p.dashT-=dt; if(!REDUCED)S.parts.push({x:p.x,y:p.y,vx:0,vy:0,t:0.25,color:'#e8cf8a',r:14,ghost:true,face:p.face});
    if(stat('trag')){ S.tragT=(S.tragT||0)-dt;
      if(S.tragT<=0){ S.tragT=0.09; if(S.pools.length<CAPS.pools)S.pools.push({x:p.x,y:p.y,r:44+10*stat('trag'),t:1.25,dmg:9+6*stat('trag'),tick:0}); } } }
  if(stat('aura2')&&p.hp<p.maxhp*0.5){ S.aura2T-=dt;
    if(S.aura2T<=0){ S.aura2T=0.5; var healed=0;
      S.enemies.slice().forEach(function(e){ if(e.hp>0&&d2(p.x,p.y,e.x,e.y)<165*165){
        damageEnemy(e,7*stat('aura2'),Math.atan2(e.y-p.y,e.x-p.x),40); healed+=0.35; } });
      if(healed)p.hp=Math.min(p.maxhp,p.hp+Math.min(2.5,healed)); } }
  p.dashCd-=dt; p.invuln-=dt;
  p.hp=Math.min(p.maxhp,p.hp+(0.6*stat('regen')+(S.arcanas.deka?1:0))*dt);
  var maxSh=stat('oklop2')+(S.arcanas.stit?2:0);
  if(maxSh>0&&S.shields<maxSh){ S.shieldT-=dt*(S.arcanas.stit?3:1);
    if(S.shieldT<=0){ S.shields++; S.shieldT=6; } }
  if(S.frozenT>0)S.frozenT-=dt;
  if(S.eclipseT>0)S.eclipseT-=dt;
  if(!REDUCED&&!S.over){ S.megaAmbT=(S.megaAmbT||4)-dt;
    if(S.megaAmbT<=0){ S.megaAmbT=rnd(6,10);
      spawnVfx(pick(['mega_ambient_krijesnice','mega_particle_glitter','mega_env_lisce','mega_env_vjetar','mega_decor_svijece','mega_env_snijeg','mega_water_prskanje','mega_decor_girlanda']),
        clamp(p.x+rnd(-300,300),60,AW()-60),clamp(p.y+rnd(-200,200),60,AH()-60),240); } }
  if(S.baksaT>0){ S.baksaT-=dt; if(S.baksaT<=0)S.baksaStacks=0; }
  if(stat('kolo')){ S.koloT-=dt;
    if(S.koloT<=0){ S.koloT=Math.max(6,12-stat('kolo')); sfx('gusle');
      spawnVfx('gothic_ring',p.x,p.y-20,340); burst(p.x,p.y,'#e8cf8a',26);
      pushProj({kind:'wave',x:p.x,y:p.y,r:24,maxR:(180+14*stat('kolo'))*areaMult(),
        dmg:16+9*stat('kolo'),t:0.7,hit:{}}); } }
  if(!S.over&&S.floorTime>=S.eventNext){
    if(S.boss&&S.boss.final)S.eventNext=S.floorTime+30; /* ne usred final bossa */
    else { S.eventNext=S.floorTime+rnd(240,340); runEvent(); } }
    questCheck();
    if(S.shopDue&&!S.paused&&!S.pendingLevels&&!S.chestOpen&&!S.boss&&!S.over){ openShop(); return; }
  spawnWave(dt);
  fireWeapons(dt);
  updatePet(dt);
  updateStand(dt);
  /* neprijatelji */
  S.enemies.forEach(function(e){
    if(e.hp<=0)return;
    if(S.frozenT>0){ e.flash-=dt; return; }
    e.flash-=dt; e.slowT-=dt; e.touchCd-=dt; if(e.spawnT>0)e.spawnT-=dt; if(e.burekCd>0)e.burekCd-=dt; if(e.squash>0)e.squash=Math.max(0,e.squash-dt*8);
    if(e.poisonT>0){ e.poisonT-=dt; e.hp-=e.poisonDps*dt;
      if(R()<0.25)S.parts.push({x:e.x+rnd(-10,10),y:e.y-rnd(10,40),vx:0,vy:-40,t:0.4,color:'#7ee787',r:4});
      if(e.hp<=0){ killEnemy(e); return; } }
    if(e.stunT>0){ e.stunT-=dt;
      e.x=clamp(e.x+e.kx*dt,24,AW()-24); e.y=clamp(e.y+e.ky*dt,24,AH()-24);
      e.kx*=Math.pow(0.0018,dt); e.ky*=Math.pow(0.0018,dt); return; }
    var dx=p.x-e.x, dy=p.y-e.y, d=Math.sqrt(dx*dx+dy*dy)||1;
    var es=e.spd*(e.slowT>0?0.55:1)*(e.fuse!=null?0.08:1)*(e.kind==='summoner'&&e.specT<=0.8?0.1:1)*(S.eclipseT>0?1.12:1), vx=dx/d*es, vy=dy/d*es;
    if(e.encounter==='zlatni'){ vx=-vx; vy=-vy; if(R()<0.4)trailDot(e.x,e.y-18,'#ffd23e',4); }
    if(e.kind==='zigzag'){ var px=-dy/d, py=dx/d, s=Math.sin(S.time*4+e.seed)*0.75; vx+=px*es*s; vy+=py*es*s; }
    if(e.kind==='spitter'){
      if(d<300){ vx=-vx*0.7; vy=-vy*0.7; } else if(d<380){ vx=0; vy=0; }
      e.shootT-=dt;
      if(e.shootT<=0.45&&d<560){ vx=0; vy=0; e.squash=Math.max(e.squash||0,0.7);
        if(!e.teleSnd){ e.teleSnd=true; sfxAt('pop',e.x,e.y,0.35); } }
      if(e.shootT<=0&&d<560){ e.shootT=rnd(2.0,2.8); e.teleSnd=false;
        pushEproj({x:e.x,y:e.y-14,vx:dx/d*235,vy:dy/d*235,dmg:e.dmg,r:10,t:3.2}); }
    }
    if(e.kind==='sniper'){ /* drzi distancu, 0.8s telegraf crta, brzi metak */
      if(d<420){ vx=-vx*0.85; vy=-vy*0.85; } else if(d<540){ vx=0; vy=0; }
      e.shootT-=dt;
      if(e.shootT<=0.8&&d<640){ vx=0; vy=0; e.squash=Math.max(e.squash||0,0.8);
        if(!e.teleSnd){ e.teleSnd=true; sfxAt('pop',e.x,e.y,0.5); } }
      if(e.shootT<=0&&d<640){ e.shootT=rnd(3.0,3.8); e.teleSnd=false; sfxAt('pucanj',e.x,e.y,0.7);
        pushEproj({kind:'snajper',x:e.x,y:e.y-16,vx:dx/d*540,vy:dy/d*540,dmg:e.dmg*1.1,r:9,t:1.6}); }
    }
    if(e.kind==='kicker'){ /* zastane, 0.6s telegraf, sutne loptu */
      if(d<280){ vx=-vx*0.6; vy=-vy*0.6; } else if(d<430){ vx*=0.25; vy*=0.25; }
      e.shootT-=dt;
      if(e.shootT<=0.6&&d<520){ vx=0; vy=0; e.squash=Math.max(e.squash||0,0.9);
        if(!e.teleSnd){ e.teleSnd=true; sfxAt('pop',e.x,e.y,0.4); } }
      if(e.shootT<=0&&d<520){ e.shootT=rnd(2.6,3.4); e.teleSnd=false; sfxAt('lopta',e.x,e.y,0.8);
        pushEproj({kind:'ball',x:e.x,y:e.y-8,vx:dx/d*385,vy:dy/d*385,dmg:e.dmg,r:16,t:2.4}); }
    }
    if(e.kind==='burp'){ /* pijani gost: cik-cak + telegrafirani podrigivaj u konusu */
      var px2=-dy/d, py2=dx/d, sw=Math.sin(S.time*2.6+e.seed)*0.9; vx+=px2*es*sw; vy+=py2*es*sw;
      e.specT-=dt;
      if(e.teleT>0){ vx*=0.15; vy*=0.15; e.teleT-=dt; e.squash=1;
        if(e.teleT<=0){ e.specT=rnd(3.2,4.4); sfxAt('pop',e.x,e.y,0.9);
          burst(e.x+dx/d*70,e.y-16+dy/d*70,'#b6ff5e',22);
          var ba3=Math.atan2(dy,dx), pa3=Math.atan2(p.y-e.y,p.x-e.x);
          var da3=Math.abs(Math.atan2(Math.sin(pa3-ba3),Math.cos(pa3-ba3)));
          if(d<255&&da3<0.75)hurtPlayer(e.dmg*1.15,e.name); } }
      else if(e.specT<=0&&d<300){ e.teleT=0.65; e.teleA=Math.atan2(dy,dx); sfxAt('pop',e.x,e.y,0.5); }
    }
    if(e.final&&BOSS_LIST[e.spr]&&bossNapad(e,dt,d)){ vx=0; vy=0; }
    if(e.kind==='charger'||e.kind==='boss'||e.kind==='skok'){
      e.chargeT-=dt;
      if(e.state==='chase'&&e.chargeT<=0&&d<(e.kind==='skok'?340:430)&&d>80){ e.state='windup'; e.squash=1; if(e.boss||e.kind==='skok')sfxAt('pop',e.x,e.y,0.4); e.stateT=(e.final&&e.phase===3)?0.42:(e.kind==='skok'?0.6:0.55); e.cdx=dx/d; e.cdy=dy/d; }
      else if(e.state==='windup'){ vx=0; vy=0; e.stateT-=dt;
        if(e.stateT<=0){ e.state='charge'; e.stateT=0.5; sfxAt('juris',e.x,e.y,e.boss?1.3:0.5); if(e.boss)spawnVfx('void_scythe',e.x,e.y-36,300,Math.atan2(e.cdy,e.cdx)); } }
      else if(e.state==='charge'){ var cm=e.kind==='skok'?3.1:4.4; vx=e.cdx*es*cm; vy=e.cdy*es*cm; e.stateT-=dt;
        if(e.stateT<=0){ e.state='chase'; e.chargeT=e.final?(e.phase===3?rnd(2.2,3.2):rnd(3,4.2)):(e.boss?rnd(3.2,4.6):(e.kind==='skok'?rnd(2.8,4.0):rnd(2.4,3.8))); } }
    }
    if(e.kind==='boss'){
      if(e.final){ var ph=e.hp>e.maxhp*0.66?1:(e.hp>e.maxhp*0.33?2:3);
        if(ph!==(e.phase||1)){ e.phase=ph; S.shake=Math.max(S.shake,14);
          banner('☠ '+curMap().bossName+' — FAZA '+ph+'/3'+(ph===3?' — ENRAGE!':'')+' ☠'); hitStop(0.08); flashFx('#ff2038',0.24); sfx('crit');
          burst(e.x,e.y-30,'#ff4040',60); spawnVfx('boss_phase',e.x,e.y-40,560); spawnVfx(ph===3?'mega_boss_oci':'mega_boss_kristali',e.x,e.y-40,520); spawnVfx('void_singularity',e.x,e.y-40,420);
          for(var se=0;se<(ph===3?3:2);se++){ var sm2=spawnEnemy(pick(curMap().bias.filter(function(k){return ENEMY_TYPES[k];})),true);
            sm2.x=e.x+rnd(-160,160); sm2.y=e.y+rnd(-120,120); }
          e.spd=(e.baseSpd||78)*(ph===2?1.15:1.35); e.dmg=(e.baseDmg||e.dmg)*(ph===2?1.12:1.25); }
        e.slamT-=dt;
        if(e.slamT<=0){ e.slamT=ph===1?6.5:(ph===2?5:4);
          S.rings.push({x:p.x,y:p.y,r:ph===3?185:160,t:0.95,dmg:e.dmg*0.85}); sfx('pop'); /* slam telegraph zvuk, 950ms za bijeg */
          if(ph>=2)S.rings.push({x:e.x,y:e.y,r:230,t:1.1,dmg:e.dmg*0.8}); }
        e.addT-=dt;
        if(e.addT<=0){ e.addT=ph===3?8:11;
          if(S.enemies.length<60)for(var ad=0;ad<4+ph;ad++){ var ae=spawnEnemy(pick(curMap().bias.filter(function(k){return ENEMY_TYPES[k];})),false);
            ae.x=e.x+rnd(-260,260); ae.y=e.y+rnd(-200,200); } }
      }
      e.shootT-=dt;
      if(e.shootT<=0){ var ph2=e.final?(e.phase||1):(e.hp<e.maxhp*0.4?2:1);
        e.shootT=e.final?(ph2===3?1.7:(ph2===2?2.1:2.6)):(e.hp<e.maxhp*0.4?2.0:2.8);
        var n=e.final?(ph2===3?24:(ph2===2?18:12)):(e.hp<e.maxhp*0.4?14:10), off=rnd(0,6.28);
        sfxAt('pucanj',e.x,e.y); if(e.final)spawnVfx(ph2===3?'curse_slash':'arcane_cast',e.x,e.y-40,360);
        for(var i=0;i<n;i++){ var a=off+i/n*Math.PI*2;
          pushEproj({x:e.x,y:e.y-20,vx:Math.cos(a)*(e.final?232:205),vy:Math.sin(a)*(e.final?232:205),dmg:e.dmg*0.7,r:11,t:3.6}); }
        if(e.final&&ph2>=2){ for(var sp2=-2;sp2<=2;sp2++){ var aa=Math.atan2(p.y-e.y,p.x-e.x)+sp2*0.16;
          pushEproj({x:e.x,y:e.y-20,vx:Math.cos(aa)*300,vy:Math.sin(aa)*300,dmg:e.dmg*0.75,r:11,t:3}); } }
      }
    }
    if(!e.boss&&e.encounter!=='zlatni'&&(vx||vy)&&d<950){ /* daleki idu ravno; LOS se kesira 0.25s */
      e.losT=(e.losT||0)-dt;
      if(e.losT<=0){ e.losT=0.25; e.losB=losBlocked(e.x,e.y,p.x,p.y); }
      if(e.losB){ var fd=flowDir(e);
        if(fd){ var _sp=Math.sqrt(vx*vx+vy*vy)||es; vx=fd.x*_sp; vy=fd.y*_sp; } } }
    e.x=clamp(e.x+(vx*zoneSlow(e.x,e.y)+e.kx)*dt,24,AW()-24);
    e.y=clamp(e.y+(vy*zoneSlow(e.x,e.y)+e.ky)*dt,24,AH()-24);
    resolveSolids(e,Math.min(e.r,30));
    e.kx*=Math.pow(0.0018,dt); e.ky*=Math.pow(0.0018,dt);
    e.specT-=dt;
    if(e.kind==='exploder'){
      if(e.fuse==null&&d<105&&e.specT<=0){ e.fuse=0.8; sfxAt('pop',e.x,e.y,0.8); }
      if(e.fuse!=null){ e.fuse-=dt; e.squash=1;
        if(e.fuse<=0){ e.hp=0; burst(e.x,e.y,'#ff9a3e',34); spawnVfx('explosion',e.x,e.y-20,260);
          if(d<135)hurtPlayer(e.dmg*1.6,e.name); killEnemy(e); } } }
    if(e.kind==='healer'&&e.specT<=0){ e.specT=3;
      S.enemies.forEach(function(o){ if(o!==e&&!o.boss&&o.hp>0&&d2(e.x,e.y,o.x,o.y)<190*190)
        o.hp=Math.min(o.maxhp,o.hp+o.maxhp*0.08); }); burst(e.x,e.y-20,'#7ee787',10); spawnVfx('mega_character_heal',e.x,e.y-36,230); }
    if(e.kind==='summoner'&&e.specT<=0.8&&!e.teleSnd){ e.teleSnd=true; sfxAt('arkana',e.x,e.y,0.4); }
    if(e.kind==='summoner'&&e.specT<=0&&S.enemies.length<CAPS.enemies){ e.specT=rnd(4,6); e.teleSnd=false;
      for(var sm=0;sm<2;sm++){ var mn=spawnEnemy(pick(['zohar','zombi','drekavac']),false);
        mn.x=e.x+rnd(-50,50); mn.y=e.y+rnd(-50,50); spawnVfx(pick(['mega_summon_krug','mega_summon_vuk','mega_summon_golem','mega_summon_duh']),mn.x,mn.y-16,250); } burst(e.x,e.y-20,'#d8a0ff',14); }
    if(e.kind==='teleporter'&&e.specT<=0&&d>240){ e.specT=rnd(3.5,5.5);
      burst(e.x,e.y,'#b45eff',14); spawnVfx('mega_character_teleport',e.x,e.y-24,260); var ta=rnd(0,6.28);
      e.x=clamp(p.x+Math.cos(ta)*170,30,AW()-30); e.y=clamp(p.y+Math.sin(ta)*170,30,AH()-30); spawnVfx('mega_portal_ljubicasti',e.x,e.y-24,260); }
    if(e.kind==='burrower'){ var wasBuried=e.buried;
      e.buried=(Math.sin(S.time*1.4+e.seed)>0.25)?1:0;
      if(wasBuried&&!e.buried){ burst(e.x,e.y,'#c9a06a',18); spawnVfx('mega_ground_pukotina',e.x,e.y+4,220); sfxAt('pop',e.x,e.y,0.5); e.squash=1; }
      if(e.buried){vx*=1.7;vy*=1.7;} }
    if(p.dashT>0&&stat('nocna')&&d<e.r+p.r+6&&(e.dashHitT||0)<=S.time){ e.dashHitT=S.time+0.6;
      e.slowT=Math.max(e.slowT,1.2);
      damageEnemy(e,14+8*stat('nocna'),Math.atan2(e.y-p.y,e.x-p.x),260); }
    if(d<e.r+p.r-4&&e.touchCd<=0&&!e.buried){ e.touchCd=0.7; hurtPlayer(e.dmg);
      if(stat('trnje'))damageEnemy(e,6*stat('trnje'),Math.atan2(e.y-p.y,e.x-p.x),200); }
  });
  /* separacija preko grida (prije O(n^2) = 24k provjera/frame na capu) */
  buildGrid();
  for(var i=0;i<S.enemies.length;i++){ var a=S.enemies[i]; if(a.hp<=0)continue;
    gridQuery(a.x,a.y,a.r+72,function(b){ if(b._gi<=a._gi)return;
      var dx2=b.x-a.x, dy2=b.y-a.y, rr=a.r+b.r, dd=dx2*dx2+dy2*dy2;
      if(dd<rr*rr&&dd>0.01){ var dl=Math.sqrt(dd), push=(rr-dl)/dl*0.32;
        if(!a.boss){ a.x-=dx2*push; a.y-=dy2*push; }
        if(!b.boss){ b.x+=dx2*push; b.y+=dy2*push; } } }); }
  S.enemies=S.enemies.filter(function(e){ return e.hp>0; });
  /* projektili */
  S.projs.forEach(function(pr){
    if(pr.kind==='wave'){ pr.t-=dt; pr.r+=620*dt;
      gridQuery(pr.x,pr.y,pr.r+110,function(e){ var id=e.seed+'_'+e.x.toFixed(0);
        if(pr.hit[id])return; var d=Math.sqrt(d2(pr.x,pr.y,e.x,e.y));
        if(Math.abs(d-pr.r)<42+e.r){ pr.hit[id]=true;
          damageEnemy(e,pr.dmg,Math.atan2(e.y-pr.y,e.x-pr.x),300); } });
      if(pr.r>=pr.maxR||pr.t<=0)pr.dead=true; return; }
    if(pr.kind==='mreza'){ pr.t+=dt/pr.dur;
      pr.x=pr.sx+(pr.tx-pr.sx)*pr.t; pr.y=pr.sy+(pr.ty-pr.sy)*pr.t-Math.sin(Math.min(pr.t,1)*Math.PI)*70;
      trail65(pr); if(pr.t>=1){ pr.dead=true; burst(pr.tx,pr.ty,'#c9c9c9',18);
        gridQuery(pr.tx,pr.ty,pr.r+80,function(e){ if(d2(pr.tx,pr.ty,e.x,e.y)<(pr.r+e.r)*(pr.r+e.r)){
          e.slowT=Math.max(e.slowT,2.6); damageEnemy(e,pr.dmg,0,30); } }); } return; }
    if(pr.kind==='papuca'){ pr.t-=dt; pr.phase+=dt;
      if(pr.phase>0.85){ var ba2=Math.atan2(S.p.y-pr.y,S.p.x-pr.x);
        pr.vx=Math.cos(ba2)*520; pr.vy=Math.sin(ba2)*520;
        if(d2(pr.x,pr.y,S.p.x,S.p.y)<36*36)pr.dead=true; }
      pr.x+=pr.vx*dt; pr.y+=pr.vy*dt; trail65(pr);
      gridQuery(pr.x,pr.y,pr.r+80,function(e){
        if(d2(pr.x,pr.y,e.x,e.y)<(pr.r+e.r)*(pr.r+e.r)){
          var key=e.seed+'_'+Math.floor(pr.phase*2);
          if(pr.hit[key])return; pr.hit[key]=true;
          damageEnemy(e,pr.dmg,Math.atan2(pr.vy,pr.vx),220); } });
      if(pr.t<=0)pr.dead=true; return; }
    if(pr.kind==='petarda'){ pr.t-=dt; pr.x+=pr.vx*dt; pr.y+=pr.vy*dt; trail65(pr);
      if(pr.t<=0){ pr.dead=true; sfxAt('petarda',pr.x,pr.y); burst(pr.x,pr.y,'#ffd23e',20);
        gridQuery(pr.x,pr.y,pr.r+80,function(e){ if(d2(pr.x,pr.y,e.x,e.y)<(pr.r+e.r)*(pr.r+e.r))
          damageEnemy(e,pr.dmg,Math.atan2(e.y-pr.y,e.x-pr.x),240); }); } return; }
    if(pr.kind==='rakija'||pr.kind==='gemist'){
      pr.t+=dt/pr.dur;
      pr.x=pr.sx+(pr.tx-pr.sx)*pr.t; pr.y=pr.sy+(pr.ty-pr.sy)*pr.t-Math.sin(Math.min(pr.t,1)*Math.PI)*90; trail65(pr);
      if(pr.t>=1){ pr.dead=true;
        if(S.pools.length>=CAPS.pools)S.pools.shift();
        S.pools.push({x:pr.tx,y:pr.ty,r:pr.r,t:pr.kind==='gemist'?3.6:3.2,
          dmg:pr.kind==='gemist'?pr.dmg*0.55:pr.dmg,tick:0,kind:pr.kind});
        if(pr.kind==='gemist'){ /* prskanje: odmah damage + slow, lokva nastavlja */
          gridQuery(pr.tx,pr.ty,pr.r+80,function(e){
            if(d2(pr.tx,pr.ty,e.x,e.y)<(pr.r+e.r)*(pr.r+e.r)){
              e.slowT=Math.max(e.slowT,1.6);
              damageEnemy(e,pr.dmg,Math.atan2(e.y-pr.ty,e.x-pr.tx),90); } });
          burst(pr.tx,pr.ty,'#d8b45e',26);
        } else burst(pr.tx,pr.ty,'#ff9a3e',20);
        sfxAt('staklo',pr.tx,pr.ty); S.shake=Math.max(S.shake,3); }
      return;
    }
    if(pr.kind==='svijeca'){ /* homing plamen: skrece prema najblizem */
      var ht=nearest(pr.x,pr.y,430);
      if(ht){ var ha=Math.atan2(ht.y-pr.y,ht.x-pr.x), ca=Math.atan2(pr.vy,pr.vx);
        var da=Math.atan2(Math.sin(ha-ca),Math.cos(ha-ca));
        var na=ca+clamp(da,-3.4*dt,3.4*dt), hsp=Math.min(520,Math.sqrt(pr.vx*pr.vx+pr.vy*pr.vy)+260*dt);
        pr.vx=Math.cos(na)*hsp; pr.vy=Math.sin(na)*hsp; }
      if(S.parts.length<CAPS.parts-40)
        S.parts.push({x:pr.x,y:pr.y+6,vx:0,vy:-30,t:0.3,color:'rgba(255,190,80,0.8)',r:4});
    }
    if(pr.kind==='wsproj'&&pr.homing){ var ht2=nearest(pr.x,pr.y,430);
      if(ht2){ var ha2=Math.atan2(ht2.y-pr.y,ht2.x-pr.x), ca2=Math.atan2(pr.vy,pr.vx);
        var da2=Math.atan2(Math.sin(ha2-ca2),Math.cos(ha2-ca2));
        var na2=ca2+clamp(da2,-3.6*dt,3.6*dt), sp2=Math.sqrt(pr.vx*pr.vx+pr.vy*pr.vy)||520;
        pr.vx=Math.cos(na2)*sp2; pr.vy=Math.sin(na2)*sp2; pr.ang=na2; } }
    if(pr.kind==='wsproj'&&pr.boomerang){ pr.phase+=dt;
      if(pr.phase>0.8){ var ba3=Math.atan2(S.p.y-pr.y,S.p.x-pr.x);
        pr.vx=Math.cos(ba3)*560; pr.vy=Math.sin(ba3)*560; pr.ang=ba3;
        if(d2(pr.x,pr.y,S.p.x,S.p.y)<38*38)pr.dead=true; } }
    pr.t-=dt; var _px=pr.x,_py=pr.y; pr.x+=pr.vx*dt; pr.y+=pr.vy*dt;
    if(!pr._eid)pr._eid=nextVfxEvent(pr.kind||'proj');
    var _wall=projWallHit(pr,_px,_py);
    if(_wall){
      if(pr.kind==='lopta'&&pr.bounces>0){
        pr.bounces--; pr.x=_wall.x; pr.y=_wall.y;
        if(_wall.nx)pr.vx=Math.abs(pr.vx)*_wall.nx;
        if(_wall.ny)pr.vy=Math.abs(pr.vy)*_wall.ny;
        wallImpact(_wall.x,_wall.y,_wall.ang,'#ffd23e',pr._eid+'_wall'+pr.bounces);
      } else {
        wallImpact(_wall.x,_wall.y,_wall.ang,pr.kind==='dim'?'#d8d8e2':'#ffe9a8',pr._eid+'_wall');
        if(pr.explode||pr.kind==='petarda')burst(_wall.x,_wall.y,'#ff9a3e',14,{eventId:pr._eid+'_wallburst'});
        pr.dead=true; return;
      }
    }
    if(R()<0.8)trail65(pr); /* per-weapon silhouette/colour/motion, no generic cream dot */
    /* trail po stilu napada custom lika: oblik+boja+ponasanje po stilu */
    var _chT=CHARACTERS[S.char];
    if(_chT&&_chT.attack&&pr.vx!==undefined&&R()<0.75&&S.parts.length<CAPS.parts-30){
      var _tc={macevacki:['#cfd8ff','line',2.2,0],boksacki:['#ff5a3c','square',3.4,0],
        brzi:['#7ae0ff','line',1.8,0],teski:['#ffb35e','square',4.2,60],
        magijski:['#ffe97a','bolt',3.2,0],vatreni:['#ff6a2a','circle',4,-70],
        ledeni:['#9fe8ff','square',2.8,25],otrovni:['#7ae05a','circle',3.6,-25],
        sveti:['#ffe97a','star',3,-55],divlji:['#ff3c6e','line',2.6,0]}[_chT.attack];
      if(_tc)S.parts.push({x:pr.x,y:pr.y,vx:-pr.vx*0.06,vy:(_tc[3]||0)-pr.vy*0.06,
        t:0.34,color:_tc[0],r:_tc[2],shape:_tc[1],rot:Math.atan2(pr.vy,pr.vx),
        line:_tc[1]==='line',square:_tc[1]==='square'});
    }
    if(pr.kind==='lopta'){ Object.keys(pr.hitCd).forEach(function(k){ pr.hitCd[k]-=dt; }); }
    gridQuery(pr.x,pr.y,pr.r+80,function(e){
      if(d2(pr.x,pr.y,e.x,e.y)<(pr.r+e.r)*(pr.r+e.r)){
        if(pr.kind==='lopta'){
          var key=e.seed+'_'+Math.round(e.x)+'_'+Math.round(e.y);
          if(pr.hitCd[key]>0)return;
          pr.hitCd[key]=0.5;
          damageEnemy(e,pr.dmg,Math.atan2(pr.vy,pr.vx),160);
          var nx=nearest(e.x,e.y,340,e);
          if(nx&&pr.bounces>0){ pr.bounces--; sfxAt('lopta',e.x,e.y,0.6);
            var a=Math.atan2(nx.y-e.y,nx.x-e.x), sp=Math.sqrt(pr.vx*pr.vx+pr.vy*pr.vy);
            pr.vx=Math.cos(a)*sp; pr.vy=Math.sin(a)*sp; }
          else if(pr.bounces<=0)pr.dead=true;
          return false;
        }
        var id=e.seed+'_'+e.x.toFixed(0);
        if(pr.hit[id])return;
        pr.hit[id]=true;
        damageEnemy(e,pr.dmg,Math.atan2(pr.vy,pr.vx),pr.kb||(pr.kind==='dim'||pr.kind==='svijeca'?90:130),{x:pr.x,y:pr.y-14,eventId:pr._eid+'_'+(e.seed||e.x)});
        if(pr.kind==='petpoison'&&e.hp>0){ spawnVfx('mega_status_otrov',e.x,e.y-44,170); e.poisonT=3; e.poisonDps=Math.max(e.poisonDps,pr.poison||5); }
        if(pr.pierce>0)pr.pierce--; else { pr.dead=true; return false; }
      } });
    if(pr.t<=0)pr.dead=true;
  });
  S.projs=S.projs.filter(function(pr){ return !pr.dead; });
  /* lokve rakije */
  S.pools.forEach(function(pool){
    pool.t-=dt; pool.tick-=dt;
    if(R()<0.5)S.parts.push({x:pool.x+rnd(-pool.r,pool.r)*0.8,y:pool.y+rnd(-pool.r,pool.r)*0.5,
      vx:0,vy:-46,t:0.5,color:pick(['#ff9a3e','#ffcf5e','#c1272e']),r:rnd(3,7)});
    if(pool.tick<=0){ pool.tick=0.45;
      gridQuery(pool.x,pool.y,pool.r+80,function(e){
        if(d2(pool.x,pool.y,e.x,e.y)<(pool.r+e.r)*(pool.r+e.r)){
          if(pool.kind==='gemist')e.slowT=Math.max(e.slowT,0.8);
          damageEnemy(e,pool.dmg*0.45,Math.atan2(e.y-pool.y,e.x-pool.x),20); } }); }
  });
  S.pools=S.pools.filter(function(pool){ return pool.t>0; });
  /* neprijateljski projektili */
  S.eprojs.forEach(function(pr){
    pr.t-=dt; var _epx=pr.x,_epy=pr.y; pr.x+=pr.vx*dt; pr.y+=pr.vy*dt;
    if(!pr.vrati){ var _ew=projWallHit(pr,_epx,_epy);
      if(_ew){ wallImpact(_ew.x,_ew.y,_ew.ang,'#ff9a8a',null); pr.dead=true; return; } }
    if(pr.vrati&&pr.t<1){ var bx=pr.vrati.x-pr.x, by=pr.vrati.y-20-pr.y, bd=Math.sqrt(bx*bx+by*by)||1; pr.vx=bx/bd*640; pr.vy=by/bd*640; if(bd<40||pr.vrati.hp<=0)pr.dead=true; }
    if(d2(pr.x,pr.y,p.x,p.y-10)<(pr.r+p.r)*(pr.r+p.r)){ if(!pr.vrati)pr.dead=true; hurtPlayer(pr.dmg); }
    if(pr.t<=0)pr.dead=true;
  });
  S.eprojs=S.eprojs.filter(function(pr){ return !pr.dead; });
  /* gemovi */
  var mr=magnetR();
  S.gems.forEach(function(g){
    var d=Math.sqrt(d2(p.x,p.y,g.x,g.y));
    if(g.vacuum){ g.x+=(p.x-g.x)/Math.max(d,1)*900*dt; g.y+=(p.y-g.y)/Math.max(d,1)*900*dt;
      if(R()<0.5)trailDot(g.x,g.y-10,'#9be7ff',3); }
    else if(d<mr){ var pull=620*(1-d/(mr*1.6))+160;
      g.x+=(p.x-g.x)/Math.max(d,1)*pull*dt; g.y+=(p.y-g.y)/Math.max(d,1)*pull*dt;
      if(R()<0.28)trailDot(g.x,g.y-10,'#ffe97a',2.6); }
    else { g.x+=g.vx*dt; g.y+=g.vy*dt; g.vx*=0.9; g.vy*=0.9; }
    if(d<30){ g.dead=true; p.pickT=0.28; if(S.pickVfxCd<=VT){ S.pickVfxCd=VT+0.45; spawnVfx('mega_pickup_dragulj',p.x,p.y-40,190); } sfxXp(); burst(p.x,p.y-22,'#ffe97a',5); crumbs(p.x,p.y,3); gainXp(g.v);
      if(stat('gembum')&&S.gemBoomCd<=0&&R()<0.16+0.05*stat('gembum')){ S.gemBoomCd=0.7;
        burst(p.x,p.y-18,'#9be7ff',22); spawnVfx('magic_burst',p.x,p.y-24,210);
        S.enemies.slice().forEach(function(e){ if(e.hp>0&&d2(p.x,p.y,e.x,e.y)<150*150)
          damageEnemy(e,14+9*stat('gembum'),Math.atan2(e.y-p.y,e.x-p.x),220); }); } }
  });
  S.gems=S.gems.filter(function(g){ return !g.dead; });
  /* dropovi */
  S.drops.forEach(function(dr){
    var d=Math.sqrt(d2(p.x,p.y,dr.x,dr.y));
    if(d<mr*0.8){ dr.x+=(p.x-dr.x)/Math.max(d,1)*430*dt; dr.y+=(p.y-dr.y)/Math.max(d,1)*430*dt;
      if(dr.kind==='coin'&&R()<0.4)trailDot(dr.x,dr.y-8,'#ffd23e',2.6); }
    if(d<32){ dr.dead=true; p.pickT=0.32; spawnVfx(dr.kind==='coin'||dr.kind==='coinbag'?'mega_pickup_novcic':(dr.kind==='freeze'?'mega_status_led':'mega_pickup_napitak'),p.x,p.y-40,210); burst(p.x,p.y-24,dr.kind==='coin'||dr.kind==='coinbag'?'#ffd23e':'#7ee787',9);
      if(dr.kind==='coin'){ sfx('novcic'); var cv2=addCoins(dr.v*coinMult()); addNum(p.x,p.y,'+'+cv2+' 🪙','#ffd23e');
        if(stat('baksa')){ S.baksaStacks=Math.min(5,(S.baksaStacks||0)+1); S.baksaT=4; } }
      else if(dr.kind==='vacuum')vacuumGems();
      else if(dr.kind==='rosary'){ sfx('bomba'); toast('✝ KRIŽ — svi neprijatelji padaju!');
        S.enemies.slice().forEach(function(e){ if(!e.boss)damageEnemy(e,99999,0,0); });
        burst(p.x,p.y,'#fff6b0',60); }
      else if(dr.kind==='freeze'){ sfx('stit',{r:1.4}); S.frozenT=4; toast('❄ SVI ZAMRZNUTI 4s!'); spawnVfx('mega_weather_snijeg_oblak',p.x,p.y-90,460); spawnVfx('mega_ice_pahulja',p.x,p.y-40,340); }
      else if(dr.kind==='coinbag'){ sfx('novcic',{r:0.85}); var cb=addCoins(dr.v*coinMult()); addNum(p.x,p.y,'+'+cb+' 🪙','#ffd23e',true);
        if(stat('baksa')){ S.baksaStacks=5; S.baksaT=4; } }
      else { sfx('hrana'); p.hp=Math.min(p.maxhp,p.hp+dr.v); addNum(p.x,p.y,'+'+dr.v+' HP','#7ee787',true); } }
  });
  S.drops=S.drops.filter(function(dr){ return !dr.dead; });
  /* skrinje i svetista */
  S.chests.forEach(function(c){
    c.warnT-=dt;
    if(d2(p.x,p.y,c.x,c.y)<58*58){
      if(c.kind==='chest'){
        if(S.coins>=c.cost){ S.coins-=c.cost; c.dead=true; openChestPanel(false,false); }
        else if(c.warnT<=0){ c.warnT=2; toast('🧰 Treba '+c.cost+' 🪙 (imaš '+Math.floor(S.coins)+')'); spawnVfx('mega_interakcija_usklicnik',c.x,c.y-56,180); }
      } else if(c.kind==='bosschest'){ c.dead=true; openChestPanel(true,c.canEvolve);
      } else if(c.kind==='purple'){ c.dead=true; showArcanaChoice();
      } else if(c.kind==='vacuum'){ c.dead=true; vacuumGems();
      } else if(c.kind==='curse'){ c.dead=true; S.passives.snaga=Math.min(MAXLV,(S.passives.snaga||0)+1);
        p.maxhp=Math.max(30,p.maxhp-15); p.hp=Math.min(p.hp,p.maxhp);
        toast('😈 PROKLETSTVO: +damage, -15 max HP'); renderBuild(); spawnVfx('mega_status_kletva',p.x,p.y-50,260); spawnVfx('mega_status_debuff',p.x,p.y-80,200);
      } else if(c.kind==='xp'){ c.dead=true; gainXp(25); toast('✨ +25 XP svetiste'); spawnVfx('mega_holy_prsten',p.x,p.y+4,320);
      } else { c.dead=true; p.hp=Math.min(p.maxhp,p.hp+40);
        toast('✨ +40 HP'); burst(p.x,p.y,'#7ee787',30); spawnVfx('mega_character_heal',p.x,p.y-36,280); }
    }
  });
  S.chests=S.chests.filter(function(c){ return !c.dead; });
  /* stage itemi */
  S.stageItems.forEach(function(si){
    if(d2(p.x,p.y,si.x,si.y)<52*52){ si.dead=true;
      applyUpgrade({kind:'passive',id:si.id,name:PASSIVES[si.id].name,lv:stat(si.id)+1},true);
      toast('⭐ STAGE ITEM: '+PASSIVES[si.id].name+' (i preko slotova!)');
      burst(si.x,si.y,'#ffe97a',36); }
  });
  S.stageItems=S.stageItems.filter(function(si){ return !si.dead; });
  if(S.secret&&!S.secret.found&&d2(p.x,p.y,S.secret.x,S.secret.y)<62*62){
    S.secret.found=true; S.secretsFound++; meta.secrets[S.map]=1; dexAdd('secrets',S.map); saveMeta();
    var sCoins=Math.round(90*coinMult()); S.coins+=sCoins;
    p.hp=Math.min(p.maxhp,p.hp+40);
    banner('🔎 TAJNA PRONAĐENA: '+S.secret.def.name+'! +'+sCoins+' 🪙 +40 HP');
    sfx('arkana'); burst(S.secret.x,S.secret.y-24,'#ffe97a',60); spawnVfx('mega_portal_luk',S.secret.x,S.secret.y-28,380); spawnVfx('mega_special_kruna',S.secret.x,S.secret.y-70,280);
    if(R()<0.30){ S.chests.push({x:S.secret.x,y:S.secret.y+30,kind:'purple',cost:0,warnT:0}); toast('🟣 Tajna krije i arkanu!'); }
    rollStandArrow(0.03,'tajna');
    checkAchievements();
  }
  /* baklje: razbij hodanjem/dashom ili projektilima */
  S.braziers.forEach(function(br){
    if(Math.abs(br.x-p.x)>700||Math.abs(br.y-p.y)>700)return; /* daleke baklje ne racunaj */
    if(d2(p.x,p.y,br.x,br.y)<54*54)br.hp-=dt*90;
    S.projs.forEach(function(pr){ if(pr.kind!=='rakija'&&Math.abs(pr.x-br.x)<40&&Math.abs(pr.y-br.y)<60&&d2(pr.x,pr.y,br.x,br.y-20)<40*40)br.hp-=dt*160; });
    if(br.hp<=0&&!br.dead){ br.dead=true; sfxAt('staklo',br.x,br.y,0.5);
      var roll=R();
      var kind=roll<0.3?'food':(roll<0.5?'coinbag':(roll<0.65?'vacuum':(roll<0.82?'freeze':'rosary')));
      pushDrop({x:br.x,y:br.y,kind:kind,v:kind==='food'?30:irnd(8,18)});
      burst(br.x,br.y-24,'#ff9a3e',22); }
  });
  S.braziers=S.braziers.filter(function(br){ return !br.dead; });
  /* cestice i brojevi */
  partCap(); /* izravni pushovi mimo partCap: budzet cestica, vazne ostaju */
  S.parts.forEach(function(pt){ pt.t-=dt; pt.x+=pt.vx*dt; pt.y+=pt.vy*dt;
    if(pt.grav)pt.vy+=pt.grav*dt; if(pt.grow)pt.r+=pt.grow*dt; if(pt.rot!=null)pt.rot+=dt*9;
    pt.vx*=Math.pow(0.12,dt); });
  S.parts=S.parts.filter(function(pt){ return pt.t>0; });
  updateVfx(dt);
  S.nums.forEach(function(n){ n.t-=dt; n.age=(n.age||0)+dt; n.y-=(n.age<0.16?95:40)*dt; });
  S.nums=S.nums.filter(function(n){ return n.t>0; });
  S.tijela.forEach(function(b){ b.t+=dt; }); S.tijela=S.tijela.filter(function(b){ return b.t<2.8; });
  if(S.corpses){ S.corpses.forEach(function(c){ c.t+=dt; }); S.corpses=S.corpses.filter(function(c){ return c.t<1.6; }); }
  /* pobjeda se pokaze tek kad boss padne */
  if(S.winT>0&&!S.paused&&!S.over){ S.winT-=dt; if(S.winT<=0){ S.winT=0; showVictory(); } }
}
function eligibleEvolution(){
  var found=null;
  Object.keys(EVOLUTIONS).forEach(function(k){
    if((S.weapons[k]||0)>=MAXLV&&stat(EVOLUTIONS[k].passive)>0&&!S.evolved[k])found=k;
  });
  return found;
}
function openChestPanel(isBoss,canEvolve){ rollStandArrow(isBoss?0.025:0.007,isBoss?'boss škrinja':'škrinja'); sfx('skrinja'); hitStop(isBoss?0.07:0.04); juiceShake(isBoss?6:3);
  flashFx('#ffd23e',isBoss?0.26:0.15);
  if(S&&S.p){ spawnVfx('mega_interakcija_skrinja',S.p.x,S.p.y-36,320); spawnVfx('mega_loot_eksplozija',S.p.x,S.p.y-16,380); if(isBoss)spawnVfx('mega_ultimate_kruna',S.p.x,S.p.y-60,400);
    burst(S.p.x,S.p.y-24,'#ffd23e',isBoss?54:30); crumbs(S.p.x,S.p.y,12); poof(S.p.x,S.p.y,false); }
  S.paused=true; S.chestOpen=true;
  var lines=[], coinsGain=Math.round((isBoss?irnd(30,60):irnd(8,20))*coinMult());
  addCoins(coinsGain); lines.push('🪙 +'+coinsGain+' novčića');
  var evoKey=canEvolve?eligibleEvolution():null;
  if(evoKey){
    S.evolved[evoKey]=true; spawnVfx('evo_burst',S.p.x,S.p.y-36,420); spawnVfx('mega_ultimate_stup',S.p.x,S.p.y-30,460); spawnVfx(WEAPON_VFX[evoKey]||'magic_burst',S.p.x,S.p.y-36,340); meta.achEvo=true; meta.evoCount=(meta.evoCount||0)+1; stats.evolutions++; saveStats(); saveMeta(); checkAchievements(); S.busted='🌟 BUSTED! EVOLUCIJA: '+EVOLUTIONS[evoKey].name+'!'; dexAdd('weapons',evoKey);
    S.buildLog.push('EVOLUCIJA: '+EVOLUTIONS[evoKey].name);
    lines.push('🌟 EVOLUCIJA! '+WEAPONS[evoKey].name+' → <b>'+EVOLUTIONS[evoKey].name+'</b>');
    renderBuild();
  }
  if(S.pet){ petGainXp(isBoss?40:15); lines.push('🐾 '+PETS[S.pet.id].name+' dobiva XP (Lv'+S.pet.lv+')'); }
  var roll=R()+luckStat();
  var nUp=isBoss?(roll>1.25?5:(roll>0.72?3:1)):(roll>1.1?3:1);
  for(var i=0;i<nUp;i++){
    var opts=upgradeOptions().filter(function(o){ return !o.isNew; });
    if(!opts.length)opts=upgradeOptions();
    if(!opts.length){ lines.push('🪙 +'+addCoins(15*coinMult())+' (build pun)'); continue; }
    var o=pick(opts); applyUpgrade(o);
    lines.push('<img src="'+o.icon+'" style="width:26px;height:26px;object-fit:contain;vertical-align:middle;image-rendering:pixelated"> '
      +o.name+' → Lv'+o.lv);
  }
  panel('<h2>'+(isBoss?'👑 BOSS ŠKRINJA!':'🧰 ŠKRINJA!')+'</h2>'
    +'<div style="font-size:18px;line-height:1.9">'+lines.join('<br>')+'</div>'
    +'<button class="survBtn gold" id="survChestOk" type="button" style="font-size:18px">✔ UZMI SVE</button>');
  burst(S.p.x,S.p.y,'#ffd23e',44);
  $('survChestOk').onclick=function(){
    S.chestOpen=false; panel(''); if(S.busted){ banner(S.busted); S.busted=''; sfx('arkana'); }
    if(S.pendingLevels>0)showLevelUp();
    else { S.paused=false; startLoop(); }
  };
}
function showArcanaChoice(){
  sfx('arkana'); S.paused=true; S.chestOpen=true;
  var pool=Object.keys(ARCANAS).filter(function(k){ return !S.arcanas[k]; });
  var choices=[];
  while(choices.length<3&&pool.length)choices.push(pool.splice(Math.floor(R()*pool.length),1)[0]);
  if(!choices.length){ toast('🟣 Sve arkane imaš! +'+addCoins(100*coinMult())+' 🪙');
    S.chestOpen=false; S.paused=false; startLoop(); return; }
  var html='<h2 style="color:#d8a0ff">🟣 LJUBIČASTA ŠKRINJA — ARKANA</h2><div>Izaberi 1 arkanu za ovaj run:</div><div class="survCards">';
  choices.forEach(function(k,i){
    html+='<button class="survCard" type="button" data-arc="'+i+'" style="border-color:#b45eff">'
      +'<img src="'+ARCANAS[k].icon+'" alt=""><b>'+ARCANAS[k].name+'</b><span>'+ARCANAS[k].desc+'</span></button>';
  });
  html+='</div>';
  panel(html);
  Array.prototype.forEach.call(document.querySelectorAll('[data-arc]'),function(card){
    card.onclick=function(){
      var k=choices[+card.getAttribute('data-arc')];
      S.arcanas[k]=true; spawnVfx('mega_magic_vrtlog',S.p.x,S.p.y-40,400); spawnVfx('mega_ui_obavijest',S.p.x,S.p.y-80,220); S.buildLog.push(ARCANAS[k].name); dexAdd('arcanas',k); S.busted='🟣 BUSTED! '+ARCANAS[k].name+'!';
      if(k==='uskrs')S.revives++;
      toast('🟣 '+ARCANAS[k].name);
      S.chestOpen=false; panel(''); if(S.busted){ banner(S.busted); S.busted=''; }
      if(S.pendingLevels>0)showLevelUp();
      else { S.paused=false; startLoop(); }
    };
  });
}

/* ---------- upgradeovi ---------- */
function upgradeOptions(){
  var opts=[];
  var wCount=Object.keys(S.weapons).length, pCount=Object.keys(S.passives).length;
  Object.keys(WEAPONS).forEach(function(k){
    if(WS_WEAPONS[k]&&!S.weapons[k]&&S.wsPool&&!S.wsPool[k])return;
    var lv=S.weapons[k]||0;
    if(lv>=MAXLV)return;
    if(lv===0&&wCount>=MAXW)return; /* 6 weapon slotova */
    var evoNote=(lv===MAXLV-1&&EVOLUTIONS[k])
      ?' Na Lv8 + '+PASSIVES[EVOLUTIONS[k].passive].name+' → '+EVOLUTIONS[k].name+'!':'';
    var dpsNow=lv?weaponDpsAt(k,lv,!!S.evolved[k])[0]:0, dpsNext=weaponDpsAt(k,lv+1,!!S.evolved[k])[0];
    opts.push({kind:'weapon',id:k,name:WEAPONS[k].name,icon:WEAPONS[k].icon,
      desc:WEAPONS[k].desc+evoNote+' DPS ~'+dpsNow+' → ~'+dpsNext+'.',lv:lv+1,isNew:lv===0});
  });
  Object.keys(PASSIVES).forEach(function(k){
    var lv=S.passives[k]||0;
    if(lv>=MAXLV)return;
    if(lv===0&&pCount>=MAXP)return; /* 6 passive slotova */
    opts.push({kind:'passive',id:k,name:PASSIVES[k].name,icon:PASSIVES[k].icon,desc:PASSIVES[k].desc,lv:lv+1,isNew:lv===0});
  });
  return opts;
}
function applyUpgrade(o,fromStage){ dexAdd(o.kind==='weapon'?'weapons':'passives',o.id);
  if(o.kind==='weapon')S.weapons[o.id]=o.lv;
  else if(fromStage)S.stageBonus[o.id]=(S.stageBonus[o.id]||0)+1;
  else S.passives[o.id]=o.lv;
  if(o.id==='srce'){ S.p.maxhp+=25; S.p.hp=Math.min(S.p.maxhp,S.p.hp+25); }
  S.buildLog.push(o.name+' Lv'+o.lv);
  renderBuild();
}
function synergyHint(o){
  if(!S||!o)return '';
  if(o.kind==='weapon'&&EVOLUTIONS[o.id]){
    var need=EVOLUTIONS[o.id].passive;
    if(stat(need)>0)return '⭐ SINERGIJA: imas '+PASSIVES[need].name+' — na Lv8 evoluira u '+EVOLUTIONS[o.id].name+'!';
    if(o.lv>=6)return '🌟 Evolucija: Lv8 + '+PASSIVES[need].name+' = '+EVOLUTIONS[o.id].name;
  }
  if(o.kind==='passive'){
    var evos=Object.keys(EVOLUTIONS).filter(function(k){return EVOLUTIONS[k].passive===o.id&&(S.weapons[k]||0)>0;});
    if(evos.length)return '⭐ SINERGIJA: otkljucava evoluciju '+evos.map(function(k){return EVOLUTIONS[k].name;}).join(', ')+' (oruzje Lv8 + boss skrinja)';
    var pairs={crit:'ZVONČIĆ/LASER crit build',multi:'DIM/NOZEVI/LOPTA vise projektila',podrucje:'AJVAR/GUSLE veci radijus',haste:'sva oruzja pucaju brze',magnet:'MREZA + laksi XP',snaga:'RAKIJA/KUHACA jaci udarci',brzina:'LOPTA/PAPUCA + kretanje',sreca:'PETARDE + bolje skrinje/karte',trag:'LAGANE NOGE = cesci dash, vise vatre',bomba:'horda + AOE oruzja pune je brze',mir:'AJVAR AURA/ORBITALNI BURECI dok stojis',zamak:'dash + BRZE NOGE, kiting build',aura2:'KRVAVI MERAK/INAT low-HP build',gembum:'MAGNET/RAST = vise gemova, vise bumova',petheal:'jak pet = vise killova blizu njega',critburek:'KRITIČNI UDAR = vise bureka',posljednja:'KRVAVA AURA/KRVAVI MERAK low-HP build',kolo:'AJVAR AURA/ORBITALNI BURECI — sve oko tebe',kotlic:'VAMPIRIZAM/DOMAĆA JUHA — heal build',baksa:'POHLEPA — novcici su damage',nocna:'LAGANE NOGE/VATRENI TRAG — dash build'};
    if(pairs[o.id])return '⭐ Radi s: '+pairs[o.id];
  }
  if(o.kind==='petup'&&S.synergy)return '⭐ SINERGIJA s likom — pet je vec pojacan';
  return '';
}

/* ===== ASPECT76: Brotato / Megabonk / Vampire Survivors lessons =====
   Brotato: shop izmedju valova, lock, reroll koji poskupljuje, kamata na
   neprotresene novcice (harvesting), kupnja duplikata = combine (+1 lv).
   Megabonk: mini-questovi u runu s nagradom + jasan countdown do bossa.
   VS: banish (postojalo u stateu, nikad nije imalo UI!), weighted ponude
   (build coherence umjesto uniformnog poola od 60+ stavki), limit break. */
function offerWeight(o){
  if(!o||o.isNew===undefined)return 1;
  var w=o.isNew?1:3.2; /* posjedovano se nudi cesce: build se dovrsava */
  if(o.kind==='passive'){
    var evoNeed=Object.keys(EVOLUTIONS).some(function(k){
      return EVOLUTIONS[k].passive===o.id&&(S.weapons[k]||0)>=5&&!S.evolved[k]; });
    if(evoNeed)w*=2.2; /* evolucijski pasiv za jako oruzje */
  }
  if(o.kind==='weapon'&&!o.isNew&&o.lv>=6&&EVOLUTIONS[o.id]&&stat(EVOLUTIONS[o.id].passive)>0)w*=1.8;
  if(o.isNew&&o.kind==='weapon'&&Object.keys(S.weapons).length>=4)w*=0.55; /* kasno: ne razvodnjavaj */
  if(o.isNew&&o.kind==='passive'&&Object.keys(S.passives).length>=4)w*=0.7;
  return w;
}
function weightedPick(opts){
  var tot=0,i; for(i=0;i<opts.length;i++)tot+=offerWeight(opts[i]);
  var r=R()*tot;
  for(i=0;i<opts.length;i++){ r-=offerWeight(opts[i]); if(r<=0)return opts.splice(i,1)[0]; }
  return opts.splice(opts.length-1,1)[0];
}
var QUESTS76=[
 {kind:'kills',target:120,label:'💀 Ubij 120 neprijatelja',reward:'reroll'},
 {kind:'nohit',target:3,label:'✨ 3 wavea bez štete',reward:'banish'},
 {kind:'kills',target:300,label:'💀 Ubij 300 neprijatelja',reward:'coins'},
 {kind:'time',target:150,label:'⏱ Preživi 2:30',reward:'reroll'},
 {kind:'nohit',target:5,label:'✨ 5 waveova bez štete',reward:'coins'},
 {kind:'kills',target:600,label:'💀 Ubij 600 neprijatelja',reward:'banish'}];
function questStart(){
  var q=QUESTS76[S.questIdx%QUESTS76.length]; S.questIdx++;
  S.quest={kind:q.kind,target:q.target,label:q.label,reward:q.reward,
    base:q.kind==='kills'?S.kills:(q.kind==='time'?S.floorTime:0)};
  if(q.kind==='nohit')S.noHitQuest=0;
}
function questProgress(){
  if(!S.quest)return '';
  var q=S.quest,cur=q.kind==='kills'?S.kills-q.base:(q.kind==='time'?Math.floor(S.floorTime-q.base):S.noHitQuest);
  return q.label+' ('+Math.min(cur,q.target)+'/'+q.target+') → '+(q.reward==='coins'?'🪙':q.reward==='reroll'?'🎲 reroll':'🚫 banish');
}
function questCheck(){
  if(!S||S.over)return;
  if(!S.quest){ if((S.wave||1)>=5)questStart(); return; }
  var q=S.quest,cur=q.kind==='kills'?S.kills-q.base:(q.kind==='time'?S.floorTime-q.base:S.noHitQuest);
  if(cur<q.target)return;
  if(q.reward==='reroll')S.rerolls++;
  else if(q.reward==='banish')S.banishes++;
  else addCoins((30+(S.wave||1))*coinMult());
  S.toast='🏆 QUEST GOTOV: '+q.label+' → '+(q.reward==='coins'?'novčići':q.reward); S.toastT=3;
  sfx('arkana'); questStart();
}
/* Brotato shop: svakih 10 waveova kafana pauza. Novcici potroseni ovdje
   ne bankiraju se u metu — to je Brotato trade-off (sad vs kasnije). */
function shopPrice(o){ return Math.round((o.isNew?38:24)+(S.wave||1)*1.6+(o.lv||1)*7); }
function openShop(){
  if(!S||S.over)return;
  S.paused=true; S.shopDue=0;
  var interest=S._shopInterestWave===S.wave?0:Math.min(30,Math.floor(S.coins*0.10)); /* harvesting/kamata, jednom po shopu */
  if(interest>0)S.coins+=interest;
  S._shopInterestWave=S.wave;
  var opts=upgradeOptions().filter(function(o){ return !(S.banished&&S.banished[o.id]); });
  var offers=[];
  if(S.shopLock){ var li=opts.findIndex(function(o){return o.id===S.shopLock.id&&o.kind===S.shopLock.kind;});
    if(li>=0)offers.push(opts.splice(li,1)[0]); }
  while(offers.length<3&&opts.length)offers.push(weightedPick(opts));
  var healCost=30+(S.wave||1), toolCost=45;
  var html='<h2>🍺 KAFANA PAUZA — WAVE '+S.wave+'</h2>'
    +'<div>🪙 '+Math.floor(S.coins)+(interest>0?' · kamata +'+interest+'🪙':'')
    +' · potrošeno ovdje ne ide u metu</div>'
    +(S.quest?'<div style="color:#ffe97a">🏆 '+questProgress()+'</div>':'')
    +'<div class="survCards">';
  offers.forEach(function(o,i){
    var pr=shopPrice(o), afford=S.coins>=pr, locked=S.shopLock&&S.shopLock.id===o.id;
    html+='<button class="survCard" type="button" data-shop="'+i+'"'+(afford?'':' disabled style="opacity:.45"')+'>'
      +'<img src="'+o.icon+'" alt=""><b>'+o.name+'</b><span class="lv">'
      +(o.isNew?'NOVO!':'Lv '+o.lv+' (combine)')+'</span><br><span>'+o.desc+'</span>'
      +'<br><b style="color:#ffe97a">🪙 '+pr+'</b>'+(locked?' 🔒':'')+'</button>';
  });
  html+='</div><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">'
    +'<button class="survBtn" id="shopHeal" type="button"'+(S.coins>=healCost?'':' disabled style="opacity:.45"')+'>🍲 Heal 50% ('+healCost+'🪙)</button>'
    +'<button class="survBtn" id="shopTool" type="button"'+(S.coins>=toolCost?'':' disabled style="opacity:.45"')+'>🎲+1 reroll &amp; 🚫+1 banish ('+toolCost+'🪙)</button>'
    +'<button class="survBtn" id="shopReroll" type="button"'+(S.coins>=S.shopRerollCost?'':' disabled style="opacity:.45"')+'>🔄 Novi izbor ('+S.shopRerollCost+'🪙)</button>'
    +(offers.length?'<button class="survBtn" id="shopLock" type="button">'+(S.shopLock?'🔓 Otključaj':'🔒 Zaključaj 1. za sljedeći shop')+'</button>':'')
    +'<button class="survBtn" id="shopGo" type="button" style="font-size:18px">▶ NASTAVI</button></div>';
  panel(html);
  Array.prototype.forEach.call(document.querySelectorAll('[data-shop]'),function(card){
    card.onclick=function(){ var o=offers[+card.getAttribute('data-shop')],pr=shopPrice(o);
      if(S.coins<pr)return; S.coins-=pr; applyUpgrade(o);
      if(S.shopLock&&S.shopLock.id===o.id)S.shopLock=null;
      S.toast='🛒 '+o.name+' Lv'+o.lv; S.toastT=2.4; openShop(); };
  });
  var hb=$('shopHeal'); if(hb)hb.onclick=function(){ if(S.coins<healCost)return;
    S.coins-=healCost; S.p.hp=Math.min(S.p.maxhp,S.p.hp+S.p.maxhp*0.5); openShop(); };
  var tb=$('shopTool'); if(tb)tb.onclick=function(){ if(S.coins<toolCost)return;
    S.coins-=toolCost; S.rerolls++; S.banishes++; openShop(); };
  var rb=$('shopReroll'); if(rb)rb.onclick=function(){ if(S.coins<S.shopRerollCost)return;
    S.coins-=S.shopRerollCost; S.shopRerollCost*=2; S._shopInterestWave=S.wave; openShop(); };
  var lb=$('shopLock'); if(lb)lb.onclick=function(){
    S.shopLock=S.shopLock?null:{id:offers[0].id,kind:offers[0].kind}; openShop(); };
  $('shopGo').onclick=function(){ S.shopRerollCost=5; panel(''); S.paused=false; startLoop(); };
}

function showLevelUp(){ sfx('levelup'); if(S&&S.p){ spawnVfx('levelup',S.p.x,S.p.y-30,380); spawnVfx('mega_ui_levelup',S.p.x,S.p.y-44,360); spawnVfx('mega_aura_zlatna',S.p.x,S.p.y+6,340); burst(S.p.x,S.p.y-20,'#ffe97a',34); crumbs(S.p.x,S.p.y,10); }
  if(S.over)return;
  sfx('level');
  S.paused=true;
  var opts=upgradeOptions().filter(function(o){ return !(S.banished&&S.banished[o.id]); });
  var nCards=(R()<luckStat())?4:3;
  var choices=[];
  while(choices.length<nCards&&opts.length)choices.push(weightedPick(opts));
  if(S.pet&&R()<0.34){
    var petOpts=[
      {kind:'petup',id:'dmg',name:'🐾 PET: JACI UDARAC',icon:PETS[S.pet.id].spr,desc:'Pet damage +28%.',lv:S.petUp.dmg+1},
      {kind:'petup',id:'cd',name:'🐾 PET: BRZA SPOSOBNOST',icon:PETS[S.pet.id].spr,desc:'Pet sposobnost -14% cooldown.',lv:S.petUp.cd+1},
      {kind:'petup',id:'spd',name:'🐾 PET: BRZE SAPE',icon:PETS[S.pet.id].spr,desc:'Pet se brze krece i prati te.',lv:S.petUp.spd+1}];
    choices[choices.length-1]=pick(petOpts);
  }
  /* luck softening: svaki 4. level-up bez sinergije zajamci jednu sinergijsku kartu */
  if(!choices.some(function(o){ return synergyHint(o); })){
    S.sinceSynergy=(S.sinceSynergy||0)+1;
    if(S.sinceSynergy>=3){
      var synPool=upgradeOptions().filter(function(o){ return synergyHint(o)&&!choices.some(function(c){return c.id===o.id;}); });
      if(synPool.length){ choices[choices.length-1]=pick(synPool); S.sinceSynergy=0; }
    }
  } else S.sinceSynergy=0;
  if(choices.length<nCards&&!opts.length)
    choices.push({kind:'limit',id:'limitdmg',name:'⚡ LIMIT BREAK',icon:'assets/items/energy.png',desc:'Build je maxan: +2% damage zauvijek (stacka se, sad x'+(S.limitBreak||0)+').',lv:(S.limitBreak||0)+1});
  if(choices.length<nCards&&!opts.length)
    choices.push({kind:'limit',id:'limithp',name:'❤ LIMIT BREAK: SRCE',icon:'assets/descent/i_heart.png',desc:'+10 max HP i heal 10.',lv:0});
  if(choices.length<nCards)
    choices.push({kind:'heal',id:'heal',name:'BUREK!',icon:'assets/foods34/burek.png',desc:'Heal 40 HP i +20 🪙.',lv:0});
  if(choices.length<nCards)
    choices.push({kind:'coins',id:'coins',name:'VREĆA NOVACA',icon:'assets/sprites/v34/coin5.png',desc:'+35 🪙.',lv:0});
  var html='<h2>⬆ LEVEL '+S.level+'!</h2><div>Izaberi upgrade:</div><div class="survCards">';
  choices.forEach(function(o,i){
    html+='<div style="display:flex;flex-direction:column;align-items:stretch;gap:4px"><button class="survCard" type="button" data-i="'+i+'"><img src="'+o.icon+'" alt="">'
      +'<b>'+o.name+'</b><span class="lv">'+(o.isNew?'NOVO!':'Lv '+o.lv)+'</span><br><span>'+o.desc+'</span>'
      +(synergyHint(o)?'<br><span style="color:#ffe97a;font-weight:800">'+synergyHint(o)+'</span>':'')+'</button>'
      +((o.kind==='weapon'||o.kind==='passive')&&S.banishes>0
        ?'<button class="survBtn" type="button" data-banish="'+i+'" title="Banish: nikad vise u ovom runu">🚫 Banish</button>':'')+'</div>';
  });
  html+='</div><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">'
    +'<button class="survBtn" id="survReroll" type="button" '+(S.rerolls>0?'':'disabled style="opacity:.45"')+'>🎲 Reroll ('+S.rerolls+')</button>'
    +'<button class="survBtn" id="survSkip" type="button">⏭ Skip (+'+(10+(S.wave||1))+' 🪙)</button></div>'
    +'<div style="font-size:13px;opacity:.85">Slotovi: oružja '+Object.keys(S.weapons).length+'/6 · pasivi '+Object.keys(S.passives).length+'/6'
    +(S.level===20||S.level===40?' · ⚡ +100% Growth na ovom levelu!':'')+'<br>🎲 reroll '+S.rerolls+' · 🚫 banish '+S.banishes+(S.quest?' · 🏆 '+questProgress():'')+'</div>';
  panel(html);
  burst(S.p.x,S.p.y,'#ffe97a',40);
  $('survReroll').onclick=function(){ if(S.rerolls>0){ S.rerolls--; showLevelUp(); } };
  $('survSkip').onclick=function(){ addCoins((10+(S.wave||1))*coinMult()); S.pendingLevels--;
    if(S.pendingLevels>0)showLevelUp(); else { panel(''); S.paused=false; startLoop(); } };
  Array.prototype.forEach.call(document.querySelectorAll('[data-banish]'),function(btn){
    btn.onclick=function(){ var o=choices[+btn.getAttribute('data-banish')];
      if(!o||S.banishes<=0)return; S.banishes--; S.banished[o.id]=1;
      S.toast='🚫 Banish: '+o.name; S.toastT=2.4; showLevelUp(); };
  });
  Array.prototype.forEach.call(document.querySelectorAll('.survCard'),function(card){
    card.onclick=function(){
      var o=choices[+card.getAttribute('data-i')];
      if(o.kind==='limit'){ if(o.id==='limitdmg')S.limitBreak=(S.limitBreak||0)+1; else { S.p.maxhp+=10; S.p.hp=Math.min(S.p.maxhp,S.p.hp+10); } S.buildLog.push(o.name); }
      else if(o.kind==='heal'){ S.p.hp=Math.min(S.p.maxhp,S.p.hp+40); addCoins(20*coinMult()); }
      else if(o.kind==='coins'){ addCoins(35*coinMult()); }
      else if(o.kind==='petup'){ S.petUp[o.id]++; S.buildLog.push(o.name+' Lv'+o.lv);
        petGainXp(15); toast(o.name); }
      else { applyUpgrade(o);
        if(S.arcanas.kaos){ var pk=pick(Object.keys(PASSIVES));
          if((S.passives[pk]||0)<MAXLV&&(S.passives[pk]||Object.keys(S.passives).length<MAXP))
            applyUpgrade({kind:'passive',id:pk,name:PASSIVES[pk].name,lv:(S.passives[pk]||0)+1}); } }
      S.pendingLevels--;
      if(S.pendingLevels>0)showLevelUp();
      else { panel(''); S.paused=false; startLoop(); }
    };
  });
}
/* procjena DPS-a: formule zrcale fireWeapons; [jedna meta, horda] bez oklopa neprijatelja */
function weaponDpsAt(k,lv,ev){
  if(!lv)return [0,0];
  var e=ev?1:0, m=multiEff()+(S.arcanas.duplo?1:0), single=0, horde=0;
  function dps(dmg,count,cd,pierceOrAoe,sf){ var base=dmg*count/Math.max(0.05,cd*cdMult());
    var singleHits=1+(count-1)*(sf||0); /* koliko projektila realno pogodi istu metu */
    return [dmg*singleHits/Math.max(0.05,cd*cdMult()), base*(1+Math.min(2.2,(pierceOrAoe||0)*0.55))]; }
  var r;
  if(k==='dim')r=dps((11+4.5*lv)*(e?1.55:1),Math.min(5,1+Math.floor(lv/3)+m+2*e),Math.max(0.32,0.52-0.04*lv),Math.floor(lv/2)+3*e,0.5);
  else if(k==='noz')r=dps((9+4*lv)*(e?1.45:1),Math.min(8,2+lv+m+4*e),Math.max(0.42,0.95-0.09*lv),1+Math.floor(lv/2)+2*e,0.35);
  else if(k==='rakija')r=dps((16+8*lv)*(e?1.65:1)*1.9,Math.min(4,1+Math.floor(lv/2)+e),Math.max(0.9,2.4-0.22*lv),2.2);
  else if(k==='lopta')r=dps((13+6*lv)*(e?1.5:1),Math.min(3,1+m+e),Math.max(0.8,1.7-0.14*lv),1+lv/3);
  else if(k==='zvono')r=dps((17+8*lv)*(e?1.55:1),Math.min(9,1+lv+5*e),Math.max(0.85,1.9-0.18*lv),0);
  else if(k==='gusle')r=dps((15+8*lv)*(e?1.55:1),1,Math.max(1.0,2.2-0.18*lv),3.2);
  else if(k==='laser')r=dps((19+9*lv)*(e?1.55:1),Math.min(3,1+Math.floor(lv/3)+e),Math.max(0.75,1.6-0.13*lv),2.4,0.5);
  else if(k==='papuca')r=dps((16+8*lv)*(e?1.55:1)*1.7,Math.min(4,1+Math.floor(lv/2)+e),Math.max(0.85,1.8-0.15*lv),0.8,0.6);
  else if(k==='kuhaca')r=dps((18+9*lv)*(e?1.55:1),1,Math.max(0.6,1.25-0.1*lv),2.6);
  else if(k==='mreza')r=dps((10+6*lv)*(e?1.5:1),1,Math.max(1.1,2.6-0.22*lv),3);
  else if(k==='petarda')r=dps((14+7*lv)*(e?1.55:1),Math.min(12,4+lv+4*e),Math.max(0.95,2.0-0.17*lv),1.6,0.25);
  else if(k==='ajvar'){ var ad=(7+5*lv)*(e?1.65:1)/0.4; r=[ad,ad*3.4]; }
  else if(k==='burek'){ var bd=(13+7*lv)*(e?1.55:1)/0.42; r=[bd,bd*Math.min(6,1+lv+3*e)*0.55]; }
  else if(k==='svijeca')r=dps((11+5*lv)*(e?1.55:1),Math.min(5,1+Math.floor(lv/3)+m+2*e),Math.max(0.45,0.9-0.06*lv),1+Math.floor(lv/3)+3*e,0.85);
  else if(k==='cevapi')r=dps((12+4.5*lv)*(e?1.5:1),Math.min(7,2+Math.floor(lv/2)+m+2*e),Math.max(0.6,1.15-0.07*lv),2+Math.floor(lv/2)+3*e,0.4);
  else if(k==='gemist')r=dps((20+9*lv)*(e?1.6:1)*1.55,Math.min(3,1+Math.floor(lv/4)+e),Math.max(1.0,2.3-0.16*lv),2.6);
  else if(WS_WEAPONS[k]){ var wd=WS_WEAPONS[k];
    r=dps((wd.dmg||14)*(1+0.42*(lv-1))*(e?1.55:1),
      wd.pattern==='orbit'||wd.pattern==='aura'||wd.pattern==='shield'?2.2:Math.min(6,1+Math.floor(lv/3)+m+(e?2:0)),
      Math.max(0.3,(wd.cd||1.4)*(1-0.05*(lv-1))),1.4,0.4); }
  else r=[0,0];
  var mult=dmgMult()*(1+critChance()); /* ocekivani crit */
  return [Math.round(r[0]*mult),Math.round(r[1]*mult)];
}
function totalDps(){ var t=[0,0];
  Object.keys(S.weapons).forEach(function(k){ var d=weaponDpsAt(k,S.weapons[k],!!S.evolved[k]);
    t[0]+=d[0]; t[1]+=d[1]; });
  if(S.pet){ var pd=petDmg(PETS[S.pet.id].dmg)/Math.max(0.4,PETS[S.pet.id].cd*Math.pow(0.86,S.petUp.cd));
    t[0]+=Math.round(pd); t[1]+=Math.round(pd*1.3); }
  return t;
}
function nextEvoHtml(){
  var rows=[];
  Object.keys(S.weapons).forEach(function(k){
    if(S.evolved[k]){ rows.push('🌟 '+EVOLUTIONS[k].name+' (evoluiran)'); return; }
    var ev=EVOLUTIONS[k]; if(!ev)return;
    var have=stat(ev.passive)>0, lv=S.weapons[k];
    rows.push((lv>=MAXLV&&have?'🌟 SPREMNO: ':'')+WEAPONS[k].name+' Lv'+lv+'/'+MAXLV
      +' + '+PASSIVES[ev.passive].name+(have?' ✔':' ✗ (fali)')
      +' → '+ev.name+(lv>=MAXLV&&have?' — otvori boss škrinju!':''));
  });
  return rows.length?'<div style="text-align:left;max-width:560px;margin:0 auto"><b>🌟 Evolucije:</b><br>'+rows.join('<br>')+'</div>':'';
}
function buildSummaryHtml(){
  var dps=totalDps();
  var wRows=Object.keys(S.weapons).map(function(k){ var d=weaponDpsAt(k,S.weapons[k],!!S.evolved[k]);
    return '<img src="'+(S.evolved[k]?EVOLUTIONS[k].icon:WEAPONS[k].icon)+'" style="width:22px;height:22px;object-fit:contain;vertical-align:middle;image-rendering:pixelated"> '
      +(S.evolved[k]?EVOLUTIONS[k].name:WEAPONS[k].name+' Lv'+S.weapons[k])
      +' <span style="opacity:.85">~'+d[0]+' DPS (horda ~'+d[1]+')</span>'; }).join('<br>');
  var pRows=Object.keys(S.passives).map(function(k){
    return PASSIVES[k].name+' Lv'+S.passives[k]; }).join(' · ');
  var stageRows=Object.keys(S.stageBonus).map(function(k){
    return '⭐'+PASSIVES[k].name+' +'+S.stageBonus[k]; }).join(' · ');
  var arcRows=Object.keys(S.arcanas).map(function(k){ return ARCANAS[k].name; }).join(' · ');
  return '<div style="text-align:left;max-width:560px;margin:0 auto;line-height:1.55">'
    +'<b>⚔ Oružja — ukupno ~'+dps[0]+' DPS jedna meta · ~'+dps[1]+' DPS horda</b> '
    +'<span style="font-size:12px;opacity:.8">(procjena, bez oklopa neprijatelja)</span><br>'+wRows
    +(pRows?'<br><b>Pasivi:</b> '+pRows:'')
    +(stageRows?'<br><b>Stage:</b> '+stageRows:'')
    +(arcRows?'<br><b>Arkane:</b> '+arcRows:'')
    +(S.pet?'<br><b>Pet:</b> '+PETS[S.pet.id].name+' Lv'+S.pet.lv+(S.synergy?' ⭐ sinergija':''):'')
    +'<br><span style="font-size:13px;opacity:.9">Crit '+Math.round(critChance()*100)+'% · cooldown x'+cdMult().toFixed(2)
    +' · područje x'+areaMult().toFixed(2)+' · magnet '+Math.round(magnetR())+'px'
    +' · oklop -'+(2*stat('oklop')+power('oklop')+(S.arcanas.deka?3:0))
    +' · regen '+(0.6*stat('regen')+(S.arcanas.deka?1:0)).toFixed(1)+'/s'
    +' · štitovi '+S.shields+'/'+(stat('oklop2')+(S.arcanas.stit?2:0))+'</span></div>'
    +nextEvoHtml();
}
function renderBuild(){
  var el=$('survBuild'); if(!el||!S)return;
  var html='';
  Object.keys(S.weapons).forEach(function(k){
    var ev=S.evolved[k], ready=!ev&&S.weapons[k]>=MAXLV&&EVOLUTIONS[k]&&stat(EVOLUTIONS[k].passive)>0;
    html+='<div class="survSlot" title="'+(ev?EVOLUTIONS[k].name:WEAPONS[k].name)
      +(ready?' — spremno za evoluciju, otvori boss škrinju!':'')+'"'
      +(ev?' style="border-color:#ffe97a;background:rgba(90,70,0,.65)"':(ready?' style="border-color:#b45eff"':''))
      +'><img src="'+(ev?EVOLUTIONS[k].icon:WEAPONS[k].icon)+'" alt="">'+(ev?'★':S.weapons[k])+(ready?'🌟':'')+'</div>'; });
  Object.keys(S.passives).forEach(function(k){
    html+='<div class="survSlot"><img src="'+PASSIVES[k].icon+'" alt="">'+S.passives[k]+'</div>'; });
  Object.keys(S.stageBonus).forEach(function(k){
    html+='<div class="survSlot" title="Stage item"><img src="'+PASSIVES[k].icon+'" alt="">⭐'+S.stageBonus[k]+'</div>'; });
  Object.keys(S.arcanas).forEach(function(k){
    html+='<div class="survSlot" title="'+ARCANAS[k].name+'" style="border-color:#b45eff"><img src="'+ARCANAS[k].icon+'" alt="">🟣</div>'; });
  el.innerHTML=html;
}
function summaryHtml(title){
  return '<h2>'+title+'</h2>'
    +'<div style="font-size:18px">'+curChar().name+' · FLOOR '+S.floor+' · '+curMap().name+' · '+curDiff().name
    +'<br>🌊 Wave '+(S.wave||1)+'/50 · ⏱ Floor '+fmtTime(S.floorTime)+' (ukupno '+fmtTime(S.time)+') · Lv '+S.level+' · 💀 '+S.kills+' killova'
    +'<br>🔥 Best streak x'+S.bestStreak+' · 🪙 '+Math.floor(S.coins)+(S.pet?' · 🐾 '+PETS[S.pet.id].name+' Lv'+S.pet.lv:'')
    +'<br>🏆 Best: '+fmtTime(best.time)+' · 💀 '+best.kills+' · Lv '+best.level
    +' · ⬇ Floor '+best.floor+' · 🌊 Best wave '+Math.min(50,best.wave)+'/50'+(best.wins?' · 👑 '+best.wins+' pobjeda':'')+'</div>'
    +(S.killedBy?'<div style="font-size:17px;color:#ff9a9a">☠ Ubio te: <b>'+S.killedBy+'</b> · primljeno stete: '+Math.round(S.dmgTaken)+' · najjaci udarac: '+S.biggestHit
      +'<br><span style="color:#e8cf8a">💡 Savjet: '+(S.biggestHit>=30?'veliki udarci bole — dashaj kroz najave (telegrafe) i uzmi OKLOP/ŠTIT.':'horde te okruzuju — drzi se ruba, uzmi MAGNET/BRZE NOGE i ne staj u sredini.')+'</span></div>':'')
    +'<div>⚔ Build DPS ~'+totalDps()[0]+' (horda ~'+totalDps()[1]+') · '+medalImg(masteryMedal(),22)+' '+(window.SMORING_MASTERY?SMORING_MASTERY.line():'')+'</div>'
    +'<div style="font-size:13px;opacity:.9">'+statsLine()+'</div>'
    +((S.newAch&&S.newAch.length)?'<div style="color:#ffe97a;font-weight:800">🏆 Novo postignuce: '+S.newAch.join(', ')+'</div>':'')
    +'<div style="font-size:13px;opacity:.9">🎯 Sljedeci cilj: '+nextGoal()+' · Mutator: '+mut().name+' · 🔎 Tajne: '+Object.keys(meta.secrets).length+'/6</div>'
    +'<div style="font-size:13px">🌱 Seed: <b id="survSeed">'+runSeedCode()+'</b> <button class="survBtn" id="survCopySeed" type="button" style="padding:2px 10px;font-size:12px">📋 Kopiraj</button></div>'
    +'<div style="max-width:620px">Build: '+S.buildLog.join(', ')+'</div>'
    +'<div>💨 Savršeni dashovi: '+(S.perfectDash||0)+' · '+(window.SMORING_MASTERY?SMORING_MASTERY.line():'')+'</div>'
    +'<div>🪙 Bankirano ukupno: '+Math.floor(meta.coins)+' (PowerUps u intro meniju)</div>';
}
function gameOver(){ if(S){ S.deathT=0; spawnVfx('mega_death_grob',S.p.x,S.p.y-20,360); spawnVfx('mega_smoke_dim',S.p.x,S.p.y-30,380); } sfx('poraz'); stats.deaths++; saveStats(); endRun('💀 IVEK JE PAO — FLOOR '+S.floor); }
function foodConfetti(){
  if(REDUCED)return '';
  var foods=['🥟','🍖','🧀','🍞','🥐','🍗','🌶','🧅'],html='';
  for(var i=0;i<28;i++)
    html+='<span class="survConfetti" style="left:'+rnd(1,97).toFixed(1)+'%;font-size:'+irnd(18,34)
      +'px;animation-duration:'+rnd(2.4,4.4).toFixed(2)+'s;animation-delay:'+rnd(0,1.4).toFixed(2)+'s">'+pick(foods)+'</span>';
  return html;
}
function showVictory(){
  spawnVfx('victoryfx',S.p.x,S.p.y-40,460); spawnVfx('mega_special_lovor',S.p.x,S.p.y-60,420); spawnVfx('mega_particle_glitter',S.p.x,S.p.y-40,460);
  S.paused=true; saveBest(); bankCoins(); checkAchievements(); cue('bossdown',0.85); sfx('level'); updateMusic();
  var gazdaLocked=!meta.unlocked['char:gazda'];
  var nf=S.floor+1, fm=floorMults(nf), nm=MAPS[nextMapId(S.map)];
  panel(foodConfetti()+summaryHtml('👑 FLOOR '+S.floor+' POBIJEĐEN!')
    +'<div style="font-size:18px;max-width:600px">☠ Finalni boss (wave 50) je pao! Što dalje?<br>'
    +(gazdaLocked?'<b style="color:#ffe97a">🏁 Završi run = OTKLJUČAVAŠ novog lika: GAZDA!</b><br><span style="font-size:15px">⬇ Floor '+ (S.floor+1) +' = Gazda još NE (možeš ga otključati kad završiš nakon sljedećeg final bossa).</span><br>':'<span>👑 GAZDA je već otključan.</span><br>')
    +'<b>Floor '+nf+': '+nm.name+'</b> — isti build i pet, heal +50% HP, finalni boss na WAVE 50.<br>'
    +'Neprijatelji: HP x'+fm.hp.toFixed(2)+' · damage x'+fm.dmg.toFixed(2)
    +' · horda x'+fm.count.toFixed(2)+' · oklop +'+((nf-1)*12)+'% · 🪙 x'+fm.coin.toFixed(2)+' · XP x'+fm.xp.toFixed(2)+'</div>'
    +'<button class="survBtn gold" id="survNextFloor" type="button" style="font-size:20px;padding:14px 30px">⬇ IDI NA FLOOR '+nf+' (Next floor)</button>'
    +'<button class="survBtn'+(gazdaLocked?' gold':'')+'" id="survFinish" type="button" style="font-size:18px;padding:12px 26px">🏁 ZAVRŠI RUN (End)'+(gazdaLocked?' — OTKLJUČAJ GAZDU 👑':'')+'</button>'
    +'<button class="survBtn" id="survEndless" type="button" style="font-size:18px;padding:12px 26px">♾ ENDLESS na ovom flooru</button>');
  $('survNextFloor').onclick=function(){ nextFloor(); };
  $('survFinish').onclick=function(){
    var fresh=!meta.unlocked['char:gazda'];
    if(fresh){ meta.unlocked['char:gazda']=true; saveMeta(); }
    endRun(fresh?'👑 NOVI LIK OTKLJUČAN: GAZDA!':'🏆 POBJEDA — FLOOR '+S.floor+' ZAVRŠEN!');
    if(fresh)toast('👑 GAZDA otključan — biraj ga na select ekranu!');
  };
  $('survEndless').onclick=function(){ S.endless=true; S.endlessBossT=S.floorTime+300;
    toast('♾ ENDLESS — boss svakih 5:00. Pauza = završi level kad hoćeš.'); resumeRun(); };
}

/* ---------- crtanje ---------- */
function drawSprite(src,x,y,w,h,frame,frames,flip,fh){
  var im=img(src);
  if(!im.complete||!im.naturalWidth)return;
  var fw=im.naturalWidth/(frames||1);
  ctx.save();
  ctx.translate(x,y);
  if(flip)ctx.scale(-1,1);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(im,(frame||0)*fw,0,fw,fh||im.naturalHeight,-w/2,-h,w,h);
  ctx.restore();
}

/* jedna sličica iz lista s redovima; y = donji rub sličice */
function drawCell(src,col,row,cw,ch,x,y,k,flip){
  var im=img(src); if(!im.complete||!im.naturalWidth)return;
  ctx.save(); ctx.translate(x,y); if(flip)ctx.scale(-1,1); ctx.imageSmoothingEnabled=false;
  ctx.drawImage(im,col*cw,row*ch,cw,ch,-cw*k/2,-ch*k,cw*k,ch*k); ctx.restore();
}
/* okviri hero lista (art_anim_surviving.py HERO_FRAMES):
   0-1 idle, 2-5 walk, 6-7 attack, 8 dash, 9 hurt, 10 pickup,
   11-12 victory, 13-14 death */
function heroFrame(){
  var p=S.p;
  if(S.over)return (S.deathT||0)<0.45?13:14;
  if(p.hurtT>0)return 9;
  if(p.dashT>0)return 8;
  if(p.atkT>0)return meta.sel.char==='garfield'?(p.atkT>0.40?6:7):0; /* Garfild windup->slash kroz 0.80s, bez shrinkanja */
  if(p.pickT>0)return 10;
  if(S.winT>0||S.floorWon)return Math.floor(VT*5)%2?11:12;
  if(p.moving)return 2+(Math.floor(p.walkT*1.6)%4);
  return (VT%3.4)<0.16?1:0; /* treptaj + disanje */
}
function animSheet(spr){
  /* assets/surviving/h_x.png -> hero_x; assets/sprites/v31/e_x.png -> enemy_x */
  var m=/\/h_([a-z0-9_]+)\.png$/.exec(spr||'');
  if(m)return {src:'assets/anim-surviving/hero_'+m[1]+'.png',hero:true};
  m=/\/e_([a-z0-9_]+)\.png$/.exec(spr||'');
  if(m)return {src:'assets/anim-surviving/enemy_'+m[1]+'.png',hero:false};
  return null;
}
function drawIvek(x,y,face,back,moving,walkT,frameOverride){
  var ch=curChar(), fr=(frameOverride!=null?frameOverride:heroFrame());
  /* custom lik (Character Maker): isti drawLook kao preview, tocno isti sprite */
  if(ch&&ch.look&&window.SMORING_EXPANSION&&SMORING_EXPANSION.drawLookFrame){
    SMORING_EXPANSION.drawLookFrame(ctx,ch.look,x,y,112,fr,face<0); return;
  }
  if(ch&&ch.spr){
    var sheet=animSheet(ch.spr), im=sheet?img(sheet.src):null;
    if(im&&im.complete&&im.naturalWidth){
      drawCell(sheet.src,fr,0,56,56,x,y,2,face<0); return;
    }
    var bob2=moving?Math.abs(Math.sin(walkT))*1.5:0;
    drawSprite(ch.spr,x,y-bob2,86,94,moving?Math.floor(walkT)%3:0,3,face<0); return;
  }
  var im2=img('assets/sprites/v31/p_ivek.png');
  if(!im2.complete||!im2.naturalWidth)return;
  var bob=moving?Math.abs(Math.sin(walkT))*1.5:0;
  var bf=moving?Math.floor(walkT)%8:0;
  ctx.save(); ctx.translate(x,y); if(face<0)ctx.scale(-1,1);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(im2,bf*44,back?192:96,44,48,-38,-108+bob*0.4,76,83);
  ctx.drawImage(im2,(back?2:0)*44,0,44,48,-36,-100+bob,72,79);
  ctx.restore();
}

var ZONE_STYLE={
  rug:['#4a2333','#5c2b3e'],bar:['#3a281c','#46301f'],tables:['#2e2018','#38271c'],
  stage:['#241a30','#2e2140'],path:['#3d3226','#473a2c'],building:['#26343e','#2f404c'],
  plaza:['#33424e','#3d4f5c'],snowfield:['#2c3e4c','#364c5e'],ice:['#3d6a86','#4d82a4'],
  counters:['#40342a','#4c3e30'],pantry:['#382a1e','#443322'],prep:['#4a3a2a','#55422f'],
  river:['#14506e','#1a6488'],bridge:['#5a4028','#6b4c30'],bank:['#5c5138','#6a5e42'],
  meadow:['#24402a','#2c4e33'],forest:['#1a3322','#21402a'],village:['#3a3324','#463e2c'],
  gate:['#3a1616','#471b1b'],altar:['#2c1a2e','#37223a'],platform:['#23233e','#2b2b4a']
};
function roundRectPath(x,y,w,h,r){ r=Math.min(r,w/2,h/2); ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
/* ---------- pod od plocica: slozi se jednom na platno (1 piksel = 2 u svijetu) ----------
   zone: broj = red plocica u slici, 'cilim' = uzorak s rubom. Mape bez zapisa crtaju se po starom. */
/* rub: boja okvira reda (null = neravan prirodni rub), lip: red s debljinom, dec: y sitnica u slici */
var TLO={
  kafana:{src:'assets/surviving/tlo_kafana.png',base:0,zone:{rug:'cilim',bar:2,tables:1,path:1,stage:3},lip:{3:['#24141c','#c8963c']},dec:128,zid:true,okvir:['#24120e','#7a4a28'],sitnice:190,
    props:{counter:['rk_sank',2,96,72,60],table:['rk_stol',3,64,60,54],barrel:['rk_bacva',1,40,48,40],stage:['rk_bina',1,160,80,64]}},
  bozic:{src:'assets/surviving/tlo_bozic.png',base:0,zone:{building:1,plaza:1,path:3,ice:2},rub:{1:null,2:null,3:null},dec:128,okvir:['#3c4c64','#dce8f4'],sitnice:170,
    props:{building:['rk_kafana_bozic',1,200,130,86],pine:['rk_bor',2,52,82,28],gift:['rk_poklon',3,32,34,22]}},
  kuhinja:{src:'assets/surviving/tlo_kuhinja.png',base:0,zone:{counters:1,pantry:3,prep:2,path:1},rub:{1:'#7c869a',2:'#a86a48'},dec:128,okvir:['#241a18','#8a7a68'],sitnice:150,
    props:{stove:['rk_stednjak',1,84,66,48],'prep-table':['rk_radni',3,112,66,46],shelf:['rk_hladnjak',1,48,74,38],crate:['rk_gajba',1,44,46,34],barrel:['rk_lonac',1,44,48,32]}},
  sava:{src:'assets/surviving/tlo_sava.png',base:0,zone:{river:1,bridge:3,bank:2,forest:4,village:5},rub:{1:null,2:null,3:'#3a2418',4:null,5:null},dec:192,okvir:['#16281a','#4c7a3c'],sitnice:240,suho:'river',
    props:{tree:['rk_stablo',2,60,84,26],rock:['rk_stijena',2,34,32,18],building:['rk_kuca',1,200,130,70]}},
  pakao:{src:'assets/surviving/tlo_pakao.png',base:0,zone:{path:1,gate:2,altar:3},rub:{1:null,2:'#8a3a2c',3:'#8a3a50'},dec:128,okvir:['#140608','#a83a14'],sitnice:170,
    props:{pillar:['rk_stup',2,48,84,34],building:['rk_vrata',1,200,130,72],altar:['rk_zrtvenik',1,124,72,50]}},
  svemir:{src:'assets/surviving/tlo_svemir.png',base:0,zone:{platform:1,path:2},rub:{1:'#6ad4f0',2:'#4c7898'},lip:{1:['#1c2036','#6ad4f0'],2:['#142238','#4c7898']},dec:96,okvir:['#0a0818','#6a4ab0'],sitnice:120,
    props:{asteroid:['rk_asteroid',3,56,56,36],crystal:['rk_kristal',2,40,66,20]}}
};
var tloCv=null, tloId='';
function tloSlika(){
  var def=TLO[S.map]; if(!def)return null;
  if(tloId===S.map)return tloCv;
  var im=img(def.src); if(!im.complete||!im.naturalWidth)return null;
  var W=Math.round(AW()/2), H=Math.round(AH()/2), R=seededRand(W*31+H), c, g, i, x, y;
  c=document.createElement('canvas'); c.width=W; c.height=H; g=c.getContext('2d'); g.imageSmoothingEnabled=false;
  function ploce(row,x0,y0,w,h){ g.save(); g.beginPath(); g.rect(x0,y0,w,h); g.clip();
    for(y=y0-y0%32;y<y0+h;y+=32)for(x=x0-x0%32;x<x0+w;x+=32)g.drawImage(im,Math.floor(R()*4)*32,row*32,32,32,x,y,32,32); g.restore(); }
  function okreni(sx,w,x,y,kut){ g.save(); g.translate(x,y); g.rotate(kut*Math.PI/2); g.drawImage(im,sx,0,w,32,0,0,w,32); g.restore(); }
  ploce(def.base,0,0,W,H);
  S.layout.zones.forEach(function(z){ var t=def.zone[z.type]; if(t==null)return;
    var zx=Math.round(z.x/2), zy=Math.round(z.y/2), zw=Math.round(z.w/2), zh=Math.round(z.h/2);
    var rub=def.rub&&def.rub[t]!==undefined?def.rub[t]:'#8a5a34', lip=def.lip&&def.lip[t];
    if(rub===null){ /* neravan rub od kvadratica */
      g.save(); g.beginPath(); for(x=zx;x<zx+zw;x+=8){ i=Math.floor(R()*5)*2; g.rect(x,zy-i,8,zh+i+Math.floor(R()*5)*2); }
      for(y=zy;y<zy+zh;y+=8){ i=Math.floor(R()*5)*2; g.rect(zx-i,y,zw+i+Math.floor(R()*5)*2,8); }
      g.clip(); ploce(t,zx-10,zy-10,zw+20,zh+20); g.restore(); return; }
    g.fillStyle='rgba(10,4,8,0.45)'; g.fillRect(zx-3,zy-3,zw+6,zh+(lip?14:7));
    if(t!=='cilim'){ ploce(t,zx,zy,zw,zh); g.fillStyle=rub; g.fillRect(zx,zy,zw,2); g.fillRect(zx,zy+zh-2,zw,2); g.fillRect(zx,zy,2,zh); g.fillRect(zx+zw-2,zy,2,zh);
      if(lip){ g.fillStyle=lip[0]; g.fillRect(zx,zy+zh,zw,9); g.fillStyle=lip[1]; for(i=zx+8;i<zx+zw-6;i+=24)g.fillRect(i,zy+zh+3,3,3); }
      return; }
    g.save(); g.beginPath(); g.rect(zx,zy,zw,zh); g.clip();
    var cx=zx+Math.round(zw/2)-32, cy=zy+Math.round(zh/2)-32;
    for(y=cy-Math.ceil((cy-zy)/64)*64;y<zy+zh;y+=64)for(x=cx-Math.ceil((cx-zx)/64)*64;x<zx+zw;x+=64)g.drawImage(im,160,0,64,64,x,y,64,64);
    for(x=zx;x<zx+zw;x+=32){ okreni(224,32,x,zy,0); okreni(224,32,x+32,zy+zh,2); }
    for(y=zy;y<zy+zh;y+=32){ okreni(224,32,zx,y+32,3); okreni(224,32,zx+zw,y,1); }
    okreni(256,32,zx,zy,0); okreni(256,32,zx+zw,zy,1); okreni(256,32,zx+zw,zy+zh,2); okreni(256,32,zx,zy+zh,3);
    g.restore(); });
  /* velike mekane sjene razbijaju ponavljanje, pa sitnice po podu */
  for(i=0;i<46;i++){ x=R()*W; y=R()*H; var rr=70+R()*150, sg=g.createRadialGradient(x,y,0,x,y,rr); sg.addColorStop(0,i%3?'rgba(8,2,8,0.20)':'rgba(255,190,110,0.06)'); sg.addColorStop(1,'rgba(8,2,8,0)'); g.fillStyle=sg; g.fillRect(x-rr,y-rr,rr*2,rr*2); }
  for(i=0;i<def.sitnice;i++){ x=Math.round(20+R()*(W-40)); y=Math.round(40+R()*(H-60));
    if(def.suho&&S.layout.zones.some(function(z){ return z.type===def.suho&&y*2>z.y-24&&y*2<z.y+z.h+24; }))continue; /* cvijece ne raste u rijeci */
    g.save(); g.translate(x,y); if(def.zid||S.map==='kuhinja')g.rotate(Math.floor(R()*4)*Math.PI/2); else if(R()<0.5)g.scale(-1,1); /* svijece i gljive stoje uspravno */ g.drawImage(im,Math.floor(R()*10)*32,def.dec,32,32,-16,-16,32,32); g.restore(); }
  /* lamperija gore, letvica uz ostale rubove */
  var vrh=def.zid?24:7; if(def.zid)for(x=0;x<W;x+=32)g.drawImage(im,224,40,32,24,x,0,32,24);
  g.fillStyle='rgba(6,2,6,0.5)'; g.fillRect(0,vrh,W,4); g.fillStyle=def.okvir[0]; if(!def.zid)g.fillRect(0,0,W,7); g.fillRect(0,0,7,H); g.fillRect(W-7,0,7,H); g.fillRect(0,H-7,W,7); g.fillStyle=def.okvir[1]; if(!def.zid)g.fillRect(7,7,W-14,2); g.fillRect(7,vrh,2,H-vrh-7); g.fillRect(W-9,vrh,2,H-vrh-7); g.fillRect(7,H-9,W-14,2);
  tloCv=c; tloId=S.map; return c;
}
function drawMapGround(camX,camY,vw,vh){
  var map=curMap(), L=S.layout, W=AW(), H=AH();
  /* izvan arene: zatamnjena pozadina mape */
  var bgIm=img(map.bg);
  ctx.fillStyle='#0a0810'; ctx.fillRect(camX-80,camY-80,vw+160,vh+160);
  if(bgIm.complete&&bgIm.naturalWidth){ ctx.globalAlpha=0.30; ctx.imageSmoothingEnabled=false;
    for(var bx=camX-((camX%800)+800)%800;bx<camX+vw+800;bx+=800)
      for(var by=camY-((camY%375)+375)%375;by<camY+vh+375;by+=375)
        ctx.drawImage(bgIm,bx,by,800,375);
    ctx.globalAlpha=1; ctx.fillStyle='rgba(6,4,10,0.55)';
    ctx.fillRect(camX-80,camY-80,vw+160,vh+160); }
  var tl=tloSlika(), rekviziti=tl?TLO[S.map].props:{};
  if(tl){ var tx0=Math.max(0,Math.floor(camX/2)), ty0=Math.max(0,Math.floor(camY/2)), tw0=Math.min(tl.width-tx0,Math.ceil(vw/2)+2), th0=Math.min(tl.height-ty0,Math.ceil(vh/2)+2);
    ctx.imageSmoothingEnabled=false; if(tw0>0&&th0>0)ctx.drawImage(tl,tx0,ty0,tw0,th0,tx0*2,ty0*2,tw0*2,th0*2);
    L.zones.forEach(function(z){ if(z.type!=='river')return; ctx.fillStyle='rgba(150,215,235,0.45)'; /* rijeka tece */
      for(var ri=0;ri<z.w/90;ri++){ var rx=z.x+(ri*90+VT*46+(ri*53)%60)%z.w, ry=z.y+30+((ri*137)%Math.round(z.h-60));
        if(rx>camX-60&&rx<camX+vw+60&&!L.zones.some(function(b){ return b.type==='bridge'&&rx>b.x-46&&rx<b.x+b.w; })){ ctx.fillRect(Math.round(rx),ry,28,4); ctx.fillRect(Math.round(rx)+8,ry-4,14,4); } } }); }
  else {
  /* osnovni pod: suptilne ploce */
  var tile=160, x0=Math.max(0,Math.floor(camX/tile)*tile), y0=Math.max(0,Math.floor(camY/tile)*tile);
  for(var x=x0;x<Math.min(W,camX+vw+tile);x+=tile)
    for(var y=y0;y<Math.min(H,camY+vh+tile);y+=tile){
      ctx.fillStyle=((x/tile+y/tile)%2===0)?map.floor[0]:map.floor[1];
      ctx.fillRect(x,y,tile,tile);
    }
  /* zone */
  L.zones.forEach(function(z){
    if(z.x+z.w<camX||z.y+z.h<camY||z.x>camX+vw||z.y>camY+vh)return;
    var st=ZONE_STYLE[z.type]||['#333','#3a3a3a'];
    var grad=ctx.createLinearGradient(z.x,z.y,z.x,z.y+z.h);
    grad.addColorStop(0,st[1]); grad.addColorStop(1,st[0]);
    ctx.fillStyle=grad; roundRectPath(z.x,z.y,z.w,z.h,26); ctx.fill();
    ctx.save(); roundRectPath(z.x,z.y,z.w,z.h,26); ctx.clip();
    ctx.strokeStyle='rgba(255,255,255,0.055)'; ctx.lineWidth=2;
    var step=(z.type==='river'||z.type==='ice')?54:72, gx,gy;
    if(z.type==='bar'||z.type==='tables'||z.type==='stage'||z.type==='bridge'||z.type==='path'){
      for(gy=z.y+step;gy<z.y+z.h;gy+=step){ ctx.beginPath(); ctx.moveTo(z.x,gy); ctx.lineTo(z.x+z.w,gy); ctx.stroke(); }
    } else {
      for(gx=z.x+step;gx<z.x+z.w;gx+=step){ ctx.beginPath(); ctx.moveTo(gx,z.y); ctx.lineTo(gx,z.y+z.h); ctx.stroke(); }
      for(gy=z.y+step;gy<z.y+z.h;gy+=step){ ctx.beginPath(); ctx.moveTo(z.x,gy); ctx.lineTo(z.x+z.w,gy); ctx.stroke(); }
    }
    if(z.type==='river'||z.type==='ice'){
      ctx.strokeStyle=z.type==='river'?'rgba(170,230,255,0.35)':'rgba(230,250,255,0.4)';
      ctx.lineWidth=3;
      for(var wi=0;wi<Math.floor(z.w/130);wi++){
        var wx=z.x+40+wi*130+((VT*36+wi*47)%70), wy=z.y+z.h*(0.25+0.5*((wi*37)%10)/10);
        ctx.beginPath(); ctx.arc(wx,wy,22,0.15*Math.PI,0.85*Math.PI); ctx.stroke(); }
    }
    if(z.type==='bridge'){
      ctx.fillStyle='rgba(0,0,0,0.28)';
      ctx.fillRect(z.x,z.y,10,z.h); ctx.fillRect(z.x+z.w-10,z.y,10,z.h);
      ctx.fillStyle='#8a6a42';
      for(gy=z.y+8;gy<z.y+z.h;gy+=46)ctx.fillRect(z.x+4,gy,z.w-8,7);
      ctx.fillStyle='#4a3220';
      for(gy=z.y+16;gy<z.y+z.h;gy+=92){ ctx.fillRect(z.x-4,gy,16,26); ctx.fillRect(z.x+z.w-12,gy,16,26); }
    }
    if(z.type==='rug'){
      ctx.strokeStyle='rgba(212,175,55,0.5)'; ctx.lineWidth=5;
      roundRectPath(z.x+22,z.y+22,z.w-44,z.h-44,20); ctx.stroke();
      ctx.strokeStyle='rgba(212,175,55,0.22)'; ctx.lineWidth=3;
      roundRectPath(z.x+52,z.y+52,z.w-104,z.h-104,16); ctx.stroke();
    }
    if(z.type==='rug'||z.type==='plaza'||z.type==='platform'){
      ctx.strokeStyle='rgba(255,233,160,0.07)'; ctx.lineWidth=3;
      for(var di=-2;di<8;di++){ ctx.beginPath();
        ctx.moveTo(z.x+di*260,z.y+z.h); ctx.lineTo(z.x+di*260+z.h*0.7,z.y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(z.x+di*260,z.y); ctx.lineTo(z.x+di*260+z.h*0.7,z.y+z.h); ctx.stroke(); } }
    if(z.type==='meadow'||z.type==='forest'||z.type==='snowfield'||z.type==='plaza'){
      ctx.fillStyle='rgba(255,255,255,0.20)';
      for(var si2=0;si2<Math.floor(z.w*z.h/26000);si2++){
        var sx3=z.x+((si2*197)%Math.max(60,z.w-40))+20, sy3=z.y+((si2*131)%Math.max(60,z.h-40))+20;
        ctx.beginPath(); ctx.arc(sx3,sy3,2.6,0,6.29); ctx.fill(); } }
    ctx.restore();
    ctx.strokeStyle='rgba(212,175,55,0.28)'; ctx.lineWidth=3;
    roundRectPath(z.x,z.y,z.w,z.h,26); ctx.stroke();
    if(z.label&&z.w>240){ ctx.fillStyle='rgba(242,232,216,0.5)';
      ctx.font='900 25px sans-serif'; ctx.textAlign='center';
      ctx.fillText(z.label,z.x+z.w/2,z.y+38); }
  });
  /* decor tockice (snijeg/trava/zvijezde/pukotine) */
  L.decor.forEach(function(d){
    if(d.x<camX-10||d.y<camY-10||d.x>camX+vw+10||d.y>camY+vh+10)return;
    var tw=0.65+0.35*Math.sin(VT*2.4+d.seed*7);
    ctx.fillStyle='rgba(255,246,220,'+(d.a*tw)+')';
    ctx.beginPath(); ctx.arc(d.x,d.y,d.r,0,6.29); ctx.fill();
  });
  }
  /* opasnosti: lava / vruce ploce */
  L.hazards.forEach(function(hz){
    if(hz.x+hz.r<camX||hz.y+hz.r<camY||hz.x-hz.r>camX+vw||hz.y-hz.r>camY+vh)return;
    if(tl){ if(hz.type==='lava')drawCell('assets/surviving/rk_lava.png',Math.floor(VT*3+hz.x)%3,0,128,100,hz.x,hz.y+hz.r*0.81,hz.r/62,false);
      else drawSprite('assets/surviving/rk_ploca.png',hz.x,hz.y+hz.r*0.82,hz.r*2.1,hz.r*1.64,0,1,false); return; }
    var pulse=0.85+0.15*Math.sin(VT*5+hz.x*0.01);
    var g=ctx.createRadialGradient(hz.x,hz.y,hz.r*0.1,hz.x,hz.y,hz.r);
    if(hz.type==='lava'){ g.addColorStop(0,'rgba(255,220,110,0.95)');
      g.addColorStop(0.45,'rgba(255,110,30,0.92)'); g.addColorStop(0.85,'rgba(170,30,10,0.9)');
      g.addColorStop(1,'rgba(90,12,6,0.55)'); }
    else { g.addColorStop(0,'rgba(255,170,80,0.75)'); g.addColorStop(1,'rgba(255,90,30,0.12)'); }
    ctx.fillStyle=g; ctx.beginPath();
    ctx.ellipse(hz.x,hz.y,hz.r*pulse,hz.r*0.78*pulse,0,0,6.29); ctx.fill();
    ctx.strokeStyle='rgba(255,190,90,'+(0.55+0.3*Math.sin(VT*7+hz.y))+')'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.ellipse(hz.x,hz.y,hz.r,hz.r*0.78,0,0,6.29); ctx.stroke();
    if(hz.type==='lava'){ ctx.fillStyle='rgba(40,10,6,0.55)';
      for(var li=0;li<5;li++){ var la=li*1.7+hz.x*0.001;
        ctx.beginPath(); ctx.ellipse(hz.x+Math.cos(la)*hz.r*0.5,hz.y+Math.sin(la)*hz.r*0.34,
          hz.r*0.16,hz.r*0.09,la,0,6.29); ctx.fill(); } }
  });
  /* namjestaj / cvrsti objekti sa sjenom */
  var solids=L.solids.slice().sort(function(a,b){ return a.y-b.y; });
  solids.forEach(function(sol){
    if(sol.x+sol.w<camX||sol.y+sol.h<camY||sol.x-sol.w>camX+vw||sol.y-sol.h>camY+vh)return;
    if(sol.kind==='nista')return;
    var rk=rekviziti[sol.kind];
    if(rk){ var rv=rk[1]>1?Math.round(sol.x/7+sol.y/11)%rk[1]:-1; ctx.fillStyle='rgba(0,0,0,0.38)';
      ctx.beginPath(); ctx.ellipse(sol.x,sol.y+rk[4]-7,rk[2]*0.9,13,0,0,6.29); ctx.fill();
      drawSprite('assets/surviving/'+rk[0]+(rv<0?'':rv)+'.png',sol.x,sol.y+rk[4],rk[2]*2,rk[3]*2,0,1,false); return; }
    ctx.fillStyle='rgba(0,0,0,0.42)';
    ctx.beginPath(); ctx.ellipse(sol.x,sol.y+sol.h*0.30,sol.w*0.46,sol.h*0.14,0,0,6.29); ctx.fill();
    if(sol.kind==='table'){
      ctx.fillStyle='#5a3d26'; ctx.beginPath(); ctx.arc(sol.x,sol.y-14,46,0,6.29); ctx.fill();
      ctx.fillStyle='#77522f'; ctx.beginPath(); ctx.arc(sol.x,sol.y-20,42,0,6.29); ctx.fill();
      ctx.strokeStyle='rgba(212,175,55,0.55)'; ctx.lineWidth=3; ctx.stroke();
      drawSprite('assets/foods34/burek.png',sol.x,sol.y+2,46,36,0,1,false);
      drawSprite('assets/descent/i_rakija.png',sol.x+24,sol.y-8,30,30,0,1,false);
    } else if(sol.kind==='pine'||sol.kind==='tree'){
      ctx.fillStyle='#4a3220'; ctx.fillRect(sol.x-7,sol.y-16,14,34);
      var cols=sol.kind==='pine'?['#173d2a','#1f5238','#2a6a48']:['#1d4426','#2a5c33','#387544'];
      for(var ti=0;ti<3;ti++){ ctx.fillStyle=cols[ti];
        ctx.beginPath(); ctx.moveTo(sol.x,sol.y-138+ti*36);
        ctx.lineTo(sol.x-44+ti*9,sol.y-44+ti*30); ctx.lineTo(sol.x+44-ti*9,sol.y-44+ti*30);
        ctx.closePath(); ctx.fill(); }
      if(sol.kind==='pine'){ ctx.fillStyle='rgba(240,250,255,0.85)';
        ctx.beginPath(); ctx.moveTo(sol.x,sol.y-138); ctx.lineTo(sol.x-15,sol.y-104);
        ctx.lineTo(sol.x+15,sol.y-104); ctx.closePath(); ctx.fill(); }
    } else if(sol.kind==='gift'){
      ctx.fillStyle=pickGiftColor(sol.x); roundRectPath(sol.x-26,sol.y-52,52,52,7); ctx.fill();
      ctx.fillStyle='rgba(255,233,122,0.95)';
      ctx.fillRect(sol.x-4,sol.y-52,8,52); ctx.fillRect(sol.x-26,sol.y-30,52,8);
    } else if(sol.kind==='stove'){
      ctx.fillStyle='#2c2c34'; roundRectPath(sol.x-72,sol.y-72,144,104,12); ctx.fill();
      ctx.strokeStyle='#55555f'; ctx.lineWidth=3; ctx.stroke();
      [-38,38].forEach(function(off){ ctx.fillStyle='#17171c';
        ctx.beginPath(); ctx.arc(sol.x+off,sol.y-38,27,0,6.29); ctx.fill();
        ctx.strokeStyle='rgba(255,120,50,'+(0.6+0.4*Math.sin(VT*8+sol.x))+')';
        ctx.lineWidth=4; ctx.beginPath(); ctx.arc(sol.x+off,sol.y-38,19,0,6.29); ctx.stroke(); });
      drawSprite('assets/foods34/pasulj.png',sol.x-38,sol.y-6,52,42,0,1,false);
    } else if(sol.kind==='prep-table'||sol.kind==='counter'||sol.kind==='altar'){
      ctx.fillStyle=sol.kind==='altar'?'#3a2438':'#5a4028';
      roundRectPath(sol.x-sol.w/2,sol.y-sol.h/2,sol.w,sol.h,12); ctx.fill();
      ctx.fillStyle='rgba(255,255,255,0.10)';
      roundRectPath(sol.x-sol.w/2,sol.y-sol.h/2,sol.w,sol.h*0.42,12); ctx.fill();
      ctx.strokeStyle='rgba(212,175,55,0.45)'; ctx.lineWidth=3;
      roundRectPath(sol.x-sol.w/2,sol.y-sol.h/2,sol.w,sol.h,12); ctx.stroke();
      if(sol.kind==='counter')for(var ci=0;ci<4;ci++)
        drawSprite('assets/descent/i_rakija.png',sol.x-54+ci*36,sol.y+2,32,32,0,1,false);
      if(sol.kind==='altar')drawSprite('assets/items/jesusCross.png',sol.x,sol.y+6,58,58,0,1,false);
    } else if(sol.kind==='pillar'||sol.kind==='asteroid'||sol.kind==='rock'){
      ctx.fillStyle=sol.kind==='pillar'?'#2e1c22':(sol.kind==='asteroid'?'#3c3c52':'#4c4c4c');
      ctx.beginPath();
      var pts=sol.kind==='pillar'?[[-.32,.42],[-.22,-.5],[.05,-.62],[.3,-.34],[.36,.42]]
                                 :[[-.48,.3],[-.34,-.34],[.05,-.5],[.46,-.18],[.4,.38]];
      pts.forEach(function(pt,pi){ var px2=sol.x+pt[0]*sol.w, py2=sol.y+pt[1]*sol.h;
        if(pi===0)ctx.moveTo(px2,py2); else ctx.lineTo(px2,py2); });
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle=sol.kind==='pillar'?'rgba(255,110,50,0.65)':'rgba(200,210,255,0.4)';
      ctx.lineWidth=3; ctx.stroke();
      if(sol.kind==='pillar'){ ctx.strokeStyle='rgba(255,140,50,0.8)'; ctx.lineWidth=2;
        ctx.beginPath(); ctx.moveTo(sol.x-8,sol.y-70); ctx.lineTo(sol.x+6,sol.y-10);
        ctx.lineTo(sol.x-4,sol.y+40); ctx.stroke(); }
    } else if(sol.kind==='crystal'){
      ctx.fillStyle='rgba(180,110,255,0.9)';
      ctx.beginPath(); ctx.moveTo(sol.x,sol.y-104); ctx.lineTo(sol.x-24,sol.y-20);
      ctx.lineTo(sol.x+24,sol.y-20); ctx.closePath(); ctx.fill();
      ctx.fillStyle='rgba(235,210,255,0.9)';
      ctx.beginPath(); ctx.moveTo(sol.x,sol.y-104); ctx.lineTo(sol.x-9,sol.y-20);
      ctx.lineTo(sol.x+10,sol.y-20); ctx.closePath(); ctx.fill();
    } else if(sol.spr){
      drawSprite(sol.spr,sol.x,sol.y+sol.h*0.34,sol.w,sol.h,0,1,false);
    }
  });
  /* svjetlosni bazeni */
  ctx.save(); ctx.globalCompositeOperation='lighter';
  L.lights.forEach(function(li){
    if(li.x+li.r<camX||li.y+li.r<camY||li.x-li.r>camX+vw||li.y-li.r>camY+vh)return;
    var g2=ctx.createRadialGradient(li.x,li.y,8,li.x,li.y,li.r);
    g2.addColorStop(0,'rgba('+li.color+',0.20)'); g2.addColorStop(1,'rgba('+li.color+',0)');
    ctx.fillStyle=g2; ctx.beginPath(); ctx.arc(li.x,li.y,li.r,0,6.29); ctx.fill();
  });
  ctx.restore();
  /* granica arene po temi */
  ctx.strokeStyle=map.accent||'#d4af37'; ctx.lineWidth=7;
  ctx.shadowColor=map.accent||'#d4af37'; ctx.shadowBlur=18;
  ctx.strokeRect(4,4,W-8,H-8); ctx.shadowBlur=0;
}
function pickGiftColor(x){ var cols=['#c1272e','#1f7a4d','#274b9f','#7a2a8f'];
  return cols[Math.abs(Math.floor(x/37))%cols.length]; }
function drawMinimap(W,H){
  if(!S||!S.layout)return;
  var dpr=cv.width/Math.max(1,window.innerWidth), cssW=window.innerWidth;
  var mw=(cssW<560?84:150)*dpr, mh=mw*AH()/AW();
  var mx=W-mw-10*dpr, my=((cssW<560?152:158)+(S.boss?34:0))*dpr;
  ctx.save();
  ctx.fillStyle='rgba(10,8,16,0.66)'; roundRectPath(mx-5,my-5,mw+10,mh+10,12); ctx.fill();
  ctx.strokeStyle='rgba(212,175,55,0.65)'; ctx.lineWidth=1.5; ctx.stroke();
  ctx.beginPath(); roundRectPath(mx,my,mw,mh,8); ctx.clip();
  ctx.fillStyle=curMap().floor[0]; ctx.fillRect(mx,my,mw,mh);
  S.layout.zones.forEach(function(z){ var st=ZONE_STYLE[z.type];
    ctx.fillStyle=st?st[1]:'#444';
    ctx.fillRect(mx+z.x/AW()*mw,my+z.y/AH()*mh,Math.max(2,z.w/AW()*mw),Math.max(2,z.h/AH()*mh)); });
  S.layout.hazards.forEach(function(hz){ ctx.fillStyle='#ff6a2a';
    ctx.beginPath(); ctx.arc(mx+hz.x/AW()*mw,my+hz.y/AH()*mh,Math.max(2.5,hz.r/AW()*mw),0,6.29); ctx.fill(); });
  if(S.pet&&S.pet.id==='sova')S.chests.forEach(function(c){ ctx.fillStyle='#ffd23e';
    ctx.fillRect(mx+c.x/AW()*mw-2.5,my+c.y/AH()*mh-2.5,5,5); });
  if(S.secret&&!S.secret.found&&d2(S.p.x,S.p.y,S.secret.x,S.secret.y)<900*900){ ctx.fillStyle='#ffe97a';
    ctx.font='900 11px sans-serif'; ctx.textAlign='center';
    ctx.fillText('?',mx+S.secret.x/AW()*mw,my+S.secret.y/AH()*mh+4); }
  S.stageItems.forEach(function(si){ ctx.fillStyle='#ffe97a';
    ctx.beginPath(); ctx.arc(mx+si.x/AW()*mw,my+si.y/AH()*mh,3.4,0,6.29); ctx.fill(); });
  if(S.boss){ ctx.fillStyle='#ff4040';
    ctx.beginPath(); ctx.arc(mx+S.boss.x/AW()*mw,my+S.boss.y/AH()*mh,4.4,0,6.29); ctx.fill(); }
  if(S.pet){ ctx.fillStyle='#7ee787'; ctx.strokeStyle='#14101e'; ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.arc(mx+S.pet.x/AW()*mw,my+S.pet.y/AH()*mh,3.6,0,6.29); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle='#fff'; ctx.strokeStyle='#14101e'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(mx+S.p.x/AW()*mw,my+S.p.y/AH()*mh,4.6,0,6.29); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/* pokazuje kamo ide posebni napad bossa */
function crtajNajavu(e,vrsta){
  var zamah=e.state==='pije', pun=zamah?clamp(1-e.stateT/1.05,0.1,1):1;
  if(vrsta==='vatra'){ var vr=vatraDomet(e);
    ctx.fillStyle='rgba(255,90,30,'+(zamah?0.20:0.26)+')'; ctx.beginPath(); ctx.moveTo(e.x,e.y); ctx.arc(e.x,e.y,vr*pun,e.fa-VATRA_KUT,e.fa+VATRA_KUT); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(255,200,90,0.85)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(e.x,e.y); ctx.arc(e.x,e.y,vr,e.fa-VATRA_KUT,e.fa+VATRA_KUT); ctx.closePath(); ctx.stroke(); }
  else if(vrsta==='rupa'){ drawCell('assets/surviving/fx_rupa.png',Math.floor(VT*12)%4,0,80,80,e.rx,e.ry+(zamah?90*pun:90),zamah?2.25*pun:2.25,false);
    ctx.strokeStyle='rgba(200,140,255,0.85)'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(e.rx,e.ry,72,0,6.29); ctx.stroke();
    ctx.strokeStyle='rgba(180,110,255,0.35)'; ctx.beginPath(); ctx.arc(e.rx,e.ry,430-((VT*260)%340),0,6.29); ctx.stroke(); }
  else if(zamah&&(vrsta==='satara'||vrsta==='val')){
    var trake=vrsta==='val'?valRed(e).map(function(o){ return [0,o,46]; }):kutoviSatare(e).map(function(k){ return [k,0,60]; });
    trake.forEach(function(t){ ctx.save(); ctx.translate(e.x,e.y); ctx.rotate(e.fa+t[0]);
      ctx.fillStyle=vrsta==='val'?'rgba(90,200,255,0.22)':'rgba(255,70,50,0.24)'; ctx.fillRect(40,t[1]-t[2]/2,(vrsta==='val'?620:440)*pun,t[2]); ctx.restore(); }); }
}
function draw(){
  if(!S||!ctx)return;
  var W=cv.width,H=cv.height,p=S.p;
  var scale=clamp(Math.min(W,H)/620,0.62,1.25);
  if(S.bossIntroT>0)scale*=1+0.07*Math.sin(clamp(1-S.bossIntroT/1.6,0,1)*Math.PI); /* boss intro zoom */
  var camX=clamp(p.x-W/2/scale,0,Math.max(0,AW()-W/scale));
  var camY=clamp(p.y-H/2/scale,0,Math.max(0,AH()-H/scale));
  if(AW()<W/scale)camX=(AW()-W/scale)/2;
  if(AH()<H/scale)camY=(AH()-H/scale)/2;
  ctx.fillStyle='#100c14'; ctx.fillRect(0,0,W,H);
  ctx.save();
  if(S.shake>0)ctx.translate(rnd(-S.shake,S.shake),rnd(-S.shake,S.shake));
  ctx.scale(scale,scale); ctx.translate(-camX,-camY);
  var vx0=camX-170, vy0=camY-200, vx1=camX+W/scale+170, vy1=camY+H/scale+170;
  function inView(x,y,r){ r=r||0; return x>vx0-r&&x<vx1+r&&y>vy0-r&&y<vy1+r; } /* culling s radijusom spritea */
  drawMapGround(camX,camY,W/scale,H/scale);
  /* lokve */
  S.pools.forEach(function(pool){ if(!inView(pool.x,pool.y))return;
    ctx.fillStyle=pool.kind==='gemist'
      ?'rgba(216,180,94,'+(0.32+0.16*Math.sin(VT*7+pool.x))+')'
      :'rgba(255,110,40,'+(0.35+0.2*Math.sin(VT*9+pool.x))+')';
    ctx.beginPath(); ctx.ellipse(pool.x,pool.y,pool.r,pool.r*0.62,0,0,6.29); ctx.fill();
  });
  (S.rings||[]).forEach(function(rg){ var pr2=clamp(1-Math.max(0,rg.t)/1.1,0,1);
    ctx.fillStyle='rgba(255,40,40,'+(0.10+0.22*pr2)+')';
    ctx.beginPath(); ctx.ellipse(rg.x,rg.y,rg.r,rg.r*0.72,0,0,6.29); ctx.fill();
    ctx.strokeStyle='rgba(255,64,64,0.95)'; ctx.lineWidth=5; ctx.stroke();
    ctx.strokeStyle='rgba(255,220,120,0.9)'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.ellipse(rg.x,rg.y,rg.r*pr2,rg.r*0.72*pr2,0,0,6.29); ctx.stroke();
    if(rg.poklon!=null)drawSprite('assets/surviving/rk_poklon'+rg.poklon+'.png',rg.x,rg.y+24-Math.max(0,rg.t)*560,64,68,0,1,false); });
  /* ajvar aura */
  if(S.weapons.ajvar){
    var ar=(78+17*S.weapons.ajvar)*areaMult()*(evo('ajvar')?1.6:1)*(S.arcanas.aura?1.5:1);
    ctx.fillStyle='rgba(193,39,46,0.16)';
    ctx.beginPath(); ctx.ellipse(p.x,p.y-8,ar,ar*0.8,0,0,6.29); ctx.fill();
    ctx.strokeStyle='rgba(255,120,80,0.55)'; ctx.lineWidth=3; ctx.stroke();
  }
  drawVfxLayer(VFX_LAYER.GROUND,inView);
  /* stage itemi na pedestalu */
  S.stageItems.forEach(function(si){ if(!inView(si.x,si.y))return;
    var bob2=Math.sin(VT*3.4+si.x)*4;
    drawSprite('assets/sprites/v34/pedestal.png',si.x,si.y+16,80,56,0,1,false);
    /* no decorative food PNG beside pedestal items (Matija) */
    drawSprite(PASSIVES[si.id].icon,si.x,si.y-6+bob2,52,52,0,1,false);
    ctx.fillStyle='#ffe97a'; ctx.font='900 15px sans-serif'; ctx.textAlign='center';
    ctx.fillText('⭐ '+PASSIVES[si.id].name,si.x,si.y+38);
  });
  /* tajna mape */
  if(S.secret&&!S.secret.found){
    var sec=S.secret, sbob=Math.sin(VT*3.2)*5;
    ctx.fillStyle='rgba(255,233,122,'+(0.14+0.08*Math.sin(VT*4))+')';
    ctx.beginPath(); ctx.arc(sec.x,sec.y-26+sbob,52,0,6.29); ctx.fill();
    drawSprite('assets/sprites/v34/pedestal.png',sec.x,sec.y+18,80,56,0,1,false);
    drawSprite(sec.def.icon,sec.x,sec.y-8+sbob,56,56,0,1,false);
    ctx.fillStyle='#ffe97a'; ctx.font='900 22px sans-serif'; ctx.textAlign='center';
    ctx.fillText('🔎 ?',sec.x,sec.y+44);
  }
  /* baklje */
  S.braziers.forEach(function(br){ if(!inView(br.x,br.y))return;
    drawSprite('assets/design/rooms/prop_torch.png',br.x,br.y+14,46,62,0,1,false);
    var fl=10+Math.sin(VT*11+br.seed)*3;
    ctx.fillStyle='rgba(255,150,50,0.85)';
    ctx.beginPath(); ctx.ellipse(br.x,br.y-34,fl*0.62,fl,0,0,6.29); ctx.fill();
    ctx.fillStyle='rgba(255,220,120,0.9)';
    ctx.beginPath(); ctx.ellipse(br.x,br.y-30,fl*0.32,fl*0.55,0,0,6.29); ctx.fill();
  });
  /* skrinje / svetista */
  S.chests.forEach(function(c){ if(!inView(c.x,c.y))return;
    var bob=Math.sin(VT*4+c.x)*4;
    if(c.kind==='chest'||c.kind==='bosschest'||c.kind==='purple'){
      if(c.kind==='purple'){ ctx.fillStyle='rgba(180,94,255,0.4)';
        ctx.beginPath(); ctx.arc(c.x,c.y-22+bob,42,0,6.29); ctx.fill(); }
      drawSprite(c.kind==='chest'?'assets/sprites/v34/chest_brown.png':'assets/sprites/v34/chest_gold.png',c.x,c.y+bob,70,56,0,1,false);
      ctx.fillStyle=c.kind==='purple'?'#e0b0ff':'#ffd23e'; ctx.font='900 19px sans-serif'; ctx.textAlign='center';
      ctx.fillText(c.kind==='chest'?c.cost+' 🪙':(c.kind==='purple'?'🟣 ARKANA':'👑 BOSS ŠKRINJA'),c.x,c.y+30);
    } else {
      ctx.fillStyle=c.kind==='vacuum'?'rgba(126,200,227,0.85)':'rgba(126,231,135,0.85)';
      ctx.beginPath(); ctx.arc(c.x,c.y-26+bob,17,0,6.29); ctx.fill();
      ctx.fillStyle='#14101e'; ctx.font='900 20px sans-serif'; ctx.textAlign='center';
      ctx.fillText(c.kind==='vacuum'?'🧲':'✚',c.x,c.y-19+bob);
    }
  });
  /* gemovi i dropovi */
  S.gems.forEach(function(g){ if(!inView(g.x,g.y))return;
    var tier=g.tier||gemTier(g.v);
    var gs=tier==='burek'?54:(tier==='sirnica'?42:32);
    ctx.fillStyle='rgba(255,233,122,'+(0.16+0.08*Math.sin(VT*6+g.x))+')';
    ctx.beginPath(); ctx.arc(g.x,g.y-12,gs*0.62,0,6.29); ctx.fill();
    if(tier==='burek'){ ctx.fillStyle='rgba(255,210,62,0.35)';
      ctx.beginPath(); ctx.arc(g.x,g.y-14,30,0,6.29); ctx.fill(); }
    drawSprite('assets/items/'+tier+'.png',g.x,g.y+8+Math.sin(VT*6+g.x)*2,gs,gs*0.82,0,1,false);
  });
  S.drops.forEach(function(dr){ if(!inView(dr.x,dr.y))return;
    var bob3=Math.sin(VT*5+dr.x)*3;
    if(dr.kind==='coin')drawSprite('assets/sprites/v34/coin.png',dr.x,dr.y+8,30,30,0,1,false);
    else if(dr.kind==='coinbag')drawSprite('assets/sprites/v34/coin5.png',dr.x,dr.y+10+bob3,44,44,0,1,false);
    else if(dr.kind==='vacuum')drawSprite('assets/items/magnet.png',dr.x,dr.y+10+bob3,44,44,0,1,false);
    else if(dr.kind==='rosary')drawSprite('assets/items/jesusCross.png',dr.x,dr.y+12+bob3,46,46,0,1,false);
    else if(dr.kind==='freeze')drawSprite('assets/descent/i_ice.png',dr.x,dr.y+10+bob3,44,44,0,1,false);
    else drawSprite(dr.spr||'assets/foods34/burek.png',dr.x,dr.y+10,46,40,0,1,false); /* Karsiori CC0 hrana */
  });
  S.tijela.forEach(function(b){ var l=b.l; ctx.globalAlpha=clamp((2.8-b.t)*1.6,0,1);
    drawCell(l.src,b.t<0.3?8:(b.t<0.65?9:10),b.red,l.w,l.h,b.x,b.y+l.tlo*l.s*b.k,l.s*b.k,b.flip); ctx.globalAlpha=1; });
  (S.corpses||[]).forEach(function(c){ if(!inView(c.x,c.y,c.r*2+70))return;
    ctx.globalAlpha=clamp((1.6-c.t)*1.4,0,1);
    var bm=/boss_(gazdatame|cuvac)\.png$/.exec(c.spr||'');
    if(bm)drawCell('assets/anim-surviving/boss_'+bm[1]+'_anim.png',9,c.red,192,192,
      c.x,c.y+10,(c.r*2.9)/192,c.flip);
    else { var cs=animSheet(c.spr);
      if(cs)drawCell(cs.src,cs.hero?14:9,0,56,56,c.x,c.y+8,(c.r*3.2)/56,c.flip); }
    ctx.globalAlpha=1; });
  /* sjene + neprijatelji (sortirano po y) */
  var bossTelegraphs=[];
  var drawList=S.enemies.filter(function(e){ return inView(e.x,e.y,e.r*2+70); }).sort(function(a,b){ return a.y-b.y; });
  drawList.forEach(function(e){
    ctx.fillStyle='rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(e.x,e.y+2,e.r,e.r*0.36,0,0,6.29); ctx.fill();
    if(e.state==='windup'){ ctx.strokeStyle='rgba(255,60,60,0.8)'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(e.x,e.y-e.r,e.r+8+Math.sin(VT*30)*3,0,6.29); ctx.stroke();
      ctx.save(); ctx.translate(e.x,e.y-10); ctx.rotate(Math.atan2(e.cdy,e.cdx));
      ctx.fillStyle='rgba(255,60,60,0.20)'; ctx.fillRect(0,-e.r*0.8,360,e.r*1.6);
      ctx.strokeStyle='rgba(255,120,90,0.8)'; ctx.strokeRect(0,-e.r*0.8,360,e.r*1.6); ctx.restore(); }
    if(e.kind==='spitter'&&e.shootT<=0.45&&e.shootT>0){
      ctx.strokeStyle='rgba(182,255,94,0.75)'; ctx.lineWidth=3; ctx.setLineDash([10,8]);
      ctx.beginPath(); ctx.moveTo(e.x,e.y-16); ctx.lineTo(p.x,p.y-12); ctx.stroke(); ctx.setLineDash([]);
      ctx.font='900 24px sans-serif'; ctx.textAlign='center'; ctx.fillText('!',e.x,e.y-e.r*2.6); }
    if(e.kind==='exploder'&&e.fuse!=null){
      ctx.strokeStyle='rgba(255,90,40,'+(0.55+0.45*Math.sin(VT*26))+')'; ctx.lineWidth=5;
      ctx.beginPath(); ctx.ellipse(e.x,e.y,135,98,0,0,6.29); ctx.stroke();
      ctx.fillStyle='rgba(255,90,40,0.13)'; ctx.fill();
      ctx.font='900 26px sans-serif'; ctx.textAlign='center'; ctx.fillText('💣',e.x,e.y-e.r*2.7); }
    if(e.kind==='summoner'&&e.specT<=0.8){
      ctx.strokeStyle='rgba(216,160,255,0.9)'; ctx.lineWidth=4;
      ctx.beginPath(); ctx.arc(e.x,e.y-18,54+Math.sin(VT*16)*7,0,6.29); ctx.stroke();
      ctx.font='900 24px sans-serif'; ctx.textAlign='center'; ctx.fillText('🔮',e.x,e.y-e.r*2.7); }
    if(e.kind==='sniper'&&e.shootT<=0.8&&e.shootT>0){
      ctx.strokeStyle='rgba(255,50,50,'+(0.55+0.4*Math.sin(VT*22))+')'; ctx.lineWidth=2.5; ctx.setLineDash([6,7]);
      ctx.beginPath(); ctx.moveTo(e.x,e.y-16); ctx.lineTo(p.x,p.y-12); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle='rgba(255,50,50,0.9)'; ctx.beginPath(); ctx.arc(p.x,p.y-12,16+Math.sin(VT*22)*3,0,6.29); ctx.stroke();
      ctx.font='900 24px sans-serif'; ctx.textAlign='center'; ctx.fillText('🎯',e.x,e.y-e.r*2.6); }
    if(e.kind==='kicker'&&e.shootT<=0.6&&e.shootT>0){
      ctx.save(); ctx.translate(e.x,e.y-6); ctx.rotate(Math.atan2(p.y-e.y,p.x-e.x));
      ctx.fillStyle='rgba(255,210,62,0.20)'; ctx.fillRect(0,-15,430,30);
      ctx.strokeStyle='rgba(255,210,62,0.85)'; ctx.lineWidth=2.5; ctx.strokeRect(0,-15,430,30); ctx.restore();
      ctx.font='900 24px sans-serif'; ctx.textAlign='center'; ctx.fillText('⚽',e.x,e.y-e.r*2.6); }
    if(e.kind==='burp'&&e.teleT>0){
      var bp=clamp(1-e.teleT/0.65,0.1,1);
      ctx.fillStyle='rgba(182,255,94,0.20)'; ctx.beginPath(); ctx.moveTo(e.x,e.y-14);
      ctx.arc(e.x,e.y-14,255*bp,e.teleA-0.75,e.teleA+0.75); ctx.closePath(); ctx.fill();
      ctx.strokeStyle='rgba(182,255,94,0.85)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(e.x,e.y-14);
      ctx.arc(e.x,e.y-14,255,e.teleA-0.75,e.teleA+0.75); ctx.closePath(); ctx.stroke();
      ctx.font='900 24px sans-serif'; ctx.textAlign='center'; ctx.fillText('🤢',e.x,e.y-e.r*2.6); }
    if(e.kind==='burrower'&&e.buried){
      ctx.fillStyle='rgba(150,110,70,0.85)';
      ctx.beginPath(); ctx.ellipse(e.x,e.y+2,e.r*1.25,e.r*0.5,0,Math.PI,6.29); ctx.fill();
      ctx.strokeStyle='rgba(255,220,160,0.65)'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.ellipse(e.x,e.y+2,e.r*1.5,e.r*0.62,0,0,6.29); ctx.stroke(); }
    if(e.affix){ ctx.font='900 25px sans-serif'; ctx.textAlign='center';
      ctx.fillText(e.affix.icon,e.x,e.y-e.r*3.1); }
    if(e.encounter==='zlatni'){ ctx.font='900 26px sans-serif'; ctx.textAlign='center';
      ctx.fillText('🦌✨',e.x,e.y-e.r*3.2); }
    var bl=e.boss&&BOSS_LIST[e.spr];
    if(bl&&(e.state==='pije'||e.state==='bljuje'))bossTelegraphs.push([e,bl.napad]); /* crta se iznad svih likova */
    var w=e.boss?e.r*2.9:e.r*2.5, h=bl?bl.h*bl.s*e.r/64*0.94:(e.boss?e.r*2.9:e.r*2.7);
    if(e.squash>0){ var sq=Math.sin(e.squash*Math.PI)*0.08; w*=1+sq; h*=1-sq; } /* squash on hit */
    else if(!e.boss){ var wb=Math.sin(VT*7+e.seed)*0.012; w*=1+wb; h*=1-wb; } /* walk wobble */
    if(e.boss){ var aura=ctx.createRadialGradient(e.x,e.y-h*0.45,10,e.x,e.y-h*0.45,e.r*2.5);
      aura.addColorStop(0,e.final?'rgba(150,30,60,0.42)':'rgba(110,50,180,0.34)');
      aura.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=aura;
      ctx.beginPath(); ctx.arc(e.x,e.y-h*0.45,e.r*2.5+Math.sin(VT*5+e.seed)*8,0,6.29); ctx.fill(); }
    if(e.buried)ctx.globalAlpha=0.35;
    var spr=e.spr;
    if(e.boss&&!bl&&faza3(e))spr=spr.replace('.png','_p3.png');
    /* ulazak: rast iz tla + prsten (spawnT), boss intro zoom vec postoji */
    var spawnK=1;
    if(e.spawnT>0){ var sp=clamp(1-e.spawnT/0.45,0,1); spawnK=0.35+0.65*sp;
      ctx.globalAlpha*=0.35+0.65*sp;
      ctx.strokeStyle='rgba(190,130,255,'+(0.75*(1-sp))+')'; ctx.lineWidth=4;
      ctx.beginPath(); ctx.ellipse(e.x,e.y+4,e.r*(0.6+1.5*sp),e.r*0.42*(0.6+1.5*sp),0,0,6.29); ctx.stroke(); }
    if(bl){ var bs=bl.s*e.r/64, st=e.state, bfl=(st==='pije'||st==='bljuje')?Math.cos(e.fa)<0:p.x<e.x,
        bf=st==='pije'?(e.stateT>0.35?4:5):(st==='bljuje'?(bl.napad==='vatra'||bl.napad==='val'||bl.napad==='rupa'?6+Math.floor(VT*10)%2:(e.stateT>e.napT-0.1?6:7)):(st==='windup'?5:Math.floor(VT*(st==='charge'?13:6)+e.seed)%4));
      var introK=S.bossIntroT>0?clamp(1.25-S.bossIntroT/1.6,0.55,1):1;
      drawCell(bl.src,bf,faza3(e)?1:0,bl.w,bl.h,e.x,e.y+bl.tlo*bs,bs*introK,bfl);
      if(e.flash>0){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.55; drawCell(bl.src,bf,faza3(e)?1:0,bl.w,bl.h,e.x,e.y+bl.tlo*bs,bs*introK,bfl); ctx.globalCompositeOperation='source-over'; } }
    else {
      /* anim list: walk 2-5, windup 6, strike 7, hurt 9(hero)/8(enemy) */
      var sheet2=animSheet(spr), bm2=/boss_(gazdatame|cuvac)(?:_p3)?\.png$/.exec(spr||'');
      var atk=(e.state==='windup'||(e.kind==='spitter'&&e.shootT<=0.45&&e.shootT>0)||
               (e.kind==='sniper'&&e.shootT<=0.8&&e.shootT>0)||e.teleT>0||e.fuse!=null)?6:
              (e.state==='charge'?7:-1);
      var efr=atk>=0?atk:2+(Math.floor(VT*8+e.seed*3)%4);
      if(e.flash>0.075&&atk<0)efr=(sheet2&&sheet2.hero)?9:8;
      if(bm2){ var bk=(e.r*2.9*spawnK)/192;
        drawCell('assets/anim-surviving/boss_'+bm2[1]+'_anim.png',efr,faza3(e)?1:0,192,192,e.x,e.y+10,bk,p.x<e.x); }
      else if(sheet2){ var ek=(e.r*3.2*spawnK)/56;
        drawCell(sheet2.src,efr,0,56,56,e.x,e.y+8,ek,p.x<e.x); }
      else drawSprite(spr,e.x,e.y+6,w*spawnK,h*spawnK,Math.floor(VT*7+e.seed)%(e.frames||2),e.frames||2,p.x<e.x);
    }
    ctx.globalAlpha=1;
    if(e.shield>0){ ctx.strokeStyle='rgba(126,200,227,0.85)'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(e.x,e.y-h/2,e.r+9,0,6.29); ctx.stroke(); }
    if(e.kind==='exploder'){ ctx.fillStyle='rgba(255,80,40,'+(0.5+0.5*Math.sin(VT*14))+')';
      ctx.beginPath(); ctx.arc(e.x,e.y-h-6,7,0,6.29); ctx.fill(); }
    if(e.flash>0&&!bl){ ctx.fillStyle='rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.arc(e.x,e.y-h/2,e.r,0,6.29); ctx.fill(); }
    if(e.elite||e.boss){
      var bw=e.r*2.2;
      ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(e.x-bw/2,e.y-h-14,bw,7);
      ctx.fillStyle=e.boss?'#ff4040':'#ffd23e';
      ctx.fillRect(e.x-bw/2,e.y-h-14,bw*clamp(e.hp/e.maxhp,0,1),7);
    }
  });
  /* orbitalni bureci */
  if(S.weapons.burek){
    var count=1+S.weapons.burek+3*evo('burek'), orad=(82+8*S.weapons.burek+20*evo('burek'))*(S.arcanas.aura?1.5:1);
    for(var o=0;o<count;o++){
      var oa=S.orbitA+o*(Math.PI*2/count);
      drawSprite('assets/foods34/burek.png',p.x+Math.cos(oa)*orad,p.y-14+Math.sin(oa)*orad,52,40,0,1,false);
    }
  }
  /* pet */
  if(S.pet){
    var pt2=S.pet, pd2=PETS[pt2.id];
    var pScale=pt2.lv>=10?1.45:(pt2.lv>=5?1.22:1);
    var pk=1.45*pScale, visi=pt2.z>1?pt2.z+Math.sin(VT*5)*1:0,
      pf=pt2.skok||pt2.chargeT>0?11:(pt2.attT>0?(pt2.attT>0.22?10:11):((pt2.hoda||visi>8)?2+Math.floor(visi>8?VT*12:pt2.walkT)%6:((pt2.mode==='sjedi'?8:0)+(Math.sin(VT*2.6)>0.55?1:0))));
    ctx.fillStyle='rgba(0,0,0,'+(visi>8?0.26:0.42)+')';
    ctx.beginPath(); ctx.ellipse(pt2.x,pt2.y+3,(visi>8?17:25)*pScale,7*pScale,0,0,6.29); ctx.fill();
    if(S.petBuffT>0){ ctx.strokeStyle='rgba(174,184,204,0.8)'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(pt2.x,pt2.y-24,38*pScale+Math.sin(VT*9)*3,0,6.29); ctx.stroke(); }
    var pstage=pt2.lv>=15?2:(pt2.lv>=5?1:0);
    if(pstage===2){ ctx.strokeStyle='rgba(255,210,80,'+(0.55+0.3*Math.sin(VT*6))+')'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.ellipse(pt2.x,pt2.y+2,34*pScale,12*pScale,0,0,6.29); ctx.stroke(); }
    drawCell('assets/anim-surviving/pet_'+pt2.id+'_evo.png',pf,pstage,56,40,pt2.x,pt2.y+4+2*pk-visi,pk,pt2.face<0);
    if(pt2.stunT>0){ ctx.font='900 18px sans-serif'; ctx.textAlign='center';
      ctx.fillText('💫',pt2.x,pt2.y-visi-50*pScale); }
  }
  /* stand pratitelj (iza Iveka, lebdi) */
  if(S.stand&&STANDS[S.stand.id]){ var sd=STANDS[S.stand.id], st2=S.stand;
    var bob=Math.sin(VT*2.6)*2;
    var sCol=sd.color||'#b45eff';
    ctx.fillStyle='rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(st2.x,st2.y+34,22,8,0,0,6.29); ctx.fill();
    /* aura: SAMO jedan suptilan prsten ispod standa (bez stupa i lokve) */
    var flare=Math.max(st2.auraT>0?st2.auraT/0.5:0, st2.finisherT>0?1:0);
    ctx.strokeStyle=sCol; ctx.globalAlpha=0.32+flare*0.25;
    ctx.lineWidth=2;
    var aRad=32+flare*7+Math.sin(VT*4)*2;
    ctx.beginPath(); ctx.ellipse(st2.x,st2.y+32+bob*0.3,aRad,aRad*0.34,0,0,6.29); ctx.stroke();
    ctx.globalAlpha=1;
    var rf=sd.rowFrames||{idle:6,hover:6,summon:8,barrage:8,ability:6,heavy:8};
    var srow,sfr;
    if(st2.summonT>0){ srow=2; sfr=Math.min(rf.summon-1,Math.max(0,Math.floor((1-st2.summonT/0.95)*rf.summon))); }
    else if(st2.finisherT>0){ srow=5; sfr=rf.heavy-1; /* finisher pose hold */ }
    else if(st2.barrageT>0){ srow=3; sfr=Math.floor(VT*14)%rf.barrage; /* čitljiv barrage ritam */ }
    else if(st2.abilT>0){ srow=4; sfr=Math.min(rf.ability-1,Math.floor((0.55-st2.abilT)/0.55*rf.ability)); }
    else if(st2.attT>0){ srow=3; sfr=Math.min(rf.barrage-1,Math.floor((0.34-st2.attT)/0.34*rf.barrage)); }
    else if(st2.moving){ srow=1; sfr=Math.floor(VT*11)%rf.hover; }
    else { srow=0; sfr=Math.floor(VT*6)%rf.idle; }
    var sumK=1,sumA=0.92,sumStage=st2.sumStage||0;
    if(st2.summonT>0){ var sp2=1-st2.summonT/0.95;
      /* dramatičan summon: silueta -> overshoot -> pose hold -> settle */
      if(sp2<0.22){ sumK=0.8+sp2*0.9; sumA=0.35+sp2*2.6; }
      else if(sp2<0.42){ sumK=1.10; sumA=1; }
      else if(sp2<0.72){ sumK=1.06; sumA=1; }
      else { sumK=1.06-(sp2-0.72)*0.21; sumA=0.98; }
      var wantStage=sp2<0.22?1:(sp2<0.42?2:3);
      if(wantStage!==sumStage){ st2.sumStage=wantStage;
        if(wantStage===2){ flashFx(sCol,0.06); juiceShake(2.5);
          standImpact(st2.x,st2.y-40,sCol,true); standCry(sd,st2.x,st2.y,true); sfx('arkana'); }
      }
    } else if(st2.sumStage)st2.sumStage=0;
    var finK=st2.finisherT>0?1.06:1;
    var barLunge=st2.barrageT>0?Math.sin(VT*14)*4:0;
    ctx.globalAlpha=sumA;
    drawCell(sd.sheet,sfr,srow,sd.frameW||48,sd.frameH||56,
      st2.x+st2.face*barLunge,st2.y+30+bob,1.9*sumK*finK,st2.face<0);
    if(st2.summonT>0&&(1-st2.summonT/0.95)<0.22){ /* silueta faza */
      ctx.globalAlpha=0.55; ctx.globalCompositeOperation='source-atop';
      ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=sumA; }
    ctx.globalAlpha=1;
    if(st2.barrageT>0){ /* 3 jasne šake prema meti: tamni obrub + boja + prsti */
      var bang=st2.barrageAng||(st2.face>0?0:Math.PI);
      var bdx=Math.cos(bang), bdy=Math.sin(bang), bpx=-bdy, bpy=bdx;
      for(var gi=0;gi<3;gi++){ var gdist=56+gi*36+Math.sin(VT*14+gi*2.1)*6;
        var goff=(gi%2?15:-15);
        var fx2=st2.x+bdx*gdist+bpx*goff, fy2=st2.y-38+bdy*gdist+bpy*goff;
        ctx.globalAlpha=0.95; ctx.fillStyle='#e8dcc8'; ctx.strokeStyle=sCol; ctx.lineWidth=3;
        ctx.beginPath(); ctx.arc(fx2,fy2,11,0,6.29); ctx.fill(); ctx.stroke();
        ctx.fillStyle='rgba(16,6,24,0.9)';
        for(var kn=0;kn<3;kn++){ ctx.beginPath();
          ctx.arc(fx2+bdx*7+bpx*(kn-1)*6,fy2+bdy*7+bpy*(kn-1)*6,2.2,0,6.29); ctx.fill(); } }
      ctx.globalAlpha=1; }
  }
  /* Ivek */
  ctx.fillStyle='rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(p.x,p.y+4,24,9,0,0,6.29); ctx.fill();
  if(!(p.invuln>0&&Math.floor(VT*16)%2===0)){
    var psx=1,psy=1;
    if(p.atkT>0){ /* napad: lik potpuno stabilan */ }
    else if(p.moving){ var pw=Math.sin(p.walkT*2)*0.015; psx+=pw; psy-=pw; } /* squash&stretch hod */
    if(p.squash>0){ var pq=Math.sin(p.squash*Math.PI)*0.08; psx+=pq; psy-=pq; }
    if(p.stretch>0){ var pt3=Math.sin(p.stretch*Math.PI)*0.20; psx+=pt3*(Math.abs(p.fx)>=Math.abs(p.fy)?1:-0.6);
      psy+=pt3*(Math.abs(p.fy)>Math.abs(p.fx)?1:-0.6); } /* dash stretch */
    ctx.save(); ctx.translate(p.x,p.y+26); ctx.scale(psx,psy); ctx.translate(-p.x,-(p.y+26));
    drawIvek(p.x,p.y+26,p.face,p.fy<-0.55,p.moving,p.walkT);
    ctx.restore();
  }
  drawVfxLayer(VFX_LAYER.CHARACTER,inView);
  bossTelegraphs.forEach(function(bt){ crtajNajavu(bt[0],bt[1]); });
  /* projektili */
  S.projs.forEach(function(pr){ if(!inView(pr.x,pr.y))return;
    if(pr.kind==='svijeca'){
      ctx.fillStyle='rgba(255,190,80,0.35)';
      ctx.beginPath(); ctx.arc(pr.x,pr.y-8,24+Math.sin(VT*16+pr.x)*4,0,6.29); ctx.fill();
      drawSprite('assets/items/svijeca.png',pr.x,pr.y+14,36,44,0,1,false);
    } else if(pr.kind==='cevap'){
      ctx.save(); ctx.translate(pr.x,pr.y); ctx.rotate(pr.ang);
      var cim=img('assets/foods34/cevapi.png');
      if(cim.complete&&cim.naturalWidth){ ctx.imageSmoothingEnabled=false; ctx.drawImage(cim,-26,-16,52,32); }
      ctx.restore();
    } else if(pr.kind==='gemist'){
      drawSprite('assets/items/gemist.png',pr.x,pr.y+16,40,40,0,1,false);
      ctx.strokeStyle='rgba(216,180,94,0.7)'; ctx.lineWidth=2.5;
      ctx.beginPath(); ctx.ellipse(pr.tx,pr.ty,pr.r*0.7,pr.r*0.42,0,0,6.29); ctx.stroke();
    } else if(pr.kind==='dim'){
      ctx.fillStyle='rgba(220,220,230,0.75)';
      ctx.beginPath(); ctx.arc(pr.x,pr.y,11+Math.sin(VT*20+pr.x)*3,0,6.29); ctx.fill();
      ctx.fillStyle='rgba(160,160,175,0.5)';
      ctx.beginPath(); ctx.arc(pr.x-pr.vx*0.03,pr.y-pr.vy*0.03,8,0,6.29); ctx.fill();
    } else if(pr.kind==='noz'){
      ctx.save(); ctx.translate(pr.x,pr.y); ctx.rotate(pr.ang+Math.PI/4);
      var im=img('assets/items/noz.png');
      if(im.complete&&im.naturalWidth){ ctx.imageSmoothingEnabled=false; ctx.drawImage(im,-17,-17,34,34); }
      ctx.restore();
    } else if(pr.kind==='lopta'){
      ctx.fillStyle='#f5f5f5'; ctx.beginPath(); ctx.arc(pr.x,pr.y,14,0,6.29); ctx.fill();
      ctx.fillStyle='#222';
      for(var i=0;i<5;i++){ var a=VT*9+i*1.256;
        ctx.beginPath(); ctx.arc(pr.x+Math.cos(a)*8,pr.y+Math.sin(a)*8,3.4,0,6.29); ctx.fill(); }
    } else if(pr.kind==='wave'){
      ctx.strokeStyle='rgba(255,210,62,0.8)'; ctx.lineWidth=7;
      ctx.beginPath(); ctx.ellipse(pr.x,pr.y-10,pr.r,pr.r*0.78,0,0,6.29); ctx.stroke();
      ctx.strokeStyle='rgba(255,140,60,0.5)'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.ellipse(pr.x,pr.y-10,pr.r*0.82,pr.r*0.64,0,0,6.29); ctx.stroke();
    } else if(pr.kind==='papuca'){
      ctx.save(); ctx.translate(pr.x,pr.y); ctx.rotate(VT*14);
      var pim=img('assets/items/papuca.png');
      if(pim.complete&&pim.naturalWidth){ ctx.imageSmoothingEnabled=false; ctx.drawImage(pim,-24,-24,48,48); }
      ctx.restore();
    } else if(pr.kind==='mreza'){
      drawSprite('assets/items/mreza.png',pr.x,pr.y+18,54,54,0,1,false);
    } else if(pr.kind==='petarda'){
      drawSprite('assets/items/petarda.png',pr.x,pr.y+14,40,40,0,1,false);
      ctx.fillStyle='rgba(255,210,62,0.9)'; ctx.beginPath(); ctx.arc(pr.x,pr.y-8,5,0,6.29); ctx.fill();
    } else if(pr.kind==='petbolt'||pr.kind==='petpoison'){
      ctx.fillStyle=pr.color||'#7ee787';
      ctx.beginPath(); ctx.arc(pr.x,pr.y,10,0,6.29); ctx.fill();
      ctx.fillStyle='rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(pr.x,pr.y,4.5,0,6.29); ctx.fill();
    } else if(pr.kind==='wsproj'){
      ctx.save(); ctx.translate(pr.x,pr.y);
      ctx.rotate(pr.spin?VT*13:(pr.ang||0));
      var wim=img(pr.spr||'');
      if(wim.complete&&wim.naturalWidth){ ctx.imageSmoothingEnabled=false; ctx.drawImage(wim,-24,-24,48,48); }
      ctx.restore();
    } else if(pr.kind==='rakija'){
      drawSprite('assets/descent/i_rakija.png',pr.x,pr.y+16,38,38,0,1,false);
      ctx.strokeStyle='rgba(255,160,60,0.6)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.ellipse(pr.tx,pr.ty,pr.r*0.7,pr.r*0.42,0,0,6.29); ctx.stroke();
    }
  });
  S.eprojs.forEach(function(pr){ if(!inView(pr.x,pr.y))return;
    if(pr.kind==='ball'){
      ctx.fillStyle='#f5f5f5'; ctx.beginPath(); ctx.arc(pr.x,pr.y,15,0,6.29); ctx.fill();
      ctx.strokeStyle='#222'; ctx.lineWidth=2; ctx.stroke();
      ctx.fillStyle='#222';
      for(var bi3=0;bi3<5;bi3++){ var ba4=VT*11+bi3*1.256;
        ctx.beginPath(); ctx.arc(pr.x+Math.cos(ba4)*8,pr.y+Math.sin(ba4)*8,3.6,0,6.29); ctx.fill(); }
      return; }
    if(pr.kind==='snajper'){
      ctx.strokeStyle='rgba(255,80,80,0.95)'; ctx.lineWidth=4;
      ctx.beginPath(); ctx.moveTo(pr.x-pr.vx*0.045,pr.y-pr.vy*0.045); ctx.lineTo(pr.x,pr.y); ctx.stroke();
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(pr.x,pr.y,4,0,6.29); ctx.fill();
      return; }
    if(pr.kind==='satara'){ var si=img('assets/surviving/fx_satara.png'); if(si.complete&&si.naturalWidth){ ctx.save(); ctx.translate(pr.x,pr.y); ctx.rotate(VT*17); ctx.imageSmoothingEnabled=false; ctx.drawImage(si,-48,-48,96,96); ctx.restore(); } return; }
    if(pr.kind==='val'){ drawCell('assets/surviving/fx_val.png',Math.floor(VT*8)%2,0,32,36,pr.x,pr.y+30,2,pr.vx<0); return; }
    ctx.fillStyle='#b6ff5e'; ctx.beginPath(); ctx.arc(pr.x,pr.y,9,0,6.29); ctx.fill();
    ctx.fillStyle='rgba(120,220,60,0.4)'; ctx.beginPath(); ctx.arc(pr.x,pr.y,14,0,6.29); ctx.fill();
  });
  /* cestice */
  S.parts.forEach(function(pt){ if(!inView(pt.x,pt.y))return;
    if(pt.bolt){
      ctx.strokeStyle='rgba(255,246,150,'+clamp(pt.t*5,0,1)+')'; ctx.lineWidth=4;
      ctx.beginPath(); ctx.moveTo(pt.bolt.x+rnd(-8,8),pt.bolt.y-150);
      ctx.lineTo(pt.bolt.x+rnd(-16,16),pt.bolt.y-70); ctx.lineTo(pt.bolt.x,pt.bolt.y-16); ctx.stroke();
    } else if(pt.beam){
      ctx.strokeStyle='rgba(126,200,227,'+clamp(pt.t*5,0,0.95)+')'; ctx.lineWidth=9;
      ctx.beginPath(); ctx.moveTo(pt.beam.x,pt.beam.y);
      ctx.lineTo(pt.beam.x+Math.cos(pt.beam.ang)*pt.beam.len,pt.beam.y+Math.sin(pt.beam.ang)*pt.beam.len); ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,'+clamp(pt.t*5,0,0.9)+')'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.moveTo(pt.beam.x,pt.beam.y);
      ctx.lineTo(pt.beam.x+Math.cos(pt.beam.ang)*pt.beam.len,pt.beam.y+Math.sin(pt.beam.ang)*pt.beam.len); ctx.stroke();
    } else if(pt.arc){
      ctx.strokeStyle='rgba(255,210,62,'+clamp(pt.t*4,0,0.9)+')'; ctx.lineWidth=10;
      ctx.beginPath(); ctx.arc(pt.x,pt.y-10,pt.arc.r*0.72,pt.arc.ang-1.25,pt.arc.ang+1.25); ctx.stroke();
    } else if(pt.vatra){
      var vi=img('assets/surviving/fx_vatra.png'), vf=clamp(Math.floor((1-pt.t/pt.t0)*6),0,5), vs=pt.vatra*(0.6+0.6*(1-pt.t/pt.t0));
      if(vi.complete&&vi.naturalWidth){ ctx.imageSmoothingEnabled=false; ctx.drawImage(vi,vf*32,0,32,32,pt.x-vs/2,pt.y-vs/2,vs,vs); }
    } else if(pt.ghost){
      ctx.globalAlpha=clamp(pt.t*2.4,0,0.5);
      drawIvek(pt.x,pt.y+26,pt.face,false,false,0,8);
      ctx.globalAlpha=1;
    } else if(pt.impact){ var ip=1-pt.t/(pt.t0||0.2);
      ctx.save(); ctx.translate(pt.x,pt.y); ctx.globalAlpha=clamp(pt.t*5,0,1);
      ctx.strokeStyle=pt.color; ctx.lineWidth=2;
      for(var ii=0;ii<8;ii++){ var ia=ii*0.785+ip*0.6, ir=pt.r*(0.35+ip*0.9);
        ctx.beginPath(); ctx.moveTo(Math.cos(ia)*ir*0.35,Math.sin(ia)*ir*0.35);
        ctx.lineTo(Math.cos(ia)*ir,Math.sin(ia)*ir); ctx.stroke(); }
      ctx.strokeStyle=pt.color; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(0,0,pt.r*(0.3+ip*0.85),0,6.29); ctx.stroke();
      ctx.restore(); ctx.globalAlpha=1;
    } else if(pt.line){
      ctx.globalAlpha=clamp(pt.t*4,0,1); ctx.strokeStyle=pt.color; ctx.lineWidth=pt.r;
      ctx.beginPath(); ctx.moveTo(pt.x,pt.y); ctx.lineTo(pt.x-pt.vx*0.035,pt.y-pt.vy*0.035); ctx.stroke();
      ctx.globalAlpha=1;
    } else if(pt.shape==='bolt'){
      ctx.save(); ctx.translate(pt.x,pt.y); ctx.rotate(pt.rot||0);
      ctx.globalAlpha=clamp(pt.t*2.6,0,1); ctx.lineJoin='round'; ctx.lineCap='round';
      ctx.strokeStyle='#b45eff'; ctx.lineWidth=3.4;
      ctx.beginPath(); ctx.moveTo(-pt.r*3.4,-pt.r*1.2); ctx.lineTo(-pt.r*1.6,pt.r*0.8);
      ctx.lineTo(-pt.r*2.2,pt.r*0.9); ctx.lineTo(0,-pt.r*0.5); ctx.stroke();
      ctx.strokeStyle=pt.color; ctx.lineWidth=1.8;
      ctx.beginPath(); ctx.moveTo(-pt.r*3.4,-pt.r*1.2); ctx.lineTo(-pt.r*1.6,pt.r*0.8);
      ctx.lineTo(-pt.r*2.2,pt.r*0.9); ctx.lineTo(0,-pt.r*0.5); ctx.stroke();
      ctx.restore(); ctx.globalAlpha=1;
    } else if(pt.shape==='star'){
      ctx.save(); ctx.translate(pt.x,pt.y); ctx.rotate((pt.rot||0)+VT*6);
      ctx.globalAlpha=clamp(pt.t*2.4,0,1); ctx.strokeStyle=pt.color; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(-pt.r*1.7,0); ctx.lineTo(pt.r*1.7,0);
      ctx.moveTo(0,-pt.r*1.7); ctx.lineTo(0,pt.r*1.7); ctx.stroke();
      ctx.restore(); ctx.globalAlpha=1;
    } else if(pt.shape==='ring'){
      ctx.globalAlpha=clamp(pt.t*2.4,0,1); ctx.strokeStyle=pt.color; ctx.lineWidth=Math.max(1.4,pt.r*0.42);
      ctx.beginPath(); ctx.arc(pt.x,pt.y,pt.r*(1.15-pt.t*0.9),0,6.29); ctx.stroke(); ctx.globalAlpha=1;
    } else if(pt.shape==='drop'){
      ctx.save(); ctx.translate(pt.x,pt.y); ctx.rotate(pt.vy<-20?Math.PI:0);
      ctx.globalAlpha=clamp(pt.t*2.6,0,1); ctx.fillStyle=pt.color; ctx.beginPath();
      ctx.moveTo(0,-pt.r*1.9); ctx.quadraticCurveTo(pt.r*1.05,-pt.r*0.2,pt.r*0.8,pt.r*0.75);
      ctx.quadraticCurveTo(0,pt.r*1.35,-pt.r*0.8,pt.r*0.75);
      ctx.quadraticCurveTo(-pt.r*1.05,-pt.r*0.2,0,-pt.r*1.9); ctx.fill(); ctx.restore(); ctx.globalAlpha=1;
    } else if(pt.shape==='shard'){
      ctx.save(); ctx.translate(pt.x,pt.y); ctx.rotate(pt.rot||0);
      ctx.globalAlpha=clamp(pt.t*2.6,0,1); ctx.fillStyle=pt.color; ctx.beginPath();
      ctx.moveTo(pt.r*1.9,0); ctx.lineTo(-pt.r*1.1,-pt.r*0.75); ctx.lineTo(-pt.r*0.4,0);
      ctx.lineTo(-pt.r*1.1,pt.r*0.75); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.globalAlpha=1;
    } else if(pt.shape==='leaf'){
      ctx.save(); ctx.translate(pt.x,pt.y); ctx.rotate((pt.rot||0)+Math.sin(VT*9+pt.x)*0.6);
      ctx.globalAlpha=clamp(pt.t*2.6,0,1); ctx.fillStyle=pt.color; ctx.beginPath();
      ctx.ellipse(0,0,pt.r*1.7,pt.r*0.62,0,0,6.29); ctx.fill(); ctx.restore(); ctx.globalAlpha=1;
    } else if(pt.square){
      ctx.save(); ctx.translate(pt.x,pt.y); ctx.rotate(pt.rot||0);
      ctx.globalAlpha=clamp(pt.t*2.2,0,1); ctx.fillStyle=pt.color;
      ctx.fillRect(-pt.r,-pt.r*0.7,pt.r*2,pt.r*1.4); ctx.restore(); ctx.globalAlpha=1;
    } else {
      ctx.globalAlpha=clamp(pt.t*2.2,0,1); ctx.fillStyle=pt.color;
      ctx.beginPath(); ctx.arc(pt.x,pt.y,pt.r,0,6.29); ctx.fill(); ctx.globalAlpha=1;
    }
  });
  drawVfxLayer(VFX_LAYER.FOREGROUND,inView);
  /* boss arena dim */
  if(S.boss&&S.boss.final){ ctx.fillStyle='rgba(24,4,20,'+(0.14+0.05*Math.sin(VT*3))+')';
    ctx.fillRect(camX-40,camY-40,W/scale+80,H/scale+80); }
  /* damage brojevi */
  ctx.textAlign='center';
  S.nums.forEach(function(n){ if(!inView(n.x,n.y))return;
    ctx.globalAlpha=clamp(n.t*1.8,0,1);
    var pop=n.cry?(REDUCED?1:(0.85+0.2*easeOutBack((n.age||0)/0.18)))
      :(REDUCED?1:(0.55+0.65*easeOutBack((n.age||0)/0.22)));
    ctx.font=(n.cry?'italic ':'')+'900 '+Math.round((n.cry?(n.crySize||19):(n.big?27:19))*pop)+'px sans-serif';
    if(n.cry){ ctx.save(); ctx.translate(n.x,n.y); ctx.rotate(n.rot||0);
      ctx.strokeStyle='rgba(10,0,20,0.92)'; ctx.lineWidth=4; ctx.strokeText(n.txt,0,0);
      ctx.fillStyle='#fff6d8'; ctx.fillText(n.txt,0,0);
      ctx.restore(); ctx.globalAlpha=1; return; }
    ctx.strokeStyle='rgba(0,0,0,0.75)'; ctx.lineWidth=4;
    ctx.strokeText(n.txt,n.x,n.y); ctx.fillStyle=n.color; ctx.fillText(n.txt,n.x,n.y);
    ctx.globalAlpha=1;
  });
  ctx.restore();
  /* strelice na rubu ekrana za stage iteme i posebne škrinje */
  var targets=S.stageItems.map(function(si){ return {x:si.x,y:si.y,icon:PASSIVES[si.id].icon}; })
    .concat(S.chests.filter(function(c){ return c.kind==='purple'||c.kind==='bosschest'; })
      .map(function(c){ return {x:c.x,y:c.y,icon:'assets/sprites/v34/chest_gold.png'}; }));
  targets.forEach(function(tg){
    var sx=(tg.x-camX)*scale, sy=(tg.y-camY)*scale;
    if(sx>40&&sx<W-40&&sy>40&&sy<H-40)return;
    var dpr2=cv.width/Math.max(1,window.innerWidth);
    var ex=clamp(sx,44*dpr2,W-44*dpr2), ey=clamp(sy,124*dpr2,H-118*dpr2);
    var ang=Math.atan2(sy-H/2,sx-W/2);
    ctx.save(); ctx.translate(ex,ey);
    ctx.fillStyle='rgba(0,0,0,0.62)'; ctx.beginPath(); ctx.arc(0,0,26,0,6.29); ctx.fill();
    ctx.strokeStyle='#ffe97a'; ctx.lineWidth=2; ctx.stroke();
    var im2=img(tg.icon);
    if(im2.complete&&im2.naturalWidth){ ctx.imageSmoothingEnabled=false; ctx.drawImage(im2,-15,-15,30,30); }
    ctx.rotate(ang); ctx.fillStyle='#ffe97a';
    ctx.beginPath(); ctx.moveTo(34,0); ctx.lineTo(22,-8); ctx.lineTo(22,8); ctx.closePath(); ctx.fill();
    ctx.restore();
  });
  if(S.eclipseT>0){ ctx.fillStyle='rgba(18,6,34,'+(0.30+0.06*Math.sin(VT*3))+')'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#0d0a18'; ctx.beginPath(); ctx.arc(W/2,64,30,0,6.29); ctx.fill();
    ctx.strokeStyle='rgba(255,220,140,0.9)'; ctx.lineWidth=3; ctx.stroke();
    ctx.fillStyle='#ffe9b8'; ctx.font='900 15px sans-serif'; ctx.textAlign='center';
    ctx.fillText('🌑 POMRČINA '+Math.ceil(S.eclipseT)+'s',W/2,112); }
  if(S.frozenT>0){ ctx.fillStyle='rgba(140,210,255,0.13)'; ctx.fillRect(0,0,W,H); }
  if(S.flashA>0){ ctx.globalAlpha=clamp(S.flashA,0,0.4); ctx.fillStyle=S.flashColor||'#fff';
    ctx.fillRect(0,0,W,H); ctx.globalAlpha=1; }
  if(S.bossIntroT>0){ var lb=H*0.085*Math.sin(clamp(1-S.bossIntroT/1.6,0,1)*Math.PI);
    ctx.fillStyle='rgba(0,0,0,0.92)'; ctx.fillRect(0,0,W,lb); ctx.fillRect(0,H-lb,W,lb); } /* letterbox */
  var vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.42,W/2,H/2,Math.max(W,H)*0.78);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(4,2,8,0.52)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
  if(S.p.hp<S.p.maxhp*0.3&&!S.over){ var hb=REDUCED?0.5:Math.pow(Math.max(0,Math.sin(VT*5.2)),3)
      +0.55*Math.pow(Math.max(0,Math.sin(VT*5.2+0.55)),6); /* heartbeat double-beat */
    var lp=0.13+0.20*hb;
    var lg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.36,W/2,H/2,Math.max(W,H)*0.72);
    lg.addColorStop(0,'rgba(200,20,30,0)'); lg.addColorStop(1,'rgba(200,20,30,'+lp+')');
    ctx.fillStyle=lg; ctx.fillRect(0,0,W,H); }
  drawMinimap(W,H);
  updateHud();
}
var hudEls={};
function hudEl(id){ var e=hudEls[id]; if(!e||!e.isConnected)e=hudEls[id]=$(id); return e; }
function hudTxt(id,v){ var e=hudEl(id); if(e&&e._hv!==v){ e._hv=v; e.textContent=v; } }
function hudW(id,pct){ var e=hudEl(id),v=Math.round(pct*2)/2; if(e&&e._hw!==v){ e._hw=v; e.style.width=v+'%'; } }
function updateHud(){
  if(!S)return;
  /* cached elements + write only on change: ~20 DOM writes per frame
     over a full-screen canvas was a real phone cost */
  hudW('survXp',100*S.xp/S.xpNext);
  var xpEl=hudEl('survXp');
  if(xpEl){ var xf=S.xpPulse>0?'brightness('+(1+S.xpPulse*1.1).toFixed(2)+')':'';
    if(xpEl._hf!==xf){ xpEl._hf=xf; xpEl.style.filter=xf; }
    var xt=S.xpPulse>0&&!REDUCED?'scaleY('+(1+S.xpPulse*0.55).toFixed(2)+')':'';
    if(xpEl.parentNode&&xpEl.parentNode._ht!==xt){ xpEl.parentNode._ht=xt; xpEl.parentNode.style.transform=xt; } }
  hudW('survHp',100*clamp(S.p.hp/S.p.maxhp,0,1));
  hudTxt('survHpTxt','❤ '+Math.ceil(S.p.hp)+'/'+S.p.maxhp);
  hudTxt('survLvl','Lv '+S.level+((S.level===20||S.level===40)?' ⚡+100% XP':''));
  hudTxt('survTimer','⬇'+S.floor+' · '+fmtTime(S.floorTime));
  hudTxt('survWave','🌊 WAVE '+(S.wave||1)+'/50'+(S.endless?' ♾':' · '+Math.max(0,Math.ceil(waveDur()-(S.floorTime%waveDur())))+'s'+((S.wave||1)>=40?' · ☠ BOSS za '+fmtTime(Math.max(0,S.finalT-S.floorTime)):'')));
  var bn=hudEl('survBanner');
  if(bn){ if(S.bannerT>0){ if(bn.style.display!=='block')bn.style.display='block'; hudTxt('survBanner',S.banner);
      if(S.bannerPop){ S.bannerPop=0; bn.classList.remove('pop'); void bn.offsetWidth; bn.classList.add('pop'); } }
    else if(bn.style.display!=='none'){ bn.style.display='none'; bn.classList.remove('pop'); } }
  hudTxt('survPhase','FLOOR '+S.floor+' · '+curMap().name+' · '+curDiff().name+' · '+(S.endless?'♾ ':'')+phaseName(S.floorTime));
  hudTxt('survKills','💀 '+S.kills);
  hudTxt('survCoins','🪙 '+Math.floor(S.coins));
  hudTxt('survStreak',S.streak>=8?'🔥 STREAK x'+S.streak:'');
  hudTxt('survToast',S.toastT>0?S.toast:'');
  var dash=hudEl('survDash');
  if(dash){ hudTxt('survDash',S.p.dashCd>0?'DASH '+S.p.dashCd.toFixed(1):'DASH');
    var dop=S.p.dashCd>0?0.55:1; if(dash._ho!==dop){ dash._ho=dop; dash.style.opacity=dop; } }
  var petEl=hudEl('survPet');
  if(petEl){ if(S.pet){ if(petEl.style.display!=='flex')petEl.style.display='flex';
      var pd=PETS[S.pet.id],pimg=hudEl('survPetImg');
      if(pimg&&pimg.getAttribute('src')!==pd.spr)pimg.setAttribute('src',pd.spr);
      hudTxt('survPetTxt',pd.name+' Lv'+S.pet.lv+(S.synergy?' ⭐':'')+(S.pet.stunT>0?' 💫':''));
      hudW('survPetCd',100*(1-clamp(S.pet.cd/Math.max(0.1,pd.cd),0,1)));
    } else if(petEl.style.display!=='none')petEl.style.display='none'; }
  var bossEl=hudEl('survBoss');
  if(bossEl){ if(S.boss){ if(bossEl.style.display!=='block')bossEl.style.display='block';
      hudTxt('survBossName','☠ '+S.boss.name+(S.boss.final?' · FAZA '+(S.boss.phase||1)+'/3':'')+' ☠');
      hudW('survBossHp',100*clamp(S.boss.hp/S.boss.maxhp,0,1));
    } else if(bossEl.style.display!=='none')bossEl.style.display='none'; }
}
function advanceVisual(dt){
  /* samo vizualno (VFX/cestice/brojevi/tijela) — gameplay stoji u pauzi */
  if(!S)return;
  updateVfx(dt);
  S.parts.forEach(function(pt){ pt.t-=dt; pt.x+=(pt.vx||0)*dt; pt.y+=(pt.vy||0)*dt; });
  S.parts=S.parts.filter(function(pt){ return pt.t>0; });
  S.nums.forEach(function(n){ n.t-=dt; n.age=(n.age||0)+dt; n.y-=40*dt; });
  S.nums=S.nums.filter(function(n){ return n.t>0; });
  S.tijela.forEach(function(b){ b.t+=dt; }); S.tijela=S.tijela.filter(function(b){ return b.t<2.8; });
  if(S.corpses){ S.corpses.forEach(function(c){ c.t+=dt; }); S.corpses=S.corpses.filter(function(c){ return c.t<1.6; }); }
}
var loopErrs=0;
function loop(t){
  if(!openFlag)return;
  raf=requestAnimationFrame(loop); /* queue first: one bad frame must never freeze the run */
  try{
    var rawDt=clamp((t-lastT)/1000,0,0.05); if(!isFinite(rawDt))rawDt=0.016; lastT=t;
    var dt=rawDt;
    if(S&&S.hitStop>0&&!S.paused){ S.hitStop-=dt; dt*=0.07; } /* hit-stop: gameplay, ne animacije */
    if(S&&S.paused){ VT+=rawDt*0.35; advanceVisual(rawDt*0.35); } /* suptilno iza panela */
    else if(S&&S.over){ VT+=rawDt; S.deathT=(S.deathT||0)+rawDt; advanceVisual(rawDt); }
    else VT+=rawDt;
    if(S&&!S.paused&&!S.over)update(dt);
    updateMusic();
    draw();
  }catch(e){ if(loopErrs++<3)console.error('surviving frame skipped',e); }
}

/* ---------- ulaz iz glavnog menija ---------- */
function init(){
  var btn=$('survivingBtn'); if(btn)btn.onclick=open;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init); else init();
return {open:open,close:close,_test:{
  getState:function(){ return S; }, newRun:newRun, gainXp:gainXp, update:update, draw:draw,
  spawnEnemy:spawnEnemy, renderBuild:renderBuild, damageEnemy:damageEnemy, applyUpgrade:applyUpgrade,
  upgradeOptions:upgradeOptions, WEAPONS:WEAPONS, PASSIVES:PASSIVES,
  setTime:function(t){ VT=t; S.floorTime=t; }, nextFloor:nextFloor,
  showVictory:showVictory, endRun:endRun, effTime:effTime, floorMults:floorMults,
  bossHp:bossHp, playerPowerScale:playerPowerScale, enemyArmor:enemyArmor, start:function(){ panel(''); S.paused=false; startLoop(); },
  dropGem:dropGem, openChestPanel:openChestPanel, spawnVfx:spawnVfx, updateVfx:updateVfx, contactPoint:contactPoint, projWallHit:projWallHit, wallImpact:wallImpact, vfxRng:vfxRng, nextVfxEvent:nextVfxEvent, sparks:sparks, VFX:VFX, vfxMeta:vfxMeta, VFX_LAYER:VFX_LAYER, drawVfxLayer:drawVfxLayer, partCap:partCap, showArcanaChoice:showArcanaChoice,
  showPowerUps:showPowerUps, showIntro:showIntro, vacuumGems:vacuumGems,
  eligibleEvolution:eligibleEvolution, xpForLevel:xpForLevel, growthMult:growthMult,
  EVOLUTIONS:EVOLUTIONS, ARCANAS:ARCANAS, POWERUPS:POWERUPS,
  getMeta:function(){ return meta; }, setMetaCoins:function(n){ meta.coins=n; saveMeta(); },
  hurtPlayer:hurtPlayer, killEnemy:killEnemy, sfx:sfx, burst:burst, showLevelUp:showLevelUp, offerWeight:offerWeight, openShop:openShop, questCheck:questCheck, questProgress:questProgress, REDUCED:REDUCED, CHARACTERS:CHARACTERS, MAPS:MAPS, DIFFS:DIFFS,
  ENEMY_TYPES:ENEMY_TYPES, PETS:PETS, weaponDpsAt:weaponDpsAt, totalDps:totalDps, buildSummaryHtml:buildSummaryHtml, nextEvoHtml:nextEvoHtml, runEvent:runEvent, CAPS:CAPS, buildGrid:buildGrid, gridQuery:gridQuery, getStats:function(){ return stats; }, FOOD_SPRITES:FOOD_SPRITES, BOSS_LIST:BOSS_LIST, TLO:TLO, audioState:function(){ return SURVZVUK._t.state(); }, toggleMute:toggleMute, desiredMusic:desiredMusic, updatePet:updatePet, petGainXp:petGainXp, showSelect:showSelect, diffScale:diffScale, heroFrame:heroFrame, animSheet:animSheet, WEAPON_VFX:WEAPON_VFX, STANDS:STANDS, WS_WEAPONS:WS_WEAPONS, curStand:curStand, updateStand:updateStand, getVT:function(){ return VT; }, MUTATORS:MUTATORS, ACHIEVEMENTS:ACHIEVEMENTS, synergyHint:synergyHint, checkAchievements:checkAchievements, runSeedCode:runSeedCode, nextGoal:nextGoal, SECRETS:SECRETS, showDex:showDex, spawnSecret:spawnSecret, AW:AW, AH:AH, buildLayout:buildLayout, fmtTime:fmtTime
}};
})();
