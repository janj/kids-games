// How the island works: each new day, fish and bugs, walking up to things, and what happens as time passes.
import { sounds } from '../common.js';
import { portrait } from './island-art.js';
import { FLOORS, FURNITURE, ITEMS, NEIGHBORS, WALLS, available, dayKey, isNight, seasonOf } from './island-data.js';
import { RING, keepCam, paintGround, ringSize } from './island-draw.js';
import { openShop, talk } from './island-menus.js';
import { openCandy, openCinema } from './island-counter.js';
import { openGoblins } from './island-dice.js';
import { openPoppys } from './island-toys.js';
import { openDepot, openQuickly } from './island-places.js';
import { enterRoom } from './island-room.js';
import { openScoops } from './island-scoops.js';
import { openFeed, openJokes, stepBirds, watchBird } from './island-shops.js';
import { openPhoenix } from './island-show.js';
import { $, any, calm, clock, game, rand, saveSoon, some } from './island-state.js';
import { PLATFORM, W } from './island-world.js';
import { a, button, closeSheet, el, goal, hud, openSheet, pic, toast } from './island-ui.js';

let nextShell = 60;
let nextCheck = 5;

export function newDay() {
  const now = clock();
  const was = [game.season, game.night].join();
  game.season = seasonOf(now);
  game.night = isNight(now);
  game.rainy = now.getDate() % 2 === 1;
  const today = dayKey(now);
  if (game.save.day !== today) {
    game.save.day = today;
    game.save.ground = game.save.ground.filter((g) => ITEMS[g.i].kind === 'fruit');
    const ids = Object.keys(ITEMS).filter((id) => available(id, game.season, false));
    const lay = (kind, squares, n) => {
      const from = ids.filter((id) => ITEMS[id].kind === kind);
      for (const [x, y] of from.length ? some(squares.filter(([x, y]) => !game.save.ground.some((g) => g.x === x && g.y === y)), n) : []) game.save.ground.push({ i: any(from), x, y });
    };
    lay('find', game.world.sand, 12);
    lay('flower', game.world.grass, 14);
    lay('forage', game.world.grass, 7);
    game.save.fruit = game.world.trees.map((t) => (t.fruit ? 3 : 0));
    game.save.stock = some(Object.keys(FURNITURE).filter((id) => !FURNITURE[id].gift), 5);
    game.save.paint = [any(Object.keys(WALLS).slice(1)), any(Object.keys(FLOORS).slice(1))];
    for (const [id, f] of Object.entries(game.save.friends)) {
      const wants = ids.filter((i) => NEIGHBORS[id].likes.includes(ITEMS[i].kind) && !(ITEMS[i].rare > 1));
      if (f.done || !f.ask || !wants.includes(f.ask)) { f.ask = any(wants); f.done = false; }
    }
    saveSoon();
  }
  if (was !== [game.season, game.night].join() || !game.ground) { paintGround(); game.fish = []; game.bugs = []; }
}

const rarely = (ids) => any(ids.flatMap((id) => Array(4 - (ITEMS[id].rare ?? 1)).fill(id)));
export function spawnFish() {
  for (const [water, most] of [['river', 10], ['pond', 3]]) {
    const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].water === water && available(id, game.season, game.night));
    const spots = game.world.fishing.filter((s) => s[2] === water);
    for (let tries = 0; game.fish.filter((f) => f.water === water).length < most && tries < 30; tries++) {
      const [x, y] = any(spots);
      if (game.fish.some((f) => Math.hypot(f.x - x, f.y - y) < 2.4)) continue;
      game.fish.push({ id: rarely(ids), water, x: x + 0.5, y: y + 0.5, hx: x + 0.5, hy: y + 0.5, t: rand(0, 9), left: rand(40, 110), fade: 0 });
    }
  }
}
const FLYING = new Set(['whitebutterfly', 'monarch', 'mourningcloak', 'wintermoth', 'silkmoth', 'honeybee', 'dragonfly']);
export function spawnBugs() {
  const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].kind === 'bug' && available(id, game.season, game.night));
  for (let tries = 0; game.bugs.length < 10 && tries < 30; tries++) {
    const [x, y] = any(game.world.grass);
    if (Math.hypot(x - game.me.x, y - game.me.y) < 3 || game.bugs.some((b) => Math.hypot(b.x - x, b.y - y) < 3)) continue;
    const id = rarely(ids);
    game.bugs.push({ id, x: x + 0.5, y: y + 0.5, hx: x + 0.5, hy: y + 0.5, t: rand(0, 9), left: rand(50, 130), fly: FLYING.has(id), fade: 0 });
  }
}

export function found(id, how) {
  const first = !game.save.book[id];
  game.save.bag[id] = (game.save.bag[id] ?? 0) + 1;
  game.save.book[id] = (game.save.book[id] ?? 0) + 1;
  saveSoon();
  if (!how && !first) { sounds.pop(); toast(ITEMS[id].name, id); return; }
  if (first || how) sounds.match();
  openSheet(el('div', { className: 'card-find' }, pic(id, 'pic huge'), el('h2', {}, `${how ?? 'You found'} ${a(ITEMS[id].name)}!`),
    first && el('p', { className: 'new' }, 'New in your book'), el('p', {}, ITEMS[id].fact), button('OK', closeSheet)), { close: false });
}

function walk(score, then, keepNear) {
  const { path, score: got } = game.world.route(game.me.x, game.me.y, score);
  if (then && got > 0) return false;
  game.me.path = path;
  game.me.then = then;
  game.me.keepNear = keepNear;
  return true;
}
const within = (tx, ty, r) => (x, y) => (Math.hypot(x + 0.5 - tx, y + 0.5 - ty) <= r ? 0 : 1);
const face = (x) => { if (Math.abs(x - game.me.x) > 0.15) game.me.flip = x < game.me.x; };

function shake(tree, i) {
  tree.shake = 0.6;
  goal('shake');
  sounds.tap();
  face(tree.x + 0.5);
  const spot = () => any(game.world.land.filter(([x, y]) => Math.hypot(x - tree.x, y - tree.y) < 2 && !game.save.ground.some((g) => g.x === x && g.y === y)));
  if (tree.fruit && game.save.fruit[i] > 0) {
    const n = game.save.fruit[i];
    game.save.fruit[i] = 0;
    for (let k = 0; k < n; k++) {
      const to = spot();
      if (!to) continue;
      game.save.ground.push({ i: tree.fruit, x: to[0], y: to[1] });
      game.drops.push({ id: tree.fruit, x: tree.x + 0.5 + (k - 1) * 0.5, y: tree.y - 1, tx: to[0] + 0.5, ty: to[1] + 0.6, t: 0, g: game.save.ground.at(-1) });
    }
    saveSoon();
  } else if (tree.coinDay !== game.save.day && Math.random() < 0.3) {
    const n = Math.floor(rand(5, 21));
    tree.coinDay = game.save.day;
    game.save.coins += n;
    game.drops.push({ id: 'coin', x: tree.x + 0.5, y: tree.y - 1, tx: game.me.x, ty: game.me.y, t: 0 });
    toast(`${n} coins fell out!`, 'coin');
    sounds.pop();
    hud();
    saveSoon();
  } else toast(tree.fruit ? 'No more fruit here until tomorrow.' : any(['Just leaves.', 'A squirrel gives you a look.', 'One leaf. Not worth much.']));
}

function cast(f) {
  face(f.x);
  game.casting = { f, t: 0, phase: 'wait', nibbles: Math.floor(rand(0, 4)), next: rand(1.2, 2.4), dip: 0 };
  $('hint').textContent = 'Little dips are nibbles. Tap when the whole bobber goes under!';
  $('hint').hidden = false;
}
export function stopCast(message) {
  if (message) { toast(message); sounds.oops(); }
  if (game.casting) game.fish = game.fish.filter((f) => f !== game.casting.f);
  game.casting = null;
  $('hint').hidden = true;
}
function swing(b) {
  face(b.x);
  game.netting = { b, t: 0, misses: 0, speed: 1.5 - 0.17 * (ITEMS[b.id].rare ?? 1) };
  $('hint').textContent = 'Tap when the white ring reaches the yellow one!';
  $('hint').hidden = false;
}
export function stopNet(message) {
  if (message) { toast(message); sounds.oops(); }
  if (game.netting) game.bugs = game.bugs.filter((b) => b !== game.netting.b);
  game.netting = null;
  $('hint').hidden = true;
}

export function tapDown(px, py) {
  if (game.trip) return;
  if (game.casting) {
    const { phase, f } = game.casting;
    if (phase === 'bite') { stopCast(); goal('fish'); found(f.id, 'You caught'); } else stopCast('Too soon! It swam away.');
    return;
  }
  if (game.netting) {
    if (Math.abs(ringSize() - RING) < 0.24) { const { id } = game.netting.b; stopNet(); goal('bug'); found(id, 'You caught'); } else if (++game.netting.misses >= 3) stopNet('It got away!'); else { sounds.oops(); game.netting.t = 0; }
    return;
  }
  const x = (px - game.width / 2) / game.unit + game.cam.x, y = (py - game.height / 2) / game.unit + game.cam.y;
  const near = (list, r, dy = 0) => list.map((o) => [Math.hypot(o.x - x, o.y - dy - y), o]).filter(([d]) => d < r).sort((p, q) => p[0] - q[0])[0]?.[1];
  game.marker = null;

  const bug = near(game.bugs, 0.8, 0.3);
  if (bug) { chase(bug, 0); return; }
  const bird = near(game.birds, 0.7, 0.3);
  if (bird) { walk(within(bird.x, bird.y, 2.3), () => { face(bird.x); watchBird(bird); }); return; }
  const n = game.neighbors.find((o) => Math.abs(o.x - x) < 0.6 && y < o.y + 0.25 && y > o.y - 1.5);
  if (n) {
    n.hold = 12;
    n.path = [];
    if (walk(within(n.x, n.y, 1.5), () => { face(n.x); n.flip = game.me.x < n.x; talk(n.id); })) return;
  }
  const g = near(game.save.ground.map((o) => ({ x: o.x + 0.5, y: o.y + 0.5, o })), 0.65)?.o;
  if (g) { walk((gx, gy) => (gx === g.x && gy === g.y ? 0 : 1), () => pickUp(g)); return; }
  const f = near(game.fish, 1.1);
  if (f) { walk(within(f.x, f.y, 2.7), () => { if (game.fish.includes(f)) cast(f); }); return; }
  const i = game.world.trees.findIndex((t) => Math.abs(t.x + 0.5 - x) < 0.8 && y < t.y + 1.05 && y > t.y - 1.3);
  if (i >= 0) { walk(within(game.world.trees[i].x + 0.5, game.world.trees[i].y + 0.5, 1.5), () => shake(game.world.trees[i], i)); return; }
  const b = game.world.buildings.find((o) => x > o.x && x < o.x + o.w && y < o.y + o.h && y > o.y - 1);
  if (b) {
    const [dx, dy] = game.world.door(b);
    walk((gx, gy) => (gx === dx && gy === dy ? 0 : 1), () => enter(b));
    return;
  }
  stroll(x, y);
}
export function stroll(x, y) {
  walk((gx, gy) => Math.max(0, Math.hypot(gx + 0.5 - x, gy + 0.5 - y) - 0.71), null);
  const end = game.me.path.at(-1);
  game.marker = end ? { x: end[0], y: end[1], t: 0 } : null;
}
function chase(b, tries) {
  walk(within(b.x, b.y, 1.5), () => {
    if (!game.bugs.includes(b)) return;
    if (Math.hypot(b.x - game.me.x, b.y - game.me.y) < 2.3) swing(b); else if (tries < 5) chase(b, tries + 1);
  });
}
function pickUp(g) {
  if (!game.save.ground.includes(g)) return;
  game.save.ground = game.save.ground.filter((o) => o !== g);
  if (ITEMS[g.i].kind === 'find') goal('pick');
  found(g.i);
}
function enter(b) {
  if (b.kind === 'home') { enterRoom(); return; }
  if (b.kind === 'shop') { openShop('sell'); return; }
  if (b.kind === 'quickly') { openQuickly(); return; }
  if (b.kind === 'depot') { openDepot(); return; }
  if (b.kind === 'phoenix') { openPhoenix(); return; }
  if (b.kind === 'scoops') { openScoops(); return; }
  if (b.kind === 'cinema') { openCinema(); return; }
  if (b.kind === 'candy') { openCandy(); return; }
  if (b.kind === 'feed') { openFeed(); return; }
  if (b.kind === 'jokes') { openJokes(); return; }
  if (b.kind === 'goblins') { openGoblins(); return; }
  if (b.kind === 'poppys') { openPoppys(); return; }
  const n = game.neighbors.find((o) => o.id === b.who);
  toast(`${NEIGHBORS[b.who].name} is out for a walk.`, portrait(b.who));
  if (n && Math.hypot(n.x - game.me.x, n.y - game.me.y) < 3) { n.hold = 6; n.path = []; }
}

function follow(o, speed, dt) {
  let left = speed * dt;
  while (left > 0 && o.path.length) {
    const [tx, ty] = o.path[0];
    const d = Math.hypot(tx - o.x, ty - o.y);
    if (Math.abs(tx - o.x) > 0.05) o.flip = tx < o.x;
    if (d <= left) { o.x = tx; o.y = ty; o.path.shift(); left -= d; } else { o.x += ((tx - o.x) / d) * left; o.y += ((ty - o.y) / d) * left; left = 0; }
  }
}
// The train rolls in behind the depot, waits, and leaves the way it was going.
const STOP = (PLATFORM[0] + PLATFORM[2] + 1) / 2;
function runTrain(dt) {
  if (!game.train) {
    if ((game.nextTrain -= dt) > 0) return;
    game.train = { x: -8, wait: 4, speed: 0 };
  }
  const t = game.train;
  if (t.x < STOP) { t.x = Math.min(STOP, t.x + Math.min(9, (STOP - t.x) * 1.1 + 0.3) * dt); return; }
  if ((t.wait -= dt) > 0) return;
  if (game.trip) { game.away = true; $('hint').hidden = true; }
  t.speed = Math.min(10, t.speed + dt * 3);
  t.x += t.speed * dt;
  if (t.x < W + 8) return;
  game.train = null;
  game.nextTrain = rand(45, 80);
  const back = game.trip;
  game.trip = null;
  game.away = false;
  if (back) back();
}

export function step(dt) {
  game.time += dt;
  if ((nextCheck -= dt) <= 0) { nextCheck = 5; newDay(); hud(); }
  if ((nextShell -= dt) <= 0) {
    nextShell = 60;
    if (game.save.ground.filter((g) => ITEMS[g.i].kind === 'find').length < 8) {
      const spot = any(game.world.sand.filter(([x, y]) => Math.hypot(x - game.me.x, y - game.me.y) > 5 && !game.save.ground.some((g) => g.x === x && g.y === y)));
      if (spot) game.save.ground.push({ i: any(Object.keys(ITEMS).filter((id) => ITEMS[id].kind === 'find')), x: spot[0], y: spot[1] });
    }
  }
  if (game.me.path.length) follow(game.me, game.me.boost > 0 ? 6.6 : 4.6, dt);
  if (game.me.boost > 0) game.me.boost -= dt;
  runTrain(dt);
  stepBirds(dt);
  if (!game.me.path.length && game.me.then) { const go = game.me.then; game.me.then = null; go(); }
  if (game.marker && (game.marker.t += dt) > 0.7) game.marker = null;

  for (const n of game.neighbors) {
    if ((n.hold -= dt) > 0) continue;
    if (n.path.length) { follow(n, 1.3, dt); if (!n.path.length) n.hold = rand(2, 7); continue; }
    const [tx, ty] = any(game.world.land.filter(([x, y]) => Math.hypot(x - n.hx, y - n.hy) < 4));
    n.path = game.world.route(n.x, n.y, (x, y) => (x === tx && y === ty ? 0 : 1)).path;
  }
  for (const f of game.fish) {
    f.t += dt;
    f.fade = Math.min(1, f.fade + dt);
    if (game.casting?.f === f || game.me.then) continue;
    f.left -= dt;
    f.x = f.hx + Math.sin(f.t * 0.5) * 0.45;
    f.y = f.hy + Math.sin(f.t * 0.37) * 0.2;
  }
  for (const b of game.bugs) {
    b.t += dt;
    b.fade = Math.min(1, b.fade + dt);
    if (game.netting?.b === b) continue;
    if (!game.me.then) b.left -= dt;
    b.x = b.hx + Math.sin(b.t * (b.fly ? 0.7 : 0.25)) * (b.fly ? 0.9 : 0.3);
    b.y = b.hy + Math.sin(b.t * (b.fly ? 0.9 : 0.2)) * (b.fly ? 0.5 : 0.1);
  }
  game.fish = game.fish.filter((f) => f.left > 0 || game.casting?.f === f);
  game.bugs = game.bugs.filter((b) => b.left > 0 || game.netting?.b === b);
  spawnFish();
  spawnBugs();
  for (const t of game.world.trees) if (t.shake > 0) t.shake -= dt;
  for (const d of game.drops) d.t += dt * 1.8;
  game.drops = game.drops.filter((d) => d.t < 1);

  if (game.casting) {
    const c = game.casting;
    c.t += dt;
    c.dip = Math.max(0, c.dip - dt * 3);
    if (c.t > c.next) {
      if (c.phase === 'bite') stopCast('It got away! Tap a bit faster.');
      else if (c.nibbles-- > 0) { c.dip = 0.5; c.t = 0; c.next = rand(0.8, 1.9); sounds.tap(); } else { c.phase = 'bite'; c.t = 0; c.next = 1.05 - 0.12 * (ITEMS[c.f.id].rare ?? 1); sounds.pop(); }
    }
  }
  if (game.netting) game.netting.t += dt;
  const ease = calm ? 1 : 1 - Math.exp(-dt * 5);
  game.cam.x += (game.me.x - game.cam.x) * ease;
  game.cam.y += (game.me.y - 0.4 - game.cam.y) * ease;
  keepCam();
}
