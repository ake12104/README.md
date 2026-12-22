/* MakroPilot Service Worker: App-Shell offline verfügbar machen.
 * Vorlage – beim Build ersetzt vite.config.ts die Platzhalter (Version, Liste aller Dateien).
 * Fremde Anfragen (KI unter api.anthropic.com, Open Food Facts) werden nie zwischengespeichert. */
const VERSION = '__VERSION__';
const CACHE = `makropilot-${VERSION}`;
const PRECACHE = __PRECACHE__;
// Manche Server senden „Vary: Origin“; Modul-Skripte (crossorigin) hätten dann nie einen Cache-Treffer.
const MATCH = { ignoreSearch: true, ignoreVary: true };

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('makropilot-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Seitenaufrufe: zuerst Netz (neueste Version), offline aus dem Cache
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put('index.html', copy));
          }
          return res;
        })
        .catch(() =>
          caches
            .open(CACHE)
            .then((c) => c.match('index.html', MATCH))
            .then(
              (hit) =>
                hit ||
                new Response('<!doctype html><meta charset="utf-8"><title>MakroPilot</title><p>Offline – bitte mit Internet erneut öffnen.</p>', {
                  status: 503,
                  headers: { 'Content-Type': 'text/html; charset=utf-8' },
                }),
            ),
        ),
    );
    return;
  }

  // Dateien mit Hash im Namen ändern sich nie: Cache zuerst, sonst Netz (und merken)
  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(req, MATCH).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok && res.type === 'basic') cache.put(req, res.clone());
            return res;
          }),
      ),
    ),
  );
});
