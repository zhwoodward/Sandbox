// Network first: you always get the latest build when online.
// Every page you open is kept, so it still works offline later.
const CACHE = 'sandbox-v2';
const CORE = ['./', './index.html', './projects.json', './manifest.webmanifest', './icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // A fresh request by URL: skips the 10-minute browser cache GitHub Pages sets,
  // and avoids copying a page navigation's settings, which Safari rejects.
  const fresh = new Request(req.url, { cache: 'no-store', credentials: 'same-origin' });
  e.respondWith(
    fetch(fresh)
      .then(res => {
        if (res.ok && !res.redirected) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req.url, copy));
        }
        return res;
      })
      .catch(async () =>
        (await caches.match(req.url, { ignoreSearch: true })) ||
        (req.url.endsWith('/') && await caches.match(req.url + 'index.html')) ||
        new Response('Offline, and this page has not been opened before.', { status: 503, headers: { 'Content-Type': 'text/plain' } })
      )
  );
});
