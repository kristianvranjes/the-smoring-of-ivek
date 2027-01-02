"use strict";
/* ============ THE DESCENT: novi game mode ============
   Town -> recruit -> prepare -> expedition (one-way!) -> boss -> rewards -> town.
   Archero borba: stojis = pucas (auto-aim na najblizeg), kreces se = izbjegavas.
   Darkest Dungeon stres + branching mapa, Vampire Survivors valovi, Limbus namjere.
   Meta save je odvojen (smoringDescentMetaV1), ekspedicija se NE sprema usred puta.
   Originalna igra i Christmas Update se ne diraju. */
var DESCENT = (function(){
var META_KEY = 'smoringDescentMetaV1';
function $(id){ return document.getElementById(id); }
function smToast(m){ try{ if(window.SMORING_CORE&&SMORING_CORE.toast)SMORING_CORE.toast(String(m),true); }catch(e){} } /* umjesto smToast(): blokiran u iframeu */
function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
function rnd(a,b){ return a + Math.random()*(b-a); }
function irnd(a,b){ return Math.floor(rnd(a,b+1)); }
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function dist(a,b){ var dx=a.x-b.x, dy=a.y-b.y; return Math.sqrt(dx*dx+dy*dy); }
var IMG_CACHE={};
function img(src){ if(!IMG_CACHE[src]){ var i=new Image(); i.src=src; IMG_CACHE[src]=i; } return IMG_CACHE[src]; }
/* ---------- mega pass: mastery, stats, accessibility ---------- */
function dOpts(){ return (window.SMORING_MASTERY&&SMORING_MASTERY.opts())||{assist:false,bigText:false,lessShake:false}; }
function dMastery(pts,charId,label){ try{ if(window.SMORING_MASTERY)SMORING_MASTERY.record('descent',pts,charId||null,label||null); }catch(e){} }
function dStat(fn){ try{ var s={}; try{ s=JSON.parse(localStorage.getItem('smoring-stats')||'{}')||{}; }catch(e){}
  if(!s.descentOld)s.descentOld={runs:0,wins:0,deaths:0,kills:0,bosses:0,events:0,risks:0,bestStreak:0};
  fn(s.descentOld,s); s.descentOld.updated=Date.now(); localStorage.setItem('smoring-stats',JSON.stringify(s)); }catch(e){} }
function dBanner(txt){ if(fight)fight.banner={txt:txt,t:1.6}; }
/* --- MEGA VISUAL OVERHAUL C: canvas animation helpers (anim-descent sheets) --- */
function dCalm(){ return dOpts().lessShake||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); }
function dFrame(src,fr,fw,fh,x,y,w,h){ var im=img(src); if(!im.width)return; ctx.imageSmoothingEnabled=false;
  ctx.drawImage(im,fr*fw,0,fw,fh,Math.round(x),Math.round(y),w,h); }
var STATUS_FR={burn:0,poison:1,charm:2,shield:3,stagger:4,freeze:5,slow:5};
function dStatus(kind,x,y,t){ var fr=STATUS_FR[kind]; if(fr===undefined)return;
  dFrame('assets/anim-descent/status.png',fr,16,16,x-9,y-9+(dCalm()?0:Math.round(Math.sin(t*6+x)*2)),18,18); }
function dIntent(e,x,y,t){ var fr=e.boss?3:(e.intent==='shooter'||e.intent==='sniper')?1:e.intent==='teleport'?2:0;
  var s=dCalm()?22:22+Math.round(Math.sin(t*10)*3);
  dFrame('assets/anim-descent/intent.png',fr,16,16,x-s/2,y-s/2,s,s); }
var townParts=[],townT=0;
function dEnv(parts,dt,W,H,rate){ if(dCalm())return; if(Math.random()<rate)parts.push({x:rnd(10,W-10),y:H-6,vx:rnd(-9,14),vy:rnd(-34,-18),t:rnd(2.2,4),r:rnd(1.6,3.4)});
  for(var i=parts.length-1;i>=0;i--){ var q=parts[i]; q.t-=dt; q.x+=q.vx*dt; q.y+=q.vy*dt; if(q.t<=0)parts.splice(i,1); } }
function dEnvDraw(parts){ ctx.save(); parts.forEach(function(q){ ctx.globalAlpha=clamp(q.t,0,.85);
  ctx.fillStyle='#ffe9a8'; ctx.fillRect(Math.round(q.x),Math.round(q.y),Math.round(q.r),Math.round(q.r)); }); ctx.restore(); }
var UPG_SYN={crit:['dmgUp','haste'],dmgUp:['crit','rakijaDmg'],haste:['multi','dmgUp'],multi:['haste','ricochet'],
 ricochet:['multi','bounce'],bounce:['ricochet','multi'],vamp:['heart','thorn'],heart:['vamp','shield'],
 shield:['heart','cigCalm'],rakijaDmg:['dmgUp','crit'],cigCalm:['shield','luck'],luck:['goldRush','magnet'],
 goldRush:['luck','magnet'],magnet:['goldRush','luck'],thorn:['vamp','heart'],speed:['haste','shield'],
 boomKill:['multi','dmgUp'],smokeAura:['cigCalm','speed']};
function upgradeSynergy(u){ if(!run)return ''; var rel=(UPG_SYN[u.id]||[]).filter(function(id){ return run.upgrades[id]; });
  if(rel.length)return 'Sinergija: slaže se s onim što već imaš ('+rel.map(function(id){
    var f=UPGRADES.filter(function(x){ return x.id===id; })[0]; return f?f.name:id; }).join(', ')+').';
  if(run.upgrades[u.id])return 'Već imaš ovaj upgrade — drugi primjerak ga pojačava (stack).';
  return ''; }

/* ---------- roster: likovi, role, traiti ---------- */
var CHARS = {
  ivek:    {name:'IVEK JR.', role:'Damage', spr:'assets/sprites/v31/portrait_ivek.png', hp:100, dmg:12, spd:175, rate:2.6, trait:'Dimna aura oko njega', cost:0},
  pivek:   {name:'PIVEK', role:'Ranged', spr:'assets/sprites/v31/portrait_pivek.png', hp:85, dmg:15, spd:170, rate:2.0, trait:'Fanta splash', cost:60},
  mafija:  {name:'MAFIJA', role:'Specialist', spr:'assets/sprites/v31/portrait_mafija.png', hp:95, dmg:11, spd:180, rate:2.4, trait:'Lopta se odbija', cost:80},
  filip:   {name:'PASULJ FILIP', role:'Tank', spr:'assets/sprites/v31/portrait_filip.png', hp:150, dmg:10, spd:150, rate:2.0, trait:'Grah stit', cost:120},
  garfield:{name:'GARFICH MAČAK', role:'Damage', spr:'assets/sprites/v31/portrait_garfield.png', hp:90, dmg:16, spd:185, rate:2.2, trait:'Kandze crit', cost:100},
  bozicni: {name:'BOŽIĆNI IVEK', role:'Specialist', spr:'assets/christmas/bozicni/idle0.png', hp:95, dmg:13, spd:175, rate:2.5, trait:'Dim iz cigarete', cost:90},
  baba:    {name:'BABA MARA', role:'Support', spr:'assets/descent/baba.png', hp:80, dmg:8, spd:160, rate:2.0, trait:'Lijeci ekipu', cost:70},
  konobar: {name:'KONOBAR ŽELJKO', role:'Tank', spr:'assets/descent/konobar.png', hp:140, dmg:10, spd:155, rate:2.1, trait:'Baca krigle, slow', cost:70}
};
var BUILDINGS = {
  tavern:{name:'KAFANA (Tavern)', desc:'Recruit likove. Visa razina = jeftiniji recruit + manje stresa.', base:40},
  training:{name:'TRENING (Training)', desc:'+damage i +HP svim likovima po razini.', base:50},
  smith:{name:'KOVAČ (Blacksmith)', desc:'Oruzje/relikvije: +damage, crit i ricochet sansa.', base:55},
  market:{name:'TRŽNICA (Market)', desc:'Kupuj cigarete, rakiju i hranu prije ekspedicije.', base:35},
  infirmary:{name:'AMBULANTA (Infirmary)', desc:'Lijeci ozlijedene i skida stres.', base:45},
  board:{name:'OGLASNA PLOČA (Board)', desc:'Biraj ekspediciju i tezinu.', base:0},
  treasury:{name:'RIZNICA (Treasury)', desc:'+kapacitet resursa i +gold na kraju runa.', base:50},
  hall:{name:'OPĆINA (Town Hall)', desc:'Otkljucava zgrade i vise razine.', base:60},
  collection:{name:'ZBIRKA (Collection)', desc:'Otkriveni neprijatelji, bossovi, itemi, izazovi.', base:30},
  brewery:{name:'PIVOVARA (Brewery)', desc:'Proizvodi rakiju/gold pri povratku + malo kroz vrijeme.', base:45},
  farm:{name:'FARMA (Farm)', desc:'Proizvodi hranu pri povratku + malo kroz vrijeme.', base:40},
  watch:{name:'STRAŽARNICA (Watchtower)', desc:'Pokazuje vise detalja na mapi (elite/mystery nagrade).', base:40}
};
var EXPEDITIONS = [
  {id:'podrum', name:'PODRUM ISPOD KAFANE', diff:1, desc:'Stage 1-3, boss: KOTAO. Za pocetak.', mult:1},
  {id:'sava', name:'POTOPLJENA SAVA', diff:2, desc:'Vise elite soba, bolje nagrade. Boss: KAFANA KING.', mult:1.5, need:1},
  {id:'tama', name:'SRCE TAME', diff:3, desc:'Zadnji spust. Boss: GAZDA TAME. Trofej garantiran.', mult:2.2, need:2}
];
/* ---------- upgrade pool (choose 1 of 3) ---------- */
var UPGRADES = [
  {id:'smokeAura', icon:'i_smoke', name:'DIMNA AURA', rar:'common', desc:'Dim oko tebe steti neprijateljima blizu.'},
  {id:'fireTears', icon:'i_fire', name:'VATRENE SUZE', rar:'common', desc:'Suze pale (burn). S dimom = goruci oblak!'},
  {id:'iceTears', icon:'i_ice', name:'LEDENE SUZE', rar:'common', desc:'Suze usporavaju i ponekad zalede.'},
  {id:'crit', icon:'i_crit', name:'KRITIČNI UDAR', rar:'common', desc:'+15% crit sansa, crit = 2x damage.'},
  {id:'boomKill', icon:'i_boom', name:'LANČANA EKSPLOZIJA', rar:'rare', desc:'Ubijeni neprijatelji ponekad eksplodiraju.'},
  {id:'speed', icon:'i_speed', name:'BRZE NOGE', rar:'common', desc:'+12% brzina kretanja.'},
  {id:'heart', icon:'i_heart', name:'SRCE OD BUREKA', rar:'common', desc:'+25 max HP i heal 25.'},
  {id:'goldRush', icon:'i_gold', name:'ZLATNA GROZNICA', rar:'rare', desc:'+50% gold iz soba.'},
  {id:'ricochet', icon:'i_ricochet', name:'RICOCHET', rar:'rare', desc:'Suze se odbijaju na sljedecu metu.'},
  {id:'multi', icon:'i_multi', name:'DUPLE SUZE', rar:'epic', desc:'+1 projektil po pucnju.'},
  {id:'vamp', icon:'i_vamp', name:'VAMPIRSKI ZUB', rar:'rare', desc:'Killovi ponekad lijece 2 HP.'},
  {id:'shield', icon:'i_shield', name:'GRAH ŠTIT', rar:'rare', desc:'Stit blokira jedan udarac, puni se svaku sobu.'},
  {id:'rakijaDmg', icon:'i_rakija', name:'RAKIJA SNAGA', rar:'common', desc:'+25% damage, ali +stres kroz vrijeme.'},
  {id:'cigCalm', icon:'i_cig', name:'MIRNA CIGARA', rar:'common', desc:'Stres raste 50% sporije.'},
  {id:'magnet', icon:'i_magnet', name:'MAGNET ZA NOVCE', rar:'common', desc:'Pickupi lete prema tebi.'},
  {id:'thorn', icon:'i_thorn', name:'TRNJE', rar:'rare', desc:'Neprijatelji koji te dodirnu prime damage.'},
  {id:'haste', icon:'i_haste', name:'BRZE SUZE', rar:'common', desc:'+20% attack speed.'},
  {id:'luck', icon:'i_luck', name:'SRETNA DJETELINA', rar:'rare', desc:'Bolje nagrade i rijede upgradei.'},
  {id:'dmgUp', icon:'i_crit', name:'TEŠKE SUZE', rar:'common', desc:'+20% damage.'},
  {id:'bounce', icon:'i_ricochet', name:'ODBIJANJE OD ZIDA', rar:'epic', desc:'Suze se odbijaju od zidova jednom.'}
];
var ENEMY_TYPES = {
  drekavac:{spr:'assets/sprites/v31/e_drekavac.png', hp:26, dmg:8, spd:78, kind:'chase'},
  vukodlak:{spr:'assets/sprites/v31/e_vukodlak.png', hp:40, dmg:12, spd:88, kind:'charge'},
  krampus:{spr:'assets/sprites/v31/e_krampus.png', hp:55, dmg:14, spd:70, kind:'chase'},
  kuga:{spr:'assets/sprites/v31/e_kuga.png', hp:34, dmg:10, spd:62, kind:'shooter'},
  rusalka:{spr:'assets/sprites/v31/e_rusalka.png', hp:32, dmg:10, spd:74, kind:'shooter'},
  sob:{spr:'assets/christmas/enemies/e_sob.png', hp:36, dmg:12, spd:92, kind:'charge'},
  sjena:{spr:'assets/descent/e_sjena.png', hp:44, dmg:15, spd:96, kind:'teleport'},
  vinski:{spr:'assets/descent/e_vinski.png', hp:38, dmg:11, spd:66, kind:'shooter'},
  kostur:{spr:'assets/descent/e_kostur.png', hp:60, dmg:14, spd:72, kind:'charge'}
};
var STAGE_BOSSES = [
  {name:'KOTAO', spr:'assets/sprites/bosses/boss_kotao.png'},
  {name:'KAFANA KING', spr:'assets/sprites/bosses/boss_kafanaKing.png'},
  {name:'GAZDA TAME', spr:'assets/descent/boss_0.png', frames:['assets/descent/boss_0.png','assets/descent/boss_1.png','assets/descent/boss_2.png','assets/descent/boss_3.png']}
];
var EVENTS = [
  {id:'kafana', title:'NAPUŠTENA KAFANA', text:'Prazna kafana, topla pec, nesto se mice u podrumu.',
   choices:[{t:'Odmori se (-30 stres)', fx:function(r){r.stress=Math.max(0,r.stress-30);return 'Odmorio si se. Stres -30.';}},
            {t:'Pretrazi podrum (rizik)', fx:function(r){ if(Math.random()<0.55){r.gold+=45;return 'Nasao si 45 golda!';} r.hp-=18; return 'Zamka! -18 HP.'; }}]},
  {id:'stranger', title:'SUMNJIVI STRANAC', text:'"Imam nesto za tebe, prijatelju..."',
   choices:[{t:'Kupi za 30 golda', fx:function(r){ if(r.gold<30)return 'Nemas golda.'; r.gold-=30; r.cig+=2; r.alk+=1; return '+2 cigarete, +1 rakija.'; }},
            {t:'Ignoriraj ga', fx:function(r){ r.stress+=5; return 'Prati te pogledom. Stres +5.'; }}]},
  {id:'package', title:'MISTERIOZNI PAKET', text:'Paket bez adrese. Tika-taka? Mozda.',
   choices:[{t:'Otvori ga', fx:function(r){ var x=Math.random(); if(x<0.4){r.mat+=20;return '+20 materijala!';} if(x<0.75){r.hp=Math.min(r.maxhp,r.hp+30);return 'Hrana! +30 HP.';} r.hp-=22; return 'BOOM. -22 HP.'; }},
            {t:'Ostavi ga', fx:function(r){ return 'Pametno. Ili kukavicki.'; }}]},
  {id:'wounded', title:'RANJENI NEPRIJATELJ', text:'Drekavac stenje u kutu.',
   choices:[{t:'Pomogni mu (1 hrana)', fx:function(r){ if(r.food<1)return 'Nemas hrane.'; r.food--; r.gold+=35; r.stress=Math.max(0,r.stress-10); return 'Zahvalan je: +35 golda, stres -10.'; }},
            {t:'Dokrajci ga', fx:function(r){ r.gold+=15; r.stress+=12; return '+15 golda. Stres +12.'; }}]},
  {id:'gamble', title:'KOCKANJE', text:'Tri case, jedna kuglica. 25 golda ulog.',
   choices:[{t:'Igraj (25 golda)', fx:function(r){ if(r.gold<25)return 'Nemas golda.'; r.gold-=25; if(Math.random()<0.45){r.gold+=70;return 'POGODAK! +70 golda.';} return 'Promasaj.'; }},
            {t:'Ne hvala', fx:function(r){ return 'Kuca uvijek dobiva... ovaj put ne.'; }}]},
  {id:'shrine', title:'ČUDNO SVETIŠTE', text:'Oltar od bureka i svijeca.',
   choices:[{t:'Moli se (-20 stres, +luck)', fx:function(r){ r.stress=Math.max(0,r.stress-20); r.luck+=1; return 'Mir. Stres -20, luck +1.'; }},
            {t:'Ukradni zlato', fx:function(r){ r.gold+=50; r.stress+=20; return '+50 golda, ali stres +20.'; }}]},
  {id:'sacrifice', title:'ŽRTVA', text:'"Krv za snagu", pise na zidu.',
   choices:[{t:'-25 HP za upgrade', fx:function(r){ r.hp-=25; r.pendingUpgrade=true; return 'Snaga tece kroz tebe...'; }},
            {t:'Odbij', fx:function(r){ return 'Zid suti.'; }}]},
  {id:'trade', title:'TRGOVAC U TAMI', text:'"Materijal za hranu? Hrana za zlato?"',
   choices:[{t:'15 materijala -> 40 golda', fx:function(r){ if(r.mat<15)return 'Nemas materijala.'; r.mat-=15; r.gold+=40; return 'Dogovoreno.'; }},
            {t:'20 golda -> 3 hrane', fx:function(r){ if(r.gold<20)return 'Nemas golda.'; r.gold-=20; r.food+=3; return '+3 hrane.'; }}]},
  {id:'gingerbread', title:'SELO OD MEDENJAKA', text:'Sicisno selo od medenjaka! Kucice od keksa, staze od bombona, macici s bozicnim kapicama.',
   choices:[{t:'Pojedi kucicu (+HP, -stres)', fx:function(r){ r.hp=Math.min(r.maxhp,r.hp+35); r.stress=Math.max(0,r.stress-25); return 'Slatko! +35 HP, stres -25.'; }},
            {t:'Uzmi bombone za put', fx:function(r){ r.cig+=1; r.food+=2; r.gold+=20; return '+2 hrane, +1 cigareta, +20 golda.'; }}]},
  {id:'goldenDoor', title:'ZLATNA VRATA', risk:'Rizik 50 %', text:'Vrata iza šanka, bez kvake. Iza njih zvecka — ili reži.',
   choices:[{t:'Provali ramenom (rizik)', risk:true, fx:function(r){ if(Math.random()<0.5){r.gold+=90;r.mat+=15;return 'Blago! +90 golda, +15 materijala.';} r.hp-=20;r.stress+=10; return 'Zamka! -20 HP, stres +10.'; }},
            {t:'Pokućaj pristojno (-15 stres)', fx:function(r){ r.stress=Math.max(0,r.stress-15); return 'Netko ti doda rakiju kroz prorez. Stres -15.'; }}]},
  {id:'chessGhost', title:'ŠAH S KOSTUROM', risk:'Ulog', text:'Kostur čeka potez već sto godina. Ulog je 35 golda.',
   choices:[{t:'Igraj za 35 golda (rizik)', risk:true, fx:function(r){ if(r.gold<35)return 'Nemas golda.'; r.gold-=35; if(Math.random()<0.5){r.gold+=120;r.luck+=1;return 'Šah-mat! +120 golda, luck +1.';} return 'Kostur pobjeđuje. Tišina.'; }},
            {t:'Odustani (+20 HP)', fx:function(r){ r.hp=Math.min(r.maxhp,r.hp+20); return 'Kostur kimne s poštovanjem. +20 HP.'; }}]},
  {id:'cursedTray', title:'PROKLETI PLADANJ', risk:'Cijena u krvi', text:'Na pladnju je sve što voliš. I jedna stvar koju ne prepoznaješ.',
   choices:[{t:'Uzmi sve (-18 HP, upgrade)', risk:true, fx:function(r){ r.hp-=18; r.pendingUpgrade=true; r.gold+=40; return 'Prokletstvo i snaga. -18 HP, +40 golda, upgrade dolazi.'; }},
            {t:'Uzmi samo kruh (+30 HP)', fx:function(r){ r.hp=Math.min(r.maxhp,r.hp+30); return 'Sigurno i toplo. +30 HP.'; }}]},
  {id:'quietChoir', title:'TIHI ZBOR IZ PODRUMA', risk:'Sigurno / cijena', text:'Ispod poda netko pjeva u četiri glasa. Pjesma zna tvoje ime.',
   choices:[{t:'Pjevaj s njima (-10 HP, -40 stres, +luck)', fx:function(r){ r.hp-=10; r.stress=Math.max(0,r.stress-40); r.luck+=1; return 'Glas ti puca, ali duša mirna. -40 stres, luck +1.'; }},
            {t:'Slušaj sa stepenica (+15 HP)', fx:function(r){ r.hp=Math.min(r.maxhp,r.hp+15); return 'Mirno. +15 HP.'; }}]}
];


/* ---------- MEGA merge: data tablice iz mega.js ---------- */
var M = (typeof MEGA!=='undefined') ? MEGA : null;
if(M){
  M.VARIANTS.forEach(function(v){ if(v.id==='ivek'||v.id==='christmas')return;
    CHARS['var_'+v.id]={name:v.name,role:'Variant',spr:v.spr,frames:v.frames,
      hp:100+v.hp,dmg:12+v.dmg,spd:175+v.spd,rate:2.6,trait:v.trait,cost:v.cost,trophy:v.trophy,variant:v.id}; });
  M.RECRUIT_NAMES.forEach(function(r,i){ CHARS[r[0]]={name:r[1],role:'Recruit',
    spr:'assets/mega/rec_'+r[0]+'.png',hp:95,dmg:11,spd:168,rate:2.2,
    trait:'Klasa/trait se generira u recruit poolu.',cost:70+i*4,recruit:true}; });
  for(var bk in M.BUILDINGS){ BUILDINGS[bk]=M.BUILDINGS[bk]; BUILDINGS[bk].mega=true; }
  EXPEDITIONS.length=0;
  M.REGIONS.forEach(function(r){ EXPEDITIONS.push({id:r.id,name:r.name,diff:r.diff,mult:r.mult,
    need:r.need,bg:r.bg,poolStart:r.poolStart,bossId:r.boss,miniId:r.mini,
    desc:'Regija: '+r.name+'. Boss: '+r.boss.replace(/([A-Z])/g,' $1')+'.'}); });
  M.WEAPON_UPGRADES.forEach(function(u,i){ UPGRADES.push({id:'wu_'+u,icon:['i_crit','i_haste','i_multi','i_boom','i_ricochet','i_fire','i_ice','i_magnet'][i%8],
    name:u.replace(/([A-Z])/g,' $1').toUpperCase(),rar:i%5===4?'epic':(i%3===2?'rare':'common'),
    desc:'Weapon upgrade: '+u+'.',weaponUp:u}); });
  for(var ek in M.ENEMIES) ENEMY_TYPES[ek]=M.ENEMIES[ek];
  M.EVENTS.forEach(function(ev){ EVENTS.push(megaEvent(ev)); });
}
function megaEvent(ev){
  function fx(kind,choice){ return function(r){
    if(kind==='risk') return choice? (Math.random()<0.55?(r.gold+=60,'Blago! +60 golda.'):(r.hp-=20,'Zamka! -20 HP.')) : 'Prosao si dalje.';
    if(kind==='trade') return choice? (r.gold>=30?(r.gold-=30,r.cig+=2,r.alk+=1,'Trgovina: +2 cig, +1 rakija.'):'Nemas golda.') : 'Nista.';
    if(kind==='help') return choice? (r.food>=1?(r.food--,r.gold+=40,r.stress=Math.max(0,r.stress-12),'Zahvalnost: +40 golda, stres -12.'):'Nemas hrane.') : (r.stress+=8,'Savjest grize. Stres +8.');
    if(kind==='gamble') return choice? (r.gold>=25?(r.gold-=25,Math.random()<0.45?(r.gold+=75,'POGODAK +75!'):'Promasaj.'):'Nemas golda.') : 'Pametno.';
    if(kind==='shrine') return choice? (r.stress=Math.max(0,r.stress-25),r.luck+=1,'Mir. Stres -25, luck +1.') : (r.gold+=55,r.stress+=22,'+55 golda, stres +22.');
    if(kind==='rest') return choice? (r.hp=Math.min(r.maxhp,r.hp+30),r.stress=Math.max(0,r.stress-20),'+30 HP, stres -20.') : 'Dalje.';
    if(kind==='collect') return choice? (r.mat+=25,r.food+=2,'+25 materijala, +2 hrane.') : 'Dalje.';
    if(kind==='dragon') return choice? (r.dragonEgg=(r.dragonEgg||0)+1,'🥚 Zmajevo jaje! Nosit ces ga u grad.') : 'Ostavio si jaje.';
    if(kind==='combat') return choice? (r.pendingCombat=true,'Pripremi se za borbu!') : (r.stress+=10,'Pobjegao si. Stres +10.');
    if(kind==='recruit') return choice? (r.gold>=40?(r.gold-=40,r.recruitToken=true,'Novi recruit ceka u gradu!'):'Nemas 40 golda.') : 'Dalje.';
    if(kind==='build') return choice? (r.mat>=15?(r.mat-=15,r.gold+=50,'Pomogao si gradnji: +50 golda.'):'Nemas materijala.') : 'Dalje.';
    return 'Nastavak.';
  };}
  return {id:ev.id,title:ev.name,text:'Dogadjaj: '+ev.name+'. Sto radis?',
    choices:[{t:'Prihvati / pokusaj',fx:fx(ev.kind,true)},{t:'Odbij / prodji',fx:fx(ev.kind,false)}]};
}

/* ---------- meta save (town, roster, unlocks) ---------- */
function defaultMeta(){
  var b={}; for(var k in BUILDINGS) b[k]= (k==='board'||k==='tavern')?1:0;
  return {gold:120, mat:40, food:6, trophies:0, buildings:b,
    owned:{ivek:true}, lineup:['ivek'], injured:{}, charUpg:{}, equip:{},
    costumes:{}, costumeOn:{}, gingerbread:false,
    cleared:0, runs:0, wins:0, kills:0, collection:{enemies:{},bosses:{},items:{}},
    challenges:{firstWin:false, elite5:false, noStress:false, rich:false},
    permadeath:false, lastProd:Date.now(),
    weapons:{}, weaponOn:null, relics:{}, consumables:{}, dragons:{}, dragonOn:null, eggs:0,
    recruitPool:[], recruitInfo:{}, achievements:{}, quests:{}, decorations:0,
    population:8, reputation:0, happiness:50, ngPlus:0, endlessBest:0, dailyDone:'',
    charXp:{}, charLevel:{}, friendships:0, retired:{}, audioOn:false, eliteRooms:0,
    secretFound:0, bossKills:0, weaponsOwned:0, seen:{}};
}
var meta = defaultMeta();
function saveMeta(){ try{ localStorage.setItem(META_KEY, JSON.stringify(meta)); }catch(e){} }
function loadMeta(){
  try{ var s=localStorage.getItem(META_KEY); if(s){ var m=JSON.parse(s); var d=defaultMeta();
    for(var k in d) if(m[k]===undefined) m[k]=d[k]; meta=m; } }catch(e){}
  /* proizvodnja: malo kroz vrijeme, capano, bez cekanja */
  var hrs=(Date.now()-(meta.lastProd||Date.now()))/3600000;
  if(hrs>0.05){ var cap=20+meta.buildings.treasury*20;
    if(meta.buildings.brewery>0) meta.gold=Math.min(meta.gold+cap, meta.gold+Math.floor(hrs*2*meta.buildings.brewery));
    if(meta.buildings.farm>0) meta.food=Math.min(meta.food+cap, meta.food+Math.floor(hrs*meta.buildings.farm));
    meta.lastProd=Date.now(); }
  saveMeta();
}
function buildingCost(k){ var lv=meta.buildings[k]; return {gold:Math.round(BUILDINGS[k].base*(lv+1)*1.4), mat:Math.round(10*(lv+1)*1.3)}; }
function upgradeBuilding(k){
  var lv=meta.buildings[k]; if(lv>=3) return 'Max razina.';
  if(k!=='hall' && lv>=meta.buildings.hall+1 && meta.buildings.hall<3 && lv>=1) return 'Prvo digni OPCINU (Town Hall).';
  var c=buildingCost(k);
  if(meta.gold<c.gold||meta.mat<c.mat) return 'Nemas resursa ('+c.gold+' gold, '+c.mat+' mat).';
  meta.gold-=c.gold; meta.mat-=c.mat; meta.buildings[k]++; saveMeta();
  return BUILDINGS[k].name+' -> razina '+meta.buildings[k]+'!';
}
function recruit(id){
  if(meta.owned[id]) return 'Vec je u ekipi.';
  var cost=recruitCost(id); if(CHARS[id].trophy){ if(meta.trophies<CHARS[id].cost)return 'Treba '+CHARS[id].cost+' trofeja.'; meta.trophies-=CHARS[id].cost; meta.owned[id]=true; saveMeta(); return CHARS[id].name+' otkljucan!'; }
  if(meta.gold<cost) return 'Nemas golda ('+cost+').';
  meta.gold-=cost; meta.owned[id]=true; saveMeta(); return CHARS[id].name+' se pridruzio!';
}
function charStats(id){
  var c=CHARS[id], up=meta.charUpg[id]||0, lv=meta.charLevel[id]||0;
  var hp=c.hp+up*12+lv*8+meta.buildings.training*6;
  var dmg=c.dmg*(1+up*0.12+lv*0.06+meta.buildings.training*0.05+meta.buildings.smith*0.06);
  var spd=c.spd, rate=c.rate*(1+up*0.04);
  var info=meta.recruitInfo[id];
  if(info&&M){ var cs=M.CLASS_STATS[info.cls]||[1,1,1,1];
    hp*=cs[0]; dmg*=cs[1]; spd*=cs[2]; rate*=cs[3]; }
  if(meta.buildings.stable) spd*=1+meta.buildings.stable*0.03;
  if(meta.buildings.trophyHall) dmg*=1+meta.trophies*0.01*meta.buildings.trophyHall;
  return {hp:hp,dmg:dmg,spd:spd,rate:rate};
}
function recruitCost(id){ var info=meta.recruitInfo[id];
  var base=info?info.cost:CHARS[id].cost;
  return Math.round(base*(1-0.15*((meta.buildings.tavern||1)-1)-0.05*(meta.buildings.recruitmentHall||0))); }
function genRecruitPool(force){
  if(!M) return meta.recruitPool;
  if(meta.recruitPool.length&&!force) return meta.recruitPool;
  var slots=3+(meta.buildings.recruitmentHall||0)*2, pool=[];
  var cand=M.RECRUIT_NAMES.map(function(r){return r[0];}).filter(function(id){return !meta.owned[id];});
  for(var i=0;i<Math.min(slots,cand.length);i++){
    var id=cand.splice(Math.floor(Math.random()*cand.length),1)[0];
    var rar=Math.random()<0.12?'epic':Math.random()<0.35?'rare':Math.random()<0.6?'uncommon':'common';
    var info={cls:pick(M.CLASSES),trait:pick(M.TRAITS)[0],ability:pick(M.ABILITIES).id,rarity:rar,
      cost:Math.round((60+Math.random()*70)*({common:1,uncommon:1.3,rare:1.8,epic:2.6}[rar]))};
    meta.recruitInfo[id]=info; pool.push(id);
  }
  meta.recruitPool=pool; saveMeta(); return pool;
}

/* ---------- UI kostur ---------- */
var root=null, cv=null, ctx=null, screen='town', run=null, raf=0, lastT=0;
var keys={}, joyVec=null;
var critters=[];
function el(html){ var d=document.createElement('div'); d.innerHTML=html; return d.firstChild; }
function ensureRoot(){
  if(root) return;
  var st=document.createElement('style');
  st.textContent='#descentRoot{position:fixed;inset:0;z-index:9999;background:#14101e;color:#f2e8d8;font-family:inherit;display:none;overflow:auto}'
    +'#descentRoot .wrap{max-width:920px;margin:0 auto;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 12px) calc(env(safe-area-inset-right,0px) + 10px) calc(env(safe-area-inset-bottom,0px) + 16px) calc(env(safe-area-inset-left,0px) + 10px)}'
    +'@media (max-width:640px){#descentRoot .card{width:44vw;box-sizing:border-box}#descentRoot button{min-height:42px}}'
    +'#descentRoot h2{margin:4px 0;color:#e8cf8a;letter-spacing:1px}'
    +'#descentRoot button{background:#2c2340;color:#f2e8d8;border:2px solid #6b5a8a;border-radius:10px;padding:8px 12px;margin:3px;cursor:pointer;font-weight:700}'
    +'#descentRoot button:hover{background:#3d2f58}#descentRoot button:disabled{opacity:.45;cursor:default}'
    +'#descentRoot button.gold{background:#8a6a1c;border-color:#e8cf8a}#descentRoot button.red{background:#7a1f24;border-color:#e88a8a}'
    +'#descentRoot .panel{background:#1e1830;border:2px solid #4a3d66;border-radius:14px;padding:12px;margin:8px 0}'
    +'#descentRoot .grid{display:flex;flex-wrap:wrap;gap:8px}'
    +'#descentRoot .card{background:#262040;border:2px solid #55487a;border-radius:12px;padding:10px;width:200px}'
    +'#descentRoot .card.sel{border-color:#e8cf8a;background:#332a52}'
    +'#descentRoot img.spr{image-rendering:pixelated}'
    +'#descentRoot canvas{display:block;margin:0 auto;background:#1a1428;border:2px solid #4a3d66;border-radius:12px;max-width:100%}'
    +'#descentRoot .bar{height:12px;background:#100c1c;border-radius:6px;overflow:hidden}#descentRoot .bar i{display:block;height:100%}'
    +'#descentRoot .small{font-size:13px;opacity:.9}'
    +'#descentRoot{background:radial-gradient(120% 90% at 50% 0%,#3a1020 0%,#1d0a12 55%,#12060c 100%)}'
    +'#descentRoot h2{color:#ffe97a;text-shadow:0 2px 14px rgba(212,175,55,.35)}'
    +'#descentRoot button{background:linear-gradient(180deg,#451c2a,#33141f);border-color:#8a6a2a;min-height:44px}'
    +'#descentRoot button:hover{background:linear-gradient(180deg,#5a2436,#451c2a)}'
    +'#descentRoot button.gold{background:linear-gradient(180deg,#ffe97a,#d4af37);color:#1a0b0b;border-color:#ffe97a}'
    +'#descentRoot button.red{background:linear-gradient(180deg,#8c1d2c,#5c0f1c);border-color:#d4af37}'
    +'#descentRoot .panel{background:linear-gradient(180deg,rgba(69,28,42,.92),rgba(29,10,18,.95));border-color:#8a6a2a;box-shadow:0 10px 30px rgba(0,0,0,.45)}'
    +'#descentRoot .card{background:linear-gradient(180deg,#3a1424,#241019);border-color:#8a6a2a}'
    +'#descentRoot .card.syn{border-color:#ffe97a;box-shadow:0 0 0 2px rgba(255,233,122,.35),0 8px 24px rgba(0,0,0,.5)}'
    +'#descentRoot .synHint{color:#ffe97a;font-size:13px;line-height:1.35}'
    +'#descentRoot .risk{display:inline-block;padding:2px 10px;border-radius:999px;border:1px solid #d4af37;color:#ffe97a;background:rgba(92,15,28,.75);font-size:12px;letter-spacing:.06em;margin:2px 0}'
    +'#descentRoot .hint1{border:1px dashed #d4af37;border-radius:12px;padding:10px 12px;color:#f0ddbb;background:rgba(58,16,32,.8)}'
    +'#descentRoot .recap{display:grid;gap:6px;text-align:left}'
    +'#descentRoot .recap b{color:#ffe97a}'
    +'#descentRoot.bigtext .wrap{font-size:118%;line-height:1.55}'
    +'#descentRoot button:focus-visible{outline:3px solid #ffe97a;outline-offset:2px}'
    +'@media (max-width:640px){#descentRoot .card{width:calc(50% - 8px)}#descentRoot button{min-height:46px}}';
  document.head.appendChild(st);
  root=el('<div id="descentRoot"><div class="wrap" id="descentWrap"></div></div>');
  document.body.appendChild(root);
  document.addEventListener('keydown',function(e){ keys[e.key.toLowerCase()]=true;
    if(screen==='combat'&&run){ if(e.key===' ')abilityDash(); if(e.key.toLowerCase()==='q')abilityBomb();
      if(e.key.toLowerCase()==='e')useCig(); if(e.key.toLowerCase()==='f')useAlk();
      if(e.key.toLowerCase()==='r')useAbility(0); if(e.key.toLowerCase()==='t')useConsumable(); }});
  document.addEventListener('keyup',function(e){ keys[e.key.toLowerCase()]=false; });
}
var ekran=''; function wrap(){ if(ekran!==screen){ ekran=screen; root.scrollTop=0; } return $('descentWrap'); } /* novi ekran krece od vrha */
function buildingSpr(k,lv){ return BUILDINGS[k]&&BUILDINGS[k].mega
  ? 'assets/mega/b_'+k+'_'+Math.max(1,lv)+'.png' : 'assets/descent/b_'+k+'_'+Math.max(1,lv)+'.png'; }
function resLine(){ return (window.SMORING_MASTERY?SMORING_MASTERY.line()+'<br>':'')+'🪙 '+meta.gold+' gold &nbsp; 🪵 '+meta.mat+' materijal &nbsp; 🍞 '+meta.food+' hrana &nbsp; 🏆 '+meta.trophies+' trofeja'; }
function open(){ ensureRoot(); loadMeta(); root.style.display='block'; root.classList.toggle('bigtext',!!dOpts().bigText); showTown(); }
function close(){ if(root) root.style.display='none'; cancelAnimationFrame(raf); screen='town'; }

/* ---------- TOWN ---------- */
function showTown(){
  screen='town'; cancelAnimationFrame(raf);
  var w=wrap(); w.innerHTML='';
  w.appendChild(el('<div><h2>🏘 THE DESCENT — TVOJ GRAD</h2><div>'+resLine()+'</div>'
    +'<div class="small">Loop: GRAD → RECRUIT → PRIPREMA → EKSPEDICIJA (one-way!) → BOSS → NAGRADE → GRAD. '
    +'U ekspediciji nema povratka ni savea usred puta.</div></div>'));
  var c=document.createElement('canvas'); c.width=720; c.height=300; w.appendChild(c);
  cv=c; ctx=stepCircles(c.getContext('2d'));
  if(!critters.length){ var kinds=['assets/sprites/v31/cat_ginger.png','assets/sprites/v31/cat_tux.png','assets/sprites/v31/sarko.png','assets/sprites/v31/koka.png'];
    for(var i=0;i<5;i++) critters.push({x:rnd(60,660),y:rnd(215,280),vx:rnd(-24,24),spr:img(kinds[i%kinds.length]),t:rnd(0,3)}); }
  var plots=Object.keys(BUILDINGS);
  var grid=el('<div class="grid"></div>');
  plots.forEach(function(k){
    var lv=meta.buildings[k];
    var card=el('<div class="card"><img class="spr" width="72" height="72" src="'+buildingSpr(k,lv)+'" '
      +'style="opacity:'+(lv?1:0.35)+'"><div><b>'+BUILDINGS[k].name+'</b> '+(lv?('Lv '+lv+'/3'):'(nije izgradjeno)')+'</div>'
      +'<div class="small">'+BUILDINGS[k].desc+'</div></div>');
    var b=document.createElement('button'); b.textContent=lv?'Otvori':'Izgradi';
    b.onclick=function(){ showBuilding(k); }; card.appendChild(b);
    if(lv<3){ var cst=buildingCost(k); var u=document.createElement('button');
      u.textContent='Upgrade ('+cst.gold+'g/'+cst.mat+'m)';
      u.onclick=function(){ smToast(upgradeBuilding(k)); showTown(); }; card.appendChild(u); }
    grid.appendChild(card);
  });
  w.appendChild(grid);
  var row=el('<div class="panel"></div>');
  var bb=document.createElement('button'); bb.className='gold'; bb.textContent='🗺 EKSPEDICIJE (Board)';
  bb.onclick=showBoard; row.appendChild(bb);
  var lb=document.createElement('button'); lb.textContent='👥 EKIPA / LINEUP'; lb.onclick=showLineup; row.appendChild(lb);
  var gb=document.createElement('button');
  gb.textContent=meta.gingerbread?'🍪 Selo od medenjaka: izgradjeno':'🍪 Izgradi selo od medenjaka (1 trofej)';
  gb.disabled=meta.gingerbread||meta.trophies<1;
  gb.onclick=function(){ meta.trophies--; meta.gingerbread=true; saveMeta(); showTown(); }; row.appendChild(gb);
  var pd=document.createElement('button'); pd.textContent='Permadeath: '+(meta.permadeath?'ON':'OFF');
  pd.onclick=function(){ meta.permadeath=!meta.permadeath; saveMeta(); showTown(); }; row.appendChild(pd);
  var ex=document.createElement('button'); ex.className='red'; ex.textContent='✕ Natrag u igru'; ex.onclick=close; row.appendChild(ex);
  w.appendChild(el('<div class="small">👥 Populacija '+meta.population+' &nbsp; ⭐ Reputacija '+meta.reputation
    +' &nbsp; 😊 Sreca '+meta.happiness+'% &nbsp; 🎄 Dekoracije '+meta.decorations
    +' &nbsp; NG+ '+meta.ngPlus+'</div>'));
  var mrow=el('<div class="panel"><b>MEGA:</b> </div>');
  [['🦸 Likovi / Skinovi',showVariants],['👥 Recruit pool',showRecruitPool],
   ['🗡 Oruzje / Relikvije / Potrosno',showArsenal],['🐉 Zmajevi',showDragons],
   ['🏘 NPC-i / Questovi',showNPCs],['🔨 Craft / Trgovina',showCraft],
   ['🏆 Achievementi / Zbirka',showAchievements],['♾ Modovi (Endless/Boss Rush/Daily)',showModes],
   [meta.audioOn?'🔊 Zvuk ON':'🔇 Zvuk OFF',function(){ meta.audioOn=!meta.audioOn; saveMeta(); if(meta.audioOn)playTone(660,0.15); showTown(); }]
  ].forEach(function(x){ var b=document.createElement('button'); b.textContent=x[0]; b.onclick=x[1]; mrow.appendChild(b); });
  w.appendChild(mrow);
  if(window.SMORING_MASTERY){ var ob=el('<div class="panel">'+SMORING_MASTERY.optsHtml()+'</div>'); w.appendChild(ob);
    SMORING_MASTERY.bindOpts(ob,function(){ root.classList.toggle('bigtext',!!dOpts().bigText); showTown(); }); }
  if(!meta.seen.town){ meta.seen.town=1; saveMeta();
    w.appendChild(el('<p class="hint1"><b>Prvi put u gradu?</b> Recruitaj ekipu, složi lineup, pa na Board po ekspediciju. U ekspediciji nema povratka — ali gold i materijal djelomično ostaju i kad padneš.</p>')); }
  w.appendChild(row);
  lastT=performance.now(); raf=requestAnimationFrame(townLoop);
}
function townLoop(t){
  if(screen!=='town') return;
  raf=requestAnimationFrame(townLoop); /* queue first: a bad frame must not freeze town */
  try{ townFrame(t); }catch(e){ if((townLoop.errs=(townLoop.errs||0)+1)<3)console.error('town frame skipped',e); }
}
function townFrame(t){
  var dt=Math.max(0,Math.min(0.05,(t-lastT)/1000)); lastT=t;
  townT+=dt; ctx.imageSmoothingEnabled=false;
  var bg=img('assets/descent/town.png'); ctx.drawImage(bg,0,-120,720,540);
  if(!dCalm()){ /* lamps flicker, flags wave, chimneys smoke */
    [54,346,638].forEach(function(lx,i){ dFrame('assets/anim-descent/lamp.png',Math.floor(townT*3+i)%2,16,32,lx,196,32,64); });
    [120,560].forEach(function(fx,i){ dFrame('assets/anim-descent/flag.png',Math.floor(townT*4+i)%3,24,24,fx,86,48,48); });
    [210,470].forEach(function(sx,i){ var ph=(townT*.32+i*.5)%1;
      ctx.save(); ctx.globalAlpha=.75*(1-ph); dFrame('assets/anim-descent/smoke.png',Math.min(2,Math.floor(ph*3)),24,24,sx+ph*22,128-ph*64,44,44); ctx.restore(); });
  }
  var plots=Object.keys(BUILDINGS);
  plots.forEach(function(k,i){ var lv=meta.buildings[k]; if(!lv)return;
    var x=30+(i%6)*112, y=150+Math.floor(i/6)*95;
    var bob=0; /* zgrade stoje na tlu */
    ctx.drawImage(img(buildingSpr(k,lv)),x,y+bob,84,84);
    if(!dCalm()&&lv>=2){ ctx.save(); ctx.globalAlpha=.16+.12*Math.sin(townT*5+i*2);
      ctx.fillStyle='#ffcf57'; ctx.fillRect(x+30,y+34+bob,24,18); ctx.restore(); } });
  if(meta.gingerbread){ ctx.drawImage(img('assets/descent/gingerbread.png'),596,196,96,84);
    ctx.drawImage(img('assets/descent/candy.png'),560,240,40,40); }
  /* zivotinjice s bozicnim kapicama lutaju gradom */
  critters.forEach(function(cr){ cr.t-=dt; if(cr.t<0){cr.t=rnd(1,3); cr.vx=rnd(-30,30);}
    cr.x+=cr.vx*dt; if(cr.x<30||cr.x>680) cr.vx*=-1;
    var cbob=dCalm()?0:Math.abs(Math.sin(townT*6+cr.x*.05))*-2;
    ctx.drawImage(cr.spr,cr.x,cr.y+cbob,36,39);
    ctx.drawImage(img('assets/descent/santa_hat.png'),cr.x+2,cr.y-14+cbob,32,24); });
  if(M){ if(!townLoop.npcs){ townLoop.npcs=M.NPCS.slice(0,8).map(function(n,i){
      return {x:60+i*80,y:262+(i%2)*22,vx:(i%2?18:-18),spr:img(n.spr)}; }); }
    townLoop.npcs.forEach(function(n){ n.x+=n.vx*dt; if(n.x<40||n.x>660)n.vx*=-1;
      var nbob=dCalm()?0:Math.abs(Math.sin(townT*5+n.x*.04))*-2;
      ctx.save(); if(n.vx<0){ ctx.translate(n.x+34,0); ctx.scale(-1,1); ctx.drawImage(n.spr,0,n.y+nbob,34,37); }
      else ctx.drawImage(n.spr,n.x,n.y+nbob,34,37); ctx.restore(); });
    for(var di=0;di<Math.min(10,meta.decorations);di++)
      ctx.drawImage(img('assets/descent/santa_hat.png'),50+di*68,132,30,22); }
  dEnv(townParts,dt,720,300,.35); dEnvDraw(townParts);
}

function backTownBtn(w){ var b=document.createElement('button'); b.textContent='← Grad'; b.onclick=showTown; w.appendChild(b); }
function showBuilding(k){
  screen='building'; cancelAnimationFrame(raf);
  var w=wrap(); w.innerHTML='<h2>'+BUILDINGS[k].name+' Lv '+meta.buildings[k]+'/3</h2><div>'+resLine()+'</div>';
  var p=el('<div class="panel"><div>'+BUILDINGS[k].desc+'</div></div>'); w.appendChild(p);
  function btn(txt,fn,dis){ var b=document.createElement('button'); b.textContent=txt; b.disabled=!!dis;
    b.onclick=function(){ var m=fn(); if(m)smToast(m); showBuilding(k); }; p.appendChild(b); }
  if(meta.buildings[k]<3){ var c=buildingCost(k);
    btn('Upgrade ('+c.gold+' gold, '+c.mat+' mat)',function(){ return upgradeBuilding(k); }); }
  if(k==='tavern'){ Object.keys(CHARS).forEach(function(id){ if(meta.owned[id])return;
      var cost=Math.round(CHARS[id].cost*(1-0.15*(meta.buildings.tavern-1)));
      btn('Recruit '+CHARS[id].name+' ('+CHARS[id].role+', '+cost+'g)',function(){ return recruit(id); }); });
    btn('Popij pice (-stres ekipi, 10g)',function(){ if(meta.gold<10)return 'Nemas golda.'; meta.gold-=10; saveMeta(); return 'Ekipa opustena.'; }); }
  if(k==='training'){ Object.keys(meta.owned).forEach(function(id){
      btn('Treniraj '+CHARS[id].name+' Lv '+(meta.charUpg[id]||0)+' (40g)',function(){
        if(meta.gold<40)return 'Nemas golda.'; meta.gold-=40; meta.charUpg[id]=(meta.charUpg[id]||0)+1; saveMeta();
        return CHARS[id].name+' jaci!'; }); }); }
  if(k==='smith'){ btn('Naostri oruzje (30 mat) -> trajni +damage',function(){
      if(meta.mat<30)return 'Nemas materijala.'; meta.mat-=30; meta.smithBonus=(meta.smithBonus||0)+1; saveMeta();
      return 'Oruzje ostrije (+'+meta.smithBonus+' stack).'; }); }
  if(k==='market'){ btn('Hrana x3 (15g)',function(){ if(meta.gold<15)return 'Nemas.'; meta.gold-=15; meta.food+=3; saveMeta(); return '+3 hrane.'; });
    btn('Materijal x20 (25g)',function(){ if(meta.gold<25)return 'Nemas.'; meta.gold-=25; meta.mat+=20; saveMeta(); return '+20 materijala.'; }); }
  if(k==='infirmary'){ Object.keys(meta.injured).forEach(function(id){ if(!meta.injured[id])return;
      btn('Izlijeci '+CHARS[id].name+' (20g)',function(){ if(meta.gold<20)return 'Nemas.'; meta.gold-=20; delete meta.injured[id]; saveMeta(); return 'Zdrav!'; }); });
    if(!Object.keys(meta.injured).length) p.appendChild(el('<div>Svi zdravi.</div>')); }
  if(k==='board'){ var b=document.createElement('button'); b.className='gold'; b.textContent='Biraj ekspediciju';
    b.onclick=showBoard; p.appendChild(b); }
  if(k==='collection'){ var col=meta.collection;
    p.appendChild(el('<div>Neprijatelji: '+Object.keys(col.enemies).length+' &nbsp; Bossovi: '+Object.keys(col.bosses).length
      +' &nbsp; Itemi/upgradei: '+Object.keys(col.items).length+'<br>Runovi: '+meta.runs+' &nbsp; Pobjede: '+meta.wins
      +' &nbsp; Killovi: '+meta.kills+'<br>Izazovi: '+Object.keys(meta.challenges).map(function(c){
        return c+(meta.challenges[c]?' ✓':' ✗'); }).join(', ')+'</div>')); }
  if(k==='brewery') btn('Skupi proizvodnju',function(){ var g=10*meta.buildings.brewery; meta.gold+=g; saveMeta(); return '+'+g+' golda.'; });
  if(k==='farm') btn('Skupi hranu',function(){ var f=2*meta.buildings.farm; meta.food+=f; saveMeta(); return '+'+f+' hrane.'; });
  if(k==='guild'||k==='expeditionHQ'){ var qb=document.createElement('button'); qb.textContent='Questovi / Modovi';
    qb.onclick=showModes; p.appendChild(qb); }
  if(k==='recruitmentHall'){ var rb=document.createElement('button'); rb.textContent='Recruit pool';
    rb.onclick=showRecruitPool; p.appendChild(rb); }
  if(k==='dragonSanctuary'){ var db=document.createElement('button'); db.textContent='🐉 Zmajevi';
    db.onclick=showDragons; p.appendChild(db); }
  if(k==='alchemist'||k==='weaponsWorkshop'){ var cb=document.createElement('button'); cb.textContent='🔨 Craft';
    cb.onclick=showCraft; p.appendChild(cb); }
  if(k==='cemetery') btn('Posjeti groblje (-stres ekipi, lore)',function(){
    meta.happiness=Math.min(100,meta.happiness+2); saveMeta();
    return 'Tisina. Ekipa se sjeca palih. Sreca +2.'; });
  if(k==='trophyHall') p.appendChild(el('<div>Trofeji: '+meta.trophies+' — svaki daje +1% damage po razini dvorane.</div>'));
  if(k==='storage') p.appendChild(el('<div>Kapacitet resursa povecan za '+(meta.buildings.storage*40)+'. </div>'));
  if(k==='stable') p.appendChild(el('<div>Ekipa je brza +'+(meta.buildings.stable*3)+'%.</div>'));
  backTownBtn(w);
}

/* ---------- MEGA ekrani ---------- */
function megaPanel(title){ screen='mega'; cancelAnimationFrame(raf);
  var w=wrap(); w.innerHTML='<h2>'+title+'</h2><div>'+resLine()+'</div>'; return w; }
function showVariants(){
  var w=megaPanel('🦸 IVEK VARIJANTE (20) — skinovi/playable u Descentu');
  var grid=el('<div class="grid"></div>');
  M.VARIANTS.forEach(function(v){ var id=v.id==='ivek'?'ivek':v.id==='christmas'?'bozicni':'var_'+v.id;
    var owned=meta.owned[id];
    var card=el('<div class="card'+(meta.lineup[0]===id?' sel':'')+'"><img class="spr" width="56" height="61" src="'+v.spr+'">'
      +'<div><b>'+v.name+'</b></div><div class="small">'+v.trait+'<br>HP '+(100+v.hp)+' DMG '+(12+v.dmg)+' SPD '+(175+v.spd)+'</div></div>');
    var b=document.createElement('button');
    b.textContent=owned?(meta.lineup[0]===id?'Lead ✓':'Postavi za lead'):'Otkljucaj ('+v.cost+(v.trophy?' trofeja':'g')+')';
    b.onclick=function(){ if(!owned){ smToast(recruit(id)); }
      else { meta.lineup=[id].concat(meta.lineup.filter(function(x){return x!==id;})).slice(0,3); saveMeta(); }
      showVariants(); };
    card.appendChild(b); grid.appendChild(card); });
  w.appendChild(grid); backTownBtn(w);
}
function showRecruitPool(){
  genRecruitPool(false);
  var w=megaPanel('👥 RECRUIT POOL — klasa + trait + ability + rarity');
  var grid=el('<div class="grid"></div>');
  meta.recruitPool.forEach(function(id){ var info=meta.recruitInfo[id]||{};
    var ab=M.ABILITIES.filter(function(a){return a.id===info.ability;})[0];
    var trait=M.TRAITS.filter(function(t){return t[0]===info.trait;})[0];
    var card=el('<div class="card" style="border-color:'+(M.RARITY_COLOR[info.rarity]||'#888')+'">'
      +'<img class="spr" width="56" height="61" src="'+CHARS[id].spr+'"><div><b>'+CHARS[id].name+'</b></div>'
      +'<div class="small">'+(info.rarity||'').toUpperCase()+' · '+info.cls+'<br>Trait: '+(trait?trait[1]+' ('+trait[2]+')':info.trait)
      +'<br>Ability: '+(ab?ab.name+' (CD '+ab.cd+'s)':'—')+'</div></div>');
    var b=document.createElement('button'); b.textContent='Recruit ('+recruitCost(id)+'g)';
    b.onclick=function(){ var m=recruit(id); smToast(m);
      if(meta.owned[id]){ meta.recruitPool=meta.recruitPool.filter(function(x){return x!==id;}); saveMeta(); }
      showRecruitPool(); };
    card.appendChild(b); grid.appendChild(card); });
  if(!meta.recruitPool.length) grid.appendChild(el('<div>Svi recruti su vec u ekipi!</div>'));
  w.appendChild(grid);
  var rf=document.createElement('button'); rf.textContent='🔄 Refresh pool (15g)';
  rf.onclick=function(){ if(meta.gold<15){smToast('Nemas golda.');return;} meta.gold-=15; genRecruitPool(true); showRecruitPool(); };
  w.appendChild(rf);
  var lb=document.createElement('button'); lb.textContent='👥 Lineup'; lb.onclick=showLineup; w.appendChild(lb);
  backTownBtn(w);
}
function showArsenal(){
  var w=megaPanel('🗡 ORUZJE (20) · RELIKVIJE (10) · POTROSNO (20)');
  w.appendChild(el('<div class="small">Oruzje se equippa leadu i mijenja pucanje. Relikvije su pasivne. '
    +'Potrosno se koristi u borbi (gumb 🎒) i gradu.</div>'));
  function section(title,items,ownedMap,onPick){
    w.appendChild(el('<h3>'+title+'</h3>')); var grid=el('<div class="grid"></div>');
    items.forEach(function(it){ var owned=ownedMap[it.id];
      var card=el('<div class="card"><img class="spr" width="48" height="48" src="'+it.spr+'">'
        +'<div><b>'+it.name+'</b></div><div class="small">'
        +(it.kind?it.kind+' · DMG x'+it.dmgMul+' · rate x'+it.rateMul+' · crit +'+Math.round(it.crit*100)+'%'
          :it.fx+(owned&&ownedMap===meta.consumables?' · imas '+owned:''))+'</div></div>');
      var b=document.createElement('button');
      b.textContent=ownedMap===meta.consumables?('Kupi ('+it.cost+'g)')
        :owned?(meta.weaponOn===it.id?'Equippano ✓':'Equip'):'Kupi ('+it.cost+'g)';
      b.onclick=function(){ onPick(it); showArsenal(); };
      card.appendChild(b); grid.appendChild(card); });
    w.appendChild(grid);
  }
  section('Oruzje',M.WEAPONS,meta.weapons,function(it){
    if(!meta.weapons[it.id]){ if(meta.gold<it.cost){smToast('Nemas golda.');return;}
      meta.gold-=it.cost; meta.weapons[it.id]=true; meta.weaponsOwned++; }
    meta.weaponOn=it.id; saveMeta(); });
  section('Relikvije',M.RELICS,meta.relics,function(it){
    if(!meta.relics[it.id]){ if(meta.gold<it.cost){smToast('Nemas golda.');return;}
      meta.gold-=it.cost; meta.relics[it.id]=true; saveMeta(); } });
  section('Potrosno',M.CONSUMABLES,meta.consumables,function(it){
    if(meta.gold<it.cost){smToast('Nemas golda.');return;}
    meta.gold-=it.cost; meta.consumables[it.id]=(meta.consumables[it.id]||0)+1; saveMeta(); });
  backTownBtn(w);
}
function showDragons(){
  var w=megaPanel('🐉 ZMAJEVI — jaja, hranjenje, evolucija');
  w.appendChild(el('<div>🥚 Jaja: '+meta.eggs+' &nbsp; Aktivni zmaj: '+(meta.dragonOn||'—')
    +'<div class="small">Jaja padaju s bossova i dragon-egg soba. Izlegni (50g), hrani hranom za level, '
    +'evoluira na Lv3/Lv6. Aktivni zmaj prati leadu u borbi i puca elementom.</div></div>'));
  var grid=el('<div class="grid"></div>');
  M.DRAGONS.forEach(function(d){ var st=meta.dragons[d.id];
    var card=el('<div class="card'+(meta.dragonOn===d.id?' sel':'')+'"><img class="spr" width="64" height="59" src="'+d.spr+'">'
      +'<div><b>'+d.name+'</b></div><div class="small">Element: '+d.element
      +(st?'<br>Lv '+st.level+' · XP '+st.xp+' · evolucija '+(st.level>=6?'III':st.level>=3?'II':'I'):'<br>🔒 Nije izlegnut')+'</div></div>');
    var b=document.createElement('button');
    b.textContent=!st?'Izlegni (1 jaje, 50g)':(meta.dragonOn===d.id?'Aktivan ✓':'Aktiviraj');
    b.onclick=function(){ if(!st){ if(meta.eggs<1||meta.gold<50){smToast('Treba 1 jaje i 50 golda.');return;}
        meta.eggs--; meta.gold-=50; meta.dragons[d.id]={level:1,xp:0}; meta.dragonOn=d.id; }
      else meta.dragonOn=d.id; saveMeta(); showDragons(); };
    card.appendChild(b);
    if(st){ var fb=document.createElement('button'); fb.textContent='🍞 Nahrani (1 hrana)';
      fb.onclick=function(){ if(meta.food<1){smToast('Nemas hrane.');return;} meta.food--;
        st.xp+=10; if(st.xp>=st.level*30){st.xp=0;st.level++;smToast(d.name+' je sada Lv '+st.level+'!');}
        saveMeta(); showDragons(); }; card.appendChild(fb); }
    grid.appendChild(card); });
  w.appendChild(grid); backTownBtn(w);
}
function showNPCs(){
  var w=megaPanel('🏘 NPC-i U GRADU (20) + QUESTOVI');
  var grid=el('<div class="grid"></div>');
  M.NPCS.forEach(function(n){ var card=el('<div class="card"><img class="spr" width="48" height="52" src="'+n.spr+'">'
    +'<div><b>'+n.name+'</b></div><div class="small">'+n.line+'</div></div>');
    var b=document.createElement('button'); b.textContent='Pričaj / quest';
    b.onclick=function(){ var q=meta.quests[n.id]||0;
      if(q===0){ meta.quests[n.id]=1; saveMeta(); smToast(n.name+': "Donesi mi pobjedu u ekspediciji pa cemo pricati o nagradi." (quest aktivan)'); }
      else if(q===1&&meta.wins>0){ meta.quests[n.id]=2; meta.gold+=40; meta.reputation+=1; saveMeta();
        smToast(n.name+': "Svaka cast!" +40 golda, reputacija +1.'); }
      else smToast(n.line); showNPCs(); };
    card.appendChild(b); grid.appendChild(card); });
  w.appendChild(grid); backTownBtn(w);
}
function showCraft(){
  var w=megaPanel('🔨 CRAFT / EKONOMIJA');
  var p=el('<div class="panel"></div>'); w.appendChild(p);
  function btn(txt,fn){ var b=document.createElement('button'); b.textContent=txt;
    b.onclick=function(){ var m=fn(); if(m)smToast(m); showCraft(); }; p.appendChild(b); }
  btn('Craft consumable (10 mat) -> random',function(){ if(meta.mat<10)return 'Nemas materijala.';
    meta.mat-=10; var c=pick(M.CONSUMABLES); meta.consumables[c.id]=(meta.consumables[c.id]||0)+1; saveMeta();
    return 'Napravio si: '+c.name; });
  btn('Craft oruzje (40 mat, 30g) -> random',function(){ if(meta.mat<40||meta.gold<30)return 'Treba 40 mat + 30g.';
    meta.mat-=40; meta.gold-=30; var wp=pick(M.WEAPONS);
    if(!meta.weapons[wp.id]){meta.weapons[wp.id]=true;meta.weaponsOwned++;}
    meta.weaponOn=wp.id; saveMeta(); return 'Napravio si: '+wp.name+' (equippano)'; });
  btn('Reroll recruit traita (20g)',function(){ if(meta.gold<20)return 'Nemas golda.'; meta.gold-=20;
    Object.keys(meta.recruitInfo).forEach(function(id){ meta.recruitInfo[id].trait=pick(M.TRAITS)[0]; });
    saveMeta(); return 'Traiti rerollani.'; });
  btn('Dismantle: 1 consumable -> 8 mat',function(){
    var ids=Object.keys(meta.consumables).filter(function(id){return meta.consumables[id]>0;});
    if(!ids.length)return 'Nemas consumables.'; meta.consumables[ids[0]]--; meta.mat+=8; saveMeta(); return '+8 materijala.'; });
  btn('Convert: 30 gold -> 15 mat',function(){ if(meta.gold<30)return 'Nemas golda.';
    meta.gold-=30; meta.mat+=15; saveMeta(); return 'Pretvoreno.'; });
  btn('Convert: 15 mat -> 30 gold',function(){ if(meta.mat<15)return 'Nemas materijala.';
    meta.mat-=15; meta.gold+=30; saveMeta(); return 'Pretvoreno.'; });
  btn('Prodaj trofej (1 trofej -> 150g)',function(){ if(meta.trophies<1)return 'Nemas trofeja.';
    meta.trophies--; meta.gold+=150; saveMeta(); return '+150 golda.'; });
  btn('Dekoracija grada (25g) +sreca',function(){ if(meta.gold<25)return 'Nemas golda.';
    meta.gold-=25; meta.decorations++; meta.happiness=Math.min(100,meta.happiness+3); saveMeta();
    return 'Grad je ljepsi. Sreca +3.'; });
  backTownBtn(w);
}
function checkAchievements(){
  if(!M)return [];
  var col=Object.keys(meta.collection.enemies).length+Object.keys(meta.collection.bosses).length
    +Object.keys(meta.collection.items).length;
  var cond={firstWin:meta.wins>=1,wins5:meta.wins>=5,kills100:meta.kills>=100,kills500:meta.kills>=500,
    boss10:meta.bossKills>=10,rich1000:meta.gold>=1000,
    townMax:Object.keys(BUILDINGS).every(function(k){return meta.buildings[k]>=3;}),
    roster10:Object.keys(meta.owned).length>=10,dragon1:Object.keys(meta.dragons).length>=1,
    dragonAll:Object.keys(meta.dragons).length>=8,collection50:col>=50,
    noStressRun:!!meta.challenges.noStress,elite20:meta.eliteRooms>=20,
    endless10:meta.endlessBest>=10,bossRush:!!meta.achievements.bossRush,
    dailyWin:meta.dailyDone===new Date().toDateString(),ngPlus:meta.ngPlus>=1,
    secretFound:meta.secretFound>=1,weaponMaster:meta.weaponsOwned>=10,completionist:col>=100};
  var fresh=[];
  M.ACHIEVEMENTS.forEach(function(a){ if(cond[a.id]&&!meta.achievements[a.id]){
    meta.achievements[a.id]=true; fresh.push(a.name); } });
  if(fresh.length) saveMeta();
  return fresh;
}
function showAchievements(){
  checkAchievements();
  var w=megaPanel('🏆 ACHIEVEMENTI + ENCYKLOPEDIJA');
  var col=meta.collection;
  w.appendChild(el('<div class="panel">Otkriveno: neprijatelji '+Object.keys(col.enemies).length
    +' · bossovi '+Object.keys(col.bosses).length+' · itemi '+Object.keys(col.items).length
    +'<br>Likovi: '+Object.keys(meta.owned).length+' · Oruzja: '+meta.weaponsOwned
    +' · Zmajevi: '+Object.keys(meta.dragons).length+'/8'
    +'<br>Completion: '+Math.min(100,Math.round((Object.keys(col.enemies).length
      +Object.keys(col.bosses).length+Object.keys(col.items).length)/2))+'%</div>'));
  var grid=el('<div class="grid"></div>');
  M.ACHIEVEMENTS.forEach(function(a){ grid.appendChild(el('<div class="card">'
    +(meta.achievements[a.id]?'🏆':'🔒')+' <b>'+a.name+'</b></div>')); });
  w.appendChild(grid);
  w.appendChild(el('<h3>Enciklopedija neprijatelja</h3><div class="small">'
    +Object.keys(col.enemies).join(', ')+'</div><h3>Bossovi</h3><div class="small">'
    +Object.keys(col.bosses).join(', ')+'</div>'));
  backTownBtn(w);
}
function showModes(){
  var w=megaPanel('♾ MODOVI — Endless / Boss Rush / Survival / Daily / NG+');
  var p=el('<div class="panel"><div class="small">Svi modovi koriste tvoju ekipu i oruzje. '
    +'Endless: stageovi bez kraja. Boss Rush: boss za bossom. MEGABONK: 20 minuta neprekidne horde, automatski napadi i level-up buildovi. '
    +'Daily: seed dana. NG+: teze ekspedicije, bolje nagrade (trenutno NG+'+meta.ngPlus+').</div></div>');
  w.appendChild(p);
  function modeBtn(txt,mode){ var b=document.createElement('button'); b.className='gold'; b.textContent=txt;
    b.onclick=function(){ startMode(mode); }; p.appendChild(b); }
  modeBtn('♾ ENDLESS','endless'); modeBtn('👹 BOSS RUSH','bossrush');
  modeBtn('💥 MEGABONK SURVIVAL — 20 MIN','survival'); modeBtn('📅 DAILY CHALLENGE','daily');
  var ng=document.createElement('button'); ng.textContent='🔁 New Game+ (treba 1 pobjeda)';
  ng.disabled=meta.wins<1;
  ng.onclick=function(){ meta.ngPlus++; saveMeta(); smToast('NG+'+meta.ngPlus+' aktivan: neprijatelji jaci, nagrade vece.'); showModes(); };
  p.appendChild(ng);
  backTownBtn(w);
}
function startMode(mode){
  var ex=EXPEDITIONS[Math.min(EXPEDITIONS.length-1,meta.cleared*4)];
  startExpedition(ex,{cig:2,alk:1});
  run.mode=mode;
  if(mode==='daily'){ var seed=new Date().toDateString();
    run.dailySeed=seed; run.gold+=30; }
  if(mode==='bossrush'){ run.stage=2; run.row=4; run.map=genStage(2);
    run.bossRushIdx=0; enterNode({type:'boss',row:4,col:0,done:true}); return; }
  if(mode==='survival'){ run.survivalT=0; run.survivalDuration=1200; run.survivalBossAt=300; run.survivalBossIndex=0; run.survivalSpawnT=0; run.survivalChestT=0; run.xp=0; run.level=1; run.xpNext=5; run.growth=1; run.survival=true; enterNode({type:'challenge',row:0,col:0,done:true}); return; }
  showMap();
}
/* procedural audio: kratki tonovi + loop akordi, mute po defaultu */
var audioCtx=null,audioTimer=0;
function playTone(freq,dur,type){
  if(!meta.audioOn)return;
  try{ audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    var o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type=type||'square'; o.frequency.value=freq;
    g.gain.setValueAtTime(0.05,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+(dur||0.12));
    o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime+(dur||0.12));
  }catch(e){}
}

function showLineup(){
  screen='lineup'; cancelAnimationFrame(raf);
  var w=wrap(); w.innerHTML='<h2>👥 EKIPA — lead + do 2 companion</h2>'
    +'<div class="small">Klik = dodaj/makni iz lineupa (prvi je lead kojeg kontroliras). '
    +'Bozicni kostim (kapica) se otkljucava trofejom i nosi se kozmeticki.</div>';
  var grid=el('<div class="grid"></div>');
  Object.keys(CHARS).forEach(function(id){
    var owned=meta.owned[id], inL=meta.lineup.indexOf(id)>=0, st=charStats(id);
    var card=el('<div class="card'+(inL?' sel':'')+'"><img class="spr" width="56" height="61" src="'+CHARS[id].spr+'">'
      +(meta.costumeOn[id]?'<img class="spr" width="40" height="30" src="assets/descent/santa_hat.png" style="margin-left:-48px;vertical-align:top">':'')
      +'<div><b>'+CHARS[id].name+'</b> ('+CHARS[id].role+')</div>'
      +'<div class="small">HP '+Math.round(st.hp)+' DMG '+st.dmg.toFixed(1)+' SPD '+st.spd+'<br>'+CHARS[id].trait
      +(meta.injured[id]?'<br>🤕 OZLIJEDJEN':'')+(owned?'':'<br>🔒 '+CHARS[id].cost+' gold u kafani')+'</div></div>');
    if(owned){ var b=document.createElement('button'); b.textContent=inL?'Makni':'U ekipu';
      b.onclick=function(){ var i=meta.lineup.indexOf(id);
        if(i>=0){ if(meta.lineup.length>1) meta.lineup.splice(i,1); }
        else if(meta.lineup.length<3) meta.lineup.push(id); else smToast('Max 3 u ekipi.');
        saveMeta(); showLineup(); }; card.appendChild(b);
      var cb=document.createElement('button');
      cb.textContent=meta.costumes[id]?(meta.costumeOn[id]?'Skini kapicu':'🎅 Stavi kapicu'):'🎅 Kostim (1 trofej)';
      cb.onclick=function(){ if(!meta.costumes[id]){ if(meta.trophies<1){smToast('Treba 1 trofej (boss kill).');return;}
          meta.trophies--; meta.costumes[id]=true; meta.costumeOn[id]=true; }
        else meta.costumeOn[id]=!meta.costumeOn[id]; saveMeta(); showLineup(); };
      card.appendChild(cb); }
    grid.appendChild(card);
  });
  w.appendChild(grid); backTownBtn(w);
}
function showBoard(){
  screen='board'; cancelAnimationFrame(raf);
  var w=wrap(); w.innerHTML='<h2>🗺 EKSPEDICIJE</h2><div>'+resLine()+'</div>'
    +'<div class="small">One-way: kad krenes, nema povratka ni savea. Pobjeda nad final bossom = povratak s nagradama. '
    +'Poraz = vracas se s 50% skupljenog golda/materijala, trofeji samo za boss kill.</div>';
  EXPEDITIONS.forEach(function(ex){
    var locked=ex.need&&meta.cleared<ex.need;
    var card=el('<div class="panel"><b>'+ex.name+'</b> — tezina '+ex.diff+'<div class="small">'+ex.desc
      +(locked?'<br>🔒 Pobijedi prethodnu ekspediciju.':'')+'</div></div>');
    var b=document.createElement('button'); b.className='gold'; b.textContent='Pripremi se →'; b.disabled=locked;
    b.onclick=function(){ showPrepare(ex); }; card.appendChild(b); w.appendChild(card);
  });
  backTownBtn(w);
}
var prep=null;
function showPrepare(ex){
  screen='prepare';
  prep={ex:ex,cig:2,alk:1};
  var w=wrap(); w.innerHTML='<h2>🎒 PRIPREMA — '+ex.name+'</h2><div>'+resLine()+'</div>'
    +'<div class="small">Ekipa: '+meta.lineup.map(function(id){return CHARS[id].name;}).join(' + ')
    +' &nbsp; Hrana za put: treba 2 (imas '+meta.food+'). Cigarete = heal/stres, rakija = damage buff.</div>';
  var p=el('<div class="panel"></div>'); w.appendChild(p);
  function render(){
    p.innerHTML='<div>🚬 Cigarete: '+prep.cig+' &nbsp; 🍶 Rakija: '+prep.alk+'</div>';
    [['+ Cigareta (8g)','cig',8],['+ Rakija (12g)','alk',12]].forEach(function(x){
      var b=document.createElement('button'); b.textContent=x[0];
      b.onclick=function(){ if(meta.gold<x[2]){smToast('Nemas golda.');return;} meta.gold-=x[2]; prep[x[1]]++; saveMeta(); showPrepareKeep(); };
      p.appendChild(b); });
    var s=document.createElement('button'); s.className='red'; s.textContent='⬇ KRENI U EKSPEDICIJU (one-way!)';
    s.onclick=function(){ if(meta.food<2){smToast('Treba 2 hrane. Kupi na trznici/farmi.');return;}
      meta.food-=2; saveMeta(); startExpedition(ex,prep); };
    p.appendChild(s);
  }
  function showPrepareKeep(){ var keep=prep; showPrepare(ex); prep=keep; }
  render();
  var lb=document.createElement('button'); lb.textContent='👥 Promijeni ekipu'; lb.onclick=showLineup; w.appendChild(lb);
  backTownBtn(w);
}

/* ---------- ekspedicija: branching mapa, 3 stagea ---------- */
function genStage(stage){
  var rows=5, nodes=[];
  for(var r=0;r<rows;r++){ var n=(r===rows-1)?1:irnd(2,3); var row=[];
    for(var i=0;i<n;i++){ var type='combat';
      if(r===rows-1) type=(stage===2?'boss':'boss');
      else if(r===0) type='combat';
      else { var x=Math.random();
        type=x<0.30?'combat':x<0.40?'elite':x<0.48?'event':x<0.56?'treasure':x<0.63?'shop'
          :x<0.70?'rest':x<0.76?'miniboss':x<0.81?'challenge':x<0.85?'gambling':x<0.89?'shrine'
          :x<0.92?'trap':x<0.95?'puzzle':x<0.97?'dragonEgg':x<0.99?'cursed':'mystery'; }
      row.push({type:type,row:r,col:i,done:false}); }
    nodes.push(row); }
  /* osiguraj barem jedan treasure/rest u stageu */
  if(!nodes.some(function(r){return r.some(function(n){return n.type==='treasure';});})) nodes[2][0].type='treasure';
  if(!nodes.some(function(r){return r.some(function(n){return n.type==='rest';});})) nodes[3][0].type='rest';
  return nodes;
}
function leadAbilities(){
  var out=[]; meta.lineup.forEach(function(id){ var info=meta.recruitInfo[id];
    if(info&&info.ability&&out.indexOf(info.ability)<0)out.push(info.ability); });
  if(!out.length)out=['cigBarrage','healingShout'];
  return out.slice(0,3);
}
function startExpedition(ex,supplies){
  meta.runs++; saveMeta(); dStat(function(d){ d.runs++; });
  var lead=meta.lineup[0], st=charStats(lead);
  run={ex:ex, stage:0, row:-1, node:null, map:genStage(0), time:0, rooms:0, kills:0, bosses:0,
    hp:st.hp, maxhp:st.hp, dmg:st.dmg*(1+0.05*(meta.smithBonus||0)), spd:st.spd, rate:st.rate,
    stress:0, gold:0, mat:0, food:2, cig:supplies?supplies.cig:2, alk:supplies?supplies.alk:1,
    luck:0, upgrades:{}, build:[], companions:meta.lineup.slice(1), cause:'',
    crit:0.05+(meta.buildings.smith>=2?0.05:0), shield:false, alkBuff:0,
    xp:0, level:1, xpNext:30, streak:0, bestStreak:0, mode:'expedition', dragonEgg:0,
    recruitToken:false, weapon:meta.weaponOn, ngMul:1+meta.ngPlus*0.35,
    abilities:leadAbilities(), abilityCd:{}, consumableBag:Object.assign({},meta.consumables)};
  if(run.weapon&&M){ var wp=M.WEAPONS.filter(function(x){return x.id===run.weapon;})[0];
    if(wp){ run.dmg*=wp.dmgMul; run.rate*=wp.rateMul; run.crit+=wp.crit; run.weaponDef=wp; } }
  if(meta.relics.luckyCoin)run.luck+=2; if(meta.relics.kingsCrown){run.luck+=1;run.dmg*=1.1;}
  if(meta.relics.cursedRing){run.dmg*=1.25;run.stress+=15;}
  if(meta.relics.strangeAmulet)run.shield=true;
  if(meta.relics.brokenWatch)run.rate*=1.12;
  showMap();
}
var NODE_ICON=(M&&M.ROOM_ICON)||{combat:'⚔',elite:'💀',boss:'👹',treasure:'🎁',shop:'🛒',event:'❓',rest:'🔥',mystery:'🌀'};
function showMap(){
  screen='map'; cancelAnimationFrame(raf);
  var w=wrap();
  w.innerHTML='<h2>⬇ '+run.ex.name+' — Stage '+(run.stage+1)+'/3</h2>'
    +'<div>❤ '+Math.ceil(run.hp)+'/'+Math.round(run.maxhp)+' &nbsp; 😖 Stres '+Math.round(run.stress)+'/100'
    +' &nbsp; 🪙 '+run.gold+' &nbsp; 🪵 '+run.mat+' &nbsp; 🚬 '+run.cig+' &nbsp; 🍶 '+run.alk+'</div>'
    +'<div class="bar"><i style="width:'+clamp(run.stress,0,100)+'%;background:#c44"></i></div>'
    +'<div class="small">Biraj sljedecu sobu. Elite/mystery = veci rizik, bolje nagrade. Nema povratka u grad!</div>';
  var c=document.createElement('canvas'); c.width=720; c.height=380; w.appendChild(c);
  ctx=c.getContext('2d'); ctx.drawImage(img('assets/descent/arena'+run.stage+'.png'),0,-80,720,540);
  var pos={};
  run.map.forEach(function(row,r){ row.forEach(function(n,i){
    var x=120+i*(480/Math.max(1,row.length-1||1))+(row.length===1?240:0), y=340-r*72;
    if(row.length===1)x=360; pos[r+'_'+i]={x:x,y:y,n:n}; }); });
  ctx.strokeStyle='rgba(232,207,138,.55)'; ctx.lineWidth=3;
  run.map.forEach(function(row,r){ if(r>=run.map.length-1)return;
    row.forEach(function(n,i){ run.map[r+1].forEach(function(m,j){
      var a=pos[r+'_'+i],b=pos[(r+1)+'_'+j];
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke(); }); }); });
  Object.keys(pos).forEach(function(k){ var p=pos[k], n=p.n;
    var avail=(n.row===run.row+1);
    ctx.beginPath(); ctx.arc(p.x,p.y,26,0,7);
    ctx.fillStyle=n.done?'#3a5a3a':(avail?'#6b4a8a':'#2c2340'); ctx.fill();
    ctx.strokeStyle=avail?'#e8cf8a':'#55487a'; ctx.lineWidth=3; ctx.stroke();
    ctx.font='24px serif'; ctx.textAlign='center'; ctx.fillText(NODE_ICON[n.type],p.x,p.y+8);
    if(meta.buildings.watch>=2&&(n.type==='elite'||n.type==='mystery')){
      ctx.font='11px sans-serif'; ctx.fillStyle='#e8cf8a'; ctx.fillText('bolji loot',p.x,p.y+40); }
  });
  c.onclick=function(e){ var r=c.getBoundingClientRect();
    var mx=(e.clientX-r.left)*720/r.width, my=(e.clientY-r.top)*380/r.height;
    Object.keys(pos).forEach(function(k){ var p=pos[k];
      if(p.n.row===run.row+1&&Math.hypot(mx-p.x,my-p.y)<32) enterNode(p.n); }); };
  var hint=el('<div class="small">Klikni osvijetljenu sobu u sljedecem redu.</div>'); w.appendChild(hint);
  if(!meta.seen.map){ meta.seen.map=1; saveMeta();
    w.appendChild(el('<p class="hint1"><b>Karta:</b> elite i mystery nose bolji loot i veći rizik. Rest liječi, shop prodaje, event je izbor s oznakom rizika. Boss je na vrhu stagea.</p>')); }
}
function enterNode(n){
  run.row=n.row; run.node=n; n.done=true; run.rooms++;
  if(n.type==='elite')meta.eliteRooms++;
  if(n.type==='combat'||n.type==='elite'||n.type==='boss'||n.type==='miniboss'
     ||n.type==='challenge'||n.type==='hiddenBoss') startCombat(n.type);
  else if(n.type==='secretTreasure'){ meta.secretFound++; showTreasure(true); }
  else if(n.type==='healing'){ var hp2=panelScreen('✚ LIJEČENJE','Izvor lijeci ekipu.');
    pBtn(hp2,'Popij (+50% HP, -20 stres)',function(){
      run.hp=Math.min(run.maxhp,run.hp+run.maxhp*0.5); run.stress=Math.max(0,run.stress-20); afterRoom(false); }); }
  else if(n.type==='recruitment'){ var rp=panelScreen('👥 REGRUT U TAMI','Netko zeli u ekipu.');
    pBtn(rp,'Primi ga (token za grad)',function(){ run.recruitToken=true; afterRoom(false); });
    pBtn(rp,'Odbij',function(){ afterRoom(false); }); }
  else if(n.type==='cursed'){ var cp=panelScreen('☠ PROKLETA SOBA','Snaga za cijenu.');
    pBtn(cp,'Uzmi prokletstvo (+20% DMG, +25 stres)',function(){ run.dmg*=1.2; run.stress+=25; afterRoom(true); });
    pBtn(cp,'Izbjegni',function(){ afterRoom(false); }); }
  else if(n.type==='gambling'){ var gp=panelScreen('🎲 KOCKANJE','Ulog 30 golda.');
    pBtn(gp,'Igraj',function(){ if(run.gold<30){smToast('Nemas golda.');return;} run.gold-=30;
      if(Math.random()<0.45)run.gold+=90; afterRoom(false); });
    pBtn(gp,'Ne igraj',function(){ afterRoom(false); }); }
  else if(n.type==='shrine'){ var sp=panelScreen('⛩ SVETIŠTE','Tiho i toplo.');
    pBtn(sp,'Moli se (-35 stres, +luck)',function(){ run.stress=Math.max(0,run.stress-35); run.luck+=1; afterRoom(false); });
    pBtn(sp,'Zrtvuj 20 HP za upgrade',function(){ run.hp-=20; afterRoom(true); }); }
  else if(n.type==='trap'){ run.hp-=12; run.stress+=8;
    var tp=panelScreen('⚠ ZAMKA!','Spikeovi! -12 HP, stres +8.');
    pBtn(tp,'Nastavi',function(){ afterRoom(false); }); }
  else if(n.type==='puzzle'){ var zp=panelScreen('🧩 ZAGONETKA','Tri poluge: vatra, led, dim. Koja gasi sve?');
    pBtn(zp,'Dim',function(){ run.gold+=60; run.mat+=15; afterRoom(true); });
    pBtn(zp,'Vatra',function(){ run.hp-=15; afterRoom(false); });
    pBtn(zp,'Led',function(){ run.stress+=15; afterRoom(false); }); }
  else if(n.type==='dragonEgg'){ run.dragonEgg++;
    var dp=panelScreen('🥚 ZMAJEVO JAJE','Toplo jaje. Nosis ga u grad ako prezivis.');
    pBtn(dp,'Uzmi jaje',function(){ afterRoom(false); }); }
  else if(n.type==='escape'){ var ep=panelScreen('🚪 IZLAZ?','Nema izlaza. Ekspedicija je one-way.');
    pBtn(ep,'Nastavi dalje',function(){ run.stress=Math.max(0,run.stress-10); afterRoom(false); }); }
  else if(n.type==='treasure') showTreasure();
  else if(n.type==='shop') showShop();
  else if(n.type==='rest') showRest();
  else if(n.type==='event') showEvent(pick(EVENTS));
  else if(n.type==='mystery'){ var x=Math.random();
    if(x<0.35) showEvent(pick(EVENTS)); else if(x<0.65) startCombat('elite'); else showTreasure(true); }
}
function afterRoom(upgrade){
  if(run.hp<=0) return endRun(false,'Pao si u tami.');
  if(run.pendingCombat){ run.pendingCombat=false; return startCombat('elite'); }
  if(run.mode==='bossrush'&&run.node.type==='boss'){
    run.bossRushIdx=(run.bossRushIdx||0)+1;
    if(run.bossRushIdx>=5){ meta.achievements.bossRush=true; return endRun(true,'BOSS RUSH ociscen!'); }
    run.hp=Math.min(run.maxhp,run.hp+run.maxhp*0.25);
    return startCombat('boss'); }
  if(run.mode==='endless'&&run.node.type==='boss'){
    run.stage++; meta.endlessBest=Math.max(meta.endlessBest,run.stage); saveMeta();
    run.row=-1; run.map=genStage(run.stage%3);
    run.hp=Math.min(run.maxhp,run.hp+run.maxhp*0.3); return showMap(); }
  if(upgrade) return showUpgradeChoice(function(){ afterRoom(false); });
  if(run.node.type==='boss'){
    run.bosses++;
    if(run.stage>=2) return endRun(true,'GAZDA TAME je pao!');
    run.stage++; run.row=-1; run.map=genStage(run.stage);
    run.hp=Math.min(run.maxhp,run.hp+run.maxhp*0.3); run.stress=Math.max(0,run.stress-20);
  }
  showMap();
}
function panelScreen(title,html){
  screen='panel'; cancelAnimationFrame(raf);
  var w=wrap(); w.innerHTML='<h2>'+title+'</h2><div>❤ '+Math.ceil(run.hp)+'/'+Math.round(run.maxhp)
    +' 😖 '+Math.round(run.stress)+' 🪙 '+run.gold+' 🪵 '+run.mat+'</div>';
  var p=el('<div class="panel">'+html+'</div>'); w.appendChild(p); return p;
}
function pBtn(p,txt,fn){ var b=document.createElement('button'); b.textContent=txt;
  b.onclick=fn; p.appendChild(b); return b; }
function showTreasure(big){
  var g=irnd(25,55)*(big?2:1), m=irnd(8,20);
  run.gold+=Math.round(g*(run.upgrades.goldRush?1.5:1)); run.mat+=m;
  var p=panelScreen('🎁 BLAGO','Nasao si <b>'+g+' golda</b> i <b>'+m+' materijala</b>!');
  pBtn(p,'Uzmi i nastavi',function(){ afterRoom(true); });
}
function showShop(){
  var p=panelScreen('🛒 TRGOVAC','"Samo najbolje za spust, prijatelju."');
  [['Heal 40 HP (30g)',30,function(){run.hp=Math.min(run.maxhp,run.hp+40);}],
   ['Cigareta (10g)',10,function(){run.cig++;}],
   ['Rakija (14g)',14,function(){run.alk++;}],
   ['-40 stres (20g)',20,function(){run.stress=Math.max(0,run.stress-40);}],
   ['Random upgrade (70g)',70,function(){ applyUpgrade(pick(UPGRADES)); }]]
  .forEach(function(x){ pBtn(p,x[0],function(){ if(run.gold<x[1]){smToast('Nemas golda.');return;}
    run.gold-=x[1]; x[2](); showShop(); }); });
  pBtn(p,'Idi dalje →',function(){ afterRoom(false); });
}
function showRest(){
  var p=panelScreen('🔥 ODMOR','Vatra pucketa. Ekipa dise.');
  pBtn(p,'Spavaj (+35% HP, -30 stres)',function(){
    run.hp=Math.min(run.maxhp,run.hp+run.maxhp*0.35); run.stress=Math.max(0,run.stress-30); afterRoom(false); });
  pBtn(p,'Treniraj (+8% damage, +10 stres)',function(){ run.dmg*=1.08; run.stress+=10; afterRoom(false); });
}
function showEvent(ev){
  var p=panelScreen('❓ '+ev.title,(ev.risk?'<span class="risk">'+ev.risk+'</span><br>':'')+ev.text
    +(meta.seen.event?'':'<br><span class="small">Oznaka kaže je li izbor kocka, ulog ili siguran put.</span>'));
  ev.choices.forEach(function(ch){ pBtn(p,ch.t,function(){ meta.seen.event=1; saveMeta();
    dStat(function(d){ d.events++; if(ch.risk)d.risks++; });
    if(ch.risk)dMastery(3,meta.lineup[0],'Descent: uzeo si rizik — '+ev.title);
    var msg=ch.fx(run);
    var p2=panelScreen('❓ '+ev.title,msg);
    pBtn(p2,'Nastavi →',function(){ afterRoom(!!run.pendingUpgrade); run.pendingUpgrade=false; }); }); });
}
function rollUpgrades(){
  var pool=UPGRADES.slice(), out=[];
  while(out.length<3&&pool.length){ var i=Math.floor(Math.random()*pool.length);
    var u=pool.splice(i,1)[0];
    if(u.rar==='epic'&&Math.random()>0.35+run.luck*0.05) continue;
    out.push(u); }
  return out;
}
function applyUpgrade(u){
  run.upgrades[u.id]=(run.upgrades[u.id]||0)+1; run.build.push(u.name);
  meta.collection.items[u.id]=true;
  if(u.id==='heart'){ run.maxhp+=25; run.hp+=25; }
  if(u.id==='speed') run.spd*=1.12;
  if(u.id==='haste') run.rate*=1.2;
  if(u.id==='dmgUp') run.dmg*=1.2;
  if(u.id==='rakijaDmg') run.dmg*=1.25;
  if(u.id==='crit') run.crit+=0.15;
  if(u.id==='shield') run.shield=true;
  if(u.id==='luck') run.luck+=1;
  if(u.weaponUp){ var wu=u.weaponUp;
    if(wu==='fireRate')run.rate*=1.15; if(wu==='projDamage')run.dmg*=1.18;
    if(wu==='critChance')run.crit+=0.12; if(wu==='critDamage')run.critDmg=(run.critDmg||2)+0.5;
    if(wu==='doubleShot'||wu==='tripleShot')run.upgrades.multi=(run.upgrades.multi||0)+1;
    if(wu==='shotgunSpread')run.upgrades.multi=(run.upgrades.multi||0)+2;
    if(wu==='ricochetProj')run.upgrades.ricochet=1;
    if(wu==='burningAmmo')run.upgrades.fireTears=1;
    if(wu==='frozenAmmo')run.upgrades.iceTears=1;
    if(wu==='lifestealProj')run.upgrades.vamp=1;
    if(wu==='evolution'){ run.dmg*=1.3; run.rate*=1.15; run.upgrades.multi=(run.upgrades.multi||0)+1; }
  }
  saveMeta();
}
function showUpgradeChoice(done){
  screen='upgrade';
  var w=wrap(); w.innerHTML='<h2>⬆ LEVEL UP — ODABERI NADOGRADNJU</h2><div class="small">Odaberi jednu od '+(run.luck>=3?'3–4':'3')+' ponuda. Build: '
    +(run.build.join(', ')||'—')+'</div>';
  var grid=el('<div class="grid"></div>');
  var choices=rollUpgrades(); if(run.luck>=3&&Math.random()<Math.min(0.65,run.luck*0.06)) choices=rollUpgrades().concat(rollUpgrades()).slice(0,4);
  choices.forEach(function(u){
    var syn=upgradeSynergy(u);
    var card=el('<div class="card'+(syn?' syn':'')+'" style="border-color:'+(syn?'#ffe97a':((M&&M.RARITY_COLOR[u.rar])||'#888'))+'"><img class="spr" width="56" height="56" src="assets/descent/'+u.icon+'.png">'
      +'<div><b>'+u.name+'</b></div><div class="small">'+u.rar.toUpperCase()+'<br>'+u.desc+'</div>'
      +(syn?'<div class="synHint">'+syn+'</div>':'')+'</div>');
    var b=document.createElement('button'); b.className='gold'; b.textContent='Uzmi';
    b.onclick=function(){ if(syn)dMastery(4,meta.lineup[0],'Sinergija: '+u.name); applyUpgrade(u); done(); }; card.appendChild(b); grid.appendChild(card);
  });
  w.appendChild(grid);
}

/* ---------- borba: Archero (stojis=pucas auto-aim, kreces se=izbjegavas) ---------- */
var fight=null;
function spawnEnemy(type,elite,boss){
  var base=ENEMY_TYPES[type]||ENEMY_TYPES.drekavac;
  var scale=(1+run.stage*0.55+run.rooms*0.06)*run.ex.mult*(run.ngMul||1);
  var e={type:type,x:rnd(90,630),y:rnd(90,300),hp:base.hp*scale*(elite?2.6:1),maxhp:0,
    dmg:base.dmg*(1+run.stage*0.3)*(elite?1.5:1),spd:base.spd*rnd(0.9,1.1),kind:base.kind,
    spr:img(base.spr),spr2:base.spr2?img(base.spr2):null,elite:!!elite,boss:!!boss,t:rnd(0,1),wind:0,state:'chase',vx:0,vy:0,poison:0,
    burn:0,freeze:0,slow:0,charm:0,flash:0,mod:elite?pick(['brzi','oklopni','eksplozivni','vampir']):''};
  if(e.mod==='brzi')e.spd*=1.45; if(e.mod==='oklopni')e.hp*=1.7;
  e.maxhp=e.hp; meta.collection.enemies[type]=true;
  return e;
}
function startCombat(kind){
  screen='combat';
  var w=wrap();
  w.innerHTML='<h2>'+(kind==='boss'?'👹 BOSS':kind==='elite'?'💀 ELITE':'⚔ BORBA')
    +' — Stage '+(run.stage+1)+'</h2><div id="descentHud"></div>'
    +'<div class="small">WASD/strelice ili povuci prst: kretanje. STOJIS = auto-pucas na najblizeg. '
    +'SPACE dash, Q rakija bomba, E cigareta, F rakija buff.</div>';
  var c=document.createElement('canvas'); c.width=720; c.height=540; w.appendChild(c);
  cv=c; ctx=stepCircles(c.getContext('2d'));
  var ab=el('<div></div>'); w.appendChild(ab);
  [['💨 Dash (Space)',abilityDash],['🍶 Bomba (Q)',abilityBomb],['🚬 Cigareta (E)',useCig],['🥃 Rakija (F)',useAlk],
   ['✨ Ability (R)',function(){ useAbility(0); }],['🎒 Potrosno (T)',useConsumable]]
    .forEach(function(x){ var b=document.createElement('button'); b.textContent=x[0]; b.onclick=x[1]; ab.appendChild(b); });
  var lead=meta.lineup[0];
  fight={kind:kind,t:0,wave:0,waves:(kind==='boss'||kind==='miniboss'||kind==='hiddenBoss')?1:(kind==='elite'||kind==='challenge'?3:irnd(2,3)),
    px:360,py:430,pvx:0,pvy:0,fireT:0,dashT:0,dashCd:0,bombCd:0,invuln:0,
    enemies:[],shots:[],eshots:[],parts:[],pickups:[],boss:null,ghosts:[],env:[],victoryT:0,
    comps:run.companions.map(function(id,i){ var st=charStats(id);
      return {id:id,x:320+i*80,y:470,hp:st.hp,maxhp:st.hp,dmg:st.dmg,rate:st.rate,t:0,
        spr:img(CHARS[id].spr),role:CHARS[id].role}; }),
    leadSpr:img(CHARS[lead].spr), critters:[{x:120,y:480,vx:20,spr:img('assets/sprites/v31/cat_ginger.png')}]};
  fight.obstacles=[]; fight.gems=[]; fight.dragon=null;
  if(meta.dragonOn&&M){ var dd=M.DRAGONS.filter(function(x){return x.id===meta.dragonOn;})[0];
    if(dd)fight.dragon={def:dd,x:300,y:460,t:0,level:(meta.dragons[dd.id]||{}).level||1}; }
  var propIds=['woodenTable','beerBarrel','woodenCrate','explosiveBarrel','iceBlock','spikes','candles','bookshelf'];
  for(var oi=0;oi<5;oi++) fight.obstacles.push({x:rnd(110,610),y:rnd(120,440),
    kind:propIds[oi%propIds.length],hp:40,spr:img('assets/mega/prop_'+propIds[oi%propIds.length]+'.png')});
  if(kind==='boss'||kind==='miniboss'||kind==='hiddenBoss'){
    var bd=STAGE_BOSSES[run.stage];
    if(M&&(run.ex.bossId||kind!=='boss')){
      var pool=kind==='miniboss'?M.MINIBOSSES:M.BOSSES;
      var want=kind==='miniboss'?run.ex.miniId:(run.mode==='bossrush'?pool[(run.bossRushIdx||0)%pool.length].id:run.ex.bossId);
      var found=pool.filter(function(x){return x.id===want;})[0]||pool[run.stage%pool.length];
      bd={name:found.name,spr:found.spr,frames:found.frames,def:found};
    }
    var b=spawnEnemy('kostur',false,true);
    b.name=bd.name; b.spr=img(bd.spr); b.frames=bd.frames?bd.frames.map(img):null;
    b.def=bd.def||null; b.hp=b.maxhp=((bd.def?bd.def.hp:650)+run.stage*350)*run.ex.mult*(run.ngMul||1); b.dmg=(bd.def?bd.def.dmg:18)+run.stage*4; b.spd=62;
    b.x=360;b.y=150;b.r=52;b.phase=1; b.atkT=2; b.enterT=dCalm()?0:0.9; b.prevPhase=1;
    fight.boss=b; fight.enemies.push(b); meta.collection.bosses[bd.name]=true; saveMeta();
  } else nextWave();
  /* touch joystick: povuci = kretanje */
  c.ontouchstart=c.onmousedown=function(e){ joyVec={x:0,y:0,sx:e.clientX,sy:e.clientY}; };
  c.ontouchmove=c.onmousemove=function(e){ if(!joyVec)return;
    joyVec.x=clamp((e.clientX-joyVec.sx)/40,-1,1); joyVec.y=clamp((e.clientY-joyVec.sy)/40,-1,1); };
  c.ontouchend=c.onmouseup=function(){ joyVec=null; };
  if(kind==='boss'||kind==='miniboss'||kind==='hiddenBoss')dBanner('BOSS');
  else if(kind==='elite')dBanner('ELITA');
  if(!meta.seen.combat){ meta.seen.combat=1; saveMeta();
    var ch2=el('<p class="hint1"><b>Borba:</b> krećeš se = izbjegavaš, stojiš = pucaš na najbližeg. Crveni krug iznad neprijatelja znači da sprema napad — miči se.</p>'); w.appendChild(ch2); }
  lastT=performance.now(); raf=requestAnimationFrame(combatLoop);
}
function nextWave(){
  fight.victoryT=0;
  fight.wave++;
  var n=3+fight.wave+run.stage*2+(fight.kind==='elite'||fight.kind==='challenge'?2:0);
  var types=Object.keys(ENEMY_TYPES);
  if(run.ex.poolStart!==undefined&&M){ types=M.ENEMY_DEFS.slice(run.ex.poolStart,run.ex.poolStart+14)
    .concat(M.ENEMY_DEFS.slice(0,Math.max(0,run.ex.poolStart+14-M.ENEMY_DEFS.length)))
    .map(function(e){return e[0];}); }
  for(var i=0;i<n;i++) fight.enemies.push(spawnEnemy(pick(types),fight.kind==='elite'&&i===0));
}
function abilityDash(){ if(!fight||fight.dashCd>0)return; fight.dashT=0.22; fight.dashCd=2.2; fight.invuln=Math.max(fight.invuln,0.3); }
function abilityBomb(){ if(!fight||fight.bombCd>0)return; fight.bombCd=7;
  fight.enemies.slice().forEach(function(e){ if(Math.hypot(e.x-fight.px,e.y-fight.py)<150) hurtEnemy(e,run.dmg*3.2,true); });
  for(var i=0;i<26;i++) fight.parts.push({x:fight.px,y:fight.py,vx:rnd(-220,220),vy:rnd(-220,220),t:0.5,col:'#f0a03c',r:5});
  run.stress=clamp(run.stress+2,0,100); }
function useCig(){ if(!run||run.cig<=0)return; run.cig--; run.hp=Math.min(run.maxhp,run.hp+18);
  run.stress=Math.max(0,run.stress-16); }
function useAlk(){ if(!run||run.alk<=0)return; run.alk--; run.alkBuff=8; run.stress=clamp(run.stress+6,0,100); }
function burst(x,y,col,n,spd){ if(!fight)return;
  for(var i=0;i<(n||12);i++) fight.parts.push({x:x,y:y,vx:rnd(-spd,spd),vy:rnd(-spd,spd),
    t:rnd(0.3,0.7),col:col,r:rnd(2,6)}); }
var PARTICLE_COL={smoke:'#aab',beer:'#f0c040',fire:'#f07a2c',ice:'#9adcff',snow:'#fff',
  poison:'#7ee06a',lightning:'#ffe14d',explosion:'#f0a03c',dust:'#c9b896',heal:'#7ee0a0',crit:'#ffe14d'};
function useAbility(idx){
  if(!fight||!M)return;
  var id=run.abilities[idx||0]; if(!id)return;
  if((run.abilityCd[id]||0)>0)return;
  var ab=M.ABILITIES.filter(function(a){return a.id===id;})[0]; if(!ab)return;
  run.abilityCd[id]=ab.cd; playTone(520,0.12);
  var alive=fight.enemies.filter(function(e){return !e.dead;});
  if(ab.kind==='aoe'){ alive.forEach(function(e){
      if(Math.hypot(e.x-fight.px,e.y-fight.py)<170)hurtEnemy(e,run.dmg*ab.power,true); });
    burst(fight.px,fight.py,PARTICLE_COL.explosion,30,240); }
  else if(ab.kind==='heal'){ run.hp=Math.min(run.maxhp,run.hp+35);
    run.stress=Math.max(0,run.stress-15); burst(fight.px,fight.py,PARTICLE_COL.heal,20,120); }
  else if(ab.kind==='buff'){ run.alkBuff=Math.max(run.alkBuff,8); run.rate*=1.02;
    burst(fight.px,fight.py,PARTICLE_COL.crit,20,140); }
  else if(ab.kind==='shield'){ run.shield=true; fight.invuln=Math.max(fight.invuln,1.2); }
  else if(ab.kind==='dash'){ fight.dashT=0.35; fight.invuln=Math.max(fight.invuln,0.5); }
  else if(ab.kind==='summon'){ for(var i=0;i<3;i++)
      fight.enemies.push(spawnEnemy('giantRat',false)); /* rats fight for you via charm */
    fight.enemies.slice(-3).forEach(function(e){e.charm=20;}); }
  else if(ab.kind==='status'){ alive.forEach(function(e){
      if(Math.hypot(e.x-fight.px,e.y-fight.py)<190){
        if(id==='iceBlast'){e.freeze=2;e.slow=3;}
        else if(id==='fireBreath')e.burn=3.5;
        else if(id==='poisonCloud')e.poison=4;
        else e.charm=3; } });
    burst(fight.px,fight.py,PARTICLE_COL[id==='iceBlast'?'ice':id==='fireBreath'?'fire':'smoke'],26,180); }
  else if(ab.kind==='projectile'&&alive.length){ var tgt=alive[0];
    var a=Math.atan2(tgt.y-fight.py,tgt.x-fight.px);
    fight.shots.push({x:fight.px,y:fight.py-14,vx:Math.cos(a)*640,vy:Math.sin(a)*640,t:1.2,
      bounces:0,hit:{},comp:run.dmg*ab.power}); }
}
function useConsumable(){
  if(!run||!M)return;
  var ids=Object.keys(run.consumableBag).filter(function(id){return run.consumableBag[id]>0;});
  if(!ids.length){ smToast('Nemas potrosnog. Kupi u Arsenalu/craftu.'); return; }
  var id=ids[0]; run.consumableBag[id]--;
  var c=M.CONSUMABLES.filter(function(x){return x.id===id;})[0];
  applyConsumable(c); playTone(740,0.1);
}
function applyConsumable(c){
  if(!c)return;
  if(c.fx==='heal')run.hp=Math.min(run.maxhp,run.hp+c.amt);
  else if(c.fx==='healStress'){run.hp=Math.min(run.maxhp,run.hp+c.amt);run.stress=Math.max(0,run.stress-20);}
  else if(c.fx==='stress')run.stress=Math.max(0,run.stress-c.amt);
  else if(c.fx==='cig')run.cig+=c.amt;
  else if(c.fx==='buff'||c.fx==='strength')run.alkBuff=10;
  else if(c.fx==='speed')run.spd*=1.06;
  else if(c.fx==='stamina')run.maxhp+=10;
  else if(c.fx==='shield')run.shield=true;
  else if(c.fx==='cure'){run.stress=Math.max(0,run.stress-30);run.hp=Math.min(run.maxhp,run.hp+15);}
  else if(c.fx==='dice'){ if(Math.random()<0.5)run.gold+=60; else run.stress+=10; }
  else if(c.fx==='random'){ run.hp=Math.min(run.maxhp,run.hp+irnd(-10,50)); run.luck+=1; }
  else if(fight&&(c.fx==='bomb'||c.fx==='firebomb')){
    fight.enemies.slice().forEach(function(e){
      if(Math.hypot(e.x-fight.px,e.y-fight.py)<180){ hurtEnemy(e,run.dmg*3,true);
        if(c.fx==='firebomb')e.burn=3; } });
    burst(fight.px,fight.py,PARTICLE_COL.explosion,34,260); }
  else if(c.fx==='escape'&&fight){ fight.invuln=2; run.stress=Math.max(0,run.stress-10);
    burst(fight.px,fight.py,PARTICLE_COL.smoke,26,160); }
  return c.name+' upotrijebljen.';
}
function hurtEnemy(e,dmg,crit){
  if(e.mod==='oklopni'&&!crit) dmg*=0.55;
  e.hp-=dmg; e.flash=0.12; if(fight&&!dCalm()){ var ka=Math.atan2(e.y-fight.py,e.x-fight.px); e.kx=(e.kx||0)+Math.cos(ka)*(crit?46:26); e.ky=(e.ky||0)+Math.sin(ka)*(crit?46:26); }
  fight.parts.push({x:e.x,y:e.y-24,vx:rnd(-20,20),vy:crit?-95:-60,t:crit?0.85:0.6,col:crit?'#ffe14d':'#fff',r:crit?7:3,txt:(crit?'CRIT ':'')+Math.round(dmg)});
  if(crit&&!dOpts().lessShake)fight.shake=Math.max(fight.shake||0,3);
  if(e.hp<=0&&!e.dead){ e.dead=true; run.kills++; meta.kills++;
    if(fight&&fight.ghosts)fight.ghosts.push({x:e.x,y:e.y,spr:e.spr,frames:e.frames,boss:!!e.boss,elite:!!e.elite,t:0,dir:Math.random()<.5?-1:1});
    if(e.boss&&fight){ fight.shake=dCalm()?0:9; burst(e.x,e.y,'#ffe97a',34,260); }
    run.streak++; run.bestStreak=Math.max(run.bestStreak,run.streak);
    if(run.streak===5||run.streak===10||run.streak===20)dBanner('STREAK x'+run.streak);
    if(e.boss)dBanner('BOSS JE PAO');
    if(fight.gems)fight.gems.push({x:e.x,y:e.y,v:e.boss?60:e.elite?18:6,t:0});
    if(e.boss&&run.mode==='survival') fight.pickups.push({x:e.x+18,y:e.y,kind:'chest',t:0});
    if(run.weaponDef&&run.weaponDef.kind==='melee')run.hp=Math.min(run.maxhp,run.hp+0.4);
    playTone(e.boss?180:420,0.08);
    if(e.mod==='eksplozivni'||run.upgrades.boomKill&&Math.random()<0.3){
      fight.enemies.forEach(function(o){ if(o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<90) o.hp-=run.dmg*1.6; }); }
    if(run.upgrades.vamp&&Math.random()<0.25) run.hp=Math.min(run.maxhp,run.hp+2);
    if(Math.random()<0.3+run.luck*0.04) fight.pickups.push({x:e.x,y:e.y,kind:pick(['gold','gold','mat','food','cig']),t:0});
    for(var i=0;i<10;i++) fight.parts.push({x:e.x,y:e.y,vx:rnd(-130,130),vy:rnd(-130,130),t:0.45,col:'#c44',r:4});
  }
}
function hurtPlayer(dmg){
  if(fight.invuln>0||fight.dashT>0) return;
  if(run.shield){ run.shield=false; fight.invuln=0.8; return; }
  var mult=(run.stress>=80?1.3:1)*(dOpts().assist?0.75:1); /* visok stres = affliction; assist = manje stete */
  run.hp-=dmg*mult; fight.invuln=0.7; run.stress=clamp(run.stress+5,0,100);
  fight.hurtFlash=0.35; if(!dOpts().lessShake)fight.shake=Math.max(fight.shake||0,6);
  if(run.hp<=0){ run.hp=0; endRun(false,'Ubili su te u '+(fight.kind==='boss'?'boss sobi':'borbi')+'.'); }
}
function combatLoop(t){
  if(screen!=='combat'||!fight) return;
  raf=requestAnimationFrame(combatLoop); /* queue first: a bad frame must not freeze combat */
  try{
    var dt=Math.max(0,Math.min(0.033,(t-lastT)/1000)); lastT=t; run.time+=dt; fight.t+=dt;
    stepCombat(dt); drawCombat();
  }catch(e){ if((combatLoop.errs=(combatLoop.errs||0)+1)<3)console.error('combat frame skipped',e); }
}
function stepCombat(dt){
  var f=fight;
  f.dashCd=Math.max(0,f.dashCd-dt); f.bombCd=Math.max(0,f.bombCd-dt);
  Object.keys(run.abilityCd||{}).forEach(function(k){ run.abilityCd[k]=Math.max(0,run.abilityCd[k]-dt); });
  if(run.mode==='survival'){
    run.survivalT=(run.survivalT||0)+dt;
    run.survivalSpawnT=(run.survivalSpawnT||0)+dt;
    /* Horde density ramps continuously: no room breaks, no return to the map. */
    var spawnEvery=Math.max(0.24,1.35-run.survivalT/1100);
    if(run.survivalSpawnT>=spawnEvery){
      run.survivalSpawnT=0;
      var amount=1+(run.survivalT>180?1:0)+(run.survivalT>480?1:0)+(run.survivalT>900?1:0);
      for(var si=0;si<amount;si++){
        var pool=Object.keys(ENEMY_TYPES);
        var mob=spawnEnemy(pick(pool),Math.random()<Math.min(0.42,0.06+run.survivalT/1800));
        var edge=Math.floor(Math.random()*4);
        mob.x=edge===0?48:edge===1?672:rnd(48,672);
        mob.y=edge===2?60:edge===3?500:rnd(60,500);
        f.enemies.push(mob);
      }
    }
    /* A major boss arrives every five minutes. */
    if(run.survivalT>=run.survivalBossAt&&!f.enemies.some(function(e){return e.boss&&!e.dead;})){
      var bp=M?M.BOSSES:[];
      if(bp.length){ var bd=bp[(run.survivalBossIndex||0)%bp.length];
        var boss=spawnEnemy('kostur',false,true); boss.name=bd.name; boss.spr=img(bd.spr);
        boss.frames=bd.frames?bd.frames.map(img):null; boss.def=bd; boss.hp=boss.maxhp=(bd.hp+run.survivalT*0.45)*run.ngMul;
        boss.dmg=bd.dmg+Math.floor(run.survivalT/240); boss.spd=65; boss.r=54; boss.x=360; boss.y=145;
        boss.phase=1; boss.atkT=1.5; boss.enterT=dCalm()?0:0.9; boss.prevPhase=1; f.boss=boss; f.enemies.push(boss); run.survivalBossIndex++;
        run.survivalBossAt+=300; }
    }
    if(run.survivalT>=run.survivalDuration){ endRun(true,'PREŽIVIO SI 20 MINUTA HORDE!'); return; }
  }
  if(f.gems){ f.gems=f.gems.filter(function(g){ g.t+=dt;
      var d=Math.hypot(g.x-f.px,g.y-f.py);
      if(d<(run.magnetRadius||115)||run.upgrades.magnet){ g.x+=(f.px-g.x)*7*dt; g.y+=(f.py-g.y)*7*dt; }
      if(d<28){ run.xp+=g.v; playTone(880,0.05);
        while(run.xp>=run.xpNext){ run.xp-=run.xpNext; run.level++;
          run.growth=(run.level===20||run.level===40)?2:1;
          run.xpNext=Math.max(5,Math.round((5+run.level*3.1+Math.pow(run.level,1.32))*run.growth));
          run.pendingLevelUps=(run.pendingLevelUps||0)+1; run.pendingLevelUp=true;
          burst(f.px,f.py,PARTICLE_COL.crit,26,180);
        }
        return false; }
      return g.t<20; }); }
  /* Level-up pauses the action immediately, even while the horde is alive. */
  if(run.mode==='survival'&&(run.pendingLevelUps||0)>0&&screen==='combat'){
    run.pendingLevelUps--; run.pendingLevelUp=run.pendingLevelUps>0;
    showUpgradeChoice(function(){
      if(run.pendingLevelUps>0){ stepCombat(0); return; }
      screen='combat'; lastT=performance.now(); raf=requestAnimationFrame(combatLoop);
    });
    return;
  }
  if(f.dragon){ var dr=f.dragon; dr.t-=dt;
    dr.x+=(f.px-56-dr.x)*3*dt; dr.y+=(f.py-64-dr.y)*3*dt;
    if(dr.t<=0){ dr.t=Math.max(0.5,1.4-dr.level*0.08);
      var dalive=f.enemies.filter(function(e){return !e.dead;});
      if(dalive.length){ var dtgt=dalive[0];
        f.shots.push({x:dr.x,y:dr.y,vx:(dtgt.x-dr.x),vy:(dtgt.y-dr.y),t:1,bounces:0,hit:{},
          comp:run.dmg*(0.5+dr.level*0.15)});
        var ds=f.shots[f.shots.length-1],dl=Math.hypot(ds.vx,ds.vy)||1;
        ds.vx=ds.vx/dl*480; ds.vy=ds.vy/dl*480;
        if(dr.def.element==='fire')dtgt.burn=2; if(dr.def.element==='ice')dtgt.slow=2;
        if(dr.def.element==='poison')dtgt.poison=3;
        if(dr.def.element==='gold'&&Math.random()<0.2)run.gold+=3; } } }
  if(f.obstacles){ f.obstacles=f.obstacles.filter(function(o){
      if(o.hp<=0){ burst(o.x,o.y,o.kind==='explosiveBarrel'?PARTICLE_COL.explosion:PARTICLE_COL.dust,18,200);
        if(o.kind==='explosiveBarrel')f.enemies.slice().forEach(function(e){
          if(Math.hypot(e.x-o.x,e.y-o.y)<120)hurtEnemy(e,run.dmg*2.4,true); });
        if(Math.random()<0.5)run.gold+=irnd(3,10); return false; }
      if(o.kind==='spikes'&&Math.hypot(o.x-f.px,o.y-f.py)<30)hurtPlayer(6*dt*10);
      if(o.kind==='iceBlock'&&Math.hypot(o.x-f.px,o.y-f.py)<44)run.stress=Math.max(0,run.stress-dt*2);
      return true; }); }
  f.invuln=Math.max(0,f.invuln-dt); f.dashT=Math.max(0,f.dashT-dt);
  run.alkBuff=Math.max(0,run.alkBuff-dt);
  /* kretanje */
  var mx=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0);
  var my=(keys['s']||keys['arrowdown']?1:0)-(keys['w']||keys['arrowup']?1:0);
  if(joyVec&&(Math.abs(joyVec.x)>0.15||Math.abs(joyVec.y)>0.15)){ mx=joyVec.x; my=joyVec.y; }
  var moving=(mx||my); f.moving=!!moving; if(moving)f.dir=faceDir(mx,my);
  if(moving){ var l=Math.hypot(mx,my); var sp=run.spd*(f.dashT>0?3.1:1);
    f.px=clamp(f.px+mx/l*sp*dt,50,670); f.py=clamp(f.py+my/l*sp*dt,70,495); }
  /* Bullet-heaven: automatsko ciljanje i pucanje dok se kreces. */
  f.fireT-=dt;
  var alive=f.enemies.filter(function(e){return !e.dead;});
  if(alive.length&&f.fireT<=0){
    f.fireT=1/run.rate;
    alive.sort(function(a,b){return Math.hypot(a.x-f.px,a.y-f.py)-Math.hypot(b.x-f.px,b.y-f.py);});
    var tgt=alive[0], ang=Math.atan2(tgt.y-f.py,tgt.x-f.px); f.dir=faceDir(tgt.x-f.px,tgt.y-f.py);
    var shots=1+(run.upgrades.multi||0);
    for(var i=0;i<shots;i++){ var a=ang+(i-(shots-1)/2)*0.13;
      f.shots.push({x:f.px,y:f.py-14,vx:Math.cos(a)*520,vy:Math.sin(a)*520,t:1.1,bounces:run.upgrades.bounce?1:0,hit:{}}); }
  }
  /* dimna aura + goruci oblak sinergija */
  if(run.upgrades.smokeAura){ alive.forEach(function(e){
    if(Math.hypot(e.x-f.px,e.y-f.py)<95){ e.hp-=run.dmg*0.55*dt*3;
      if(run.upgrades.fireTears) e.burn=Math.max(e.burn,1.2);
      if(e.hp<=0&&!e.dead) hurtEnemy(e,0.01); } });
    if(Math.random()<0.4) f.parts.push({x:f.px+rnd(-40,40),y:f.py+rnd(-30,20),vx:0,vy:-24,t:0.7,col:run.upgrades.fireTears?'#f07a2c':'#aab',r:7}); }
  /* projektili */
  f.shots=f.shots.filter(function(s){ s.x+=s.vx*dt; s.y+=s.vy*dt; s.t-=dt;
    if(s.x<44||s.x>676||s.y<52||s.y>498){ if(s.bounces>0){s.bounces--;
      if(s.x<44||s.x>676)s.vx*=-1; if(s.y<52||s.y>498)s.vy*=-1; } else return false; }
    if(f.obstacles)for(var oi2=0;oi2<f.obstacles.length;oi2++){ var ob=f.obstacles[oi2];
      if(Math.hypot(ob.x-s.x,ob.y-s.y)<26){ ob.hp-=run.dmg; return false; } }
    for(var i=0;i<alive.length;i++){ var e=alive[i]; if(e.dead||s.hit[e.type+e.x])continue;
      if(Math.hypot(e.x-s.x,e.y-s.y)<(e.r||26)){
        var crit=Math.random()<run.crit;
        var dmg=(s.comp||run.dmg)*(crit?(run.critDmg||2):1)*(run.alkBuff>0?1.35:1);
        if(run.upgrades.fireTears)e.burn=2.5;
        if(run.upgrades.iceTears){ e.slow=2; if(Math.random()<0.18)e.freeze=1.1; }
        if(run.upgrades.wu_poisonAmmo)e.poison=3;
        if(run.upgrades.wu_explosiveProj)burst(e.x,e.y,PARTICLE_COL.explosion,10,160);
        if(run.upgrades.wu_chainAmmo)alive.forEach(function(o){ if(o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<110)o.hp-=dmg*0.4; });
        if(run.upgrades.wu_knockbackAmmo){ e.x+=s.vx*0.03; e.y+=s.vy*0.03; }
        hurtEnemy(e,dmg,crit); s.hit[e.type+e.x]=1;
        if(run.upgrades.ricochet){ var others=alive.filter(function(o){return o!==e&&!o.dead;});
          if(others.length){ others.sort(function(a,b){return Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y);});
            var na=Math.atan2(others[0].y-s.y,others[0].x-s.x);
            s.vx=Math.cos(na)*520; s.vy=Math.sin(na)*520; s.t=Math.max(s.t,0.5); return true; } }
        return false; } }
    return s.t>0; });
  /* neprijatelji + namjere (telegraph) */
  alive.forEach(function(e){
    e.flash=Math.max(0,e.flash-dt);
    if(e.kx||e.ky){ e.x=clamp(e.x+e.kx*dt,56,664); e.y=clamp(e.y+e.ky*dt,72,492); e.kx*=Math.pow(.0018,dt); e.ky*=Math.pow(.0018,dt); if(Math.abs(e.kx)<2)e.kx=0; if(Math.abs(e.ky)<2)e.ky=0; }
    if(e.enterT>0)e.enterT-=dt;
    if(e.burn>0){ e.burn-=dt; e.hp-=run.dmg*0.5*dt*2; if(e.hp<=0&&!e.dead)hurtEnemy(e,0.01); }
    if(e.poison>0){ e.poison-=dt; e.hp-=run.dmg*0.35*dt*2; if(e.hp<=0&&!e.dead)hurtEnemy(e,0.01); }
    if(e.charm>0){ e.charm-=dt;
      var foes=alive.filter(function(o){return o!==e&&!(o.charm>0);});
      if(foes.length){ var ft=foes[0],fd=Math.hypot(ft.x-e.x,ft.y-e.y)||1;
        e.x+=(ft.x-e.x)/fd*e.spd*dt; e.y+=(ft.y-e.y)/fd*e.spd*dt;
        if(fd<36)ft.hp-=e.dmg*dt*2; }
      return; }
    if(e.freeze>0){ e.freeze-=dt; return; }
    var slowMul=e.slow>0?0.45:1; e.slow=Math.max(0,e.slow-dt);
    var dx=f.px-e.x, dy=f.py-e.y, d=Math.hypot(dx,dy)||1;
    e.t-=dt;
    if(e.boss){ stepBoss(e,dt,d,dx,dy); }
    else if(e.wind>0){ e.wind-=dt; /* namjera se vidi, stoji i priprema */
      if(e.wind<=0){ if(e.kind==='charge'||e.kind==='exploder'){ e.vx=dx/d*340; e.vy=dy/d*340; e.state='charging'; e.t=0.55; }
        else if(e.kind==='shooter'||e.kind==='sniper'){ var nn=e.kind==='sniper'?1:3;
          for(var i=-(nn-1)/2;i<=(nn-1)/2;i++){ var a=Math.atan2(dy,dx)+i*0.22;
          f.eshots.push({x:e.x,y:e.y,vx:Math.cos(a)*(e.kind==='sniper'?380:230),
            vy:Math.sin(a)*(e.kind==='sniper'?380:230),t:2.4,dmg:e.dmg}); } e.t=rnd(1.6,2.6); }
        else if(e.kind==='summoner'){ for(var si=0;si<2;si++)
            f.enemies.push(spawnEnemy(pick(['giantRat','angryChicken','zombie']),false));
          e.t=4.5; }
        else if(e.kind==='teleport'){ e.x=clamp(f.px+rnd(-130,130),70,650); e.y=clamp(f.py+rnd(-110,60),80,470); e.t=1.4; } } }
    else if(e.state==='charging'){ e.x+=e.vx*dt; e.y+=e.vy*dt; e.t-=dt; if(e.t<=0){e.state='chase';e.t=rnd(0.8,1.6);} }
    else { var want=(e.kind==='shooter'||e.kind==='sniper'||e.kind==='summoner')?230:34;
      if(d>want){ e.x+=dx/d*e.spd*slowMul*dt; e.y+=dy/d*e.spd*slowMul*dt; }
      else if(e.kind==='shooter'&&d<150){ e.x-=dx/d*e.spd*0.6*dt; e.y-=dy/d*e.spd*0.6*dt; }
      if(e.t<=0&&(e.kind!=='chase')){ e.wind=0.65; e.intent=e.kind; }
      else if(e.t<=0) e.t=0.5; }
    e.x=clamp(e.x,56,664); e.y=clamp(e.y,72,492);
    if(d<34){ if(e.kind==='exploder'&&!e.dead){ hurtPlayer(e.dmg*1.4); hurtEnemy(e,9999,true); }
      else hurtPlayer(e.dmg); if(run.upgrades.thorn) hurtEnemy(e,run.dmg*0.6);
      if(e.mod==='vampir') e.hp=Math.min(e.maxhp,e.hp+4); }
  });
  f.enemies=f.enemies.filter(function(e){return !e.dead;});
  /* neprijateljski projektili */
  f.eshots=f.eshots.filter(function(s){ s.x+=s.vx*dt; s.y+=s.vy*dt; s.t-=dt;
    if(Math.hypot(s.x-f.px,s.y-f.py)<22){ hurtPlayer(s.dmg); return false; }
    return s.t>0&&s.x>30&&s.x<690&&s.y>40&&s.y<510; });
  /* companions: prate + auto-attack / heal */
  f.comps.forEach(function(cp,i){ var tx=f.px+(i===0?-52:52), ty=f.py+34;
    var d=Math.hypot(tx-cp.x,ty-cp.y); cp.moving=d>8; if(d>8){ cp.dir=faceDir(tx-cp.x,ty-cp.y); cp.x+=(tx-cp.x)/d*210*dt; cp.y+=(ty-cp.y)/d*210*dt; }
    cp.t-=dt;
    if(cp.t<=0){ cp.t=1/cp.rate;
      if(cp.role==='Support'&&run.hp<run.maxhp*0.85){ run.hp=Math.min(run.maxhp,run.hp+4); }
      else if(alive.length){ var tgt=alive[0]; if(!cp.moving)cp.dir=faceDir(tgt.x-cp.x,tgt.y-cp.y);
        f.shots.push({x:cp.x,y:cp.y-12,vx:(tgt.x-cp.x),vy:(tgt.y-cp.y),t:1,bounces:0,hit:{},comp:cp.dmg});
        var s=f.shots[f.shots.length-1], l=Math.hypot(s.vx,s.vy)||1; s.vx=s.vx/l*460; s.vy=s.vy/l*460; } }
  });
  /* pickupi */
  f.pickups=f.pickups.filter(function(p){ p.t+=dt;
    var d=Math.hypot(p.x-f.px,p.y-f.py);
    if(run.upgrades.magnet&&d<170){ p.x+=(f.px-p.x)*6*dt; p.y+=(f.py-p.y)*6*dt; }
    if(d<30){
      if(p.kind==='gold')run.gold+=irnd(4,12); if(p.kind==='mat')run.mat+=irnd(2,6);
      if(p.kind==='food')run.food++; if(p.kind==='cig')run.cig++;
      if(p.kind==='chest'){
        var rolls=Math.random()<0.08?5:(Math.random()<0.34?3:1);
        run.gold+=irnd(35,75);
        for(var ci=0;ci<rolls;ci++){ var ownedUp=rollUpgrades(); if(ownedUp.length)applyUpgrade(ownedUp[0]); }
        burst(f.px,f.py,PARTICLE_COL.crit,34,220); playTone(980,0.2);
      }
      return false;
    }
    return p.t<14; });
  f.parts=f.parts.filter(function(p){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.t-=dt; return p.t>0; });
  if(f.env)dEnv(f.env,dt,720,540,.22);
  if(f.ghosts)f.ghosts=f.ghosts.filter(function(g){ g.t+=dt; return g.t<(g.boss?1.25:.7); });
  /* stres */
  var stressRate=(run.hp<run.maxhp*0.3?1.6:0.35)*(run.upgrades.cigCalm?0.5:1)+(run.upgrades.rakijaDmg?0.25:0);
  run.stress=clamp(run.stress+stressRate*dt,0,100);
  if(run.stress>=100){ run.stress=70; run.hp-=10; smToast('😖 PANIKA! Stres te slomio: -10 HP.'); }
  /* kraj sobe: kratki victory bounce prije prijelaza */
  if(!f.enemies.length&&screen==='combat'&&run.mode!=='survival'&&!dCalm()&&f.victoryT<0.85){
    f.victoryT+=dt; f.parts=f.parts.filter(function(p){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.t-=dt; return p.t>0; });
    if(Math.random()<.5)burst(f.px+rnd(-60,60),f.py-40,'#ffe97a',3,90);
    return; }
  if(!f.enemies.length&&screen==='combat'){
    if(run.mode==='survival'){
      f.wave++; run.streak=Math.max(0,run.streak); 
      if(f.wave%4===0){ run.gold+=20+f.wave*2; f.pickups.push({x:f.px+28,y:f.py-20,kind:'gold',t:0}); }
      if(run.pendingLevelUp){ run.pendingLevelUp=false; showUpgradeChoice(function(){ lastT=performance.now(); screen='combat'; raf=requestAnimationFrame(combatLoop); }); }
    }
    else if(f.kind!=='boss'&&f.wave<f.waves){ nextWave(); }
    else { var g=Math.round(irnd(18,38)*run.ex.mult*(f.kind==='elite'?2.2:f.kind==='boss'?4:1)*(run.upgrades.goldRush?1.5:1));
      run.gold+=g; run.mat+=irnd(4,12)*(f.kind==='boss'?3:1);
      run.stress=clamp(run.stress-(f.kind==='boss'?25:6),0,100);
      if(f.boss){ meta.collection.bosses[f.boss.name]=true; meta.bossKills++; if(Math.random()<0.35)run.dragonEgg++; }
      saveMeta(); fight=null;
      if(run.pendingLevelUp){ run.pendingLevelUp=false;
        showUpgradeChoice(function(){ afterRoom(f.kind!=='boss'); }); }
      else afterRoom(f.kind!=='boss'&&f.kind!=='miniboss'); }
  }
}
function stepBoss(e,dt,d,dx,dy){
  var f=fight;
  var frac=e.hp/e.maxhp;
  e.phase=frac>0.66?1:(frac>0.33?2:3);
  if(e.prevPhase&&e.phase!==e.prevPhase){ e.prevPhase=e.phase; e.phaseT=.8;
    dBanner(e.phase===3?'BOSS JE BIJESAN!':'BOSS — FAZA '+e.phase);
    burst(e.x,e.y,e.phase===3?'#ff4a3a':'#ffe97a',26,230); if(!dCalm())fight.shake=Math.max(fight.shake||0,7); }
  if(e.phaseT>0)e.phaseT-=dt;
  e.atkT-=dt;
  if(e.wind>0){ e.wind-=dt;
    if(e.wind<=0){ /* napad po fazi + pattern iz mega tablice */
      var pat=e.def?(e.phase===1?e.def.pattern:e.phase===2?e.def.pattern2:e.def.pattern3)
        :(e.phase===1?'summon':e.phase===2?'radial':'slam');
      if(pat==='summon'){ for(var i=0;i<3;i++) f.enemies.push(spawnEnemy(pick(['sob','vukodlak','sjena','giantRat','miniSanta']),false));
        e.atkT=4.5; }
      else if(pat==='radial'||pat==='spiral'){ var nn2=pat==='spiral'?14:10;
        for(var j=0;j<nn2;j++){ var a=j/nn2*Math.PI*2+f.t;
          f.eshots.push({x:e.x,y:e.y,vx:Math.cos(a)*200,vy:Math.sin(a)*200,t:2.6,dmg:e.dmg*0.8}); }
        e.atkT=3.4; }
      else if(pat==='sniper'){ for(var sj=-1;sj<=1;sj++){ var sa=Math.atan2(dy,dx)+sj*0.14;
          f.eshots.push({x:e.x,y:e.y,vx:Math.cos(sa)*400,vy:Math.sin(sa)*400,t:2,dmg:e.dmg}); }
        e.atkT=2.8; }
      else { e.vx=dx/(d||1)*430; e.vy=dy/(d||1)*430; e.state='charging'; e.t=0.6; e.atkT=2.4; } }
    return; }
  if(e.state==='charging'){ e.x+=e.vx*dt; e.y+=e.vy*dt; e.t-=dt;
    if(e.t<=0){ e.state='chase';
      for(var j=0;j<12;j++){ var a=j/12*Math.PI*2;
        if(Math.abs(a-Math.atan2(f.py-e.y,f.px-e.x))>0.5)
          f.eshots.push({x:e.x,y:e.y,vx:Math.cos(a)*180,vy:Math.sin(a)*180,t:1.6,dmg:e.dmg*0.7}); } }
    return; }
  if(d>90){ e.x+=dx/d*e.spd*dt; e.y+=dy/d*e.spd*dt; }
  if(e.atkT<=0){ e.wind=0.8; e.intent='boss'+e.phase; }
}
/* hero sheets hold all four sides (0 down, 1 right, 2 up, 3 left): body row first, then the head */
var SHEET={bozicni:'assets/sprites/v39/p_bozicni.png'};
['ivek','pivek','mafija','filip','garfield'].forEach(function(id){ SHEET[id]='assets/sprites/v31/p_'+id+'.png'; });
function faceDir(x,y){ return Math.abs(x)>=Math.abs(y)?(x>=0?1:3):(y>=0?0:2); }
function drawHero(id,spr,x,y,w,h,dir,moving,shoot){
  var sh=SHEET[id]&&img(SHEET[id]), fr=moving?Math.floor(fight.t*11)%8:0;
  ctx.save(); ctx.translate(x,y); ctx.save(); if(dir===3)ctx.scale(-1,1);
  if(sh&&sh.width){ ctx.drawImage(sh,fr*44,(dir%2?3:dir===2?4:2)*48,44,48,-w/2,-h/2,w,h); ctx.restore();
    ctx.drawImage(sh,dir*44,shoot?48:0,44,48,-w/2,-h/2,w,h); }
  else { ctx.drawImage(spr,-w/2,-h/2,w,h); ctx.restore(); }
  ctx.restore();
}
function drawCombat(){
  var f=fight; if(!f)return;
  ctx.save();
  if(f.shake>0&&!dOpts().lessShake){ ctx.translate(rnd(-f.shake,f.shake),rnd(-f.shake,f.shake)); f.shake*=0.82; if(f.shake<0.4)f.shake=0; }
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(img(run.ex.bg||('assets/descent/arena'+run.stage+'.png')),-12,-12,744,564);
  if(f.env)dEnvDraw(f.env);
  if(f.ghosts)f.ghosts.forEach(function(g){ var sz=g.boss?150:(g.elite?72:54),dur=g.boss?1.25:.7,pr=clamp(g.t/dur,0,1);
    ctx.save(); ctx.globalAlpha=1-pr; ctx.translate(g.x,g.y+pr*22); ctx.rotate(g.dir*pr*1.25); ctx.scale(1,1-pr*.45);
    var gs=g.frames?g.frames[0]:g.spr,gcw=gs.height===76?88:gs.height===48&&gs.width===88?44:gs.width;
    if(gcw)ctx.drawImage(gs,0,0,gcw,gs.height,-sz/2,-sz/2,sz,sz*(g.boss?.86:1.09)); ctx.restore();
    if(g.boss&&!dCalm())dFrame('assets/anim-descent/ring.png',pr<.5?0:1,64,32,g.x-70,g.y+34,140,70); });
  /* ambient critter s kapicom */
  f.critters.forEach(function(cr){ cr.x+=cr.vx*0.016; if(cr.x<70||cr.x>640)cr.vx*=-1;
    ctx.drawImage(cr.spr,cr.x,cr.y,32,35); ctx.drawImage(img('assets/descent/santa_hat.png'),cr.x+1,cr.y-12,30,22); });
  if(f.obstacles)f.obstacles.forEach(function(o){
    ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(o.x,o.y+22,26,8,0,0,7); ctx.fill();
    ctx.drawImage(o.spr,o.x-28,o.y-28,56,56); });
  if(f.gems)f.gems.forEach(function(g){
    ctx.fillStyle=g.v>=60?'#ffd84a':g.v>=18?'#c28aff':'#6ae0c8';
    var gs=g.v>=60?10:g.v>=18?8:6;
    ctx.save(); ctx.translate(g.x,g.y); ctx.rotate(0.78); ctx.fillRect(-gs/2,-gs/2,gs,gs); ctx.restore();
    ctx.strokeStyle='#103830'; ctx.strokeRect(g.x-gs/2,g.y-gs/2,gs,gs);
  });
  if(f.dragon){ var dr2=f.dragon;
    ctx.fillStyle='rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(dr2.x,dr2.y+26,24,7,0,0,7); ctx.fill();
    ctx.drawImage(img(Math.floor(f.t*4)%2?dr2.def.spr2:dr2.def.spr),dr2.x-28,dr2.y-26,56,52); }
  f.pickups.forEach(function(p){
    if(p.kind==='chest'){ var chest=img('assets/mega/prop_treasureChest.png');
      if(chest&&chest.complete&&chest.naturalWidth)ctx.drawImage(chest,p.x-15,p.y-15,30,30);
      else {ctx.fillStyle='#b88cff';ctx.fillRect(p.x-10,p.y-10,20,20);} }
    else { ctx.font='20px serif'; ctx.textAlign='center';
      ctx.fillText(p.kind==='gold'?'🪙':p.kind==='mat'?'🪵':p.kind==='food'?'🍞':'🚬',p.x,p.y); }
  });
  f.enemies.forEach(function(e){
    var sz=e.boss?150:(e.elite?72:54);
    if(e.wind>0){ /* namjera: pulsirajuci telegraph + ikona */
      var pulse=dCalm()?0:Math.sin(f.t*14)*5, urg=1-clamp(e.wind/.8,0,1);
      ctx.strokeStyle='rgba(255,'+Math.round(90-urg*50)+',60,'+(.55+urg*.45)+')'; ctx.lineWidth=3+urg*3;
      ctx.beginPath(); ctx.arc(e.x,e.y,(e.r||26)+14+pulse,0,7); ctx.stroke();
      ctx.strokeStyle='rgba(255,221,70,.75)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(e.x,e.y,(e.r||26)+22-pulse,0,7); ctx.stroke();
      if(e.kind==='charge'||e.intent==='boss3'||e.state==='charging'){ ctx.strokeStyle='rgba(255,70,70,.85)';
        ctx.setLineDash([7,7]); ctx.lineDashOffset=dCalm()?0:-f.t*46;
        ctx.beginPath(); ctx.moveTo(e.x,e.y); ctx.lineTo(f.px,f.py); ctx.stroke(); ctx.setLineDash([]); }
      dIntent(e,e.x,e.y-sz/2-22,f.t); }
    ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath();
    ctx.ellipse(e.x,e.y+sz/2-4,sz*0.36,sz*0.12,0,0,7); ctx.fill();
    var spr=e.frames?e.frames[e.wind>0?2:(e.state==='charging'?3:Math.floor(f.t*2)%2)]
      :(e.spr2&&Math.floor(f.t*3)%2?e.spr2:e.spr);
    ctx.save(); if(e.flash>0)ctx.globalAlpha=0.55;
    if(e.freeze>0)ctx.globalAlpha=0.7;
    var cw=spr.height===76?88:spr.height===48&&spr.width===88?44:spr.width; /* sprite sheets: one frame at a time */
    /* idle breathing / windup lean / charge lunge / stagger wobble / boss entrance+phase */
    var stag=e.freeze>0||e.slow>0, breathe=dCalm()?1:1+Math.sin(f.t*(e.boss?3.4:5.2)+e.x*.03)*.035;
    var leanA=e.wind>0?.12:(e.state==='charging'?.22:stag&&!dCalm()?Math.sin(f.t*11+e.x)*.16:0);
    var enterY=e.enterT>0?-Math.round(e.enterT*130):0, enterS=e.enterT>0?1+e.enterT*.35:1;
    var phaseS=e.phaseT>0?1+Math.sin(clamp(e.phaseT/.8,0,1)*Math.PI)*.14:1;
    ctx.translate(e.x,e.y+sz/2+enterY); ctx.rotate(leanA*(f.px>=e.x?1:-1)); ctx.scale(enterS*phaseS,enterS*phaseS*breathe);
    if(cw)ctx.drawImage(spr,cw*(Math.floor(f.t*3)%Math.min(2,spr.width/cw)),0,cw,spr.height,-sz/2,-sz,sz,sz*(e.boss?0.86:1.09));
    ctx.restore();
    if(e.enterT>0&&!dCalm())dFrame('assets/anim-descent/ring.png',e.enterT>.45?0:1,64,32,e.x-70,e.y+sz/2-16,140,70);
    if(e.phaseT>0){ ctx.save(); ctx.strokeStyle='rgba(255,74,58,.85)'; ctx.lineWidth=4;
      ctx.beginPath(); ctx.arc(e.x,e.y,(e.r||40)+26+Math.sin(f.t*16)*5,0,7); ctx.stroke(); ctx.restore(); }
    var stx=e.x-24; ['burn','poison','charm','freeze','slow'].forEach(function(k){ if(e[k]>0){ dStatus(k,stx,e.y-sz/2-2,f.t); stx+=20; } });
    if(stag)dStatus('stagger',e.x,e.y-sz/2-20,f.t);
    /* HP bar */
    ctx.fillStyle='#100c1c'; ctx.fillRect(e.x-26,e.y-sz/2-12,52,7);
    ctx.fillStyle=e.elite?'#c44dff':'#e04848';
    ctx.fillRect(e.x-25,e.y-sz/2-11,50*clamp(e.hp/e.maxhp,0,1),5);
    if(e.mod){ ctx.font='11px sans-serif'; ctx.fillStyle='#e8cf8a'; ctx.textAlign='center';
      ctx.fillText(e.mod,e.x,e.y+sz/2+14); }
  });
  f.comps.forEach(function(cp,i){ var vb=f.victoryT&&!f.enemies.length&&!dCalm()?-Math.abs(Math.sin(f.t*9+i*1.4))*13:0; drawHero(cp.id,cp.spr,cp.x,cp.y+vb,48,54,cp.dir||0,cp.moving,!cp.moving&&cp.t>0.6/cp.rate);
    if(meta.costumeOn[cp.id])ctx.drawImage(img('assets/descent/santa_hat.png'),cp.x-20,cp.y-44,40,30); });
  ctx.fillStyle='rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(f.px,f.py+28,24,8,0,0,7); ctx.fill();
  ctx.save(); if(f.invuln>0&&Math.floor(f.t*16)%2)ctx.globalAlpha=0.5;
  var leadDef=CHARS[meta.lineup[0]], leadSpr=f.leadSpr;
  if(leadDef.frames){ var movingNow=(keys['w']||keys['a']||keys['s']||keys['d']||joyVec);
    leadSpr=img(f.invuln>0.45?leadDef.frames.hurt:movingNow?leadDef.frames.walk:leadDef.frames.shoot); }
  var lvb=f.victoryT&&!f.enemies.length&&!dCalm()?-Math.abs(Math.sin(f.t*9.5))*15:0; drawHero(meta.lineup[0],leadSpr,f.px,f.py+lvb,54,60,f.dir||0,f.moving,!f.moving&&f.fireT>0.6/run.rate); ctx.restore();
  if(f.victoryT&&!f.enemies.length)dStatus('stagger',f.px,f.py-52,f.t);
  if(meta.costumeOn[meta.lineup[0]])ctx.drawImage(img('assets/descent/santa_hat.png'),f.px-22,f.py-50,44,33);
  if(run.shield){ ctx.strokeStyle='rgba(140,200,255,.9)'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(f.px,f.py,38,0,7); ctx.stroke(); }
  f.shots.forEach(function(s){
    /* Reuse the equipped weapon's original pixel-art sprite for its attack. */
    var ws=run.weaponDef&&run.weaponDef.spr?img(run.weaponDef.spr):null;
    if(ws&&ws.complete&&ws.naturalWidth){ ctx.save(); ctx.translate(s.x,s.y);
      ctx.rotate(Math.atan2(s.vy,s.vx)); ctx.drawImage(ws,-11,-11,22,22); ctx.restore(); }
    else { ctx.fillStyle=run.upgrades.fireTears?'#f07a2c':run.upgrades.iceTears?'#9adcff':'#fff2cc';
      ctx.beginPath(); ctx.arc(s.x,s.y,7,0,7); ctx.fill();
      ctx.strokeStyle='#201408'; ctx.lineWidth=2; ctx.stroke(); }
  });
  f.eshots.forEach(function(s){ ctx.fillStyle='#ff5a6a'; ctx.beginPath(); ctx.arc(s.x,s.y,8,0,7); ctx.fill();
    ctx.strokeStyle='#30060a'; ctx.stroke(); });
  f.parts.forEach(function(p){ ctx.globalAlpha=clamp(p.t*2,0,1); ctx.fillStyle=p.col;
    if(p.txt){ ctx.font='bold 15px sans-serif'; ctx.textAlign='center'; ctx.fillText(p.txt,p.x,p.y); }
    else { ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill(); } ctx.globalAlpha=1; });
  ctx.restore();
  if(f.hurtFlash>0){ f.hurtFlash-=0.016; ctx.fillStyle='rgba(193,39,46,'+(0.28*Math.max(0,f.hurtFlash)/0.35)+')'; ctx.fillRect(0,0,720,540); }
  if(f.banner&&f.banner.t>0){ f.banner.t-=0.016; var ba=clamp(f.banner.t/0.5,0,1);
    ctx.save(); ctx.globalAlpha=ba; ctx.fillStyle='rgba(29,10,18,.82)'; ctx.fillRect(0,196,720,64);
    ctx.strokeStyle='#d4af37'; ctx.lineWidth=2; ctx.strokeRect(0,197,720,62);
    ctx.fillStyle='#ffe97a'; ctx.font='bold 34px sans-serif'; ctx.textAlign='center';
    ctx.fillText(f.banner.txt,360,240); ctx.restore(); }
  /* HUD */
  var hud=$('descentHud');
  if(hud){ var boss=f.boss&&!f.boss.dead?f.boss:null;
    hud.innerHTML='❤ '+Math.ceil(run.hp)+'/'+Math.round(run.maxhp)
      +' &nbsp; 😖 Stres '+Math.round(run.stress)
      +' &nbsp; 🪙 '+run.gold+' 🪵 '+run.mat+' 🚬 '+run.cig+' 🍶 '+run.alk
      +' &nbsp; Val '+f.wave+'/'+(run.mode==='survival'?'∞':f.waves)+' &nbsp; Lv '+run.level+' XP '+run.xp+'/'+run.xpNext+' 🔥x'+run.streak+(run.mode==='survival'?' ⏱ '+Math.floor(run.survivalT||0)+'s / 20:00 · Boss za '+Math.max(0,Math.ceil((run.survivalBossAt-run.survivalT)/60))+'m':'')
      +' &nbsp; Dash '+(f.dashCd>0?f.dashCd.toFixed(1):'✓')+' Bomba '+(f.bombCd>0?f.bombCd.toFixed(1):'✓')
      +(boss?'<div><b>'+boss.name+'</b> — FAZA '+boss.phase+'/3 '
        +['','SOBOVI','POKLONE MEĆE','SKAČE PO TEBI'][boss.phase]
        +'<div class="bar"><i style="width:'+clamp(boss.hp/boss.maxhp*100,0,100)+'%;background:#c1272e"></i></div></div>':'');
  }
}

/* ---------- kraj runa: summary + nagrade + povratak u grad ---------- */
function endRun(won,cause){
  screen='summary'; cancelAnimationFrame(raf); fight=null;
  var goldKept=won?run.gold:Math.floor(run.gold*0.5);
  var matKept=won?run.mat:Math.floor(run.mat*0.5);
  var trophy=won?1:0;
  meta.gold+=goldKept+meta.buildings.treasury*5; meta.mat+=matKept; meta.trophies+=trophy;
  meta.food+=run.food; meta.eggs+=run.dragonEgg||0;
  if(run.recruitToken)genRecruitPool(true);
  meta.lineup.forEach(function(id){ meta.charXp[id]=(meta.charXp[id]||0)+run.rooms*10+run.kills;
    if(meta.charXp[id]>=(meta.charLevel[id]||0)*100+100){ meta.charLevel[id]=(meta.charLevel[id]||0)+1; } });
  meta.population=8+Object.keys(meta.owned).length+Object.keys(BUILDINGS).filter(function(k){return meta.buildings[k]>0;}).length;
  meta.happiness=clamp(meta.happiness+(won?6:-6),0,100);
  if(won&&run.mode==='daily')meta.dailyDone=run.dailySeed||new Date().toDateString();
  if(won&&Math.random()<0.5)meta.eggs++;
  if(meta.buildings.brewery>0)meta.gold+=8*meta.buildings.brewery;
  if(meta.buildings.farm>0)meta.food+=2*meta.buildings.farm;
  if(won){ meta.wins++; meta.cleared=Math.max(meta.cleared,run.ex.diff);
    meta.challenges.firstWin=true; }
  if(run.stress<30)meta.challenges.noStress=true;
  if(meta.gold>=500)meta.challenges.rich=true;
  if(run.kills>=50)meta.challenges.elite5=true;
  if(!won){ meta.lineup.forEach(function(id){
      if(meta.permadeath&&id!==meta.lineup[0]){ delete meta.owned[id]; }
      else meta.injured[id]=true; });
    meta.lineup=meta.lineup.filter(function(id){return meta.owned[id];});
    if(!meta.lineup.length)meta.lineup=['ivek']; }
  saveMeta();
  dStat(function(d){ d.kills+=run.kills; d.bosses+=run.bosses; d.bestStreak=Math.max(d.bestStreak||0,run.bestStreak||0);
    if(won)d.wins++; else d.deaths++; });
  dMastery(won?35:5,meta.lineup[0],won?'Descent: ekspedicija uspjela':'Descent: ekspedicija pala');
  var mins=Math.floor(run.time/60), secs=Math.floor(run.time%60);
  var w=wrap();
  w.innerHTML='<h2>'+(won?'🏆 EKSPEDICIJA USPJELA!':'💀 EKSPEDICIJA PALA')+'</h2>'
    +'<div class="panel">'+cause+'<br>Vrijeme: '+mins+'m '+secs+'s &nbsp; Sobe: '+run.rooms
    +' &nbsp; Killovi: '+run.kills+' &nbsp; Bossovi: '+run.bosses
    +'<br>Build: '+(run.build.join(', ')||'—')
    +'<br>Nagrade u grad: 🪙 '+goldKept+' 🪵 '+matKept+(trophy?' 🏆 +1 trofej':'')
    +((run.dragonEgg)?' 🥚 +'+run.dragonEgg+' zmajevo jaje':'')
    +'<br>Level '+run.level+' · Best streak x'+run.bestStreak
    +(checkAchievements().length?'<br>🏆 Novi achievementi: '+checkAchievements().join(', '):'')
    +(won?'':'<br><span class="small">Poraz: zadrzao si 50% golda/materijala. Ekipa je ozlijedjena — ambulanta ih lijeci.</span>')
    +'<div class="recap"><b>'+(won?'Sažetak pobjede':'Sažetak pada')+'</b>'
    +'<span>Gdje: '+run.ex.name+' · Stage '+(run.stage+1)+'/3 · soba '+run.rooms+'</span>'
    +'<span>Ekipa: '+meta.lineup.map(function(id){ return CHARS[id]?CHARS[id].name:id; }).join(', ')+'</span>'
    +'<span>Stres na kraju: '+Math.round(run.stress)+'/100 · Level '+run.level+' · streak x'+run.bestStreak+'</span>'
    +(window.SMORING_MASTERY?'<span>'+SMORING_MASTERY.line()+'</span>':'')
    +'</div></div>';
  var b=document.createElement('button'); b.className='gold'; b.textContent='🏘 Natrag u grad';
  b.onclick=function(){ run=null; showTown(); }; w.appendChild(b);
}

/* ---------- ulaz iz glavnog menija ---------- */
function init(){
  var btn=$('descentBtn'); if(btn) btn.onclick=open;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init); else init();
return {open:open,close:close,_test:{getMeta:function(){return meta;},loadMeta:loadMeta,
  genStage:genStage,startExpedition:startExpedition,enterNode:enterNode,
  getRun:function(){return run;},getFight:function(){return fight;},
  stepCombat:stepCombat,applyUpgrade:applyUpgrade,upgradeBuilding:upgradeBuilding,
  recruit:recruit,endRun:endRun,EVENTS:EVENTS,UPGRADES:UPGRADES,CHARS:CHARS,
  showTown:showTown,showMap:showMap,afterRoom:afterRoom,genRecruitPool:genRecruitPool,
  useAbility:useAbility,applyConsumable:applyConsumable,checkAchievements:checkAchievements,
  startMode:startMode,showVariants:showVariants,showArsenal:showArsenal,showDragons:showDragons,
  enterNode:enterNode,getFight:function(){return fight;}}};
})();
