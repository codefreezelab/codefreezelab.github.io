const cacheName = 'innerkin-web-v13';
const files = ['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files.map(path => new Request(new URL(path, self.registration.scope), {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('innerkin-web-') && k !== cacheName).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  url.search = '';
  if (url.href === self.registration.scope) url.pathname += 'index.html';
  if (req.method !== 'GET' || !files.some(f => new URL(f,self.registration.scope).href === url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(req);
      if (response.ok && !response.redirected) {
        await cache.put(url.href, response.clone()).catch(() => {});
        return response;
      }
      return await cache.match(url.href) || response;
    } catch {
      return await cache.match(url.href) || Response.error();
    }
  })());
});
