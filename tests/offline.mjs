import { spawn } from 'child_process';
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
const dir = mkdtempSync(tmpdir() + '/kids-games-');
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', '--no-first-run', `--user-data-dir=${dir}`, '--remote-debugging-port=9394', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let tabs;
  for (let i = 0; i < 40 && !tabs; i++) { await wait(250); tabs = await fetch('http://127.0.0.1:9394/json').then((r) => r.json()).catch(() => null); }
  const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0; const waiting = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) waiting.get(d.id)(d.result ?? d.error);
    if (d.method === 'Log.entryAdded') console.log('LOG', d.params.entry.text); };
  const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); return r.result?.value ?? JSON.stringify(r); };
  await send('Page.enable'); await send('Log.enable');
  const base = 'http://localhost:8123';
  await send('Page.navigate', { url: base + '/' }); await wait(1500);
  console.log('registered:', await run(`navigator.serviceWorker.ready.then(async r => r.active.state + ', cached ' + (await (await caches.open('kids-games')).keys()).length)`));
  // Make every fetch fail inside the service worker too, by stopping the server.
  process.kill(Number(process.argv[2])); await wait(500);
  console.log('server down:', await fetch(base).then(() => 'NO', () => 'yes'));
  for (const [path, probe] of [['/', '.tile svg'], ['/draw/', '.paint'], ['/match/', '.card'], ['/catch/', '#parade svg'], ['/island/', '.slot-main'], ['/stack/', '#modes button'], ['/sudoku/', '.cell']]) {
    await send('Page.navigate', { url: base + path }); await wait(1000);
    console.log(path, 'offline elements:', await run(`document.querySelectorAll('${probe}').length`), await run('document.title'));
  }
  ws.close();
} finally { chrome.kill(); }
