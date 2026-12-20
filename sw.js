const CACHE = 'mas-cosmetique-v4';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
const LIBS = ['zxing.min.js', 'jspdf.min.js', 'autotable.min.js'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);
    for (const n of LIBS) {            // dossier lib/ ou racine : on garde ce qui existe
      for (const path of ['./lib/' + n, './' + n]) {
        try { const r = await fetch(path); if (r.ok) { await c.put(path, r); break; } } catch (e) {}
      }
    }
    try { const r = await fetch('./catalogue.js'); if (r.ok) await c.put('./catalogue.js', r); } catch (e) {}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match('./index.html')))
  );
});
