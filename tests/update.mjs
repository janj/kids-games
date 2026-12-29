// Publishing a new version: the home page updates itself, a game asks first, and the offline copy is replaced.
// Runs its own server, which can change version, and lets files be reused for five minutes as PageSpots does.
import { createServer } from 'http'; import { readFileSync } from 'fs'; import { extname, join } from 'path'; import { fileURLToPath } from 'url';
import { ok } from './check.mjs'; import { open, wait } from './lib.mjs';
const site = fileURLToPath(new URL('../public', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
let live = 'one', stuck = false, homeLoads = 0;
const server = createServer((req, res) => {
  let path = new URL(req.url, 'http://x').pathname;
  if (path === '/' && req.headers['sec-fetch-dest'] === 'document') homeLoads++; // not the offline copy being saved
  if (path.endsWith('/')) path += 'index.html';
  let body;
  try { body = readFileSync(join(site, path)); } catch { res.writeHead(404).end(); return; }
  // stuck: pages keep getting the old version while the check sees the new one
  const version = stuck && req.headers['cache-control'] !== 'no-cache' ? 'old' : live;
  if (path === '/js/version.js') body = `export const VERSION = '${version}';`;
  if (path.endsWith('.css')) body += `\n:root { --test: ${live}; }`;
  const etag = `"${live}"`;
  const head = { 'Content-Type': TYPES[extname(path)] ?? 'text/plain', 'Cache-Control': 'public, max-age=300', ETag: etag };
  if (req.headers['if-none-match'] === etag && !stuck) { res.writeHead(304, head).end(); return; }
  res.writeHead(200, head).end(body);
});
await new Promise((r) => server.listen(8124, r));
const b = await open(9395); const { run, click, shot, until, send } = b;
const go = async (path) => { await send('Page.navigate', { url: 'http://localhost:8124' + path }); await wait(1100); };
const back = () => run("document.dispatchEvent(new Event('visibilitychange'))"); // as when the app is opened again
const theme = "getComputedStyle(document.documentElement).getPropertyValue('--test').trim()";
const label = "document.querySelector('#version')?.textContent";
// Sudoku's file, because the pages here never load it themselves.
const saved = (v) => `caches.open('kids-games').then(c=>c.match('/css/sudoku.css')).then(r=>r?.text()).then(t=>!!t?.includes('--test: ${v};'))`;
const asking = "!!document.querySelector('.update')";
try {
  await go('/');
  ok('the home page says its version', await run(label) === 'Version one', await run(label));
  await until("navigator.serviceWorker.ready.then(()=>!!navigator.serviceWorker.controller)"); await until(saved('one'));
  await run('window.same = true'); await back(); await wait(500);
  ok('nothing happens without a new version', await run('window.same === true') && !await run(asking));

  live = 'two'; await back();
  ok('the home page updates itself', await until(`${label} === 'Version two'`));
  ok('the other files are new too', await run(theme) === 'two', await run(theme));
  ok('the offline copy is new', await until(saved('two')));

  await go('/stack/'); await click('Relaxed'); await run('window.same = true');
  live = 'three'; await back();
  ok('a game asks first', await until(asking) && await run('window.same === true')); await shot('update-stack');
  await click('Later'); ok('Later puts it away', !await run(asking) && await run('window.same === true'));
  await back(); ok('it asks again next time', await until(asking));
  await click('Update'); await until(`document.readyState === 'complete' && ${theme} === 'three'`);
  ok('Update brings the new version', await run(theme) === 'three' && !await run('window.same') && !await run(asking),
    await run(`JSON.stringify({ theme: ${theme}, same: !!window.same, asking: ${asking}, state: document.readyState, at: location.pathname })`));

  await go('/'); await click('playing?'); await run('window.same = true');
  live = 'four'; await back();
  ok('the home page asks while a dialog is open', await until(asking) && await run('window.same === true')); await shot('update-home');
  await click('Update'); ok('and then updates', await until(`${label} === 'Version four'`));

  // A page that can only get the old version must not reload forever.
  await run('navigator.serviceWorker.getRegistrations().then(all=>Promise.all(all.map(r=>r.unregister())))');
  await send('Network.enable'); await send('Network.setBypassServiceWorker', { bypass: true }); await send('Network.clearBrowserCache');
  live = 'five'; stuck = true; homeLoads = 0; await go('/'); await wait(2500);
  ok('a stuck update stops and asks', homeLoads === 2 && await run(asking), `${homeLoads} loads`);
} finally { b.close(); server.close(); server.closeAllConnections(); }
