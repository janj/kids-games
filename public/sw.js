// Offline play: use the network when there is one, so updates show up, and
// the saved copy when there isn't. Every file of the site belongs in this list,
// except the share/ pictures, which only link previews use.
const CACHE = 'kids-games';
const FILES = [
  '/', '/draw/', '/match/', '/catch/', '/stack/', '/sudoku/', '/island/',
  '/css/theme.css', '/css/games.css', '/css/home.css', '/css/draw.css', '/css/match.css', '/css/catch.css', '/css/stack.css', '/css/sudoku.css', '/css/island.css', '/js/theme.js', '/js/art.js', '/js/scenes.js', '/js/common.js', '/js/games/draw.js', '/js/games/match.js', '/js/games/catch.js', '/js/scores.js', '/js/players.js', '/js/games/stack.js', '/js/games/stack-rules.js', '/js/games/sudoku.js', '/js/games/sudoku-rules.js',
  '/js/games/island.js', '/js/games/island-art.js', '/js/games/island-data.js', '/js/games/island-draw.js', '/js/games/island-menus.js', '/js/games/island-places.js', '/js/games/island-play.js',
  '/js/games/island-room.js', '/js/games/island-save.js', '/js/games/island-show.js', '/js/games/island-skate.js', '/js/games/island-state.js', '/js/games/island-title.js', '/js/games/island-ui.js', '/js/games/island-world.js',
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
