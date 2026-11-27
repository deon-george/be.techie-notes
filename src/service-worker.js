const CACHE_PREFIX = 'be-techie-shell-';
const CACHE_NAME = CACHE_PREFIX + BUILD_REVISION;
const scope = self.registration.scope;
const indexUrl = new URL('index.html', scope).href;
const entryPaths = new Set([new URL(scope).pathname, new URL(indexUrl).pathname]);
const shellUrls = new Set(BUILD_FILES.map(file => new URL(file, scope).href));

self.addEventListener('install', event => {
  const requests = [...shellUrls].map(url => new Request(url, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(requests)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    const staleCaches = cacheNames.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
    await Promise.all(staleCaches.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && entryPaths.has(url.pathname)) {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(CACHE_NAME);
      return (await cache.match(indexUrl)) || Response.error();
    }));
  } else if (shellUrls.has(url.href)) {
    event.respondWith(caches.open(CACHE_NAME).then(async cache => (await cache.match(request)) || fetch(request)));
  }
});
