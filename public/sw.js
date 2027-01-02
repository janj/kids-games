// Offline play: use the network when there is one, so updates show up, and
// the saved copy when there isn't. Every file of the site belongs in this list,
// except the share/ pictures, which only link previews use.
const CACHE = 'kids-games';
const SAVED = '/saved-version'; // not a real file: the version of the offline copy
const FILES = [
  '/', '/draw/', '/match/', '/catch/', '/stack/', '/sudoku/', '/eggsweeper/', '/bloom/', '/island/',
  '/css/theme.css', '/css/games.css', '/css/home.css', '/css/draw.css', '/css/match.css', '/css/catch.css', '/css/stack.css', '/css/sudoku.css', '/css/eggsweeper.css', '/css/bloom.css', '/css/island.css', '/js/theme.js', '/js/art.js', '/js/scenes.js', '/js/common.js', '/js/errors.js', '/js/problems.js', '/js/update.js', '/js/version.js', '/js/games/draw.js', '/js/games/draw-pages.js', '/js/games/draw-fill.js', '/js/games/draw-shapes.js', '/js/games/draw-story.js', '/js/games/draw-extra.js', '/js/games/match.js', '/js/games/catch.js', '/js/scores.js', '/js/players.js', '/js/games/stack.js', '/js/games/stack-rules.js', '/js/games/sudoku.js', '/js/games/sudoku-rules.js', '/js/games/eggsweeper.js', '/js/games/eggsweeper-rules.js', '/js/games/bloom.js', '/js/games/bloom-rules.js',
  '/css/how.css', '/js/how.js', '/js/how/bloom.js', '/js/how/catch.js', '/js/how/draw.js', '/js/how/eggsweeper.js', '/js/how/home.js', '/js/how/kit.js', '/js/how/match.js', '/js/how/petaluma.js', '/js/how/stack.js', '/js/how/sudoku.js', '/js/games/catch-rules.js',
  '/js/games/island.js', '/js/games/island-art.js', '/js/games/island-counter.js', '/js/games/island-data.js', '/js/games/island-dice.js', '/js/games/island-draw.js', '/js/games/island-menus.js', '/js/games/island-places.js', '/js/games/island-play.js', '/js/games/island-quests.js',
  '/js/games/island-room.js', '/js/games/island-save.js', '/js/games/island-scoops.js', '/js/games/island-shops.js', '/js/games/island-show.js', '/js/games/island-skate.js', '/js/games/island-state.js', '/js/games/island-title.js', '/js/games/island-toys.js', '/js/games/island-ui.js', '/js/games/island-world.js',
  '/site.webmanifest', '/icons/icon-180.png', '/icons/icon-512.png',
];

// PageSpots lets browsers reuse files for five minutes, which could mix old and new ones after an update.
// This marks a file so the page asks for it again each time it loads.
function askAgain(response) {
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-cache');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

// Saves every file, then notes which version they are.
async function saveAll() {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })));
  const version = (await (await cache.match('/js/version.js')).text()).match(/VERSION = '([^']+)'/)?.[1];
  await cache.put(SAVED, new Response(version));
}

self.addEventListener('install', (event) => {
  event.waitUntil(saveAll().then(() => self.skipWaiting()));
});
// js/update.js says which version it is on. A new one replaces the whole offline copy, not only the pages visited.
self.addEventListener('message', (event) => event.waitUntil((async () => {
  const saved = await (await caches.open(CACHE)).match(SAVED);
  if (await saved?.text() !== event.data.version) await saveAll();
})().catch(() => {}))); // offline: the next page tries again
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  // js/update.js asking for the published version: never answer from the saved copy, or save the answer.
  if (request.cache === 'no-store') {
    event.respondWith(fetch(request).catch(() => new Response(null, { status: 204 })));
    return;
  }
  event.respondWith((async () => {
    try {
      const response = await fetch(request, { cache: 'no-cache' });
      if (response.ok && !response.redirected) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
        return askAgain(response);
      }
      return response;
    } catch {
      const copy = await caches.match(request, { ignoreSearch: true });
      return copy ? askAgain(copy) : Response.error();
    }
  })());
});
