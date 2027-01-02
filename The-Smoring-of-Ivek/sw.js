/* The Smoring of Ivek — service worker (PWA / offline)
   Precache samo jezgru; slike i glazba se keširaju runtime kako se učitavaju,
   pa nakon prvog igranja radi offline bez da prvi load skine svih ~35 MB. */
var CACHE = 'smoring-v93-20270102-garfich-square-rootpaths';
var CORE = [
  './', 'index.html', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
  'assets/data/costumes34.js', 'assets/data/v34.js', 'assets/data/v35.js',
  'assets/data/v36.js', 'assets/data/v37.js', 'assets/data/v38.js',
  'assets/data/v39.js', 'assets/data/christmas.js', 'assets/data/mega.js',
  'assets/data/descent.js', 'assets/data/odred-core.js',
  'assets/data/odred-tura.js', 'assets/data/odred-ui.js',
  'assets/data/weapons-stands.js','assets/data/surviving-zvuk.js', 'assets/data/mastery.js','assets/data/stats.js','assets/data/surviving.js','assets/data/expansion.js','assets/data/desktop.js','assets/data/lessons.js','assets/data/save-guard.js','assets/data/phases.js','assets/data/vfx50.js','assets/fonts/luckiest-guy.ttf','assets/fonts/space-grotesk-400.ttf','assets/fonts/space-grotesk-500.ttf','assets/fonts/space-grotesk-600.ttf','assets/fonts/space-grotesk-700.ttf','assets/fonts/cinzel-decorative-700.ttf','assets/fonts/cinzel-decorative-900.ttf','assets/fonts/titan.woff2','assets/fonts/titan-ext.woff2','assets/menu-icons/icon_people.png','assets/menu-icons/icon_book.png','assets/menu-icons/icon_star.png','assets/menu-icons/icon_chart.png','assets/menu-icons/icon_gear.png','assets/menu-icons/icon_tree.png','assets/menu-icons/icon_swords.png','assets/menu-icons/icon_runner.png','assets/menu-icons/icon_sun.png','assets/photos/party_guy.png','assets/photos/paro_awake.png','assets/photos/joint.png'
];
self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); })); })
      .then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;      // fontovi itd. — mreža
  if (req.headers.get('range')) return;                  // audio streaming — mreža
  if (/The-Smoring-of-Ivek-PC\.zip$/i.test(url.pathname)) return; // PC download — mreža
  if (req.mode === 'navigate') {
    // Stranica: prvo mreža (svježa verzija), offline fallback na keš.
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put('index.html', copy); });
        return res;
      }).catch(function () {
        return caches.match('index.html').then(function (r) { return r || caches.match('./'); });
      })
    );
    return;
  }
  // Asset-i: cache-first + runtime keširanje.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
