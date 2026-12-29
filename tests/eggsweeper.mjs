// Eggsweeper: the boards first, then real taps on the page (needs scripts/serve.py running).
import { LEVELS, clear, counts, hideEggs, neighbors } from '../public/js/games/eggsweeper-rules.js';
import { ok } from './check.mjs';

// Could the hidden squares hold eggs in a way that fits every clue, with square `i` being `value`?
// Tries everything, sharing no code with the game's own solver.
function possible(clues, i, value) {
  const set = new Map([[i, value]]);
  const go = () => {
    const added = [];
    const back = () => { added.forEach((j) => set.delete(j)); return false; };
    for (let again = true; again;) {
      again = false;
      for (const { among, eggs } of clues) {
        const free = among.filter((j) => !set.has(j));
        const need = eggs - among.reduce((n, j) => n + (set.get(j) ?? 0), 0);
        if (need < 0 || need > free.length) return back();
        if (free.length && (need === 0 || need === free.length)) { for (const j of free) { set.set(j, need ? 1 : 0); added.push(j); } again = true; }
      }
    }
    // The last clue is the total. Once the others fit, any squares will do for it.
    const next = clues.slice(0, -1).flatMap((c) => c.among).find((j) => !set.has(j));
    if (next === undefined) return true;
    for (const v of [1, 0]) { set.set(next, v); if (go()) return true; set.delete(next); }
    return back();
  };
  return go();
}
function finishes(eggs, first, near) {
  const numbers = counts(eggs, near), open = eggs.map(() => false), total = eggs.filter(Boolean).length;
  clear(first, open, numbers, near);
  for (;;) {
    const hidden = open.map((_, i) => i).filter((i) => !open[i]);
    if (hidden.length === total) return true;
    const clues = open.map((_, i) => i).filter((i) => open[i] && numbers[i]).map((i) => ({ among: near[i].filter((j) => !open[j]), eggs: numbers[i] }));
    clues.push({ among: hidden, eggs: total });
    const safe = hidden.filter((i) => !possible(clues, i, 1));
    if (!safe.length) return false;
    if (safe.some((i) => eggs[i])) throw new Error('called an egg safe');
    safe.forEach((i) => clear(i, open, numbers, near));
  }
}
{ // A board that comes down to a coin toss, so the check above is known to be able to fail.
  const near = neighbors({ cols: 5, rows: 2 }), eggs = Array(10).fill(false); eggs[4] = true;
  ok('the check notices a guess', !finishes(eggs, 0, near));
}
for (const [name, level] of Object.entries(LEVELS)) {
  const near = neighbors(level), size = level.cols * level.rows, times = []; let good = true, fair = true;
  for (let n = 0; n < 60; n++) {
    const first = Math.floor(Math.random() * size), t = performance.now();
    const eggs = hideEggs(level, first); times.push(performance.now() - t);
    good &&= eggs.length === size && eggs.filter(Boolean).length === level.eggs && !eggs[first] && near[first].every((j) => !eggs[j]);
    if (n < 20) fair &&= finishes(eggs, first, near);
  }
  times.sort((a, b) => a - b);
  ok(`${name}: right number of eggs, none by the first tap`, good); ok(`${name}: never needs a guess`, fair, `ms median ${times[30].toFixed(0)} worst ${times[59].toFixed(0)}`);
}

const { open, wait } = await import('./lib.mjs');
const b = await open(9400); const { run, click, shot, mouse } = b;
const spot = (i) => run(`(r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelectorAll('.cell')[${i}].getBoundingClientRect())`);
const cell = async (i) => { await b.tap(...await spot(i)); await wait(40); };
const face = (i) => run(`document.querySelectorAll('.cell')[${i}].dataset.face`);
const game = (e) => run(`eggsweeper.game.${e}`);
const text = (q) => run(`document.querySelector('${q}').textContent`);
const size = (w, h) => b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
const hold = async (i) => { const p = await spot(i); await mouse('mousePressed', ...p); await wait(500); await mouse('mouseReleased', ...p); await wait(40); };
const win = async () => { for (const i of await run('eggsweeper.game.eggs.map((e,i)=>e?-1:i).filter(i=>i>=0)')) if (!await game(`open[${i}]`)) await cell(i); };
try {
  await b.go('/'); await shot('home'); await size(820, 1180); await wait(200); await shot('home-tall'); await size(390, 780); await wait(200); await shot('home-phone'); await size(1180, 820);
  await b.go('/eggsweeper/'); ok('the clock waits for the first tap', await game('state') === 'ready');
  await cell(31); ok('the first tap clears a patch', await game('open.filter(Boolean).length') >= 9 && await game('state') === 'playing');
  ok('the page does not say where eggs are', await run("!document.querySelector('.rotten, .broken')"));
  const egg = await game('eggs.indexOf(true)');
  await hold(egg); ok('holding plants a flag', await face(egg) === 'flag' && await text('#left') === '8');
  await cell(egg); ok('a flagged square is safe to tap', await face(egg) === 'flag' && await game('state') === 'playing');
  await hold(egg); ok('holding again takes it away', await face(egg) === 'hay');
  const at = await spot(egg); for (const type of ['mousePressed', 'mouseReleased']) await b.send('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'right', clickCount: 1 });
  ok('so does the right button', await face(egg) === 'flag');
  await click('Flag'); await cell(egg); ok('taps can flag too', await face(egg) === 'hay'); await click('Sweep');
  // Flag every egg, then tap a number that still has hay around it.
  for (const i of await run('eggsweeper.game.eggs.map((e,i)=>e?i:-1).filter(i=>i>=0)')) await hold(i);
  await shot('board');
  const number = '(g=>g.numbers.findIndex((n,i)=>n&&g.open[i]&&g.near[i].some(j=>!g.open[j]&&!g.flags[j])))(eggsweeper.game)';
  const ready = await run(number), was = await game('open.filter(Boolean).length');
  if (ready >= 0) { await cell(ready); ok('a finished number clears around itself', await game('open.filter(Boolean).length') > was && await game('state') !== 'broken'); }
  await win(); ok('clearing the rest wins', await game('state') === 'won'); await wait(900);
  ok('the time is on the leaderboard', /Number 1 on the leaderboard/.test(await text('#result')), await text('#result')); await shot('won');
  await click('Scores'); ok('and opens the right list', /Fastest time wins/.test(await text('#players')) && await run("document.querySelector('.tabs.small [aria-pressed=true]').textContent") === 'Easy'); await shot('scores'); await click('Close');
  await click('Play again'); ok('play again starts over', await game('state') === 'ready' && await run("document.querySelector('#panel').hidden"));
  await click('Hard'); await cell(70); const wrong = await run('eggsweeper.game.eggs.findIndex((e,i)=>!e&&!eggsweeper.game.open[i])'); await hold(wrong);
  const bad = await game('eggs.indexOf(true)'); await cell(bad);
  ok('an egg breaks', await game('state') === 'broken' && await face(bad) === 'broken'); ok('the others show, and the wrong flag', await run("document.querySelectorAll('.rotten').length") === 29 && await face(wrong) === 'mistake'); await shot('broke');
  await wait(1500); ok('and says so', /broke a rotten egg/.test(await text('#result'))); await shot('lost'); await click('Look at the board'); await click('New');
  ok('a loss is not scored', await run("JSON.parse(localStorage.scores)['eggsweeper-hard'].length") === 0);
  await cell(70);
  for (const [w, h, n] of [[820, 1180, 'ipad-tall'], [390, 780, 'phone'], [844, 390, 'phone-wide'], [1024, 700, 'ipad-small'], [1180, 820, 'ipad']]) {
    await size(w, h); await wait(250); await shot(n);
    const out = await run("[...document.querySelectorAll('.cell, .side button, .side p, .bar a, .bar button')].filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||e.scrollWidth>e.clientWidth+1}).map(e=>e.id||e.textContent)");
    const lap = await run("(()=>{const r=(q)=>document.querySelector(q).getBoundingClientRect(),g=r('#board'),p=r('.side'),bar=r('.bar');return (g.right>p.left&&g.bottom>p.top)||bar.bottom>Math.min(g.top,p.top)})()");
    ok(`Hard fits ${n}`, !out.length && !lap, `${JSON.stringify(out)} overlap ${lap} square ${await run("Math.round(document.querySelector('.cell').getBoundingClientRect().width)")}px`);
    ok(`touching squares touch on ${n}`, await run("(()=>{const r=[...document.querySelectorAll('.cell')].map(c=>c.getBoundingClientRect());return eggsweeper.game.near.every((l,i)=>l.every(j=>Math.hypot(r[i].x-r[j].x,r[i].y-r[j].y)<r[i].width*1.5))})()"));
  }
  await b.go('/eggsweeper/'); ok('remembers the level', await run("document.querySelector('.levels [aria-pressed=true]').textContent") === 'Hard');
} finally { b.close(); }
