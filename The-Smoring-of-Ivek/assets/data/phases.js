/* phases.js — "sve faze" pass (2027-01-01), loaded LAST.
   Phase 1 (save guard + VFX renderer) already shipped. This file carries
   the remaining approved phases without touching saves, VFX art, Stand
   names or the free-game details/photos:
     2 UI/UX + zero-overlap hardening (safe areas, touch targets, focus)
     3 Accessibility settings (VFX intensity, shake, flashes) persisted
     4 Game feel (hit-stop on heavy hits, crit callouts, boss phase text,
       low-HP vignette)
     5 Performance watchdog (auto particle budget on slow frames)
     6 Cross-mode Kafana Passport (read-only stamps from existing saves)
     7 Replayability (daily seed copy, rotating pause tips)
     8 Ivekova Utvrda ambience (fireflies + warm vignette over the town)
     9 Self-test probe (console + SMORING_PHASES.probe())
    10 Release notes / version stamp in Settings (free game, as decided)
   Everything is try/catch guarded: a failure here must never break a run. */
(function () {
'use strict';
if (window.SMORING_PHASES && window.SMORING_PHASES.__v) return;
var REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function $(id) { return document.getElementById(id); }
function lang() { try { return window.SMORING_LANG ? SMORING_LANG.get() : 'en'; } catch (e) { return 'en'; } }
function T(hr, en) { return lang() === 'hr' ? hr : en; }

/* ---------- Phase 3: accessibility settings (persisted) ---------- */
var AKEY = 'smoring-a11y';
var a11y = { vfx: 2, shake: 1, flash: 1 }; /* vfx: 2 pun / 1 smanjen / 0 minimalan */
try {
  var raw = JSON.parse(localStorage.getItem(AKEY) || 'null');
  if (raw && typeof raw === 'object') {
    if (raw.vfx === 0 || raw.vfx === 1 || raw.vfx === 2) a11y.vfx = raw.vfx;
    a11y.shake = raw.shake ? 1 : 0;
    a11y.flash = raw.flash ? 1 : 0;
  }
} catch (e) {}
if (REDUCED && a11y.vfx === 2) a11y.vfx = 1;
function saveA11y() { try { localStorage.setItem(AKEY, JSON.stringify(a11y)); } catch (e) {} }
function applyA11y() {
  document.body.classList.toggle('sm-vfx-low', a11y.vfx === 1);
  document.body.classList.toggle('sm-vfx-min', a11y.vfx === 0);
  document.body.classList.toggle('sm-noflash', !a11y.flash || a11y.vfx === 0);
  document.body.classList.toggle('sm-noshake', !a11y.shake);
}

/* ---------- Phase 2: UI / zero-overlap hardening ---------- */
var css = ''
+ 'html,body{overflow-x:hidden;max-width:100vw}'
+ 'img{max-width:100%}'
+ '.overlay{overscroll-behavior:contain;padding-top:calc(12px + env(safe-area-inset-top,0px));'
+ 'padding-bottom:calc(14px + max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)))}'
+ 'button:focus-visible,[role="button"]:focus-visible,a:focus-visible{outline:3px solid #FFDD46;outline-offset:2px}'
+ '.menuTile{min-height:72px!important;padding-left:1px!important;padding-right:1px!important}'
+ '.menuTile .lb{font-family:"Space Grotesk",system-ui,sans-serif!important;font-weight:700!important;'
+ 'font-size:10.5px!important;line-height:1.15!important;letter-spacing:0!important;white-space:nowrap!important;'
+ 'overflow-wrap:normal!important;word-break:normal!important}'
+ '@media (max-width:480px){.menuTile .lb{font-size:9px!important}.menuTile{min-height:66px!important}'
+ '.menuModes .playbtn{font-size:14px!important;min-height:60px!important}}'
+ '.menuPanel .menubtn,.menuPanel .smStatsBtn,.menuPanel .playbtn{min-height:50px!important}'
+ '#menuSimple{width:min(94vw,560px)!important}'
+ '.ovtext{color:#f0e6cf!important}'
+ '.expOv,#smStOverlay{overscroll-behavior:contain}'
+ 'body.sm-noflash .smFlash{display:none!important}'
+ 'body.sm-vfx-min .overlay::after{display:none}'
+ '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.001s!important;'
+ 'animation-iteration-count:1!important;transition-duration:.001s!important;scroll-behavior:auto!important}}'
/* settings + passport + notes blocks */
+ '.smPhaseBox{grid-column:1/-1;border:2px solid rgba(212,175,55,.45);border-radius:14px;padding:10px;'
+ 'background:linear-gradient(180deg,rgba(42,16,24,.88),rgba(22,8,13,.92));color:#f3dcc0;text-align:left}'
+ '.smPhaseBox h3{margin:0 0 8px;font-size:15px;letter-spacing:.04em;color:#ffe97a}'
+ '.smPhaseRow{display:flex;flex-wrap:wrap;gap:7px}'
+ '.smPhaseBtn{flex:1 1 140px;min-height:48px;padding:9px 10px;border:2px solid rgba(212,175,55,.55);'
+ 'border-radius:11px;background:linear-gradient(180deg,#3d1220,#200a12);color:#f3dcc0;'
+ 'font:700 14px "Space Grotesk",system-ui,sans-serif;cursor:pointer;touch-action:pan-y}'
+ '.smPhaseBtn[aria-pressed="true"]{background:linear-gradient(180deg,#7a1f3d,#4a1224);border-color:#ffe97a;color:#ffe9a8}'
+ '.smStamps{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:7px}'
+ '.smStamp{border:2px dashed rgba(212,175,55,.5);border-radius:11px;padding:8px 6px;text-align:center;'
+ 'font-size:12px;line-height:1.35;color:#cbb98f}'
+ '.smStamp b{display:block;font-size:13px;color:#f3dcc0}'
+ '.smStamp.got{border-style:solid;border-color:#d4af37;background:rgba(212,175,55,.10)}'
+ '.smStamp .tick{font-size:17px;line-height:1}'
+ '.smNotes{font-size:13px;line-height:1.55;color:#e6d7ba}.smNotes li{margin:2px 0}'
+ '.smTip{grid-column:1/-1;max-width:560px;margin:0 auto;padding:8px 14px;border:2px solid rgba(212,175,55,.5);'
+ 'border-radius:12px;background:rgba(26,9,8,.8);color:#ffe9a8;font-size:13.5px;line-height:1.45;text-align:center}'
/* low-HP vignette */
+ '#smLowHp{position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .35s;'
+ 'background:radial-gradient(ellipse at center,rgba(0,0,0,0) 52%,rgba(180,10,10,.5) 100%)}'
+ '#smLowHp.on{opacity:1;animation:smLowPulse 1.1s ease-in-out infinite}'
+ '@keyframes smLowPulse{0%,100%{opacity:.55}50%{opacity:1}}'
+ 'body.sm-noflash #smLowHp.on{animation:none;opacity:.6}'
/* Utvrda ambience frame */
+ '.vilwrap{position:relative!important;border:3px solid rgba(212,175,55,.65);border-radius:16px;'
+ 'box-shadow:0 8px 0 rgba(0,0,0,.55),0 0 34px rgba(255,150,50,.22),inset 0 0 60px rgba(0,0,0,.35);overflow:hidden}'
+ '#smTownFx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}'
+ '/* Aspect115 mobile topbar two-row (phases, loaded last): Descent header = currencies row + 5-tab row; campaign toolbar = 2x2 under minimap. Pins geometry against odred.css/index cascade patches. */'
+ '@media (max-width:820px) and (min-height:521px){'
+ '#odred .top{display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:flex-end!important;gap:4px 8px!important;box-sizing:border-box;width:100%;max-width:100vw;overflow:hidden;padding:calc(env(safe-area-inset-top,0px) + 6px) calc(env(safe-area-inset-right,0px) + 10px) 6px calc(env(safe-area-inset-left,0px) + 10px)}'
+ '#odred .top h1,#odred .top .x{display:none!important}'
+ '#odred .top::before{content:"";order:0;flex:0 0 126px;height:48px}'
+ '#odred .top .tk{order:1!important;margin-left:auto!important;flex:none}'
+ '#odred .top .novac{order:2!important;margin-left:0!important;flex:none}'
+ '#odred .top .km{min-height:48px;padding:6px 10px;font-size:15px;white-space:nowrap}'
+ '#odred .top nav{order:3!important;flex:1 0 100%!important;display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;max-width:none;margin:0}'
+ '#odred .top .tab{min-width:0;min-height:44px;padding:0 2px;justify-content:center}'
+ '#odred .top .tab b,#odred .top .tab small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
+ '}'
+ '@media (max-width:700px) and (orientation:portrait){'
+ '.toolbar{left:auto;right:max(env(safe-area-inset-right,0px),8px);transform:none;top:calc(env(safe-area-inset-top,0px) + 56px)}'
+ '.topbtns{display:grid;grid-template-columns:repeat(2,40px);gap:6px}'
+ '.toolbar .sbtn{width:40px;height:40px;min-height:40px}'
+ '.bosshp{left:calc(50% - 48px);width:min(62vw,430px)}'
+ '.roomtag{left:calc(50% - 48px);max-width:calc(100vw - 190px)}'
+ '}';
var st = document.createElement('style'); st.id = 'smPhasesCss'; st.textContent = css;
document.head.appendChild(st);
applyA11y();

/* ---------- Phase 3+7+10: settings panel block ---------- */
function vfxLabel() {
  return T('✨ Efekti: ', '✨ Effects: ') +
    (a11y.vfx === 2 ? T('puni', 'full') : a11y.vfx === 1 ? T('smanjeni', 'reduced') : T('minimalni', 'minimal'));
}
function dailySeed() {
  var d = new Date();
  function p(n) { return (n < 10 ? '0' : '') + n; }
  return 'SMORING-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
}
function settingsHtml() {
  return '<h3>' + T('♿ Pristupačnost i prikaz', '♿ Accessibility & display') + '</h3>'
    + '<div class="smPhaseRow">'
    + '<button type="button" class="smPhaseBtn" id="smPhVfx">' + vfxLabel() + '</button>'
    + '<button type="button" class="smPhaseBtn" id="smPhShake" aria-pressed="' + !!a11y.shake + '">'
    + (a11y.shake ? '✔ ' : '') + T('Tresenje ekrana', 'Screen shake') + '</button>'
    + '<button type="button" class="smPhaseBtn" id="smPhFlash" aria-pressed="' + !!a11y.flash + '">'
    + (a11y.flash ? '✔ ' : '') + T('Bljeskovi', 'Flashes') + '</button>'
    + '<button type="button" class="smPhaseBtn" id="smPhSeed">🌱 '
    + T('Seed dana: ', 'Daily seed: ') + dailySeed() + '</button>'
    + '</div>'
    + '<h3 style="margin-top:14px">v40 — ' + T('Sve faze', 'All phases') + '</h3>'
    + '<ul class="smNotes">'
    + '<li>' + T('Izbornici: ništa se ne preklapa, sigurne zone, veće tipke.',
                 'Menus: no overlaps, safe areas, bigger touch targets.') + '</li>'
    + '<li>' + T('Borba: hit-stop na teškim udarcima, kritike i faze bossa se vide.',
                 'Combat: hit-stop on heavy hits, crits and boss phases read clearly.') + '</li>'
    + '<li>' + T('Utvrda diše: krijesnice i toplo svjetlo iznad grada.',
                 'The Fortress breathes: fireflies and warm light over the town.') + '</li>'
    + '<li>' + T('Kafanski pasoš u Statistici prati sve modove.',
                 'Kafana Passport in Statistics tracks every mode.') + '</li>'
    + '<li>' + T('Besplatna igra — detalji i slike ljudi ostaju, kako je i dogovoreno.',
                 'A free game — the details and people pictures stay, as agreed.') + '</li>'
    + '</ul>'
    + '<h3 style="margin-top:14px">v93 — ' + T('Master overhaul', 'Master overhaul') + '</h3>'
    + '<ul class="smNotes">'
    + '<li>' + T('Descent borbe: anti-freeze watchdog, bez preklapanja boraca.',
                 'Descent battles: anti-freeze watchdog, fighters no longer overlap.') + '</li>'
    + '<li>' + T('Campaign: mirno treptanje, bez Standa u base gameu, mekši hurt flash.',
                 'Campaign: calm blinking, no Stand in the base game, gentler hurt flash.') + '</li>'
    + '<li>' + T('Engleski je default posvuda; hrvatski ostaje kad ga odabereš.',
                 'English is the default everywhere; Croatian stays when you pick it.') + '</li>'
    + '</ul>';
}
function ensureSettings() {
  var panel = $('menuPanel-postavke'); if (!panel) return;
  var box = $('smPhaseSettings');
  if (!box) {
    box = document.createElement('div');
    box.id = 'smPhaseSettings'; box.className = 'smPhaseBox wide';
    panel.appendChild(box);
  } else if (box.parentNode !== panel) panel.appendChild(box);
  var html = settingsHtml();
  if (box._html !== html) {
    box._html = html; box.innerHTML = html;
    var v = $('smPhVfx'), s = $('smPhShake'), f = $('smPhFlash'), sd = $('smPhSeed');
    if (v) v.onclick = function () { a11y.vfx = (a11y.vfx + 2) % 3; saveA11y(); applyA11y(); box._html = ''; ensureSettings(); };
    if (s) s.onclick = function () { a11y.shake = a11y.shake ? 0 : 1; saveA11y(); applyA11y(); box._html = ''; ensureSettings(); };
    if (f) f.onclick = function () { a11y.flash = a11y.flash ? 0 : 1; saveA11y(); applyA11y(); box._html = ''; ensureSettings(); };
    if (sd) sd.onclick = function () {
      var seed = dailySeed(), si = $('seedInput');
      if (si) si.value = seed;
      try { if (navigator.clipboard) navigator.clipboard.writeText(seed); } catch (e) {}
      sd.textContent = '✔ ' + T('Seed kopiran: ', 'Seed copied: ') + seed;
      try { if (window.SMORING_CORE) SMORING_CORE.sfx('unlock'); } catch (e) {}
    };
  }
}

/* ---------- Phase 6: Kafana Passport (read-only, existing saves) ---------- */
function readJSON(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
function passportData() {
  var best = parseInt(localStorage.getItem('smoringBest') || '0', 10) || 0;
  var daily = readJSON('smoringDaily');
  var surv = readJSON('smoring-surviving-best') || readJSON('smoring-surviving-meta');
  var odred = readJSON('smoringOdredV1');
  var dex = readJSON('smoringDex');
  var mastery = 0;
  try { mastery = window.SMORING_MASTERY ? SMORING_MASTERY.total() : 0; } catch (e) {}
  var survWave = 0;
  if (surv && typeof surv === 'object') {
    survWave = surv.wave || surv.bestWave || surv.best || 0;
    if (!survWave && surv.stats) survWave = surv.stats.bestWave || 0;
  }
  var chapters = 0, km = 0;
  if (odred && typeof odred === 'object') {
    km = odred.km || 0;
    if (odred.done) chapters = Object.keys(odred.done).filter(function (k) { return odred.done[k]; }).length;
  }
  var dexN = dex && typeof dex === 'object' ? Object.keys(dex).length : 0;
  return [
    { icon: '🏰', name: T('Kampanja', 'Campaign'), got: best > 0,
      val: best > 0 ? T('najbolji kat ', 'best floor ') + best : T('još ništa', 'nothing yet') },
    { icon: '🎄', name: T('Božić', 'Christmas'), got: dexN > 0,
      val: dexN > 0 ? dexN + T(' jela u zbirci', ' foods collected') : T('Deda Mraz čeka', 'Deda Mraz waits') },
    { icon: '⚔', name: T('Silazak', 'Descent'), got: chapters > 0 || km > 0,
      val: chapters > 0 ? chapters + T(' poglavlja · ', ' chapters · ') + km + ' KM'
                        : km > 0 ? km + ' KM' : T('Utvrda čeka', 'The Fortress waits') },
    { icon: '🏃', name: T('Preživljavanje', 'Surviving'), got: survWave > 0,
      val: survWave > 0 ? T('val ', 'wave ') + survWave : T('valovi čekaju', 'waves await') },
    { icon: '☀', name: T('Dnevna', 'Daily'), got: !!(daily && (daily.streak || daily.done || daily.last)),
      val: daily && daily.streak ? T('niz ', 'streak ') + daily.streak : T('jedna dnevno', 'one a day') },
    { icon: '🏆', name: 'Mastery', got: mastery > 0,
      val: mastery > 0 ? mastery + T(' bodova', ' points') : T('prvi bod čeka', 'first point awaits') }
  ];
}
function ensurePassport() {
  var panel = $('menuPanel-statistika'); if (!panel) return;
  var box = $('smPassport');
  if (!box) {
    box = document.createElement('div');
    box.id = 'smPassport'; box.className = 'smPhaseBox wide';
    panel.appendChild(box);
  } else if (box.parentNode !== panel) panel.appendChild(box);
  var stamps = passportData();
  var got = stamps.filter(function (s) { return s.got; }).length;
  var html = '<h3>🛂 ' + T('Kafanski pasoš', 'Kafana Passport') + ' · ' + got + '/' + stamps.length + '</h3>'
    + '<div class="smStamps">' + stamps.map(function (s) {
        return '<div class="smStamp' + (s.got ? ' got' : '') + '"><span class="tick">'
          + (s.got ? '✔' : s.icon) + '</span><b>' + s.name + '</b>' + s.val + '</div>';
      }).join('') + '</div>';
  if (box._html !== html) { box._html = html; box.innerHTML = html; }
}

/* ---------- Phase 7: rotating pause tips (real mechanics only) ---------- */
var TIPS = [
  ['💡 Tajna soba dodiruje točno 3 sobe — otvara je samo bomba uz pravi zid.',
   '💡 The secret room touches exactly 3 rooms — only a bomb against the right wall opens it.'],
  ['💡 Paro spava u tajnoj sobi. Pljačkaj tiho; buka ili joint ga bude.',
   '💡 Paro sleeps in the secret room. Loot quietly; noise or the joint wakes him.'],
  ['💡 Bez izgubljenog crvenog srca na katu, Matijina vrata gotovo uvijek se otvore.',
   '💡 Lose no red hearts on a floor and Matija\u2019s door almost always opens.'],
  ['💡 Ćevapi + somun i sarma + grah zajedno daju bonus — hrana se slaže.',
   '💡 Ćevapi + somun and sarma + grah together grant a bonus — foods combine.'],
  ['💡 Tri predmeta istog seta u istom runu mijenjaju te zauvijek.',
   '💡 Any 3 items of one set in a run transform you for good.'],
  ['💡 Boss mijenja fazu na 66% i 33% HP — čuvaj bombu za zadnju fazu.',
   '💡 Bosses change phase at 66% and 33% HP — save a bomb for the last phase.']
];
var tipIdx = Math.floor(Math.random() * TIPS.length);
function ensureTip() {
  var ov = $('ovPause'); if (!ov || !ov.classList.contains('show')) return;
  var tip = $('smPauseTip');
  if (!tip) {
    tip = document.createElement('p'); tip.id = 'smPauseTip'; tip.className = 'smTip';
    var legend = ov.querySelector('.plegend');
    if (legend && legend.parentNode) legend.parentNode.insertBefore(tip, legend);
    else ov.appendChild(tip);
    tipIdx = (tipIdx + 1) % TIPS.length;
  }
  var txt = T(TIPS[tipIdx][0], TIPS[tipIdx][1]);
  if (tip.textContent !== txt) tip.textContent = txt;
}

/* ---------- Phase 4: game feel ---------- */
var lastCritT = 0;
function wrapDamage() {
  if (typeof window.damageEnemy !== 'function' || window.damageEnemy._ph) return;
  var orig = window.damageEnemy;
  window.damageEnemy = function (e, dmg, ang, b) {
    var r = orig.apply(this, arguments);
    try {
      if (dmg >= 4 && a11y.vfx > 0 && typeof window.juiceHitStop === 'number') {
        window.juiceHitStop = Math.max(window.juiceHitStop, 0.035);
      }
      if (dmg >= 3.5 && e && performance.now() - lastCritT > 900 &&
          typeof window.addText === 'function') {
        lastCritT = performance.now();
        window.addText(e.x, e.y - (e.r || 20) - 26, T('KRIT!', 'CRIT!'), '#FFDD46', 17);
      }
    } catch (err) {}
    return r;
  };
  window.damageEnemy._ph = 1;
}
var bossPhaseSeen = { ref: null, phase: 1 };
function bossPhaseWatch() {
  try {
    var b = window.boss;
    if (!b || b.dead || !b.active || !b.maxHp) { bossPhaseSeen.ref = null; return; }
    if (bossPhaseSeen.ref !== b) bossPhaseSeen = { ref: b, phase: 1 };
    var frac = b.hp / b.maxHp;
    var phase = frac <= 0.33 ? 3 : frac <= 0.66 ? 2 : 1;
    if (phase > bossPhaseSeen.phase) {
      bossPhaseSeen.phase = phase;
      if (typeof window.addText === 'function') {
        window.addText(window.W / 2, 120,
          (phase === 3 ? T('ZADNJA FAZA!', 'FINAL PHASE!') : T('FAZA ', 'PHASE ') + phase),
          '#E93323', 22);
      }
      try { if (window.SMORING_CORE) SMORING_CORE.sfx('roar'); } catch (e) {}
    }
  } catch (e) {}
}
var lowHpEl = null;
function lowHpWatch() {
  try {
    if (!lowHpEl) {
      lowHpEl = document.createElement('div'); lowHpEl.id = 'smLowHp';
      lowHpEl.setAttribute('aria-hidden', 'true');
      document.body.appendChild(lowHpEl);
    }
    var p = window.player;
    var on = !!(p && window.state === 'playing' && p.hp > 0 && p.hp <= 2 && a11y.vfx > 0);
    lowHpEl.classList.toggle('on', on);
  } catch (e) {}
}

/* ---------- Phase 5: performance watchdog + particle budget ---------- */
var frameEma = 16, slowSince = 0, lowPerf = false, lastFrame = performance.now();
function perfLoop(now) {
  var dt = now - lastFrame; lastFrame = now;
  if (dt > 0 && dt < 250) frameEma = frameEma * 0.95 + dt * 0.05;
  if (!lowPerf && frameEma > 26) {
    if (!slowSince) slowSince = now;
    else if (now - slowSince > 3000) {
      lowPerf = true; document.body.classList.add('sm-lowperf');
      console.info('[phases] low-perf mode: particle budget reduced');
    }
  } else if (lowPerf && frameEma < 17.5) {
    lowPerf = false; slowSince = 0; document.body.classList.remove('sm-lowperf');
  } else if (frameEma <= 26) slowSince = 0;
  requestAnimationFrame(perfLoop);
}
requestAnimationFrame(perfLoop);
function budgetWatch() {
  try {
    var cap = lowPerf ? 90 : a11y.vfx === 0 ? 70 : a11y.vfx === 1 ? 140 : 240;
    if (Array.isArray(window.parts) && window.parts.length > cap) {
      window.parts.splice(0, window.parts.length - cap);
    }
    if (Array.isArray(window.texts) && window.texts.length > 28) {
      window.texts.splice(0, window.texts.length - 28);
    }
    if (!a11y.shake && typeof window.shake === 'number' && window.shake > 0) {
      window.shake = Math.min(window.shake, 1);
    } else if (typeof window.shake === 'number' && window.shake > 18) {
      window.shake = 18; /* hard cap: big hits still read, screen stays usable */
    }
  } catch (e) {}
}

/* ---------- Phase 8: Utvrda ambience (screen-space, never blocks input) ---------- */
var flies = [];
for (var fi = 0; fi < 26; fi++) {
  flies.push({ x: Math.random(), y: Math.random(), p: Math.random() * 6.28, s: 0.5 + Math.random() });
}
function townFx() {
  try {
    var cv = $('vilcv'); if (!cv || !cv.parentElement) return;
    var wrap = cv.parentElement;
    var fx = wrap.querySelector('#smTownFx');
    if (!fx) {
      fx = document.createElement('canvas'); fx.id = 'smTownFx';
      fx.setAttribute('aria-hidden', 'true');
      wrap.appendChild(fx);
    }
    var r = wrap.getBoundingClientRect();
    if (r.width < 40 || r.height < 40) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (fx.width !== w || fx.height !== h) { fx.width = w; fx.height = h; }
    var g = fx.getContext('2d'); if (!g) return;
    g.clearRect(0, 0, w, h);
    /* warm lantern wash from the top + soft vignette */
    var lg = g.createLinearGradient(0, 0, 0, h);
    lg.addColorStop(0, 'rgba(255,170,70,.10)');
    lg.addColorStop(0.4, 'rgba(0,0,0,0)');
    lg.addColorStop(1, 'rgba(8,2,6,.22)');
    g.fillStyle = lg; g.fillRect(0, 0, w, h);
    var vg = g.createRadialGradient(w / 2, h / 2, h * 0.34, w / 2, h / 2, h * 0.85);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,1,8,.30)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (REDUCED || a11y.vfx === 0) return;
    var t = performance.now() / 1000;
    var n = lowPerf || a11y.vfx === 1 ? 12 : flies.length;
    for (var i = 0; i < n; i++) {
      var f = flies[i];
      var x = ((f.x + Math.sin(t * 0.22 * f.s + f.p) * 0.02) % 1) * w;
      var y = ((f.y + Math.cos(t * 0.17 * f.s + f.p * 1.7) * 0.025) % 1) * h;
      var a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.6 * f.s + f.p * 3));
      g.fillStyle = 'rgba(255,214,110,' + a.toFixed(3) + ')';
      g.beginPath(); g.arc(x, y, (1.1 + f.s) * dpr, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,170,60,' + (a * 0.22).toFixed(3) + ')';
      g.beginPath(); g.arc(x, y, (4 + f.s * 3) * dpr, 0, 7); g.fill();
    }
  } catch (e) {}
}

/* ---------- Phase 2: keyboard + aria for menu tiles ---------- */
document.addEventListener('keydown', function (e) {
  try {
    var ov = $('ovStart');
    if (!ov || !ov.classList.contains('show')) return;
    if (e.key === 'Escape') {
      var open = ov.querySelector('.menuPanel.open');
      if (open) {
        open.classList.remove('open');
        ov.querySelectorAll('.menuTile.on').forEach(function (t) {
          t.classList.remove('on'); t.setAttribute('aria-expanded', 'false');
        });
        e.preventDefault(); e.stopPropagation();
      }
    }
  } catch (err) {}
}, true);
function ariaTiles() {
  document.querySelectorAll('.menuTile').forEach(function (t) {
    var id = t.id.replace('menuTile-', '');
    var p = $('menuPanel-' + id);
    t.setAttribute('aria-expanded', p && p.classList.contains('open') ? 'true' : 'false');
    if (p) t.setAttribute('aria-controls', p.id);
  });
  document.querySelectorAll('img:not([decoding])').forEach(function (im) {
    im.decoding = 'async';
  });
}

/* ---------- Phase 9: self-test probe ---------- */
function probe() {
  var checks = {};
  try {
    checks.menu = !!$('menuSimple');
    checks.modes = ['playBtn', 'christmasBtn', 'descentBtn', 'survivingBtn', 'dailyBtn']
      .every(function (id) { return !!$(id); });
    checks.tiles = document.querySelectorAll('.menuTile').length;
    checks.settings = !!$('smPhaseSettings');
    checks.passport = !!$('smPassport');
    checks.exit = !!$('smExitBtn');
    checks.saveGuard = !!(window.SMORING_SAVE && SMORING_SAVE.schema >= 1);
    checks.core = !!(window.SMORING_CORE && SMORING_CORE.__v);
    checks.a11y = { vfx: a11y.vfx, shake: a11y.shake, flash: a11y.flash };
    checks.lowPerf = lowPerf;
    checks.frameMs = Math.round(frameEma * 10) / 10;
    checks.dailySeed = dailySeed();
    var bad = 0;
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf('smoring') === 0 && k.indexOf('quarantine') < 0) {
        var v = localStorage.getItem(k);
        if (v && (v[0] === '{' || v[0] === '[')) {
          try { JSON.parse(v); } catch (e) { bad++; }
        }
      }
    }
    checks.malformedSaves = bad;
  } catch (e) { checks.error = String(e); }
  return checks;
}

/* ---------- main tick: cheap, guarded, idempotent ---------- */
function tick() {
  ensureSettings();
  ensurePassport();
  ensureTip();
  wrapDamage();
  bossPhaseWatch();
  lowHpWatch();
  budgetWatch();
  townFx();
  ariaTiles();
}
function start() {
  tick();
  setInterval(tick, 400);
  setTimeout(function () {
    try { console.info('[phases] self-test', probe()); } catch (e) {}
  }, 2500);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();

window.SMORING_PHASES = { __v: 1, probe: probe, a11y: a11y, dailySeed: dailySeed,
  passport: passportData, applyA11y: applyA11y };
})();
