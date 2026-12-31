/* SMORING_STATS — statistika, postignuca, kako igrati i zasluge za cijelu igru.
   Cita (sve opcionalno, sve u try/catch): 'smoring-stats' (vlastiti, verziran),
   'smoring-mastery-meta', 'smoring-surviving-meta' + 'smoring-surviving-best',
   i ako postoji SaveSys / aktivni slot glavne igre. Nista ne brise.
   Gumbi se sami ubace u #ovStart; overlay je vlastiti (ne dira showOverlay). */
window.SMORING_STATS = (function () {
'use strict';
if (window.SMORING_STATS && window.SMORING_STATS.__v) return window.SMORING_STATS;

var VERSION = 1;
var STATS_KEY = 'smoring-stats';
var MASTERY_KEY = 'smoring-mastery-meta';
var SURV_META_KEY = 'smoring-surviving-meta';
var SURV_BEST_KEY = 'smoring-surviving-best';
var MEDAL = function (n) { return 'assets/design/medals/medal_' + n + '.png'; };
var FOOD = function (n) { return 'assets/foods-karsiori/' + n + '.png'; };

/* ---------- sigurno citanje / pisanje ---------- */
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function readJSON(k) {
  var t = lsGet(k); if (!t) return null;
  try { var o = JSON.parse(t); return (o && typeof o === 'object') ? o : null; } catch (e) { return null; }
}
function num(v) { var n = +v; return isFinite(n) && n > 0 ? n : 0; }
function countKeys(o) { var n = 0; if (o && typeof o === 'object') for (var k in o) if (o[k]) n++; return n; }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function fmt(n) { return Math.round(num(n)).toLocaleString('hr-HR'); }
function fmtTime(s) {
  s = Math.max(0, Math.floor(num(s)));
  var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return (h ? h + ':' : '') + (h && m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss;
}

/* vlastita statistika: {v, updated, counts:{}, best:{}} — tudje kljuceve cuvamo */
function readOwn() {
  var o = readJSON(STATS_KEY) || {};
  if (!o.counts || typeof o.counts !== 'object') o.counts = {};
  if (!o.best || typeof o.best !== 'object') o.best = {};
  return o;
}
function writeOwn(o) {
  if (o.v && +o.v > VERSION) return false; /* novija verzija: ne gazimo je */
  o.v = VERSION; o.updated = Date.now();
  return lsSet(STATS_KEY, JSON.stringify(o));
}
function record(key, delta) {
  if (!key) return 0;
  var o = readOwn();
  o.counts[key] = num(o.counts[key]) + (delta == null ? 1 : +delta || 0);
  writeOwn(o);
  try { checkNew(); } catch (e) {}
  return o.counts[key];
}
/* toast za novo osvojena postignuca; prvi prolaz samo zasije videna (bez spama) */
function checkNew() {
  var o = readOwn();
  var ach = achievements();
  var unlocked = ach.filter(function (a) { return a.unlocked; });
  if (!o.achSeen || typeof o.achSeen !== 'object') {
    o.achSeen = {};
    unlocked.forEach(function (a) { o.achSeen[a.id] = 1; });
    writeOwn(o); return [];
  }
  var fresh = unlocked.filter(function (a) { return !o.achSeen[a.id]; });
  if (!fresh.length) return [];
  fresh.forEach(function (a) { o.achSeen[a.id] = 1; });
  writeOwn(o);
  try {
    if (window.SMORING_MASTERY && SMORING_MASTERY.toast)
      SMORING_MASTERY.toast('🏆 POSTIGNUĆE: ' + fresh[0].name +
        (fresh.length > 1 ? ' (+' + (fresh.length - 1) + ' još)' : ''));
  } catch (e) {}
  return fresh;
}
function setBest(key, value) {
  if (!key || !isFinite(+value)) return 0;
  var o = readOwn();
  if (+value > num(o.best[key])) { o.best[key] = +value; writeOwn(o); }
  return num(o.best[key]);
}

/* ---------- skupljanje svih izvora ---------- */
function collect() {
  var own = readOwn();
  var mastery = null;
  try { if (window.SMORING_MASTERY && SMORING_MASTERY.meta) mastery = SMORING_MASTERY.meta; } catch (e) {}
  if (!mastery) mastery = readJSON(MASTERY_KEY) || {};
  var survMeta = readJSON(SURV_META_KEY) || {};
  var survBest = readJSON(SURV_BEST_KEY) || {};
  var slot = null;
  try { if (window.SaveSys && SaveSys.slot) slot = SaveSys.slot(); } catch (e) {}
  if (!slot) {
    var active = parseInt(lsGet('smoringSaveV1_active') || '1', 10);
    if (!(active >= 1 && active <= 3)) active = 1;
    slot = readJSON('smoringSaveV1_' + active);
  }
  slot = slot || {};
  var slotStats = (slot.stats && typeof slot.stats === 'object') ? slot.stats : {};
  var points = (mastery.points && typeof mastery.points === 'object') ? mastery.points : {};
  var masteryTotal = 0; for (var k in points) masteryTotal += num(points[k]);
  var c = own.counts, b = own.best;
  var exp = readJSON('smoring-expansion') || {};
  var odred = readJSON('smoringOdredV1') || {};
  var daily = readJSON('smoringDaily') || {};
  var rawStats = readJSON(STATS_KEY) || {};
  var desc = rawStats.descent || {}, descOld = rawStats.descentOld || {};
  function keysOf(o){ return (o&&typeof o==='object')?Object.keys(o).filter(function(k){return o[k];}):[]; }
  function sumVals(o){ var n=0; keysOf(o).forEach(function(k){ n+=num(o[k]); }); return n; }
  function maxVal(o){ var n=0; keysOf(o).forEach(function(k){ n=Math.max(n,num(o[k])); }); return n; }
  var dex = survMeta.dex || {};
  var bossRecs = keysOf(exp.boss).map(function(k){ return exp.boss[k]||{}; });
  var petStages = keysOf(exp.pets).map(function(k){ return num((exp.pets[k]||{}).stage); });
  var dailyDays = keysOf(daily).filter(function(k){ return /^\d{4}-\d\d-\d\d$/.test(k); }).sort();
  var dailyStreak = 0;
  if (dailyDays.length) { dailyStreak = 1;
    for (var di = dailyDays.length - 1; di > 0; di--) {
      var gap = (Date.parse(dailyDays[di]) - Date.parse(dailyDays[di-1])) / 86400000;
      if (gap === 1) dailyStreak++; else break;
    } }
  var relVals = keysOf(exp.rel).map(function(k){ return num(exp.rel[k]) || +exp.rel[k] || 0; });
  function pick() { /* prvi pozitivan od vise mogucih imena polja */
    for (var i = 0; i < arguments.length; i++) if (num(arguments[i]) > 0) return num(arguments[i]);
    return 0;
  }
  var m = {
    masteryTotal: masteryTotal,
    rituals: num(mastery.rituals), perfectDash: num(mastery.perfectDash), noHitWaves: num(mastery.noHitWaves),
    survKills: pick(survMeta.totalKills, survBest.kills, c.survKills, c.kills),
    survWins: pick(survBest.wins, c.survWins),
    survWave: pick(survBest.wave, b.survWave),
    survLevel: pick(survBest.level, b.survLevel),
    survTime: pick(survBest.time, b.survTime),
    survFloor: pick(survBest.floor, b.survFloor),
    survCoins: pick(survMeta.lifetimeCoins, c.survCoins),
    survCoinsBank: num(survMeta.coins),
    mainRuns: pick(slotStats.runsStarted, c.runs, c.mainRuns),
    mainWins: pick(slotStats.wins, c.wins, c.mainWins),
    mainDeaths: pick(slotStats.deaths, c.deaths),
    mainCoins: pick(slotStats.totalCoins, c.coins),
    furthestFloor: pick(slotStats.furthestFloor, b.furthestFloor),
    bestTime: num(slot.bestTime),
    foods: countKeys(slot.foods), items: countKeys(slot.itemsDiscovered),
    bosses: countKeys(slot.bossesBeaten),
    secrets: countKeys(survMeta.secrets),
    powerRanks: (function () { var n = 0, p = survMeta.power || {}; for (var kk in p) n += num(p[kk]); return n; })(),
    /* expansion / stands / maker */
    stands: keysOf(survMeta.standsOwned).length,
    arrows: num(survMeta.arrowsFound),
    dexWeapons: keysOf(dex.weapons).length, dexPassives: keysOf(dex.passives).length,
    dexEnemies: keysOf(dex.enemies).length, dexArcanas: keysOf(dex.arcanas).length,
    dexStands: keysOf(dex.stands).length,
    evolutions: pick(survMeta.evoCount, rawStats.evolutions, c.evolutions),
    customChars: Array.isArray(exp.customChars) ? exp.customChars.length : 0,
    fusions: keysOf(exp.fusion).length,
    petStageMax: petStages.length ? Math.max.apply(null, petStages) : 0,
    petEvolved: petStages.filter(function(x){ return x >= 1; }).length,
    petLegendary: petStages.filter(function(x){ return x >= 2; }).length,
    bossElite: bossRecs.filter(function(r){ return r.elite; }).length,
    bossCorrupted: bossRecs.filter(function(r){ return r.corrupted; }).length,
    bossDna: keysOf(exp.dna).length,
    questsDone: keysOf(exp.quests).length,
    loreSeen: keysOf(exp.lore).length,
    envEvents: keysOf(exp.collection).filter(function(k){ return k.indexOf('env:') === 0; }).length,
    rareEvents: keysOf(exp.collection).filter(function(k){ return k.indexOf('rare:') === 0; }).length,
    relMax: relVals.length ? Math.max.apply(null, relVals) : 0,
    combos: num(c.combos), mutatorWins: num(c.mutatorWins), mutatorRuns: num(c.mutatorRuns),
    xmasWins: num(c.xmasWins), dailyWins: num(c.dailyWins),
    bestStreak: pick(rawStats.bestStreak, b.bestStreak, c.bestStreak),
    survRuns: pick(rawStats.runs, c.survRuns), survEvents: num(rawStats.events),
    survTotalTime: num(rawStats.totalTime),
    /* descent odred + stari descent */
    odredChapters: keysOf(odred.done).length,
    odredHeroes: keysOf(odred.lv).length,
    odredMaxLv: maxVal(odred.lv),
    odredBuild: sumVals(odred.build),
    odredRek: num(odred.rek), odredWins: num(odred.wins),
    descRuns: num(desc.runs) + num(descOld.runs), descWins: num(desc.wins) + num(descOld.wins),
    descFightWins: num(desc.fightWins), descBosses: num(desc.bosses),
    descElites: num(desc.elites), fajrontRuns: num(desc.fajrontRuns),
    fajrontBest: pick(desc.fajrontBest, odred.rek),
    /* daily */
    dailyDays: dailyDays.length, dailyStreak: dailyStreak,
    dailyBestScore: maxVal(daily)
  };
  return { own: own, mastery: mastery, points: points, survMeta: survMeta, survBest: survBest,
           slot: slot, slotStats: slotStats, m: m };
}

/* ---------- postignuca (izvedena iz statistike + masteryja) ---------- */
/* tier 1..6 = medal_1..6 (BDragon) */
var ACH_DEF = [
  ['prvi_run',    1, 'Prvi zalogaj',        'Započni prvi run u glavnoj igri',        function (m) { return m.mainRuns; }, 1],
  ['prvi_boss',   1, 'Boss je pao',         'Pobijedi prvog bossa',                   function (m) { return m.bosses; }, 1],
  ['kat5',        2, 'Silazak u podrum',    'Dosegni kat 5',                          function (m) { return m.furthestFloor; }, 5],
  ['kat9',        3, 'Pasulj se kuha',      'Dosegni kat 9 (Pasulj Filip)',           function (m) { return m.furthestFloor; }, 9],
  ['kat12',       4, 'Kralj kafane',        'Dosegni kat 12',                         function (m) { return m.furthestFloor; }, 12],
  ['kat15',       6, 'Heavenly Table',      'Dosegni kat 15 — Veliki Gazda',          function (m) { return m.furthestFloor; }, 15],
  ['prva_pobjeda',5, 'Ivek je pun!',        'Završi cijelu glavnu igru',              function (m) { return m.mainWins; }, 1],
  ['tri_pobjede', 6, 'Legenda stola',       'Završi glavnu igru 3 puta',              function (m) { return m.mainWins; }, 3],
  ['hrana10',     2, 'Kušač',               'Otkrij 10 jela',                         function (m) { return m.foods; }, 10],
  ['hrana25',     4, 'Gurman',              'Otkrij 25 jela',                         function (m) { return m.foods; }, 25],
  ['predmeti25',  3, 'Sakupljač',           'Otkrij 25 predmeta',                     function (m) { return m.items; }, 25],
  ['bossovi10',   4, 'Strašni gost',        'Pobijedi 10 različitih bossova',         function (m) { return m.bosses; }, 10],
  ['smrti10',     2, 'Ne odustaje',         'Umri 10 puta i vrati se',                function (m) { return m.mainDeaths; }, 10],
  ['mastery50',   2, 'Stalni gost',         'Skupi 50 mastery bodova',                function (m) { return m.masteryTotal; }, 50],
  ['mastery350',  4, 'Gazdin čovjek',       'Skupi 350 mastery bodova',               function (m) { return m.masteryTotal; }, 350],
  ['mastery1200', 6, 'Veliki Gazda',        'Skupi 1200 mastery bodova',              function (m) { return m.masteryTotal; }, 1200],
  ['dash25',      3, 'Savršen dash',        '25 savršenih dashova (kroz napad)',      function (m) { return m.perfectDash; }, 25],
  ['bez_udara',   4, 'Bez ogrebotine',      '5 valova bez primljenog udarca',         function (m) { return m.noHitWaves; }, 5],
  ['rituali10',   3, 'Ritualist',           'Izvedi 10 rituala',                      function (m) { return m.rituals; }, 10],
  ['surv_kill1k', 3, 'Tisuću pala',         'Surviving: 1.000 killova ukupno',        function (m) { return m.survKills; }, 1000],
  ['surv_kill10k',5, 'Horda pada',          'Surviving: 10.000 killova ukupno',       function (m) { return m.survKills; }, 10000],
  ['surv_wave50', 4, 'Val 50',              'Surviving: dosegni val 50',              function (m) { return m.survWave; }, 50],
  ['surv_wave100',6, 'Val 100',             'Surviving: dosegni val 100 (final boss)',function (m) { return m.survWave; }, 100],
  ['surv_lv20',   3, 'Level 20',            'Surviving: dosegni level 20 u runu',     function (m) { return m.survLevel; }, 20],
  ['surv_lv40',   5, 'Level 40',            'Surviving: dosegni level 40 u runu',     function (m) { return m.survLevel; }, 40],
  ['surv_win',    5, 'Preživio!',           'Surviving: pobijedi finalnog bossa',     function (m) { return m.survWins; }, 1],
  ['surv_5min',   2, 'Pet minuta',          'Surviving: preživi 5:00 u runu',         function (m) { return m.survTime; }, 300],
  ['surv_coins',  4, 'Pun džep',            'Surviving: zaradi 5.000 novčića ukupno', function (m) { return m.survCoins; }, 5000],
  ['tajne3',      4, 'Lov na tajne',        'Surviving: pronađi 3 tajne',             function (m) { return m.secrets; }, 3]
];

/* ---- prosirenje: stands, oruzja, maker, bozic, descent, tajne, mutatori,
   petovi, fusion, rematch, daily (sve iz stvarnih spremljenih podataka) ---- */
var ACH_EXTRA = [
  /* 🏹 Standovi */
  ['arrow1',3,'🏹 Stand Arrow','Pronađi prvu Stand Arrow strelicu',function(m){return m.arrows;},1,'🏹 Standovi'],
  ['arrow3',5,'🏹 Lovac na strelice','Pronađi 3 Stand Arrow strelice',function(m){return m.arrows;},3,'🏹 Standovi'],
  ['stand1',4,'👤 Prvi Stand','Probudi prvi Stand',function(m){return m.stands;},1,'🏹 Standovi'],
  ['stand5',5,'👥 Pet Standova','Skupi 5 različitih Standova',function(m){return m.stands;},5,'🏹 Standovi'],
  ['stand12',6,'🌌 Pola kolekcije','Skupi 12 različitih Standova',function(m){return m.stands;},12,'🏹 Standovi'],
  ['stand24',6,'👑 Svi Standovi','Skupi svih 24 Standa',function(m){return m.stands;},24,'🏹 Standovi'],
  /* ⚔ Oružja i evolucija */
  ['dex_wep10',2,'⚔ Arsenal','Otkrij 10 oružja u Survivingu',function(m){return m.dexWeapons;},10,'⚔ Oružja'],
  ['dex_wep30',4,'⚔ Skladište oružja','Otkrij 30 oružja u Survivingu',function(m){return m.dexWeapons;},30,'⚔ Oružja'],
  ['dex_wep60',6,'⚔ Živa legenda arsenala','Otkrij 60 oružja/evolucija',function(m){return m.dexWeapons;},60,'⚔ Oružja'],
  ['evo1x',3,'🌟 Evolucija!','Napravi prvu evoluciju oružja',function(m){return m.evolutions;},1,'⚔ Oružja'],
  ['evo5',5,'🌟 Evolucijski majstor','Napravi 5 evolucija ukupno',function(m){return m.evolutions;},5,'⚔ Oružja'],
  ['fusion1',5,'🔀 Weapon Fusion','Spoji prvo fusion oružje',function(m){return m.fusions;},1,'⚔ Oružja'],
  ['fusion4',6,'🔀 Fusion majstor','Spoji 4 različita fusion oružja',function(m){return m.fusions;},4,'⚔ Oružja'],
  ['fusion8',6,'🔀 Sve fuzije','Spoji svih 8 fusion oružja',function(m){return m.fusions;},8,'⚔ Oružja'],
  ['dex_pas15',3,'🧿 Kolekcionar pasiva','Otkrij 15 pasiva',function(m){return m.dexPassives;},15,'⚔ Oružja'],
  ['dex_arc6',4,'🟣 Arkane','Otkrij 6 arkana',function(m){return m.dexArcanas;},6,'⚔ Oružja'],
  ['dex_arc12',6,'🟣 Sve arkane','Otkrij svih 12 arkana',function(m){return m.dexArcanas;},12,'⚔ Oružja'],
  ['dex_enemy20',3,'👹 Bestijarij','Sretni 20 vrsta neprijatelja',function(m){return m.dexEnemies;},20,'⚔ Oružja'],
  ['dex_enemy40',5,'👹 Enciklopedija horde','Sretni 40 vrsta neprijatelja',function(m){return m.dexEnemies;},40,'⚔ Oružja'],
  /* 🎨 Character Maker */
  ['maker1',2,'🎨 Prvi lik','Napravi prvog custom lika',function(m){return m.customChars;},1,'🎨 Maker'],
  ['maker3',4,'🎨 Ekipa','Napravi 3 custom lika',function(m){return m.customChars;},3,'🎨 Maker'],
  ['maker6',6,'🎨 Cijela kafana','Napravi 6 custom likova',function(m){return m.customChars;},6,'🎨 Maker'],
  /* 🎄 Božić */
  ['xmas1',4,'🎄 Deda je pao','Pobijedi Deda Mraza',function(m){return m.xmasWins;},1,'🎄 Božić'],
  ['xmas3',6,'🎄 Božićni kralj','Pobijedi Deda Mraza 3 puta',function(m){return m.xmasWins;},3,'🎄 Božić'],
  /* ♟ Descent */
  ['odred_ch1',2,'♟ Prvo poglavlje','Prijeđi prvo Descent poglavlje',function(m){return m.odredChapters;},1,'♟ Descent'],
  ['odred_ch5',4,'♟ Ekspedicija','Prijeđi 5 Descent poglavlja',function(m){return m.odredChapters;},5,'♟ Descent'],
  ['odred_ch10',6,'♟ Gospodar Descenta','Prijeđi 10 Descent poglavlja',function(m){return m.odredChapters;},10,'♟ Descent'],
  ['odred_heroes8',3,'♟ Odred raste','Skupi 8 junaka u odredu',function(m){return m.odredHeroes;},8,'♟ Descent'],
  ['odred_lv10',5,'♟ Veteran odreda','Podigni junaka na razinu 10',function(m){return m.odredMaxLv;},10,'♟ Descent'],
  ['odred_build10',4,'🏰 Graditelj','Izgradi/nadogradi 10 razina zgrada',function(m){return m.odredBuild;},10,'♟ Descent'],
  ['desc_fight25',3,'⚔ Borac odreda','Dobij 25 borbi u Descentu',function(m){return m.descFightWins;},25,'♟ Descent'],
  ['desc_boss5',5,'👹 Ubica bossova','Pobijedi 5 bossova u Descentu',function(m){return m.descBosses;},5,'♟ Descent'],
  ['fajront5',5,'🌙 Bez fajronta','Preživi 5 bossova zaredom bez fajronta',function(m){return m.fajrontBest;},5,'♟ Descent'],
  ['combo1',3,'💥 Prvi combo','Izvedi prvi Descent combo napad',function(m){return m.combos;},1,'♟ Descent'],
  ['combo10',5,'💥 Combo majstor','Izvedi 10 combo napada',function(m){return m.combos;},10,'♟ Descent'],
  ['rel60',4,'💛 Bliski prijatelji','Dovedi odnos dvaju likova na 60',function(m){return m.relMax;},60,'♟ Descent'],
  ['quests10',4,'📜 Questovi','Završi 10 character questova',function(m){return m.questsDone;},10,'♟ Descent'],
  /* 🗝 Tajne i eventi */
  ['tajne6',6,'🗝 Sve tajne','Pronađi svih 6 tajni mapa',function(m){return m.secrets;},6,'🗝 Tajne i eventi'],
  ['env4',3,'🌦 Vrijeme se mijenja','Doživi 4 environmental eventa',function(m){return m.envEvents;},4,'🗝 Tajne i eventi'],
  ['env8',5,'🌦 Gospodar vremena','Doživi svih 8 environmental eventa',function(m){return m.envEvents;},8,'🗝 Tajne i eventi'],
  ['rare4',3,'🍀 Rijetki događaji','Doživi 4 rare room eventa',function(m){return m.rareEvents;},4,'🗝 Tajne i eventi'],
  ['rare12',6,'🍀 Sve rijetkosti','Doživi svih 12 rare room eventa',function(m){return m.rareEvents;},12,'🗝 Tajne i eventi'],
  ['lore5',3,'📚 Priče iz kafane','Otključaj 5 lore zapisa',function(m){return m.loreSeen;},5,'🗝 Tajne i eventi'],
  /* 🌶 Mutatori */
  ['mut_run1',2,'🌶 Ljuta kafana','Odigraj run s mutatorom',function(m){return m.mutatorRuns;},1,'🌶 Mutatori'],
  ['mut_win1',5,'🌶 Mutator pobjeda','Pobijedi finalnog bossa s mutatorom',function(m){return m.mutatorWins;},1,'🌶 Mutatori'],
  ['mut_win3',6,'🌶 Gazdina volja','Pobijedi s mutatorom 3 puta',function(m){return m.mutatorWins;},3,'🌶 Mutatori'],
  /* 🐾 Petovi */
  ['pet_evo1',3,'🐾 Pet evolucija','Evoluiraj peta (Lv5)',function(m){return m.petStageMax;},1,'🐾 Petovi'],
  ['pet_leg1',5,'🐾 Legendarni pet','Dovedi peta do Legendary (Lv15)',function(m){return m.petStageMax;},2,'🐾 Petovi'],
  ['pet_evo3',5,'🐾 Trener petova','Evoluiraj 3 različita peta',function(m){return m.petEvolved;},3,'🐾 Petovi'],
  ['pet_leg3',6,'🐾 Legenda među petovima','3 legendarna peta',function(m){return m.petLegendary;},3,'🐾 Petovi'],
  /* ⚔ Boss rematch / DNA */
  ['rematch_elite1',4,'⭐ Elite rematch','Pobijedi Elite verziju bossa',function(m){return m.bossElite;},1,'👹 Boss rematch'],
  ['rematch_elite5',5,'⭐ Elite lovac','Pobijedi 5 Elite bossova',function(m){return m.bossElite;},5,'👹 Boss rematch'],
  ['rematch_corr1',6,'☠ Corrupted rematch','Pobijedi Corrupted verziju bossa',function(m){return m.bossCorrupted;},1,'👹 Boss rematch'],
  ['dna5',4,'🧬 Boss DNA','Skupi DNA od 5 bossova',function(m){return m.bossDna;},5,'👹 Boss rematch'],
  ['dna12',6,'🧬 Genetski inženjer','Skupi DNA od 12 bossova',function(m){return m.bossDna;},12,'👹 Boss rematch'],
  /* ☀ Daily */
  ['daily1',2,'☀ Prvi Daily','Odigraj prvi Daily run',function(m){return m.dailyDays;},1,'☀ Daily'],
  ['daily7',4,'☀ Tjedan Dailyja','Odigraj Daily 7 različitih dana',function(m){return m.dailyDays;},7,'☀ Daily'],
  ['daily_streak3',4,'🔥 Daily streak 3','Daily 3 dana zaredom',function(m){return m.dailyStreak;},3,'☀ Daily'],
  ['daily_streak7',6,'🔥 Daily streak 7','Daily 7 dana zaredom',function(m){return m.dailyStreak;},7,'☀ Daily'],
  ['daily_win1',5,'☀ Daily pobjeda','Završi Daily run pobjedom',function(m){return m.dailyWins;},1,'☀ Daily'],
  /* 🏃 Surviving ekstra */
  ['streak50',4,'🔥 Kill streak 50','Napravi kill streak od 50',function(m){return m.bestStreak;},50,'🏃 Surviving'],
  ['streak150',6,'🔥 Kill streak 150','Napravi kill streak od 150',function(m){return m.bestStreak;},150,'🏃 Surviving'],
  ['surv_runs25',3,'🏃 Stalni preživljavač','25 Surviving runova',function(m){return m.survRuns;},25,'🏃 Surviving'],
  ['surv_events25',4,'🎉 Događaji','25 eventova u Survivingu',function(m){return m.survEvents;},25,'🏃 Surviving'],
  ['surv_time1h',4,'⏱ Sat preživljavanja','Ukupno 1 sat u Survivingu',function(m){return m.survTotalTime;},3600,'🏃 Surviving'],
  ['power10',4,'💪 PowerUpovi','Kupi 10 PowerUp rangova',function(m){return m.powerRanks;},10,'🏃 Surviving'],
  ['surv_floor2',4,'⬇ Floor 2','Dosegni Floor 2 u Survivingu',function(m){return m.survFloor;},2,'🏃 Surviving']
];
ACH_DEF = ACH_DEF.concat(ACH_EXTRA);

/* id-jevi koje drugi modovi vec sami biljeze */
var ACH_ALIAS = { surv_kill1k: 'kills1k', surv_kill10k: 'kills10k', surv_wave50: 'wave50',
  surv_wave100: 'wave100', surv_lv20: 'lv20', surv_lv40: 'lv40', surv_win: 'win1', surv_coins: 'coins5k' };

function achievements(data) {
  data = data || collect();
  var known = {};
  [data.mastery.ach, data.survMeta.ach, data.slot.ach].forEach(function (o) {
    if (o && typeof o === 'object') for (var k in o) if (o[k]) known[k] = true;
  });
  return ACH_DEF.map(function (d) {
    var cur = 0; try { cur = num(d[4](data.m)); } catch (e) {}
    var goal = d[5];
    var unlocked = cur >= goal || !!known[d[0]] || !!(ACH_ALIAS[d[0]] && known[ACH_ALIAS[d[0]]]);
    return { id: d[0], tier: d[1], name: d[2], desc: d[3], cur: Math.min(cur, goal),
             goal: goal, unlocked: unlocked, medal: MEDAL(d[1]), cat: d[6] || '🏆 Općenito' };
  });
}

/* ---------- export / import svih smoring* kljuceva ---------- */
function bundleKeys() {
  var keys = {};
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf('smoring') === 0) keys[k] = localStorage.getItem(k);
    }
  } catch (e) {}
  return keys;
}
function exportBundle() {
  return JSON.stringify({ app: 'the-smoring-of-ivek', kind: 'save-bundle', v: VERSION,
    exportedAt: new Date().toISOString(), keys: bundleKeys() }, null, 1);
}
function importBundle(text) {
  text = String(text || '').trim();
  if (!text) throw new Error('Zalijepi prvo kod spremanja.');
  if (text.length > 2000000) throw new Error('Kod je prevelik (preko 2 MB).');
  var obj;
  try { obj = JSON.parse(text); } catch (e) { throw new Error('Kod nije čitljiv — jesi li zalijepio cijeli tekst?'); }
  var keys = (obj && obj.keys && typeof obj.keys === 'object') ? obj.keys : obj;
  if (!keys || typeof keys !== 'object') throw new Error('U kodu nema ključeva spremanja.');
  if (obj && obj.v && +obj.v > VERSION) throw new Error('Kod je iz novije verzije igre (v' + obj.v + ').');
  var names = Object.keys(keys).filter(function (k) { return k.indexOf('smoring') === 0; });
  if (!names.length) throw new Error('U kodu nema nijednog smoring ključa.');
  if (names.length > 200) throw new Error('Previše ključeva u kodu.');
  var written = 0;
  names.forEach(function (k) {
    var v = keys[k];
    if (v == null) return;
    if (typeof v !== 'string') { try { v = JSON.stringify(v); } catch (e) { return; } }
    if (lsSet(k, v)) written++;
  });
  if (!written) throw new Error('Spremanje nije uspjelo (localStorage nedostupan?).');
  return written;
}

/* ---------- prikaz ---------- */
var RANKS = [[0, '🍺 Gost'], [50, '🥟 Stalni gost'], [150, '🎻 Kafanski majstor'],
             [350, '👑 Gazdin čovjek'], [700, '🏆 Legenda kafane'], [1200, '☠ Veliki Gazda']];
function rankFor(p) { var r = RANKS[0][1]; RANKS.forEach(function (x) { if (p >= x[0]) r = x[1]; }); return r; }

function statCard(icon, label, value) {
  return '<div class="smStCard"><div class="smStVal">' + esc(value) + '</div>' +
         '<div class="smStLab">' + (icon ? '<img src="' + icon + '" alt="" loading="lazy" onerror="this.remove()"> ' : '') +
         esc(label) + '</div></div>';
}
function section(title, food, cards) {
  return '<h3 class="smStH3">' + (food ? '<img src="' + FOOD(food) + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
         esc(title) + '</h3><div class="smStGrid">' + cards.join('') + '</div>';
}

function statsHtml(data) {
  var m = data.m, pts = data.points;
  var medals = RANKS.map(function (r, i) {
    var on = m.masteryTotal >= r[0];
    return '<figure class="smStMedal' + (on ? ' on' : '') + '" title="' + esc(r[1]) + ' — ' + r[0] + ' bodova">' +
      '<img src="' + MEDAL(i + 1) + '" alt="' + esc(r[1]) + (on ? ' (osvojeno)' : ' (zaključano)') + '" loading="lazy" onerror="this.remove()">' +
      '<figcaption>' + r[0] + '</figcaption></figure>';
  }).join('');
  var modeNames = { main: 'Glavna igra', campaign: 'Glavna igra', christmas: 'Božić', descent: 'Descent',
                    odred: 'Descent: odred', surviving: 'Surviving', daily: 'Daily' };
  var modeCards = Object.keys(pts).filter(function (k) { return num(pts[k]) > 0; })
    .sort(function (a, b) { return num(pts[b]) - num(pts[a]); })
    .map(function (k) { return statCard('', (modeNames[k] || k) + ' mastery', fmt(pts[k])); });
  var extra = [];
  var knownCounts = { runs: 1, mainRuns: 1, wins: 1, mainWins: 1, deaths: 1, coins: 1, kills: 1,
                      survKills: 1, survWins: 1, survCoins: 1 };
  Object.keys(data.own.counts).forEach(function (k) {
    if (!knownCounts[k] && num(data.own.counts[k]) > 0) extra.push(statCard('', k, fmt(data.own.counts[k])));
  });
  var ach = achievements(data), got = ach.filter(function (a) { return a.unlocked; }).length;
  return '<div class="smStHero"><img class="smStHeroFood" src="' + FOOD('burger') + '" alt="" loading="lazy" onerror="this.remove()">' +
    '<div><div class="smStRank">' + esc(rankFor(m.masteryTotal)) + '</div>' +
    '<div class="smStSub">' + fmt(m.masteryTotal) + ' mastery bodova · 🏆 ' + got + '/' + ach.length + ' postignuća</div></div>' +
    '<img class="smStHeroFood" src="' + FOOD('cup_of_coffee') + '" alt="" loading="lazy" onerror="this.remove()"></div>' +
    '<div class="smStMedals" aria-label="Medalje po mastery rangu">' + medals + '</div>' +
    section('🍽 Glavna igra', 'meatballs', [
      statCard('', 'Runova započeto', fmt(m.mainRuns)),
      statCard('', 'Pobjeda (15 katova)', fmt(m.mainWins)),
      statCard('', 'Smrti', fmt(m.mainDeaths)),
      statCard('', 'Najdalji kat', m.furthestFloor ? fmt(m.furthestFloor) : '—'),
      statCard('', 'Najbolje vrijeme', m.bestTime ? fmtTime(m.bestTime) : '—'),
      statCard('', 'KM ukupno', fmt(m.mainCoins)),
      statCard('', 'Jela otkriveno', fmt(m.foods)),
      statCard('', 'Predmeta otkriveno', fmt(m.items)),
      statCard('', 'Bossova pobijeđeno', fmt(m.bosses))
    ]) +
    section('🏃 Surviving Ivek', 'bacon_toast', [
      statCard('', 'Killova ukupno', fmt(m.survKills)),
      statCard('', 'Najbolji val', m.survWave ? fmt(m.survWave) : '—'),
      statCard('', 'Najviši level', m.survLevel ? fmt(m.survLevel) : '—'),
      statCard('', 'Najdulje preživljavanje', m.survTime ? fmtTime(m.survTime) : '—'),
      statCard('', 'Final boss pobjeda', fmt(m.survWins)),
      statCard('', 'Najdalji floor', m.survFloor ? fmt(m.survFloor) : '—'),
      statCard('', 'Novčića zarađeno', fmt(m.survCoins)),
      statCard('', 'Novčića u banci', fmt(m.survCoinsBank)),
      statCard('', 'PowerUp rangova', fmt(m.powerRanks)),
      statCard('', 'Tajni pronađeno', fmt(m.secrets))
    ]) +
    section('🏆 Mastery i vještina', 'strawberry_cake', [
      statCard('', 'Mastery bodova', fmt(m.masteryTotal)),
      statCard('', 'Savršenih dashova', fmt(m.perfectDash)),
      statCard('', 'Valova bez udarca', fmt(m.noHitWaves)),
      statCard('', 'Rituala', fmt(m.rituals))
    ].concat(modeCards).concat(extra)) +
    '<h3 class="smStH3"><img src="' + FOOD('empty_bowl_1') + '" alt="" loading="lazy" onerror="this.remove()">💾 Prijenos spremanja</h3>' +
    '<p class="smStP">Kopiraj kod i zalijepi ga na drugom uređaju/pregledniku. Kod sadrži <b>sva</b> smoring spremanja ' +
    '(glavna igra, Descent, Surviving, mastery, statistika). Uvoz prepisuje samo ključeve iz koda.</p>' +
    '<label class="smStLab2" for="smStBundle">Kod spremanja</label>' +
    '<textarea id="smStBundle" class="smStArea" rows="4" spellcheck="false" ' +
    'placeholder="Ovdje će se pojaviti kod za kopiranje — ili zalijepi kod za uvoz"></textarea>' +
    '<div class="smStBtnRow">' +
    '<button type="button" class="smStBtn" id="smStExport">📋 Napravi i kopiraj kod</button>' +
    '<button type="button" class="smStBtn warn" id="smStImport">⬇ Uvezi kod</button></div>' +
    '<p class="smStMsg" id="smStMsg" role="status" aria-live="polite"></p>';
}

function achHtml(data) {
  var ach = achievements(data);
  var got = ach.filter(function (a) { return a.unlocked; }).length;
  function card(a) {
    var pct = a.goal ? Math.min(100, Math.round(a.cur / a.goal * 100)) : 0;
    var prog = a.goal >= 300 && /preživi|sat u Survivingu/.test(a.desc) ? fmtTime(a.cur) + ' / ' + fmtTime(a.goal)
             : fmt(a.cur) + ' / ' + fmt(a.goal);
    return '<div class="smStAch' + (a.unlocked ? ' on' : ' locked') + '">' +
      '<img src="' + a.medal + '" alt="" loading="lazy" onerror="this.remove()">' +
      '<div class="smStAchBody"><div class="smStAchName">' + (a.unlocked ? '' : '🔒 ') + esc(a.name) + '</div>' +
      '<div class="smStAchDesc">' + esc(a.desc) + '</div>' +
      '<div class="smStBar" role="progressbar" aria-valuemin="0" aria-valuemax="' + a.goal +
      '" aria-valuenow="' + a.cur + '" aria-label="' + esc(a.name) + ' napredak"><i style="width:' + pct + '%"></i></div>' +
      '<div class="smStAchProg">' + (a.unlocked ? '✔ Osvojeno · ' : '') + prog + '</div></div></div>';
  }
  var cats = [], byCat = {};
  ach.forEach(function (a) {
    if (!byCat[a.cat]) { byCat[a.cat] = []; cats.push(a.cat); }
    byCat[a.cat].push(a);
  });
  var html = '<p class="smStP smStCenter">🏆 <b>' + got + ' / ' + ach.length + '</b> osvojeno — medalja raste s težinom zadatka.</p>';
  cats.forEach(function (cat) {
    var list = byCat[cat].slice().sort(function (x, y) {
      return (y.unlocked - x.unlocked) || (x.tier - y.tier);
    });
    var cg = list.filter(function (a) { return a.unlocked; }).length;
    html += '<h3 class="smStH3">' + esc(cat) + ' <span style="margin-left:auto;font-size:.8em;color:#e8cf8a">' +
      cg + '/' + list.length + '</span></h3><div class="smStAchGrid">' + list.map(card).join('') + '</div>';
  });
  return html;
}

function helpHtml() {
  function block(food, title, body) {
    return '<section class="smStHelp"><h3 class="smStH3"><img src="' + FOOD(food) + '" alt="" loading="lazy" onerror="this.remove()">' +
      esc(title) + '</h3>' + body + '</section>';
  }
  return block('toast', '▶ Glavna igra (15 katova)', '<p class="smStP"><b>WASD</b> kretanje · <b>strelice / miš</b> pucanje · ' +
    '<b>E</b> bomba · <b>Q</b> aktivni predmet · <b>F</b> karta/pilula · <b>P/Esc</b> pauza · <b>M</b> zvuk. ' +
    'Na mobitelu: lijevi stick kreće, desni cilja i puca, 💣 bomba, ✦ aktivni.</p>' +
    '<p class="smStP">Očisti sobu da se vrata otključaju. <b>★ Treasure</b> = besplatan predmet na postolju, ' +
    '<b>T Tisak</b> = trgovina (KM), <b>☠ Boss</b> ostavlja nagradu, <b>🍷 Celler</b> je prolaz dolje. ' +
    'Tajna soba nema vrata ni oznaku na karti — otvara je samo bomba uz pravi zid. Sve što pokupiš se slaže (stacka) i vidi na liku; ' +
    'predmeti s <b>⚠ DOWNSIDE</b> imaju cijenu — pročitaj opis prije zalogaja. Nakon bossa ponekad se otvori deal portal. ' +
    'Cilj: kroz 15 katova do Velikog Gazde.</p>') +
    block('chocolate_croissant', '🎄 Christmas Update', '<p class="smStP">Kratka blagdanska igra na Katu 16: Božićni Ivek ' +
    'puše dim iz cigarete, sobe ponekad ispuste poklon, a na kraju čeka Deda Mraz u tri faze. Isti kontrole kao glavna igra.</p>') +
    block('mushroom_stew', '♟ THE DESCENT: potezni odred', '<p class="smStP">Potezni mod: gradi grad, okupljaj odred i ' +
    'biraj put ekspedicije. U borbi biraš vještine svojih likova i ciljaš neprijatelje — planiraj potez, ne žuri. ' +
    'Novim likovima i zgradama otključavaš jače ekspedicije; KM i recke trošiš u gradu, a Tura donosi nove likove.</p>') +
    block('egg_toast', '🏃 Surviving Ivek', '<p class="smStP">Ti se samo krećeš (<b>WASD / strelice / joystick</b>), oružje puca samo. ' +
    '<b>Space / DASH gumb</b> = dash kroz hordu (dash kroz napad = savršen dash i bonus), <b>Esc</b> pauza, <b>M</b> zvuk.</p>' +
    '<p class="smStP">Skupljaj zeljanice/sirnice/bureke za XP, na level-upu biraš 1 od 3. Škrinje daju novčiće i arkane, ' +
    'elite i bossovi dolaze u valovima, a oružje na Lv8 + pravi pasiv + boss škrinja = evolucija. ' +
    'Novčići se bankiraju između runova i kupuju trajne PowerUpove.</p>') +
    block('cup_of_tea', '☀ Daily i Seed run', '<p class="smStP"><b>DAILY RUN</b> = isti izazov za sve taj dan. ' +
    '<b>SEED RUN</b> = upiši seed i igraj točno tu kombinaciju soba i predmeta — podijeli seed s ekipom i usporedite prolaze.</p>') +
    block('milk_and_cookies', '🗄 Spremanje i pristupačnost', '<p class="smStP">Tri save filea u <b>SAVE FILES</b>; otključavanja i ' +
    'statistika spremaju se odmah. U pauzi <b>Save &amp; Quit</b> sprema i trenutni run. ' +
    'U postavkama/mastery opcijama imaš pomoć (manje štete), veći tekst i manje tresenja. ' +
    'Za prijenos na drugi uređaj koristi kod u <b>📊 STATISTIKA → Prijenos spremanja</b>.</p>');
}

function creditsHtml() {
  function row(name, what) {
    return '<div class="smStCredit"><b>' + esc(name) + '</b><span>' + esc(what) + '</span></div>';
  }
  return '<div class="smStHero"><img class="smStHeroFood" src="' + FOOD('strawberry_doughnut') + '" alt="" loading="lazy" onerror="this.remove()">' +
    '<div><div class="smStRank">THE SMORING OF IVEK</div>' +
    '<div class="smStSub">Balkanski kafana roguelike — napravljen s ljubavlju i burekom 🥟</div></div>' +
    '<img class="smStHeroFood" src="' + FOOD('chocolate_doughnut') + '" alt="" loading="lazy" onerror="this.remove()"></div>' +
    '<h3 class="smStH3">✨ Zasluge</h3>' +
    row('BDragon1727', 'medalje postignuća i VFX/UI elementi') +
    row('AshenThrone', 'VFX/UI elementi') +
    row('Karsiori', 'pixel-art hrana (CC0)') +
    row('Vivid Motion', 'VFX/UI elementi') +
    row('AteliZawa', 'VFX/UI elementi') +
    row('The Cooked Works', 'VFX/UI elementi') +
    '<p class="smStP smStCenter">Glazba i zvukovi nastaju u kodu, bez audio datoteka. ' +
    'Svi likovi i jela su originalna umjetnost. Hvala što igraš — vidimo se u kafani! 🍺</p>';
}

/* ---------- overlay + gumbi ---------- */
var CSS = '' +
'.smStatsRow{display:flex;gap:6px;justify-content:center;flex:none;width:min(94vw,560px);margin:2px auto}' +
'.smStatsBtn{flex:1 1 0;min-width:0;min-height:40px;padding:7px 2px 5px;border-radius:11px;cursor:pointer;' +
'background:linear-gradient(180deg,#3a1020,#1d0a12);color:#ffe9b8;border:2px solid rgba(212,175,55,.75);' +
'font:800 clamp(10px,2.9vw,13px)/1.15 system-ui,sans-serif;letter-spacing:.02em;box-shadow:0 3px 0 #0008;white-space:nowrap;overflow:hidden}' +
'.smStatsBtn:active{transform:translateY(2px);box-shadow:none}' +
'.smStatsBtn:focus-visible,.smStBtn:focus-visible,.smStTab:focus-visible,.smStClose:focus-visible{outline:3px solid #ffe97a;outline-offset:2px}' +
'#smStOverlay{position:fixed;inset:0;z-index:9998;display:none;align-items:center;justify-content:center;' +
'background:rgba(8,2,6,.78);backdrop-filter:blur(3px);' +
'padding:calc(10px + env(safe-area-inset-top,0px)) calc(10px + env(safe-area-inset-right,0px)) ' +
'calc(10px + env(safe-area-inset-bottom,0px)) calc(10px + env(safe-area-inset-left,0px))}' +
'#smStOverlay.on{display:flex}' +
'.smStPanel{width:min(680px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden;' +
'background:radial-gradient(120% 90% at 50% 0%,#3a1020 0%,#1d0a12 55%,#12060d 100%);color:#f0ddbb;' +
'border:3px double #d4af37;border-radius:18px;box-shadow:0 18px 60px #000c,0 0 42px rgba(212,175,55,.22);' +
'font:400 15px/1.5 system-ui,sans-serif}' +
'body.sm-bigtext .smStPanel{font-size:118%}' +
'.smStHead{display:flex;align-items:center;gap:8px;padding:12px 14px 8px;border-bottom:1px solid rgba(212,175,55,.35)}' +
'.smStTitle{flex:1;margin:0;font:800 clamp(19px,5vw,27px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:.06em;' +
'color:#ffe97a;text-shadow:0 2px 0 #000,0 0 22px rgba(255,170,40,.35)}' +
'.smStClose{flex:none;width:44px;height:44px;border-radius:12px;cursor:pointer;background:#2a1420;color:#ffe9b8;' +
'border:2px solid rgba(212,175,55,.7);font:800 18px system-ui}' +
'.smStTabs{display:flex;gap:6px;padding:10px 12px 0}' +
'.smStTab{flex:1 1 0;min-width:0;min-height:42px;padding:7px 2px;border-radius:11px 11px 0 0;cursor:pointer;' +
'background:#24101a;color:#e8cf8a;border:2px solid rgba(212,175,55,.4);border-bottom:none;' +
'font:800 clamp(10px,2.9vw,13px)/1.15 system-ui;white-space:nowrap;overflow:hidden}' +
'.smStTab[aria-selected="true"]{background:#4a2a10;color:#ffe97a;border-color:#d4af37}' +
'.smStBody{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:14px;' +
'border-top:2px solid #d4af37;touch-action:pan-y}' +
'.smStHero{display:flex;align-items:center;justify-content:center;gap:12px;text-align:center;margin-bottom:10px}' +
'.smStHeroFood{width:44px;height:44px;object-fit:contain;image-rendering:pixelated}' +
'.smStRank{font:800 clamp(20px,5.4vw,30px)/1.1 Georgia,serif;color:#ffe97a;text-shadow:0 2px 0 #000}' +
'.smStSub{font-size:.9em;color:#e8cf8a}' +
'.smStMedals{display:flex;justify-content:center;gap:4px;margin:4px 0 8px}' +
'.smStMedal{margin:0;text-align:center;opacity:.32;filter:grayscale(1)}' +
'.smStMedal.on{opacity:1;filter:none}' +
'.smStMedal img{width:clamp(34px,9vw,52px);height:clamp(34px,9vw,52px);object-fit:contain;image-rendering:pixelated}' +
'.smStMedal figcaption{font-size:11px;color:#e8cf8a}' +
'.smStH3{display:flex;align-items:center;gap:8px;margin:18px 0 8px;font:800 1.05em Georgia,serif;' +
'letter-spacing:.04em;color:#ffe97a;border-bottom:1px solid rgba(212,175,55,.3);padding-bottom:4px}' +
'.smStH3 img{width:28px;height:28px;object-fit:contain;image-rendering:pixelated}' +
'.smStGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:8px}' +
'.smStCard{background:linear-gradient(180deg,#2a1420,#1a0b12);border:1.5px solid rgba(212,175,55,.45);' +
'border-radius:12px;padding:9px 10px;text-align:center}' +
'.smStVal{font:800 1.35em/1.1 Georgia,serif;color:#fff3cf}' +
'.smStLab{font-size:.8em;color:#e8cf8a}' +
'.smStLab img{width:16px;height:16px;vertical-align:-3px;image-rendering:pixelated}' +
'.smStP{margin:6px 0;color:#f0ddbb}.smStCenter{text-align:center}' +
'.smStAchGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}' +
'.smStAch{display:flex;gap:10px;align-items:center;background:linear-gradient(180deg,#2a1420,#1a0b12);' +
'border:1.5px solid rgba(212,175,55,.45);border-radius:12px;padding:9px 11px}' +
'.smStAch.on{border-color:#d4af37;box-shadow:0 0 14px rgba(212,175,55,.25)}' +
'.smStAch.locked{opacity:.62}.smStAch.locked img{filter:grayscale(1)}' +
'.smStAch img{flex:none;width:46px;height:46px;object-fit:contain;image-rendering:pixelated}' +
'.smStAchBody{flex:1;min-width:0}.smStAchName{font-weight:800;color:#fff3cf}' +
'.smStAchDesc{font-size:.85em;color:#e8cf8a}' +
'.smStBar{height:8px;border-radius:5px;background:#12060d;border:1px solid rgba(212,175,55,.4);overflow:hidden;margin:5px 0 3px}' +
'.smStBar i{display:block;height:100%;background:linear-gradient(90deg,#b8860b,#ffe97a)}' +
'.smStAchProg{font-size:.78em;color:#cdb27a}' +
'.smStCredit{display:flex;justify-content:space-between;gap:12px;padding:8px 4px;' +
'border-bottom:1px solid rgba(212,175,55,.22)}.smStCredit span{color:#e8cf8a;text-align:right}' +
'.smStLab2{display:block;font-size:.85em;color:#e8cf8a;margin:8px 0 4px}' +
'.smStArea{width:100%;box-sizing:border-box;border-radius:10px;border:2px solid rgba(212,175,55,.55);' +
'background:#12060d;color:#f0ddbb;padding:9px;font:12px/1.4 monospace;resize:vertical;' +
'-webkit-user-select:text;user-select:text}' +
'.smStBtnRow{display:flex;gap:8px;flex-wrap:wrap;margin-top:9px}' +
'.smStBtn{flex:1 1 180px;min-height:46px;border-radius:12px;cursor:pointer;background:#2a1420;color:#ffe9b8;' +
'border:2px solid rgba(212,175,55,.7);font:800 14px system-ui;padding:9px 12px}' +
'.smStBtn.warn{border-color:#e58a2e}.smStBtn.armed{background:#7a1f1f;color:#fff;border-color:#ff9d8a}' +
'.smStMsg{min-height:1.4em;color:#ffe97a;font-weight:700}' +
'@media (prefers-reduced-motion:reduce){.smStatsBtn:active{transform:none}}';

var TABS = [
  ['stats', '📊 STATISTIKA', 'Statistika'],
  ['ach', '🏆 POSTIGNUĆA', 'Postignuća'],
  ['help', '❓ KAKO IGRATI', 'Kako igrati'],
  ['credits', '✨ ZASLUGE', 'Zasluge']
];
var overlay = null, bodyEl = null, titleEl = null, lastFocus = null, curTab = 'stats', importArmed = 0;

function build() {
  if (overlay) return;
  var st = document.createElement('style'); st.id = 'smStCss'; st.textContent = CSS;
  document.head.appendChild(st);
  overlay = document.createElement('div');
  overlay.id = 'smStOverlay';
  overlay.innerHTML =
    '<div class="smStPanel" role="dialog" aria-modal="true" aria-labelledby="smStTitle">' +
    '<div class="smStHead"><h2 class="smStTitle" id="smStTitle">📊 STATISTIKA</h2>' +
    '<button type="button" class="smStClose" id="smStClose" aria-label="Zatvori">✕</button></div>' +
    '<div class="smStTabs" role="tablist" aria-label="Statistika, postignuća, pomoć i zasluge">' +
    TABS.map(function (t) {
      return '<button type="button" role="tab" class="smStTab" id="smStTab-' + t[0] + '" data-tab="' + t[0] +
        '" aria-selected="false" aria-controls="smStBody" aria-label="' + t[2] + '">' + t[1] + '</button>';
    }).join('') + '</div>' +
    '<div class="smStBody" id="smStBody" role="tabpanel" tabindex="0"></div></div>';
  document.body.appendChild(overlay);
  bodyEl = overlay.querySelector('#smStBody');
  titleEl = overlay.querySelector('#smStTitle');
  overlay.querySelector('#smStClose').addEventListener('click', close);
  overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) close(); });
  Array.prototype.forEach.call(overlay.querySelectorAll('.smStTab'), function (btn) {
    btn.addEventListener('click', function () { show(btn.getAttribute('data-tab')); });
    btn.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var i = TABS.map(function (t) { return t[0]; }).indexOf(curTab);
      i = (i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
      show(TABS[i][0]);
      var nb = overlay.querySelector('#smStTab-' + TABS[i][0]); if (nb) nb.focus();
    });
  });
  overlay.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = overlay.querySelectorAll('button,textarea,[tabindex="0"]');
    var list = Array.prototype.filter.call(f, function (el) { return !el.disabled && el.offsetParent !== null; });
    if (!list.length) return;
    var first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}

function bindBundle() {
  var area = bodyEl.querySelector('#smStBundle'); if (!area) return;
  var msg = bodyEl.querySelector('#smStMsg');
  var exp = bodyEl.querySelector('#smStExport');
  var imp = bodyEl.querySelector('#smStImport');
  exp.addEventListener('click', function () {
    area.value = exportBundle();
    area.focus(); area.select();
    function done(ok) {
      msg.textContent = ok ? '✔ Kod je kopiran — zalijepi ga na drugom uređaju.'
                           : 'Kod je u okviru — kopiraj ga ručno (dugi pritisak / Ctrl+C).';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(area.value).then(function () { done(true); }, function () { done(false); });
    } else {
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      done(ok);
    }
  });
  imp.addEventListener('click', function () {
    if (Date.now() > importArmed) { /* prvi klik = potvrda, drugi = uvoz */
      importArmed = Date.now() + 5000;
      imp.classList.add('armed');
      imp.textContent = '⚠ Sigurno? Prepiši spremanja iz koda';
      msg.textContent = 'Uvoz prepisuje spremanja ključevima iz koda. Klikni ponovno za potvrdu.';
      setTimeout(function () {
        imp.classList.remove('armed'); imp.textContent = '⬇ Uvezi kod';
      }, 5000);
      return;
    }
    importArmed = 0;
    imp.classList.remove('armed'); imp.textContent = '⬇ Uvezi kod';
    try {
      var n = importBundle(area.value);
      msg.textContent = '✔ Uvezeno ' + n + ' ključeva. Osvježi stranicu da igra učita nova spremanja.';
      show('stats', true);
      var m2 = bodyEl.querySelector('#smStMsg');
      if (m2) m2.textContent = '✔ Uvezeno ' + n + ' ključeva. Osvježi stranicu da igra učita nova spremanja.';
    } catch (err) {
      msg.textContent = '⚠ ' + (err && err.message ? err.message : 'Uvoz nije uspio.');
    }
  });
}

function show(tab, keepScroll) {
  build();
  curTab = TABS.some(function (t) { return t[0] === tab; }) ? tab : 'stats';
  var data = collect();
  /* bigText: mastery opcija i/ili body klasa */
  try {
    var big = document.body.classList.contains('sm-bigtext') ||
      (window.SMORING_MASTERY && SMORING_MASTERY.opts && SMORING_MASTERY.opts().bigText) ||
      !!(data.mastery.opts && data.mastery.opts.bigText);
    overlay.classList.toggle('sm-bigtext', !!big);
    if (big) document.body.classList.add('sm-bigtext');
  } catch (e) {}
  Array.prototype.forEach.call(overlay.querySelectorAll('.smStTab'), function (btn) {
    btn.setAttribute('aria-selected', btn.getAttribute('data-tab') === curTab ? 'true' : 'false');
  });
  titleEl.textContent = TABS.filter(function (t) { return t[0] === curTab; })[0][1];
  var scroll = keepScroll ? bodyEl.scrollTop : 0;
  bodyEl.innerHTML = curTab === 'ach' ? achHtml(data)
                   : curTab === 'help' ? helpHtml()
                   : curTab === 'credits' ? creditsHtml()
                   : statsHtml(data);
  if (curTab === 'stats') bindBundle();
  bodyEl.scrollTop = scroll;
}

function open(tab) {
  build();
  lastFocus = document.activeElement;
  show(tab || 'stats');
  overlay.classList.add('on');
  var c = overlay.querySelector('#smStClose'); if (c) c.focus();
}
function close() {
  if (!overlay) return;
  overlay.classList.remove('on');
  importArmed = 0;
  if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  lastFocus = null;
}
function isOpen() { return !!(overlay && overlay.classList.contains('on')); }

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); close(); }
}, true);

function injectButtons() {
  var ov = document.getElementById('ovStart');
  if (!ov || document.getElementById('smStatsRow')) return !!ov;
  build();
  var row = document.createElement('div');
  row.className = 'smStatsRow'; row.id = 'smStatsRow';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Statistika, postignuća, pomoć i zasluge');
  TABS.forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'smStatsBtn';
    b.id = 'smStatsBtn-' + t[0];
    b.textContent = t[1];
    b.setAttribute('aria-label', 'Otvori: ' + t[2]);
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', function () { open(t[0]); });
    row.appendChild(b);
  });
  var keys = ov.querySelector('.keys');
  if (keys && keys.parentNode === ov) ov.insertBefore(row, keys);
  else ov.appendChild(row);
  return true;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectButtons);
} else {
  injectButtons();
}
/* ako se skripta ucita prije #ovStart-a, pokusaj jos par puta */
var tries = 0;
var iv = setInterval(function () {
  if (injectButtons() || ++tries > 20) clearInterval(iv);
}, 250);

return {
  __v: VERSION, version: VERSION,
  open: open, close: close, isOpen: isOpen, show: show,
  refresh: function () { if (isOpen()) show(curTab, true); },
  record: record, bump: record, setBest: setBest, checkNew: checkNew,
  get: collect, achievements: achievements,
  exportBundle: exportBundle, importBundle: importBundle,
  injectButtons: injectButtons
};
})();
