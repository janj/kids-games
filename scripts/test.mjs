// Runs every test, a few at a time, and says which failed: node scripts/test.mjs
// Or only some: node scripts/test.mjs play saves
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const AT_ONCE = 4; // more browsers than this could upset the tests that watch the clock
const ALL = ['how', 'how-phone', 'how-games', 'play', 'sudoku', 'eggsweeper', 'bloom', 'scores', 'stack', 'sturdy', 'saves', 'small', 'draw', 'days', 'town', 'shops', 'dice', 'skate', 'unit', 'files', 'update']; // slowest first
const root = fileURLToPath(new URL('..', import.meta.url));
const asked = process.argv.slice(2);
const unknown = asked.filter((name) => ![...ALL, 'offline'].includes(name));
if (unknown.length) { console.error(`No such test: ${unknown.join(', ')}. There are: ${[...ALL, 'offline'].join(', ')}`); process.exit(1); }

const up = () => fetch('http://localhost:8123/').then(() => true, () => false);
if (await up()) { console.error('Something is already running on port 8123. Stop scripts/serve.py first: the tests start their own.'); process.exit(1); }
const server = spawn('python3', ['scripts/serve.py'], { cwd: root, stdio: 'ignore' });
process.on('exit', () => server.kill());
for (let i = 0; !await up(); i++) {
  if (i > 50) { console.error('scripts/serve.py did not start.'); process.exit(1); }
  await new Promise((r) => setTimeout(r, 100));
}

const failed = [];
const run = (name, ...more) => new Promise((done) => {
  const began = Date.now();
  let said = '';
  const test = spawn('node', [`tests/${name}.mjs`, ...more], { cwd: root });
  for (const out of [test.stdout, test.stderr]) out.on('data', (d) => { said += d; });
  const late = setTimeout(() => { said += 'Stopped after two minutes.\n'; test.kill(); }, 120000);
  test.on('close', (code) => {
    clearTimeout(late);
    console.log(code === 0 ? 'ok  ' : 'FAIL', name, `${((Date.now() - began) / 1000).toFixed(0)}s`);
    if (code !== 0) { failed.push(name); console.log(said.replace(/^/gm, '     ')); }
    done();
  });
});

const queue = ALL.filter((name) => !asked.length || asked.includes(name));
await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (queue.length) await run(queue.shift()); }));
// Last and alone, because it stops the server.
if (!asked.length || asked.includes('offline')) await run('offline', server.pid);
console.log(failed.length ? `Failed: ${failed.join(', ')}` : 'All passed');
process.exit(failed.length ? 1 : 0);
