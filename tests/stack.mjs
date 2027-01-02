// Plays Stack: the rules on their own first, then the page with real touches.
import { COLS, ROWS, HIDDEN, KINDS, cells, newGame } from '../public/js/games/stack-rules.js';
import { ok } from './check.mjs';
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
{ // Bonuses. Fills the bottom rows except the last column, then drops a bar down it.
  const floor = ROWS + HIDDEN - 1;
  const clear = (g, n, extra) => {
    g.grid.forEach((r) => r.fill(null)); if (extra) g.grid[floor - n][0] = 'tee';
    for (let i = 0; i < n; i++) g.grid[floor - i].fill('jay', 0, COLS - 1);
    g.piece = { kind: 'bar', turn: 1, x: COLS - 3, y: floor - 3 }; g.drop(); g.step(1); return g.bonus;
  };
  { const g = newGame(false); const got = [1, 2, 3, 4].map((n) => { g.piece = { kind: 'block', turn: 0, x: 0, y: 0 }; g.grid.forEach((r) => r.fill(null)); g.drop(); return clear(g, n, true).points; });
    ok('more rows, more points', got.join() === '100,300,500,800', got.join()); }
  { const g = newGame(false); const got = [clear(g, 1, true), clear(g, 1, true), clear(g, 2, true)]; ok('combo grows', got.map((b) => b.points).join() === '100,150,400' && got[2].combo === 3, got.map((b) => b.points).join());
    g.grid.forEach((r) => r.fill(null)); g.drop(); ok('a miss ends the combo', clear(g, 1, true).combo === 1); }
  { const g = newGame(false); clear(g, 4, true); const b = clear(g, 4, true); ok('back to back', b.again && b.points === 1250, b.points); clear(g, 1, true); ok('a small clear ends back to back', !clear(g, 4, true).again); }
  { const g = newGame(false); g.grid[floor].fill('jay', 0, COLS - 1); g.piece = { kind: 'bar', turn: 1, x: COLS - 3, y: floor - 3 }; g.drop(); ok('leftover squares are not an all clear', !g.bonus.empty);
    const e = newGame(false); e.grid[floor].fill('jay', 0, COLS - 4); e.piece = { kind: 'bar', turn: 0, x: COLS - 4, y: 5 }; e.drop(); ok('all clear', e.bonus.empty && e.bonus.points === 900, e.bonus.points); }
  // A tee-shaped gap under an overhang, which only a turn gets into.
  const slot = () => { const g = newGame(false); g.grid[floor].fill('jay'); g.grid[floor][4] = null; g.grid[floor - 1].fill('jay'); g.grid[floor - 1].fill(null, 3, 6); g.grid[floor - 2][3] = 'jay'; return g; };
  { const g = slot(); g.piece = { kind: 'tee', turn: 1, x: 3, y: floor - 2 }; const turned = g.rotate(); g.drop(); ok('twist', turned && g.bonus.twist && g.bonus.rows === 2 && g.bonus.points === 1200, JSON.stringify(g.bonus)); }
  { const g = slot(); g.grid[floor - 2][3] = null; g.piece = { kind: 'tee', turn: 2, x: 3, y: 4 }; g.drop(); ok('dropping in is no twist', g.bonus.rows === 2 && !g.bonus.twist); }
  { const g = slot(); g.grid[floor][0] = g.grid[floor - 1][0] = null; g.piece = { kind: 'tee', turn: 1, x: 3, y: floor - 2 }; g.rotate(); ok('twist without a row', g.drop() === 'twist' && g.bonus.points === 400 && g.lines === 0); }
  { const g = newGame(true); g.lines = 9; ok('says the new level', clear(g, 1, true).level === 2 && clear(g, 1, true).level === null); }
}
{ const g = newGame(true, Math.random, 5); const slow = newGame(true).rowTime(); ok('starts at a chosen level', g.level === 5 && g.rowTime() < slow && g.toGo() === 10);
  const floor = ROWS + HIDDEN - 1; g.lines = 9; ok('counts down', g.toGo() === 1); g.grid[floor].fill('jay', 0, COLS - 1); g.piece = { kind: 'bar', turn: 1, x: COLS - 3, y: floor - 3 }; g.drop(); ok('goes up from there', g.level === 6 && g.bonus.level === 6 && g.toGo() === 10);
  const r = newGame(false, Math.random, 5); ok('Relaxed ignores it', r.level === 1 && r.rowTime() === slow); }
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
  await run("(()=>{const g=stack.game;g.grid.forEach((r,y)=>{r.fill(null);if(y>15)r.fill('jay',0,9)});g.grid[15][0]='tee';g.piece={kind:'bar',turn:1,x:7,y:4};return 0})()"); await tap(...await at('[data-act=drop]')); await wait(450); await shot('stack-bonus');
  ok('four rows on the page', await run('stack.game.bonus.rows') === 4);
  // A nearly full grid with gaps: the kept piece coming in has no room.
  await run("(()=>{const g=stack.game;g.grid.forEach((r,y)=>r.forEach((_,x)=>{r[x]=y>1&&(x+y)%5?'jay':null}));g.grid[0].fill('jay');g.grid[1].fill('ell');g.mayHold=true;return 0})()"); await tap(...await at('[data-act=hold]')); await wait(900); await shot('stack-over');
  ok('ending shows the score', /points/.test(await run("document.querySelector('#result').textContent")), await run("document.querySelector('#title').textContent+' / '+document.querySelector('#result').textContent"));
  ok('Relaxed has no countdown', await run("document.querySelector('#togo').hidden"));
  for (let i = 0; i < 2; i++) await click('Start faster');
  await b.go('/stack/'); ok('starting level is remembered', await run("document.querySelector('#from').textContent") === '3'); await shot('stack-levels-menu');
  await click('Levels'); ok('Levels starts there', await run('stack.game.level') === 3 && await run("document.querySelector('#togo').textContent") === '10 lines to go');
  await wait(300); await shot('stack-level-3');
  await run("(()=>{const g=stack.game;g.lines=9;g.grid.forEach((r,y)=>{r.fill(null);if(y>17)r.fill(['zed','jay','ell'][y%3],0,9)});g.grid[17].fill('tee',0,4);g.grid[16].fill('ess',0,3);g.piece={kind:'bar',turn:1,x:7,y:4};return 0})()"); await wait(60);
  ok('one line to go', await run("document.querySelector('#togo').textContent") === '1 line to go');
  await tap(...await at('[data-act=drop]')); await wait(450); ok('next level on the page', await run("document.querySelector('#level').textContent") === '4'); await shot('stack-level-4');
  for (const [w, h] of [[744, 1133], [1133, 680]]) { await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await wait(300); await shot(`stack-${w}-play`);
    ok(`nothing overlaps at ${w} by ${h}`, await run("[...document.querySelectorAll('.side')].every(s=>{const r=[...s.children].map(c=>c.getBoundingClientRect());return r.every((a,i)=>a.bottom<=innerHeight&&(!i||a.top>=r[i-1].bottom))})")); }
  await tap(...await at('#pause')); await wait(150); ok('no starting level while paused', await run("!document.querySelector('#start-at').offsetParent"));
} finally { b.close(); }
