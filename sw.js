// Tiny service worker for the arcade. GitHub Pages serves HTML with
// Cache-Control: max-age=600. Each deploy changes CACHE and clears old pages,
// so repeat navigations can safely return cached HTML immediately while a
// background request refreshes it for the next visit.

const CACHE = 'arcade-v5';
const IMMUTABLE = /-[A-Za-z0-9_-]{8,}\.(?:js|css)$/;
const AUTH_PARAMS = new Set(['code', 'access_token', 'refresh_token', 'token', 'token_hash', 'id_token', 'error', 'error_description']);

async function cachedResponse(request) {
  try { return await caches.match(request); } catch { return null; }
}

async function storeResponse(request, response) {
  if (!response.ok || response.type === 'opaque') return;
  if (/(?:^|,)\s*(?:no-store|private)(?:\s|=|,|$)/i.test(response.headers.get('cache-control') || '')) return;
  try {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  } catch {}
}

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith('arcade-') && k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.cache === 'no-store' || req.headers.has('authorization') ||
      [...url.searchParams.keys()].some(key => AUTH_PARAMS.has(key.toLowerCase()))) return;

  const isDocument =
    req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');

  if (isDocument) {
    const network = Promise.resolve(event.preloadResponse)
      .then((preloaded) => preloaded || fetch(req, { cache: 'no-store' }))
      .then(async (fresh) => {
        if (fresh.status < 500) await storeResponse(req, fresh);
        return fresh;
      })
      .catch(() => null);
    event.waitUntil(network.then(() => undefined));
    event.respondWith((async () => {
      const cached = await cachedResponse(req);
      if (cached) return cached;
      return (await network) || Response.error();
    })());
    return;
  }

  // Only content-hashed bundles (…-C7Ab12Xy.js) are safe to serve cache-first:
  // their name changes with their contents. The hub's ?v= assets keep the same
  // path, so caching those forever pins visitors to whatever shipped first.
  if (IMMUTABLE.test(url.pathname)) {
    event.respondWith(
      (async () => {
        const cached = await cachedResponse(req);
        if (cached) return cached;
        try {
          const fresh = await fetch(req);
          await storeResponse(req, fresh);
          return fresh;
        } catch {
          return Response.error();
        }
      })()
    );
    return;
  }

  // Everything else: serve the cached copy at once, but refresh it in the
  // background so an edit lands on the next load instead of never.
  const network = fetch(req)
    .then(async (fresh) => {
      await storeResponse(req, fresh);
      return fresh;
    })
    .catch(() => null);
  event.waitUntil(network.then(() => undefined));
  event.respondWith(
    (async () => {
      const cached = await cachedResponse(req);
      return cached || (await network) || Response.error();
    })()
  );
});
