// Offline play: use the network when there is one, so updates show up, and
// the saved copy when there isn't. Every file of the site belongs in this list,
// except the share/ pictures, which only link previews use.
const CACHE = 'kids-games';
const FILES = [
  '/', '/draw/', '/match/', '/catch/', '/stack/', '/sudoku/', '/island/',
  '/css/theme.css', '/css/games.css', '/css/island.css', '/js/theme.js', '/js/art.js', '/js/scenes.js', '/js/common.js', '/js/draw.js', '/js/match.js', '/js/catch.js', '/js/scores.js', '/js/players.js', '/js/stack.js', '/js/stack-rules.js', '/js/sudoku.js', '/js/sudoku-rules.js',
  '/js/island.js', '/js/island-art.js', '/js/island-data.js', '/js/island-save.js', '/js/island-world.js',
  '/site.webmanifest', '/icons/icon-180.png', '/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && !response.redirected) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
      }
      return response;
    } catch {
      return (await caches.match(request, { ignoreSearch: true })) || Response.error();
    }
  })());
});
