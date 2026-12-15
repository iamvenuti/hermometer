/* Hermometer offline shell.
   The app is two files, two fonts and no backend, so caching the shell is the whole job.
   Cycle data never comes over the network: it lives in localStorage for her and in
   the URL fragment for a guest, and a fragment is never sent to a server. So a
   cached shell plus a link is a complete working app on a dead connection. */

const CACHE = 'hermometer-v3-1';
const SHELL = ['./', './index.html', './content.js', './manifest.json', './icon.svg'];
/* Fonts and icons are cached one by one and allowed to fail. `addAll` rejects the
   whole install if a single file is missing, and a page in the platform typeface
   is a better failure than no offline copy at all. */
const EXTRAS = ['./fraunces-latin.woff2', './manrope-latin.woff2', './icon-180.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(SHELL).then(() => Promise.all(EXTRAS.map(u => c.add(u).catch(() => null)))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Network first, cache as the fallback: a guest opening a link should get today's
   build if they can reach it, and yesterday's rather than nothing if they cannot. */
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  if(new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html')))
  );
});
