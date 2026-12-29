// Sudoku: the puzzle maker first, then real taps on the page (needs scripts/serve.py running).
import { LEVELS, PEERS, makePuzzle, solve } from '../public/js/games/sudoku-rules.js';
import { ok } from './check.mjs';

// Counts answers by trying everything, sharing no code with the puzzle maker's own solver.
function answers(puzzle, limit = 2) {
  const grid = [...puzzle]; let found = 0;
  const go = () => {
    let best = null;
    for (let i = 0; i < 81; i++) {
      if (grid[i]) continue;
      const r = Math.floor(i / 9), c = i % 9; const used = new Set();
      for (let k = 0; k < 9; k++) { used.add(grid[r * 9 + k]); used.add(grid[k * 9 + c]); used.add(grid[(r - r % 3 + Math.floor(k / 3)) * 9 + c - c % 3 + k % 3]); }
      const can = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !used.has(d));
      if (!best || can.length < best.can.length) best = { i, can };
    }
    if (!best) { found++; return; }
    for (const d of best.can) { grid[best.i] = d; go(); if (found >= limit) break; }
    grid[best.i] = 0;
  };
  go(); return found;
}
ok('every square has 20 neighbors', PEERS.every((p) => p.length === 20));
for (const [level, { tier, needs, clues }] of Object.entries(LEVELS)) {
  const times = [], counts = []; let good = true;
  for (let n = 0; n < 60; n++) {
    const t = performance.now(); const { puzzle, solution } = makePuzzle(level); times.push(performance.now() - t);
    const given = puzzle.filter(Boolean).length; counts.push(given);
    const got = solve(puzzle);
    const legal = solution.every((d, i) => d >= 1 && d <= 9 && PEERS[i].every((j) => solution[j] !== d));
    good &&= legal && answers(puzzle) === 1 && got.grid.join() === solution.join() && puzzle.every((d, i) => !d || d === solution[i]) && given >= clues && (needs ? got.tier === tier : got.tier <= tier);
  }
  times.sort((a, b) => a - b);
  ok(`${level}: one answer, right difficulty`, good, `clues ${Math.min(...counts)}-${Math.max(...counts)}, ms median ${times[30].toFixed(0)} worst ${times[59].toFixed(0)}`);
}

const { open, wait } = await import('./lib.mjs');
const b = await open(9399); const { run, click, shot } = b;
const cell = async (i) => { const p = await run(`(r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelectorAll('.cell')[${i}].getBoundingClientRect())`); await b.tap(...p); await wait(40); };
const count = (q) => run(`document.querySelectorAll('${q}').length`);
const text = (i) => run(`document.querySelectorAll('.cell')[${i}].textContent`);
const size = (w, h) => b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
try {
  await b.go('/'); await shot('home'); await size(820, 1180); await wait(200); await shot('home-tall'); await size(1180, 820);
  await b.go('/sudoku/');
  const [i, j] = await run('sudoku.game.puzzle.map((d,i)=>d?-1:i).filter(i=>i>=0).slice(0,2)');
  const given = await run('sudoku.game.puzzle.findIndex(Boolean)');
  const right = await run(`sudoku.game.solution[${i}]`), bad = (right % 9) + 1;
  await cell(given); const before = await text(given); await click(String((Number(before) % 9) + 1)); ok('given squares are fixed', await text(given) === before);
  await cell(i); await click('Notes'); await click('Note 1'); await click('Note 5'); await click('Note 9'); await click('Note 5'); ok('notes toggle', await text(i) === '19', await text(i));
  await click('Notes'); await click(String(bad));
  ok('a wrong digit is not marked', await text(i) === String(bad) && await count('.wrong') === 0 && !(await run(`document.querySelectorAll('.cell')[${i}].ariaLabel`)).includes('incorrect'));
  await cell(j); await click('Notes'); for (const n of [2, 4, 7]) await click(`Note ${n}`); await click('Notes'); await shot('board');
  await click('Show mistakes'); ok('switch marks just that one', await count('.wrong') === 1); await shot('mistakes');
  await click('Show mistakes'); ok('and hides it again', await count('.wrong') === 0);
  await cell(i); await click('Erase'); ok('erasing brings notes back', await text(i) === '19'); await click('Undo'); ok('undo', await text(i) === String(bad));
  await click('Hard'); ok('other level is separate', await count('.notes') === 0); await click('Easy'); ok('progress kept', await text(i) === String(bad));
  await b.go('/sudoku/'); ok('and after a reload', await text(i) === String(bad) && await text(j) === '247');
  await click('New puzzle'); ok('asks before throwing away', await run("document.querySelector('#title').textContent") === 'Start a new puzzle?'); await shot('ask'); await click('Keep this one'); ok('kept', await text(i) === String(bad));
  for (const [w, h, n] of [[820, 1180, 'ipad-tall'], [390, 780, 'phone'], [844, 390, 'phone-wide'], [1024, 700, 'ipad-small'], [1180, 820, 'ipad']]) {
    await size(w, h); await wait(200); await shot(n);
    const out = await run("[...document.querySelectorAll('.cell, .pad button, .bar a, .bar button, #status')].filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||e.scrollWidth>e.clientWidth+1}).map(e=>e.id||e.textContent)");
    const lap = await run("(()=>{const r=(q)=>document.querySelector(q).getBoundingClientRect(),g=r('#board'),p=r('.pad'),bar=r('.bar');return (g.right>p.left&&g.bottom>p.top)||bar.bottom>Math.min(g.top,p.top)})()");
    const small = await run("Math.round(document.querySelector('.cell').getBoundingClientRect().width)");
    ok(`fits ${n}`, !out.length && !lap, `${JSON.stringify(out)} overlap ${lap} square ${small}px`);
    const [bw, bh] = await run("(({ width, height }) => [width, height])(document.querySelector('.grid').getBoundingClientRect())"); ok(`the board is square on ${n}`, Math.abs(bw - bh) < 2, `${Math.round(bw)} by ${Math.round(bh)}`);
  }
  // Fill everything in with the first square still wrong, then fix it.
  for (const [k, d] of await run('sudoku.game.solution.map((d,k)=>[k,d]).filter(([k])=>!sudoku.game.grid[k])')) { await cell(k); await click(String(d)); }
  ok('full but wrong: says so, not where', /Not solved yet/.test(await run("document.querySelector('#status').textContent")) && await count('.wrong') === 0); await shot('full');
  await cell(i); await click(String(right)); ok('solved', await run("!document.querySelector('#panel').hidden&&document.querySelector('#title').textContent") === 'Solved!'); await shot('solved');
  await run("document.querySelector('#again').click()"); ok('new puzzle', await run('sudoku.game.grid.join()===sudoku.game.puzzle.join()'));
  await run("localStorage.setItem('sudoku','{\"level\":\"toString\",\"games\":{\"easy\":{\"grid\":[1]}}}')"); await b.go('/sudoku/'); ok('damaged save still opens', await count('.given') >= 42);
} finally { b.close(); }
