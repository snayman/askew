// Offline app shell. Cache only files that belong to this version of Askew.
const CACHE = 'askew-v27';
const SHELL = ['./', 'index.html', 'config.js', 'assets/menu-island.jpg', 'assets/paper.webp', 'assets/relief.webp', 'style.css', 'theme.css', 'play.css', 'panels.css', 'assets/transitions.css', 'vendor/three.min.js', 'src/world.js', 'src/levels.js', 'src/i18n.js', 'src/audio.js', 'src/scene-fx.js', 'src/scene-pal.js', 'src/traveller.js', 'src/fibres.js', 'src/folio.js', 'src/sculpt-early.js', 'src/sculpt-late.js', 'src/paper.js', 'src/scene.js', 'src/ui.js', 'src/game.js', 'manifest.webmanifest', 'assets/icon.svg', 'fonts/pf-latin-500-normal.woff2', 'fonts/pf-cyrillic-500-normal.woff2', 'fonts/pf-latin-500-italic.woff2', 'fonts/pf-cyrillic-500-italic.woff2', 'fonts/lt-latin-400-normal.woff2', 'fonts/lt-cyrillic-400-normal.woff2', 'fonts/lt-latin-500-normal.woff2', 'fonts/lt-cyrillic-500-normal.woff2', 'fonts/lt-latin-400-italic.woff2', 'fonts/lt-cyrillic-400-italic.woff2', 'assets/icon-192.png', 'assets/apple-touch-icon-180.png', 'assets/icon-512.png', 'assets/icon-1024.png'];
const shellUrls = new Set(SHELL.map(file => new URL(file, self.registration.scope).href));

self.addEventListener('install', event => {
  // A partial install cannot replace a working offline shell.
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key !== CACHE && /^askew-v\d+$/.test(key))
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

async function networkThenCache(request, key) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  let response;
  try {
    response = await fetch(request, { signal: controller.signal });
  } catch {
    // Includes offline and slow connections.
  } finally {
    clearTimeout(timeout);
  }
  if (response?.ok) {
    try { await (await caches.open(CACHE)).put(key, response.clone()); } catch { /* quota or unavailable storage */ }
    return response;
  }
  try {
    const cached = await (await caches.open(CACHE)).match(key);
    if (cached) return cached;
  } catch { /* storage unavailable, use the network response */ }
  return response || new Response('Askew is unavailable offline until it has loaded once.', {
    status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  // Query parameters (e.g. daily puzzle sharing) don't change the static shell.
  url.search = '';
  url.hash = '';
  if (!shellUrls.has(url.href)) return;
  event.respondWith(networkThenCache(request, url.href));
});
