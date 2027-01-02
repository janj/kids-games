// Bloom: the rules first, with whole rounds played by the rivals, then the page (needs scripts/serve.py running).
import { DAY, GARDENS, Game, LEVELS, NAP, RABBIT, SIZE, at, flood } from '../public/js/games/bloom-rules.js';
import { ok } from './check.mjs';
import { open, wait } from './lib.mjs';

const ring = new Set([6, 7, 8, 11, 13, 16, 17, 18]);
ok('water stays out of a closed ring', flood(5, 5, (i) => ring.has(i))[12] === 0);
ring.delete(7); ok('and gets in through a gap', flood(5, 5, (i) => ring.has(i))[12] === 1);

let seed = 7; const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const alone = () => { const g = new Game('meadow', 'normal', random); g.think = () => {}; g.plans = []; g.nextPod = Infinity; return g; }; // the rivals stand still
const walk = (g, dx, dy, squares) => { g.steer(dx, dy); for (let left = squares / g.me.pace; left > 0; left -= 0.01) g.step(Math.min(0.01, left)); };
{
  const g = alone(); const before = g.me.land; g.bulbs = new Set([at(15, 42)]);
  walk(g, 1, 0, 7); ok('leaving the garden sows seeds', g.me.trail.length === 5, g.me.trail.length);
  walk(g, 0, -1, 6); walk(g, -1, 0, 7); walk(g, 0, 1, 6);
  ok('a loop back claims what is inside', g.me.land - before > 30 && !g.me.trail.length && !g.seeds.some(Boolean), g.me.land - before);
  ok('with the bulb in it', g.me.bulbs === 1 && !g.bulbs.size && g.score(g.me) === g.me.land + 25);
}
{
  const g = alone(), [me, mole] = g.walkers; walk(g, 1, 0, 9); const land = me.land;
  Object.assign(mole, { x: me.trail[2] % SIZE + 0.5, y: 46.5, cell: at(me.trail[2] % SIZE, 46) }); mole.y -= 1; g.enter(mole);
  ok('stepping on seeds sends their owner home', !me.trail.length && me.nap === NAP && g.owner[me.cell] === me.id && me.land === land);
}
{
  const g = alone(), mole = g.walkers[1]; g.owner.forEach((o, i) => { if (o === mole.id) g.owner[i] = 1; }); g.count(); g.sendHome(mole, g.me);
  ok('losing everything gives a new patch', mole.land > 0 && g.owner[mole.cell] === mole.id, mole.land);
}
{
  const g = alone(), [me, mole] = g.walkers; walk(g, 1, 0, 9); g.treat(me, 'safe'); const sown = me.trail.length;
  Object.assign(mole, { x: me.trail[2] % SIZE + 0.5, y: 45.5 }); g.enter(mole); ok('safe seeds can be stepped on', me.trail.length === sown && !me.nap);
  g.treat(me, 'sleepy'); ok('sleepy is for the others', mole.sleepy > 0 && !me.sleepy);
  const x = me.x; walk(g, 1, 0, 2); const plain = me.x - x; g.treat(me, 'dash'); const y = me.x; walk(g, 1, 0, 2); ok('a dash is faster', me.x - y > plain * 1.4, `${plain.toFixed(2)} then ${(me.x - y).toFixed(2)}`);
}
{
  const g = alone(), [me] = g.walkers; g.bulbs.clear(); g.treat(me, 'rain'); ok('rain widens the garden', me.land === 25 + 20 + 24, me.land);
  g.happen('rabbit'); Object.assign(g.rabbit, { x: 20.5, y: 45.5, cell: at(20, 45), path: [] }); g.rabbit.path = g.way(g.rabbit.cell, (i) => i === at(12, 43)); const was = me.land; me.x = 50.5;
  for (let n = 0; n < 120; n++) g.hop(1 / 60); ok('the rabbit eats flowers', me.land < was && me.land === g.owner.filter((o) => o === 1).length, was - me.land);
  Object.assign(me, { x: g.rabbit.x, y: g.rabbit.y }); g.hop(0.01); ok('and can be chased off', !g.rabbit && me.rabbits === 1 && g.score(me) === me.land + RABBIT.points);
}
{
  let sealed = 0; for (let n = 0; n < 200; n++) if (!new Game('surprise', 'normal', random).joined()) sealed++;
  ok('made-up gardens never wall anyone in', !sealed); ok('and differ', String(new Game('surprise', 'normal', random).ground) !== String(new Game('surprise', 'normal', random).ground));
}
for (const id of Object.keys(GARDENS)) for (const level of Object.keys(LEVELS)) {
  let wrong = 0, least = Infinity, stuck = 0;
  for (let n = 0; n < 6; n++) {
    const g = new Game(id, level, random); const seen = new Set(); if (!n) ok(`${id} ${level}: everyone can reach everyone`, g.walkers.every((w) => w === g.me || g.way(g.me.cell, (i) => i === w.cell)));
    while (!g.over) {
      g.step(1 / 30); for (const e of g.events) if (e.type === 'surprise') seen.add(e.kind); g.events = [];
      for (const w of g.walkers) if (!g.open(w.x, w.y) || w.trail.some((i) => g.seeds[i] !== w.id) || w.trail.length > 150) wrong++;
    }
    if (seen.size !== 4) wrong++;
    for (const w of g.walkers.slice(1)) { least = Math.min(least, w.land); if (w.land < 10) stuck++; }
  }
  ok(`${id} ${level}: rivals play whole days without getting lost`, !wrong && stuck < 2, `${wrong} wrong, smallest garden ${least}`);
}

const b = await open(9421); const { run, click, mouse, shot, until } = b;
try {
  await b.go('/bloom/'); await shot('menu');
  await click('Ponds'); await click('Wild'); await click('Normal'); await click('Play'); await wait(300);
  ok('the day waits for the first drag', await run('bloom.game.left') === DAY);
  await mouse('mousePressed', 300, 600); await mouse('mouseMoved', 360, 600); await wait(1200);
  ok('dragging walks', await run('bloom.game.me.x') > 14 && await run('bloom.game.me.trail.length') > 2); await shot('walking');
  await mouse('mouseMoved', 360, 500); await wait(900); await mouse('mouseMoved', 200, 500); await wait(1500); await mouse('mouseMoved', 200, 700); await wait(1300); await mouse('mouseReleased', 200, 700);
  ok('a loop on the page claims land', !!await until('bloom.game.me.land > 40')); await shot('claimed');
  await click('How this game works'); await until("!document.querySelector('#how-sheet').hidden"); const left = await run('bloom.game.left'); await wait(500);
  ok('it waits while you read', await run('bloom.game.left') === left); await click('Close'); await wait(300); ok('and carries on', await run('bloom.game.left') < left);
  await run("for(const k of ['rabbit','bulbs','gust'])bloom.game.happen(k);Object.assign(bloom.game.rabbit,{x:bloom.game.me.x+4,y:bloom.game.me.y+2});bloom.game.pods.add(bloom.game.me.cell-5*56+4);0"); await wait(350); await shot('surprises');
  await run('bloom.game.left=0.1;0'); await until("!document.querySelector('#menu').hidden"); await wait(400); await shot('sunset');
  ok('the whole result fits', await run("(p=>p.scrollHeight<=p.clientHeight)(document.querySelector('.panel'))"));
  ok('the score is on the board', await run("JSON.parse(localStorage.scores)['bloom-normal'].length") === 1 && /You grew/.test(await run("document.querySelector('#result').textContent")), await run("document.querySelector('#result').textContent"));
  await click('Play again'); await wait(200); ok('another day starts', await run('bloom.game.left') === DAY);
  for (const [w, h] of [[820, 1180], [390, 780], [780, 390]]) {
    await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await b.go('/bloom/'); await shot(`menu-${w}`);
    const out = await run("(()=>{const p=document.querySelector('.panel');return p.scrollWidth>p.clientWidth||p.getBoundingClientRect().right>innerWidth})()"); await click('Play'); await wait(300); await shot(`play-${w}`);
    const over = await run("(()=>{const r=[...document.querySelectorAll('.bar > *')].map(e=>e.getBoundingClientRect());return r[0].right>r[1].left||r[1].right>r[2].left||r[2].right>innerWidth})()");
    ok(`fits ${w} by ${h}`, !out && !over, `panel ${out}, bar ${over}`);
  }
  await b.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 1, mobile: false }); await b.go('/'); await shot('home');
  await b.send('Emulation.setDeviceMetricsOverride', { width: 820, height: 1180, deviceScaleFactor: 1, mobile: false }); await wait(300); await shot('home-tall');
} finally { b.close(); }
