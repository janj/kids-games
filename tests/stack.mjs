// Plays Stack: the rules on their own first, then the page with real touches.
import { COLS, ROWS, HIDDEN, KINDS, cells, newGame } from '../public/js/games/stack-rules.js';
const ok = (name, pass, more = '') => { console.log(pass ? 'ok  ' : 'FAIL', name, more); if (!pass) process.exitCode = 1; };
const seeded = (n) => () => ((n = (n * 1103515245 + 12345) % 2147483648) / 2147483648);
{ const g = newGame(true, seeded(5)); const seen = []; for (let i = 0; i < 14; i++) { seen.push(g.piece.kind); g.grid.forEach((r) => r.fill(null)); g.drop(); } ok('every shape once per bag', new Set(seen.slice(0, 7)).size === 7 && new Set(seen.slice(7)).size === 7); }
for (const kind of KINDS) {
  const g = newGame(true); g.piece = { kind, turn: 0, x: 3, y: 6 };
  const sizes = [0, 1, 2, 3].map(() => { g.rotate(); return new Set(cells(g.piece).map(String)).size; });
  if (sizes.some((n) => n !== 4) || g.piece.turn !== 0) ok(`${kind} turns`, false);
}
{ const g = newGame(true); g.piece = { kind: 'bar', turn: 1, x: -2, y: 8 }; ok('turns against the wall', g.rotate() && cells(g.piece).every(([x]) => x >= 0)); }
for (const n of [1, 4]) {
  const g = newGame(true); const floor = ROWS + HIDDEN - 1;
  for (let i = 0; i < n; i++) for (let x = 0; x < COLS - 1; x++) g.grid[floor - i][x] = 'jay';
  g.grid[floor - n][0] = 'tee'; g.lines = 9;
  g.piece = { kind: 'bar', turn: 1, x: COLS - 3, y: 0 }; while (Math.max(...cells(g.piece).map((c) => c[0])) < COLS - 1) g.move(1);
  const said = g.drop(); g.step(1);
  ok(`${n} rows clear`, said === (n === 4 ? 'four' : 'clear') && g.lines === 9 + n && g.level === 2 && g.grid[floor][0] === 'tee', `${said} ${g.lines} ${g.grid[floor][0]}`);
}
{ const g = newGame(true); const a = g.piece.kind; ok('keep once per piece', g.hold() && !g.hold() && g.held === a); g.drop(); ok('keep swaps back', (g.clearing || g.hold()) && g.piece.kind === a); }
{ const g = newGame(true); let n = 0; while (!g.over && n++ < 500) g.drop(); ok('tall stack ends the game', g.over && n < 60, `${n} pieces`); }
{ // a simple player that looks for the flattest landing, to run whole games
  const play = (seed, limit) => { const g = newGame(true, seeded(seed)); let n = 0;
    while (!g.over && n++ < limit) {
      if (g.clearing) { g.step(1); continue; }
      let best = null; const from = { ...g.piece };
      for (let turn = 0; turn < 4; turn++) for (let x = -2; x < COLS; x++) {
        const p = { ...from, turn, x }; if (!cells(p).every(([a, b]) => a >= 0 && a < COLS && b >= 0 && !g.grid[b][a])) continue;
        g.piece = p; const to = cells(g.landing()); const set = new Set(to.map(String)); const full = (a, b) => g.grid[b][a] || set.has(`${a},${b}`);
        let holes = 0, high = 0, bumps = 0, was = null, rows = 0;
        for (let a = 0; a < COLS; a++) { let t = 0; while (t < ROWS + HIDDEN && !full(a, t)) t++; const h = ROWS + HIDDEN - t; high += h; if (was !== null) bumps += Math.abs(h - was); was = h; for (let b = t; b < ROWS + HIDDEN; b++) if (!full(a, b)) holes++; }
        for (let b = 0; b < ROWS + HIDDEN; b++) if (g.grid[b].every((_, a) => full(a, b))) rows++;
        const cost = 0.51 * high + 0.36 * holes * 2 + 0.18 * bumps - 0.76 * rows; if (!best || cost < best.cost) best = { cost, p };
      }
      if (!best) break; g.piece = best.p; g.drop();
      if (g.grid.some((r) => r.length !== COLS) || g.grid.length !== ROWS + HIDDEN) ok('grid keeps its shape', false);
    } return g; };
  const games = [1, 2, 3].map((s) => play(s, 1500)); ok('long games', games.every((g) => g.lines > 50), games.map((g) => `${g.lines} lines, level ${g.level}, ${g.score}`).join(' | ')); }

const { open, wait } = await import('./lib.mjs');
const b = await open(9396); const { run, click, mouse, shot, tap } = b;
try {
  await b.go('/stack/'); await wait(400); await shot('stack-menu');
  await run("document.querySelector('[data-mode=easy]').click()"); await wait(200);
  await run("stack.game.piece={kind:'tee',turn:0,x:3,y:2};0");
  const box = await run("(r=>({x:r.x+r.width/2,y:r.y+r.height/2}))(document.querySelector('#board').getBoundingClientRect())");
  await tap(box.x, box.y); ok('tap turns', await run('stack.game.piece.turn') === 1);
  await mouse('mousePressed', box.x, box.y); for (let i = 1; i <= 8; i++) { await mouse('mouseMoved', box.x + i * 12, box.y); await wait(20); } await mouse('mouseReleased', box.x + 96, box.y);
  ok('drag slides', await run('stack.game.piece.x') > 3 && await run('stack.game.count') === 1, await run('stack.game.piece.x'));
  await mouse('mousePressed', box.x, box.y); for (let i = 1; i <= 5; i++) { await mouse('mouseMoved', box.x, box.y + i * 24); await wait(8); } await mouse('mouseReleased', box.x, box.y + 130);
  await wait(60); ok('flick drops', await run('stack.game.count') === 2);
  await mouse('mousePressed', box.x, box.y - 60); for (let i = 1; i <= 6; i++) { await mouse('mouseMoved', box.x, box.y - 60 + i * 14); await wait(70); } await wait(150); await mouse('mouseReleased', box.x, box.y + 24);
  ok('slow pull does not drop', await run('stack.game.count') === 2);
  const at = async (sel) => run(`(r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelector('${sel}').getBoundingClientRect())`);
  const x = await run('stack.game.piece.x'); const [lx, ly] = await at('[data-act=left]'); await mouse('mousePressed', lx, ly); await wait(700); await mouse('mouseReleased', lx, ly);
  ok('holding the button keeps sliding', x - await run('stack.game.piece.x') >= 2);
  await tap(...await at('[data-act=hold]')); ok('keep button', !!(await run('stack.game.held')));
  await tap(...await at('#pause')); await wait(200); const s1 = await run('JSON.stringify(stack.game.piece)'); await wait(1000); ok('pause stops', s1 === await run('JSON.stringify(stack.game.piece)')); await click('Keep playing');
  for (let i = 0; i < 9; i++) { await run(`(()=>{const n=${[-3, 3, 0, -4, 4, -1, 2, -3, 3][i]};for(let k=0;k<Math.abs(n);k++)stack.game.move(Math.sign(n));0})()`); await tap(...await at('[data-act=drop]')); await wait(60); }
  await wait(300); await shot('stack-play');
  // A nearly full grid with gaps: the kept piece coming in has no room.
  await run("(()=>{const g=stack.game;g.grid.forEach((r,y)=>r.forEach((_,x)=>{r[x]=y>1&&(x+y)%5?'jay':null}));g.grid[0].fill('jay');g.grid[1].fill('ell');g.mayHold=true;return 0})()"); await tap(...await at('[data-act=hold]')); await wait(900); await shot('stack-over');
  ok('ending shows the score', /points/.test(await run("document.querySelector('#result').textContent")), await run("document.querySelector('#title').textContent+' / '+document.querySelector('#result').textContent"));
} finally { b.close(); }
