/* =====================================================================
   VFX50 — 50 novih efekata (deep pass D), generirano: art_vfx50.py
   NE UREDUJ RUCNO — mijenjaj alati-za-crtanje/art_vfx50.py i pokreni ga.

   Kategorije: impact (dynamic impact), elemental (reakcije), stand
   (signature), boss (cinematic), world (living world loopovi),
   balkan. Stripovi: assets/vfx50/<id>.png, 8 okvira 128x128,
   prozirno, jasne siluete (oblik se cita po imenu), bez blob glow-a.
   Referentne slike bile su samo inspiracija; nijedan piksel nije
   kopiran i nijedna slika se ne prikazuje u igri.

   Integracija (postojeci VFX se NE mijenja i NE prepisuje):
   - Ako je SURVIVING ucitan, register() doda svih 50 u
     SURVIVING._test.VFX (samo kljuceve koji fale) pa spawn() ide
     kroz postojeci spawnVfx(name,x,y,size,rot,opts) s nasim
     layer/blend/priority/critical — cap, prioriteti i reduced-motion
     pravila hosta vrijede u potpunosti. Ako host vrati null
     (reduced/cap), spawn vraca null i NE zaobilazi ga overlayem.
   - Bez SURVIVING-a (npr. drugi mod / test stranica) spawn() crta na
     vlastiti canvas overlay (pointer-events:none) s istim
     prioritetima, capom i reduced-motion pravilima.
   - Ucitan prije surviving.js? register se ponavlja dok se host ne
     pojavi (do ~15 s), pa redoslijed script oznaka nije kritican;
     preporuka: iza surviving.js.

   API:
     SMORING_VFX50.list() / byCategory('balkan') / get(id)
     SMORING_VFX50.spawn(id, x, y, size?, rot?, opts?)
     SMORING_VFX50.spawnReaction('fire','ice', x, y, size?)  // para->efekt
     SMORING_VFX50.preload() / register() / reducedMotion()
     SMORING_VFX50.overlay.spawn/clear  (prisilni overlay, za testove)
     SMORING_VFX50.drawPreview(ctx, id, frame, x, y, size)
   ===================================================================== */
window.SMORING_VFX50 = (function () {
'use strict';
if (window.SMORING_VFX50 && window.SMORING_VFX50.__v) return window.SMORING_VFX50;

var EFFECTS = [
 {
  "id": "v50_impact_heavy_slash",
  "category": "impact",
  "frames": 8,
  "fps": 20,
  "loop": false,
  "layer": 1,
  "blend": "lighter",
  "priority": 55,
  "size": 170,
  "label": "Teški rez",
  "use": "crit / heavy melee pogodak na neprijatelju"
 },
 {
  "id": "v50_impact_starburst",
  "category": "impact",
  "frames": 8,
  "fps": 20,
  "loop": false,
  "layer": 1,
  "blend": "lighter",
  "priority": 55,
  "size": 150,
  "label": "Zvijezda udara",
  "use": "boksacki / knockback pogodak"
 },
 {
  "id": "v50_impact_shockring",
  "category": "impact",
  "frames": 8,
  "fps": 18,
  "loop": false,
  "layer": 0,
  "blend": "lighter",
  "priority": 45,
  "size": 260,
  "label": "Udarni prsten",
  "use": "slam / AoE doseg na podu"
 },
 {
  "id": "v50_impact_ground_rupture",
  "category": "impact",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 0,
  "blend": "source-over",
  "priority": 45,
  "size": 280,
  "label": "Pukotina tla",
  "use": "ground slam, boss doskok"
 },
 {
  "id": "v50_impact_spike_eruption",
  "category": "impact",
  "frames": 8,
  "fps": 18,
  "loop": false,
  "layer": 1,
  "blend": "source-over",
  "priority": 55,
  "size": 220,
  "label": "Kamene bodlje",
  "use": "teski stil / zemljani AoE"
 },
 {
  "id": "v50_impact_fist_slam",
  "category": "impact",
  "frames": 8,
  "fps": 20,
  "loop": false,
  "layer": 1,
  "blend": "source-over",
  "priority": 55,
  "size": 170,
  "label": "Šaka odozgo",
  "use": "stand / boks završni udarac"
 },
 {
  "id": "v50_impact_claw_triple",
  "category": "impact",
  "frames": 8,
  "fps": 20,
  "loop": false,
  "layer": 1,
  "blend": "source-over",
  "priority": 55,
  "size": 170,
  "label": "Trostruke kandže",
  "use": "divlji stil / zvijer pogodak"
 },
 {
  "id": "v50_impact_chain_bind",
  "category": "impact",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 1,
  "blend": "source-over",
  "priority": 55,
  "size": 200,
  "label": "Lančano vezanje",
  "use": "root / stun / vezani neprijatelj"
 },
 {
  "id": "v50_elem_lightning_strike",
  "category": "elemental",
  "frames": 8,
  "fps": 22,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 80,
  "size": 300,
  "label": "Udar munje",
  "use": "munja s neba na metu"
 },
 {
  "id": "v50_elem_fire_burst",
  "category": "elemental",
  "frames": 8,
  "fps": 18,
  "loop": false,
  "layer": 1,
  "blend": "lighter",
  "priority": 55,
  "size": 230,
  "label": "Vatreni prasak",
  "use": "vatra / eksplozija goriva"
 },
 {
  "id": "v50_elem_ice_explosion",
  "category": "elemental",
  "frames": 8,
  "fps": 18,
  "loop": false,
  "layer": 1,
  "blend": "source-over",
  "priority": 55,
  "size": 240,
  "label": "Ledeni prasak",
  "use": "led / smrzavanje pukne"
 },
 {
  "id": "v50_elem_poison_cloud",
  "category": "elemental",
  "frames": 8,
  "fps": 14,
  "loop": false,
  "layer": 0,
  "blend": "source-over",
  "priority": 45,
  "size": 260,
  "label": "Oblak otrova",
  "use": "otrovna lokva / DoT zona"
 },
 {
  "id": "v50_elem_steam_burst",
  "category": "elemental",
  "frames": 8,
  "fps": 18,
  "loop": false,
  "layer": 1,
  "blend": "source-over",
  "priority": 55,
  "size": 230,
  "label": "Parni prasak",
  "use": "reakcija vatra+voda/led"
 },
 {
  "id": "v50_elem_plasma_arc",
  "category": "elemental",
  "frames": 8,
  "fps": 22,
  "loop": false,
  "layer": 1,
  "blend": "lighter",
  "priority": 55,
  "size": 220,
  "label": "Plazma luk",
  "use": "reakcija munja+magija, chain lightning"
 },
 {
  "id": "v50_elem_sun_strike",
  "category": "elemental",
  "frames": 8,
  "fps": 18,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 80,
  "size": 320,
  "label": "Sunčev stup",
  "use": "sveti udar s neba"
 },
 {
  "id": "v50_elem_black_hole",
  "category": "elemental",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 2,
  "blend": "source-over",
  "priority": 80,
  "size": 320,
  "label": "Crna rupa",
  "use": "gravitacija / void ultimate"
 },
 {
  "id": "v50_stand_manifestation",
  "category": "stand",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 80,
  "size": 320,
  "label": "Manifestacija Standa",
  "use": "Stand se pojavljuje iza Iveka"
 },
 {
  "id": "v50_stand_barrage",
  "category": "stand",
  "frames": 8,
  "fps": 22,
  "loop": false,
  "layer": 1,
  "blend": "lighter",
  "priority": 55,
  "size": 260,
  "label": "Barrage šaka",
  "use": "brzi niz Stand udaraca"
 },
 {
  "id": "v50_stand_time_stop",
  "category": "stand",
  "frames": 8,
  "fps": 14,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 80,
  "size": 340,
  "label": "Zaustavljeno vrijeme",
  "use": "time stop aktivacija"
 },
 {
  "id": "v50_stand_finisher",
  "category": "stand",
  "frames": 8,
  "fps": 18,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 80,
  "size": 380,
  "label": "Stand finisher",
  "use": "ultimate završni prasak"
 },
 {
  "id": "v50_stand_awakening",
  "category": "stand",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 80,
  "size": 340,
  "label": "Buđenje Standa",
  "use": "Stand Arrow / evolucija Standa"
 },
 {
  "id": "v50_stand_soul_drain",
  "category": "stand",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 1,
  "blend": "lighter",
  "priority": 55,
  "size": 220,
  "label": "Iscjeđivanje duše",
  "use": "soul drain / lifesteal"
 },
 {
  "id": "v50_stand_reality_crack",
  "category": "stand",
  "frames": 8,
  "fps": 18,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 80,
  "size": 320,
  "label": "Pukotina stvarnosti",
  "use": "dimenzijski rez / erase"
 },
 {
  "id": "v50_stand_dimension_fold",
  "category": "stand",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 80,
  "size": 300,
  "label": "Savijanje dimenzije",
  "use": "teleport / portal otvaranje"
 },
 {
  "id": "v50_boss_telegraph",
  "category": "boss",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 0,
  "blend": "lighter",
  "priority": 100,
  "size": 420,
  "label": "Boss telegraf",
  "use": "opasna zona — uvijek vidljiva, critical"
 },
 {
  "id": "v50_boss_phase_shift",
  "category": "boss",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 100,
  "size": 420,
  "label": "Promjena faze",
  "use": "boss ulazi u novu fazu, critical"
 },
 {
  "id": "v50_boss_rage_eyes",
  "category": "boss",
  "frames": 8,
  "fps": 14,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 100,
  "size": 380,
  "label": "Oči bijesa",
  "use": "boss najava u mraku, critical"
 },
 {
  "id": "v50_boss_soul_skull",
  "category": "boss",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 80,
  "size": 340,
  "label": "Lubanja bossa",
  "use": "boss smrt / duša bossa"
 },
 {
  "id": "v50_boss_chain_prison",
  "category": "boss",
  "frames": 8,
  "fps": 14,
  "loop": false,
  "layer": 1,
  "blend": "source-over",
  "priority": 80,
  "size": 340,
  "label": "Lančani zatvor",
  "use": "boss vezan / prekinut napad"
 },
 {
  "id": "v50_boss_void_portal",
  "category": "boss",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 80,
  "size": 360,
  "label": "Void portal",
  "use": "boss prizivanje / ulaz"
 },
 {
  "id": "v50_boss_crown_fall",
  "category": "boss",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 2,
  "blend": "lighter",
  "priority": 80,
  "size": 340,
  "label": "Pad krune",
  "use": "boss poražen / kruna pada"
 },
 {
  "id": "v50_boss_arena_ring",
  "category": "boss",
  "frames": 8,
  "fps": 14,
  "loop": false,
  "layer": 0,
  "blend": "lighter",
  "priority": 100,
  "size": 480,
  "label": "Prsten arene",
  "use": "arena se zatvara, critical"
 },
 {
  "id": "v50_world_lantern_glow",
  "category": "world",
  "frames": 8,
  "fps": 8,
  "loop": true,
  "layer": 0,
  "blend": "lighter",
  "priority": 10,
  "size": 150,
  "label": "Svjetlo fenjera",
  "use": "Utvrda / ulica, ambijent loop"
 },
 {
  "id": "v50_world_chimney_smoke",
  "category": "world",
  "frames": 8,
  "fps": 8,
  "loop": true,
  "layer": 0,
  "blend": "source-over",
  "priority": 10,
  "size": 170,
  "label": "Dim iz dimnjaka",
  "use": "kuće u Utvrdi, ambijent loop"
 },
 {
  "id": "v50_world_falling_leaves",
  "category": "world",
  "frames": 8,
  "fps": 8,
  "loop": true,
  "layer": 0,
  "blend": "source-over",
  "priority": 10,
  "size": 240,
  "label": "Lišće pada",
  "use": "jesen / park, ambijent loop"
 },
 {
  "id": "v50_world_snowfall",
  "category": "world",
  "frames": 8,
  "fps": 8,
  "loop": true,
  "layer": 0,
  "blend": "source-over",
  "priority": 10,
  "size": 300,
  "label": "Snijeg",
  "use": "Božić / zima, ambijent loop"
 },
 {
  "id": "v50_world_torch_flicker",
  "category": "world",
  "frames": 8,
  "fps": 10,
  "loop": true,
  "layer": 0,
  "blend": "lighter",
  "priority": 10,
  "size": 140,
  "label": "Baklja treperi",
  "use": "zidne baklje, ambijent loop"
 },
 {
  "id": "v50_world_fireplace",
  "category": "world",
  "frames": 8,
  "fps": 10,
  "loop": true,
  "layer": 0,
  "blend": "lighter",
  "priority": 10,
  "size": 170,
  "label": "Kamin",
  "use": "kuća / kafana interijer loop"
 },
 {
  "id": "v50_world_fireflies",
  "category": "world",
  "frames": 8,
  "fps": 8,
  "loop": true,
  "layer": 0,
  "blend": "lighter",
  "priority": 10,
  "size": 260,
  "label": "Krijesnice",
  "use": "noćna livada, ambijent loop"
 },
 {
  "id": "v50_world_rain_streaks",
  "category": "world",
  "frames": 8,
  "fps": 12,
  "loop": true,
  "layer": 0,
  "blend": "source-over",
  "priority": 10,
  "size": 320,
  "label": "Kiša",
  "use": "oluja / kišna mapa loop"
 },
 {
  "id": "v50_balkan_burek_tornado",
  "category": "balkan",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 1,
  "blend": "source-over",
  "priority": 55,
  "size": 280,
  "label": "Burek tornado",
  "use": "burek vrti sve oko sebe"
 },
 {
  "id": "v50_balkan_pivska_eksplozija",
  "category": "balkan",
  "frames": 8,
  "fps": 18,
  "loop": false,
  "layer": 1,
  "blend": "source-over",
  "priority": 55,
  "size": 260,
  "label": "Pivska eksplozija",
  "use": "krigla puca u pjenu"
 },
 {
  "id": "v50_balkan_sarma_stit",
  "category": "balkan",
  "frames": 8,
  "fps": 14,
  "loop": false,
  "layer": 1,
  "blend": "lighter",
  "priority": 55,
  "size": 240,
  "label": "Sarma štit",
  "use": "štit od sarme oko lika"
 },
 {
  "id": "v50_balkan_cvarak_meteor",
  "category": "balkan",
  "frames": 8,
  "fps": 18,
  "loop": false,
  "layer": 1,
  "blend": "lighter",
  "priority": 55,
  "size": 280,
  "label": "Čvarak meteor",
  "use": "čvarci padaju s neba i prskaju"
 },
 {
  "id": "v50_balkan_ajvar_wave",
  "category": "balkan",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 0,
  "blend": "source-over",
  "priority": 45,
  "size": 320,
  "label": "Ajvar val",
  "use": "crveni val preko poda"
 },
 {
  "id": "v50_balkan_paprika_storm",
  "category": "balkan",
  "frames": 8,
  "fps": 16,
  "loop": false,
  "layer": 1,
  "blend": "source-over",
  "priority": 55,
  "size": 280,
  "label": "Paprika oluja",
  "use": "crveni tornado s paprikama"
 },
 {
  "id": "v50_balkan_kafana_aura",
  "category": "balkan",
  "frames": 8,
  "fps": 12,
  "loop": false,
  "layer": 0,
  "blend": "lighter",
  "priority": 35,
  "size": 300,
  "label": "Kafana aura",
  "use": "glazba / kafana buff zona"
 },
 {
  "id": "v50_balkan_stolica_break",
  "category": "balkan",
  "frames": 8,
  "fps": 18,
  "loop": false,
  "layer": 1,
  "blend": "source-over",
  "priority": 55,
  "size": 240,
  "label": "Stolica se lomi",
  "use": "kafanska stolica kao oružje"
 },
 {
  "id": "v50_balkan_spek_blades",
  "category": "balkan",
  "frames": 8,
  "fps": 20,
  "loop": false,
  "layer": 1,
  "blend": "source-over",
  "priority": 55,
  "size": 260,
  "label": "Špek oštrice",
  "use": "špek leti kao oštrica"
 },
 {
  "id": "v50_balkan_rakija_breath",
  "category": "balkan",
  "frames": 8,
  "fps": 18,
  "loop": false,
  "layer": 1,
  "blend": "lighter",
  "priority": 55,
  "size": 300,
  "label": "Rakija dah",
  "use": "vatreni dah iz boce rakije"
 }
];
var BY_ID = {};
EFFECTS.forEach(function (e) { BY_ID[e.id] = e; });

/* putanja stripova relativno na ovu skriptu (assets/data/ -> assets/vfx50/) */
var BASE = 'assets/vfx50/';
try {
  var src = (document.currentScript && document.currentScript.src) || '';
  if (src) BASE = src.replace(/assets\/data\/[^/]+$/, 'assets/vfx50/');
} catch (e) {}
EFFECTS.forEach(function (e) { e.src = BASE + e.id + '.png'; });

function reducedMotion() {
  try {
    if (window.SURVIVING && SURVIVING._test && SURVIVING._test.REDUCED != null)
      return !!SURVIVING._test.REDUCED;
  } catch (e) {}
  try { return !!(window.matchMedia &&
    matchMedia('(prefers-reduced-motion: reduce)').matches); }
  catch (e) { return false; }
}

function host() {
  try {
    var t = window.SURVIVING && SURVIVING._test;
    return (t && t.VFX && typeof t.spawnVfx === 'function') ? t : null;
  } catch (e) { return null; }
}

/* Dodaj u host VFX tablicu samo sto fali — postojeci efekti netaknuti. */
var registered = 0;
function register() {
  var t = host();
  if (!t) return 0;
  var added = 0;
  EFFECTS.forEach(function (e) {
    if (!t.VFX[e.id]) { t.VFX[e.id] = [e.frames, e.fps, e.src]; added++; }
  });
  registered += added;
  return added;
}
/* host se mozda ucitava poslije nas: pokusavaj ~15 s, pa stani */
(function poll(n) {
  if (register() || host() || n <= 0) return;
  setTimeout(function () { poll(n - 1); }, 500);
})(30);

var IMG = {};
function img(e) {
  if (!IMG[e.id]) { var i = new Image(); i.src = e.src; IMG[e.id] = i; }
  return IMG[e.id];
}
function preload() { EFFECTS.forEach(img); }

/* ---------- canvas overlay (fallback bez hosta) ---------- */
var ov = { cv: null, ctx: null, list: [], raf: 0, last: 0, seq: 0 };
var OV_CAP = 24;
function overlayCanvas() {
  if (ov.cv) return ov.cv;
  var cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;' +
    'pointer-events:none;z-index:60;';
  (document.body || document.documentElement).appendChild(cv);
  ov.cv = cv; ov.ctx = cv.getContext('2d');
  return cv;
}
function overlaySpawn(e, x, y, size, rot, opts) {
  opts = opts || {};
  var reduced = reducedMotion();
  var pri = opts.priority != null ? opts.priority : e.priority;
  var critical = !!opts.critical || pri >= 100;
  if (reduced && !critical) {
    if (pri < 35) return null;               /* ambijent se gasi */
    size = (size || e.size) * (pri >= 80 ? 0.92 : 0.82);
  }
  if (ov.list.length >= OV_CAP) {
    var low = -1, lowPri = Infinity;
    ov.list.forEach(function (v, i) {
      if (!v.critical && v.priority < lowPri) { lowPri = v.priority; low = i; }
    });
    if (low < 0 || (pri < lowPri && !critical)) return null;
    ov.list.splice(low, 1);
  }
  overlayCanvas();
  if (opts.eventId) {
    var dup = ov.list.filter(function (o) {
      return o.eventId === opts.eventId && o.e.id === e.id;
    })[0];
    if (dup) return dup;
  }
  var v = { e: e, x: x, y: y, size: size || e.size, rot: rot || 0, t: 0,
    eventId: opts.eventId || null, frame: 0,
    attach: opts.attach || null, attachDx: opts.attachDx || 0,
    attachDy: opts.attachDy || 0, killOnDetach: !!opts.killOnDetach,
    dur: (e.frames / e.fps) * (reduced && !critical ? 0.85 : 1),
    layer: opts.layer != null ? opts.layer : e.layer,
    blend: opts.blend || e.blend, priority: pri, critical: critical,
    loop: !!opts.loop || e.loop, seq: ++ov.seq };
  ov.list.push(v);
  img(e);
  if (!ov.raf) { ov.last = performance.now(); ov.raf = requestAnimationFrame(overlayTick); }
  return v;
}
function overlayTick(now) {
  ov.raf = 0;
  var dt = Math.min(0.05, (now - ov.last) / 1000); ov.last = now;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = window.innerWidth, h = window.innerHeight;
  if (ov.cv.width !== w * dpr || ov.cv.height !== h * dpr) {
    ov.cv.width = w * dpr; ov.cv.height = h * dpr;
  }
  var ctx = ov.ctx, reduced = reducedMotion();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = false;
  ov.list = ov.list.filter(function (v) {
    if (v.attach) {
      if (v.attach.dead || (v.attach.hp != null && v.attach.hp <= 0)) {
        if (v.killOnDetach) return false;
        v.attach = null;
      } else { v.x = v.attach.x + v.attachDx; v.y = v.attach.y + v.attachDy; }
    }
    v.t += dt;
    return v.t <= 30 && (v.loop || v.t < v.dur);
  });
  ov.list.slice().sort(function (a, b) {
    return (a.layer - b.layer) || (a.priority - b.priority) || (a.seq - b.seq);
  }).forEach(function (v) {
    var im = img(v.e);
    if (!im.complete || !im.naturalWidth) return;
    var f = Math.floor((v.loop ? (v.t * v.e.fps) % v.e.frames
                               : v.t * v.e.fps));
    if (reduced && !v.critical && !v.loop) f = Math.floor(f / 2) * 2;
    f = Math.max(0, Math.min(v.e.frames - 1, f));
    if (!v.loop) f = Math.max(v.frame || 0, f);
    v.frame = f;
    ctx.save();
    ctx.translate(v.x, v.y);
    if (v.rot) ctx.rotate(v.rot);
    ctx.globalCompositeOperation = v.blend;
    ctx.globalAlpha = v.loop ? 1
      : Math.max(0, Math.min(1, 1.15 - v.t / v.dur)) *
        (reduced && !v.critical ? 0.85 : 1);
    ctx.drawImage(im, f * (im.naturalWidth / v.e.frames), 0, im.naturalWidth / v.e.frames, im.naturalHeight,
                  -v.size / 2, -v.size / 2, v.size, v.size);
    ctx.restore();
  });
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (ov.list.length) ov.raf = requestAnimationFrame(overlayTick);
  else ctx.clearRect(0, 0, w, h);
}

/* ---------- javni spawn ---------- */
function spawn(id, x, y, size, rot, opts) {
  var e = BY_ID[id];
  if (!e) return null;
  opts = opts || {};
  var t = host();
  if (t && !opts.overlay) {
    register();
    /* host odlucuje o capu/reduced-motionu; null znaci "ne sad" */
    return t.spawnVfx(id, x, y, size || e.size, rot || 0, {
      layer: opts.layer != null ? opts.layer : e.layer,
      blend: opts.blend || e.blend,
      priority: opts.priority != null ? opts.priority : e.priority,
      critical: !!opts.critical || e.priority >= 100,
      eventId: opts.eventId || null, seed: opts.seed,
      loop: !!opts.loop || e.loop,
      attach: opts.attach || null,
      attachDx: opts.attachDx || 0, attachDy: opts.attachDy || 0,
      killOnDetach: !!opts.killOnDetach
    });
  }
  return overlaySpawn(e, x, y, size, rot, opts);
}

/* elemental reactions: par elemenata -> efekt (redoslijed nebitan) */
var REACTIONS = {
  'fire+ice': 'v50_elem_steam_burst', 'fire+water': 'v50_elem_steam_burst',
  'lightning+magic': 'v50_elem_plasma_arc',
  'lightning+water': 'v50_elem_lightning_strike',
  'fire+poison': 'v50_elem_fire_burst', 'ice+poison': 'v50_elem_ice_explosion',
  'holy+void': 'v50_stand_reality_crack', 'void+void': 'v50_elem_black_hole',
  'fire+fire': 'v50_elem_fire_burst', 'ice+ice': 'v50_elem_ice_explosion',
  'lightning+lightning': 'v50_elem_lightning_strike',
  'poison+poison': 'v50_elem_poison_cloud', 'holy+holy': 'v50_elem_sun_strike'
};
function spawnReaction(a, b, x, y, size, opts) {
  var id = REACTIONS[a + '+' + b] || REACTIONS[b + '+' + a];
  return id ? spawn(id, x, y, size, 0, opts) : null;
}

function drawPreview(ctx, id, frame, x, y, size) {
  var e = BY_ID[id]; if (!e) return false;
  var im = img(e);
  if (!im.complete || !im.naturalWidth) return false;
  var f = Math.max(0, Math.min(e.frames - 1, frame | 0));
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.globalCompositeOperation = e.blend;
  ctx.drawImage(im, f * (im.naturalWidth / v.e.frames), 0, im.naturalWidth / v.e.frames, im.naturalHeight, x - size / 2, y - size / 2, size, size);
  ctx.restore();
  return true;
}

return {
  __v: 1,
  EFFECTS: EFFECTS,
  list: function () { return EFFECTS.map(function (e) { return e.id; }); },
  byCategory: function (cat) {
    return EFFECTS.filter(function (e) { return e.category === cat; });
  },
  categories: ['impact', 'elemental', 'stand', 'boss', 'world', 'balkan'],
  get: function (id) { return BY_ID[id] || null; },
  spawn: spawn,
  spawnReaction: spawnReaction,
  reactions: REACTIONS,
  register: register,
  registeredCount: function () { return registered; },
  preload: preload,
  reducedMotion: reducedMotion,
  drawPreview: drawPreview,
  overlay: {
    spawn: function (id, x, y, size, rot, opts) {
      var e = BY_ID[id];
      return e ? overlaySpawn(e, x, y, size, rot, opts || {}) : null;
    },
    clear: function () { ov.list = []; },
    active: function () { return ov.list.length; }
  }
};
})();
