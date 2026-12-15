// mafia.vanshul.com — serves the Mafia game from its own domain so it can be
// indexed and ranked there (a redirect would only ever rank the target).
//
//   mafia.vanshul.com/              -> games.vanshul.com/mafia/ (proxied, 200)
//   mafia.vanshul.com/mafia/…, /assets/…, /sw.js, icons -> same path on games (proxied)
//   mafia.vanshul.com/robots.txt, /sitemap.xml, /llms.txt, IndexNow key -> generated here
//   anything else                   -> 301 to games.vanshul.com (the rest of the arcade)
//
// It also runs on games.vanshul.com/mafia* and 301s the bare game page to the
// new home. Room links (?room=) are left alone so games already open on the
// old origin keep their saved seats (localStorage is per origin).

const ORIGIN = 'https://games.vanshul.com';
const SITE = 'https://mafia.vanshul.com';
const PROXY_HEADER = 'x-mafia-proxy';
const INDEXNOW_KEY = '0ed7f431940ece1df4da898f46425177';

const PAGE_PATHS = new Set(['/mafia', '/mafia/', '/mafia/index.html']);
const PASSTHROUGH = [/^\/mafia\/(?:assets|voice)\//, /^\/mafia\/(?:icon\.svg|icon-\d+\.png|apple-touch-icon\.png|manifest\.webmanifest)$/, /^\/assets\//, /^\/sw\.js$/];

const SECURITY_HEADERS = {
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'cross-origin-opener-policy': 'same-origin',
  // <meta> CSP cannot set frame-ancestors, so clickjacking protection lives here.
  'content-security-policy': "frame-ancestors 'none'",
  'x-frame-options': 'DENY',
};

const text = (body, type, extra = {}) =>
  new Response(body, {
    headers: { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'public, max-age=3600', ...SECURITY_HEADERS, ...extra },
  });

const redirect = (location, status = 301) =>
  new Response(null, { status, headers: { location, 'cache-control': 'public, max-age=3600' } });

const ROBOTS = `# mafia.vanshul.com — free online Mafia party game
User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;

const LLMS = `# Mafia — play online with friends (free)

> Mafia is a free browser party game for 4–12 friends on a video or voice call. One person creates a room and shares a link; everyone joins with just a name, no signup or download. Each phone shows a secret role (Mafia, Doctor, Detective or Villager), an automatic narrator runs the night and day phases, and votes are timed.

- Play: ${SITE}/
- How to play and FAQ: ${SITE}/#how-to-play
- More free games: ${ORIGIN}/

## Facts
- Players: 4 to 12 (more Mafia are added automatically for larger groups; the host can choose up to one Mafia per three players)
- Roles: Mafia (know each other), Doctor (protects one player a night), Detective (checks one player a night), Villagers
- Price: free, no account, no ads, works on phones and desktops
- Narration: built-in narrator voice, or a human host can moderate
- Privacy: roles stay on the server; rooms and names are deleted 12 hours after the last move
- Made by Tiny Arcade (${ORIGIN}/)
`;

async function sitemap() {
  let lastmod = new Date().toISOString().slice(0, 10);
  try {
    const head = await fetch(`${ORIGIN}/mafia/`, { method: 'HEAD', headers: { [PROXY_HEADER]: '1' } });
    const modified = head.headers.get('last-modified');
    if (modified) lastmod = new Date(modified).toISOString().slice(0, 10);
  } catch { /* fall back to today */ }
  return text(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image><image:loc>${SITE}/assets/og/mafia.png</image:loc></image:image>
  </url>
</urlset>
`, 'application/xml');
}

async function proxy(request, target) {
  const headers = new Headers(request.headers);
  headers.set(PROXY_HEADER, '1');
  headers.delete('cookie');
  const upstream = await fetch(target, { method: request.method, headers, redirect: 'manual' });

  if (upstream.status >= 300 && upstream.status < 400) {
    const location = upstream.headers.get('location');
    if (!location) return upstream;
    const next = new URL(location, target);
    if (next.origin === ORIGIN) {
      const path = PAGE_PATHS.has(next.pathname) ? '/' : next.pathname;
      return redirect(`${SITE}${path}${next.search}`, upstream.status);
    }
    return redirect(next.href, upstream.status);
  }

  const response = new Response(upstream.body, upstream);
  for (const name of ['x-github-request-id', 'x-served-by', 'x-cache', 'x-cache-hits', 'x-timer', 'x-fastly-request-id', 'x-proxy-cache', 'via']) {
    response.headers.delete(name);
  }
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.headers.set(name, value);
  if ((response.headers.get('content-type') || '').includes('text/html')) {
    response.headers.set('link', `<${SITE}/>; rel="canonical"`);
    response.headers.set('cache-control', 'public, max-age=300, must-revalidate');
  }
  return response;
}

async function mafiaHost(request, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
  }
  const { pathname, search } = url;

  if (pathname === '/') return proxy(request, `${ORIGIN}/mafia/${search}`);
  if (pathname === '/index.html' || PAGE_PATHS.has(pathname)) return redirect(`${SITE}/${search}`);
  if (pathname === '/robots.txt') return text(ROBOTS, 'text/plain');
  if (pathname === '/sitemap.xml') return sitemap();
  if (pathname === '/llms.txt') return text(LLMS, 'text/plain');
  if (pathname === `/${INDEXNOW_KEY}.txt`) return text(INDEXNOW_KEY, 'text/plain');
  if (pathname === '/favicon.ico') return proxy(request, `${ORIGIN}/mafia/icon-192.png`);
  if (pathname === '/apple-touch-icon.png' || pathname === '/apple-touch-icon-precomposed.png') {
    return proxy(request, `${ORIGIN}/mafia/apple-touch-icon.png`);
  }
  if (PASSTHROUGH.some((re) => re.test(pathname))) return proxy(request, `${ORIGIN}${pathname}${search}`);

  return redirect(`${ORIGIN}${pathname}${search}`);
}

function gamesHost(request, url) {
  const isPage = PAGE_PATHS.has(url.pathname);
  const isRead = request.method === 'GET' || request.method === 'HEAD';
  if (isPage && isRead && !request.headers.has(PROXY_HEADER) && !url.searchParams.has('room')) {
    return redirect(`${SITE}/${url.search}`);
  }
  return fetch(request);
}

export default {
  fetch(request) {
    const url = new URL(request.url);
    if (url.hostname === 'mafia.vanshul.com') return mafiaHost(request, url);
    if (url.hostname === 'games.vanshul.com') return gamesHost(request, url);
    return fetch(request);
  },
};
