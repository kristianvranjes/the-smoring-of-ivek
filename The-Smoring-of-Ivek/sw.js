/* The Smoring of Ivek — service worker (PWA / offline)
   Precache samo jezgru; slike se keširaju runtime kako se učitavaju,
   pa nakon prvog igranja radi offline bez da prvi load skine svih ~24 MB.
   NAPOMENA: SW kontrolira samo stranice unutar svog scopea. Za pravi
   offline sw.js mora biti uz index.html (korijen), ne u assets/ — odande
   scope pokriva samo assets/ i index.html nikad nije kontroliran.
   Ova datoteka ipak ispravno rješava putanje i iz assets/ (precache),
   ali fetch presretanje radi tek kad je u korijenu. */
var CACHE = 'smoring-v105-20270102-prijevod';
var SCOPE = self.registration.scope;               // završava s '/'
var ROOT = /\/assets\/$/.test(SCOPE) ? SCOPE.slice(0, -7) : SCOPE;
function U(p) { return new URL(p, ROOT).href; }
var CORE = [
  './', 'index.html', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
  'assets/data/save-guard.js', 'assets/data/costumes34.js', 'assets/data/v34.js',
  'assets/data/v35.js', 'assets/data/v36.js', 'assets/data/v37.js',
  'assets/data/v38.js', 'assets/data/v39.js', 'assets/data/christmas.js',
  'assets/data/mega.js', 'assets/data/descent.js', 'assets/data/odred-core.js',
  'assets/data/odred-tura.js', 'assets/data/odred-ui.js',
  'assets/data/weapons-stands.js', 'assets/data/surviving-zvuk.js',
  'assets/data/mastery.js', 'assets/data/stats.js', 'assets/data/surviving.js',
  'assets/data/expansion.js', 'assets/data/lessons.js', 'assets/data/desktop.js',
  'assets/data/phases.js', 'assets/data/vfx50.js', 'assets/data/overhaul.js', 'assets/data/prijevod.js', 'assets/data/i18n.js',
  'assets/odred/odred.css', 'assets/odred/kip_ivek.png', 'assets/odred/kip_ivek_sjena.png',
  'assets/fonts/luckiest-guy.ttf', 'assets/fonts/space-grotesk-400.ttf',
  'assets/fonts/space-grotesk-500.ttf', 'assets/fonts/space-grotesk-600.ttf',
  'assets/fonts/space-grotesk-700.ttf', 'assets/fonts/cinzel-decorative-700.ttf',
  'assets/fonts/cinzel-decorative-900.ttf', 'assets/fonts/titan.woff2',
  'assets/fonts/titan-ext.woff2',
  'assets/menu-icons/icon_people.png', 'assets/menu-icons/icon_book.png',
  'assets/menu-icons/icon_star.png', 'assets/menu-icons/icon_chart.png',
  'assets/menu-icons/icon_gear.png', 'assets/menu-icons/icon_tree.png',
  'assets/menu-icons/icon_swords.png', 'assets/menu-icons/icon_runner.png',
  'assets/menu-icons/icon_sun.png',
  'assets/surviving/ui_frame_antique.png', 'assets/surviving/ui_frame_blood.png',
  'assets/surviving/ui_frame_burgundy.png', 'assets/surviving/ui_frame_gold.png',
  'assets/photos/party_guy.png', 'assets/photos/paro_awake.png', 'assets/photos/joint.png'
];
/* Bez ovih igra ne radi offline: ako padnu, instalacija pada i stari
   SW ostaje aktivan umjesto da novi poslužuje polovičnu jezgru. */
function required(p) { return p === 'index.html' || /\.js$/.test(p) || /\.css$/.test(p); }

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(CORE.map(function (p) {
        /* cache:'reload' — inače precache može pokupiti staru kopiju iz
           HTTP keša (GitHub Pages drži 10 min) i "nova" verzija je stara. */
        return fetch(U(p), { cache: 'reload', credentials: 'same-origin' })
          .then(function (res) {
            if (!res.ok) throw new Error(p + ' ' + res.status);
            return c.put(U(p), res);
          })
          .catch(function (err) { if (required(p)) throw err; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      /* Samo vlastiti keševi: na istom originu (npr. *.github.io) mogu
         živjeti druge igre/aplikacije i njihovi keševi nisu naši. */
      return Promise.all(keys
        .filter(function (k) { return k.indexOf('smoring-') === 0 && k !== CACHE; })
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
  if (url.origin !== self.location.origin) return;      // vanjsko — mreža
  if (req.headers.get('range')) return;                  // audio streaming — mreža
  if (/The-Smoring-of-Ivek-PC\.zip$/i.test(url.pathname)) return; // PC download — mreža
  if (url.pathname.indexOf(new URL(ROOT).pathname) !== 0) return; // izvan igre

  if (req.mode === 'navigate') {
    /* Stranica: prvo mreža (svježa verzija, bez HTTP keša), offline
       fallback na keš. Greška servera (404/500) ne smije pregaziti
       dobru offline kopiju. */
    e.respondWith(
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
        .then(function (res) {
          if (res.ok) {
            var copy = res.clone();
            e.waitUntil(caches.open(CACHE).then(function (c) {
              return Promise.all([c.put(U('index.html'), copy.clone()), c.put(U('./'), copy)]);
            }).catch(function () {}));
          }
          return res;
        })
        .catch(function () {
          return caches.match(U('index.html')).then(function (r) {
            return r || caches.match(U('./'));
          }).then(function (r) {
            return r || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
          });
        })
    );
    return;
  }

  /* Ključ bez query stringa: ?v=2 ne smije praviti duplikate u kešu. */
  var key = url.origin + url.pathname;
  var revalidate = /\.(js|css|json|webmanifest)$/i.test(url.pathname);
  e.respondWith(
    caches.match(key).then(function (hit) {
      /* Slike/fontovi: cache-first bez mreže (promjena slike traži
         povećanje CACHE, vidi AGENTS.md). Kod: stale-while-revalidate,
         svježa kopija vrijedi od sljedećeg učitavanja. */
      if (hit && !revalidate) return hit;
      var net = fetch(req).then(function (res) {
        if (res && res.ok && res.status !== 206) {
          var len = +(res.headers.get('content-length') || 0);
          if (!len || len < 8 * 1024 * 1024) {
            var copy = res.clone();
            e.waitUntil(caches.open(CACHE)
              .then(function (c) { return c.put(key, copy); })
              .catch(function () {}));   // quota i sl. — tiho
          }
        }
        return res;
      }).catch(function () {
        return hit || new Response('', { status: 504 });
      });
      if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
      return net;
    })
  );
});
