/* Desktop / Steam podrška: puni zaslon, izlaz, kontroler.
   Aktivno u Electronu (window.smoringDesktop) ili s ?desktop=1.
   U desktop modu skrivaju se gumbi za instalaciju i PC download. */
(function () {
  'use strict';
  var isDesktop = !!window.smoringDesktop || /[?&]desktop=1/.test(location.search);
  window.SMORING_DESKTOP = isDesktop;
  function hideWebButtons() {
    ['installBtn', 'pcDownloadBtn'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.style.display = 'none';
    });
    document.querySelectorAll('button').forEach(function (b) {
      if (/INSTALIRAJ APP|DOWNLOAD ZA PC/.test(b.textContent || '')) b.style.display = 'none';
    });
  }
  function fullscreen() {
    if (window.smoringDesktop && window.smoringDesktop.toggleFullscreen) return window.smoringDesktop.toggleFullscreen();
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  }
  function quit() {
    if (window.smoringDesktop && window.smoringDesktop.quit) return window.smoringDesktop.quit();
    window.close(); /* bez dijaloga: blokiran u iframeu, napredak je spremljen */
  }
  window.smoringFullscreen = fullscreen;
  window.smoringQuit = quit;
  if (isDesktop) {
    var bar = document.createElement('div');
    bar.id = 'smDesktopBar';
    bar.style.cssText = 'position:fixed;top:calc(8px + env(safe-area-inset-top,0px));right:10px;z-index:99999;display:flex;gap:8px';
    bar.innerHTML =
      '<button type="button" id="smFsBtn" title="Puni zaslon (F11)" style="min-height:44px;padding:8px 14px;border-radius:10px;border:2px solid #d4af37;background:#2a1018;color:#ffe9b8;font:800 14px system-ui;cursor:pointer">⛶ Puni zaslon</button>' +
      '<button type="button" id="smQuitBtn" title="Izlaz iz igre" style="min-height:44px;padding:8px 14px;border-radius:10px;border:2px solid #d4af37;background:#4a1020;color:#ffe9b8;font:800 14px system-ui;cursor:pointer">✕ Izlaz</button>';
    document.body.appendChild(bar);
    document.getElementById('smFsBtn').addEventListener('click', fullscreen);
    document.getElementById('smQuitBtn').addEventListener('click', quit);
    hideWebButtons();
    setInterval(hideWebButtons, 1500);
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'F11') { e.preventDefault(); fullscreen(); }
  });
  /* Kontroler: lijeva palica/D-pad = kretanje (WASD), desna palica = pucanje (strelice),
     A = razmak (dash/napad), B/Start = Esc (pauza), X = E (bomba), Y = Q (aktivni predmet). */
  var held = {};
  function key(code, down) {
    if (!!held[code] === down) return;
    held[code] = down;
    document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: code, key: code, bubbles: true }));
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: code, key: code, bubbles: true }));
  }
  function poll() {
    var gps = navigator.getGamepads ? navigator.getGamepads() : [];
    var gp = null;
    for (var i = 0; i < gps.length; i++) if (gps[i] && gps[i].connected) { gp = gps[i]; break; }
    if (gp) {
      var ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, rx = gp.axes[2] || 0, ry = gp.axes[3] || 0, dz = 0.35;
      var b = function (n) { return !!(gp.buttons[n] && gp.buttons[n].pressed); };
      key('KeyA', ax < -dz || b(14)); key('KeyD', ax > dz || b(15));
      key('KeyW', ay < -dz || b(12)); key('KeyS', ay > dz || b(13));
      key('ArrowLeft', rx < -dz); key('ArrowRight', rx > dz);
      key('ArrowUp', ry < -dz); key('ArrowDown', ry > dz);
      key('Space', b(0)); key('Escape', b(1) || b(9));
      key('KeyE', b(2)); key('KeyQ', b(3));
      if (b(8)) fullscreen();
    }
    requestAnimationFrame(poll);
  }
  window.addEventListener('gamepadconnected', function () { requestAnimationFrame(poll); });
})();
