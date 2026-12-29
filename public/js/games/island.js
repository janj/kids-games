import { FLOORS, FURNITURE, GOALS, ITEMS, KINDS, NEIGHBORS, SHIRTS, SPECIES, WALLS, available, dayKey, isNight, seasonOf } from './island-data.js';
import { bitmap, markup, portrait } from './island-art.js';
import { H, W, makeWorld } from './island-world.js';
import { ROOM_H, ROOM_W, clean, fromCode, readSlot, toCode, writeSlot } from './island-save.js';
import { sounds } from '../common.js';
import { theme } from '../theme.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const ctx = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.random() * (b - a);
const any = (list) => list[Math.floor(Math.random() * list.length)];
const some = (list, n) => { const from = [...list]; const out = []; while (out.length < n && from.length) out.push(from.splice(Math.floor(Math.random() * from.length), 1)[0]); return out; };

// On this Mac only, ?hour=20&month=7 tries out another time of day or year.
const pretend = new URLSearchParams(location.hostname === 'localhost' ? location.search : '');
function clock() {
  const d = new Date();
  if (pretend.has('month')) d.setMonth(pretend.get('month') - 1, 15);
  if (pretend.has('hour')) d.setHours(pretend.get('hour'));
  return d;
}

let slot = 0;
let S = null; // the save
let world = null;
let ground = null; // the painted island
let season = 'spring';
let night = false;
let scene = 'title'; // 'title', 'island' or 'room'
let me = null;
let neighbors = [];
let fish = [];
let bugs = [];
let drops = []; // coins and fruit on their way out of a tree
let casting = null;
let netting = null;
let marker = null;
let time = 0;
let nextShell = 60;
let nextCheck = 5;
let width = 0;
let height = 0;
let unit = 70; // pixels per square
let cam = { x: 0, y: 0 };

let saveTimer;
function saveNow() { clearTimeout(saveTimer); if (S && slot) { S.x = me.x; S.y = me.y; writeSlot(slot, S); } }
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400); }
addEventListener('pagehide', saveNow);

// ---- page pieces ------------------------------------------------------------

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'on') node.addEventListener('click', v);
    else if (k in node && k !== 'list') node[k] = v;
    else node.setAttribute(k, v);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}
const pic = (id, className = 'pic') => { const s = el('span', { className }); s.innerHTML = markup(id); return s; };
const button = (label, on, className = 'btn') => el('button', { type: 'button', className, on: () => { sounds.tap(); on(); } }, label);
const price = (n) => el('span', { className: 'price' }, pic('coin', 'pic tiny'), String(n));

const sheet = $('sheet');
let onClose = null;
function openSheet(content, { close = true, className = '', after = null } = {}) {
  onClose = after;
  sheet.replaceChildren(el('div', { className: `paper ${className}`, role: 'dialog' }, close && el('button', { type: 'button', className: 'x', ariaLabel: 'Close', on: () => { sounds.tap(); closeSheet(); } }, '×'), content));
  sheet.hidden = false;
}
function closeSheet() {
  const then = onClose;
  onClose = null;
  sheet.hidden = true;
  sheet.replaceChildren();
  last = 0;
  then?.();
}
let toastTimer;
function toast(message, id) {
  $('toast').replaceChildren(...(id ? [pic(id, 'pic small')] : []), message);
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2600);
}
function hud() {
  $('coins').textContent = S.coins;
  const next = GOALS.find(([id]) => !S.goals.includes(id));
  $('goal').hidden = !next || scene !== 'island';
  if (next) $('goal').textContent = next[1];
  $('hud').hidden = scene === 'title';
  $('bar').hidden = scene !== 'title';
}
function goal(id) {
  if (S.goals.includes(id)) return;
  S.goals.push(id);
  saveSoon();
  hud();
}
const total = (counts) => Object.values(counts).reduce((a, b) => a + b, 0);
const a = (name) => `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name.toLowerCase()}`;

// ---- a new day -------------------------------------------------------------------

function newDay() {
  const now = clock();
  const was = [season, night].join();
  season = seasonOf(now);
  night = isNight(now);
  const today = dayKey(now);
  if (S.day !== today) {
    S.day = today;
    S.ground = S.ground.filter((g) => ITEMS[g.i].kind === 'fruit');
    const ids = Object.keys(ITEMS).filter((id) => available(id, season, false));
    const lay = (kind, squares, n) => {
      const from = ids.filter((id) => ITEMS[id].kind === kind);
      for (const [x, y] of from.length ? some(squares.filter(([x, y]) => !S.ground.some((g) => g.x === x && g.y === y)), n) : []) S.ground.push({ i: any(from), x, y });
    };
    lay('shore', world.sand, 8);
    lay('flower', world.grass, 9);
    lay('forage', world.grass, 4);
    S.fruit = world.trees.map((t) => (t.fruit ? 3 : 0));
    S.stock = some(Object.keys(FURNITURE).filter((id) => !FURNITURE[id].gift), 5);
    S.paint = [any(Object.keys(WALLS).slice(1)), any(Object.keys(FLOORS).slice(1))];
    for (const [id, f] of Object.entries(S.friends)) {
      const wants = ids.filter((i) => NEIGHBORS[id].likes.includes(ITEMS[i].kind) && !(ITEMS[i].rare > 1));
      if (f.done || !f.ask || !wants.includes(f.ask)) { f.ask = any(wants); f.done = false; }
    }
    saveSoon();
  }
  if (was !== [season, night].join() || !ground) { paintGround(); fish = []; bugs = []; }
}

// ---- the island picture -------------------------------------------------------------

function paintGround() {
  const k = 60;
  ground = ground ?? document.createElement('canvas');
  ground.width = W * k;
  ground.height = H * k;
  const g = ground.getContext('2d');
  g.scale(k, k);
  const blobs = (kinds, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (kinds.includes(world.at(x, y))) { g.moveTo(x + 0.5 + r, y + 0.5); g.arc(x + 0.5, y + 0.5, r, 0, 7); }
    g.fill();
  };
  const land = ['sand', 'grass', 'pond'];
  blobs(land, 1.5, theme('shallows'));
  blobs(land, 1.12, theme('surf'));
  blobs(land, 0.8, theme('sand'));
  blobs(['grass', 'pond'], 0.8, theme(`${season}-grass`));
  blobs(['pond'], 0.95, theme('bank'));
  blobs(['pond'], 0.74, theme('shallows'));
  g.strokeStyle = theme(`${season}-tuft`);
  g.lineWidth = 0.05;
  g.lineCap = 'round';
  world.grass.forEach(([x, y], i) => {
    if (i % 3) return;
    const px = x + 0.2 + ((i * 37) % 60) / 100, py = y + 0.3 + ((i * 53) % 50) / 100;
    g.beginPath();
    g.moveTo(px - 0.1, py - 0.14); g.lineTo(px, py); g.lineTo(px + 0.1, py - 0.14);
    g.stroke();
  });
  // Paths from every door to the player's own.
  g.strokeStyle = theme(season === 'winter' ? 'trail-winter' : 'trail');
  g.lineWidth = 0.7;
  g.lineCap = g.lineJoin = 'round';
  for (const b of world.buildings.slice(1)) {
    const [dx, dy] = world.door(b);
    const { path } = world.route(world.start[0], world.start[1], (x, y) => (x === dx && y === dy ? 0 : 1));
    g.beginPath();
    g.moveTo(...world.start);
    path.forEach((p) => g.lineTo(...p));
    g.stroke();
  }
}

function fit() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  unit = Math.min(96, Math.max(46, Math.min(width, height) / 10));
  draw();
}

// ---- living things --------------------------------------------------------------------

const rarely = (ids) => any(ids.flatMap((id) => Array(4 - (ITEMS[id].rare ?? 1)).fill(id)));
function spawnFish() {
  for (const [water, most] of [['sea', 7], ['pond', 3]]) {
    const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].water === water && available(id, season, night));
    const spots = world.fishing.filter((s) => s[2] === water);
    for (let tries = 0; fish.filter((f) => f.water === water).length < most && tries < 30; tries++) {
      const [x, y] = any(spots);
      if (fish.some((f) => Math.hypot(f.x - x, f.y - y) < 2.4)) continue;
      fish.push({ id: rarely(ids), water, x: x + 0.5, y: y + 0.5, hx: x + 0.5, hy: y + 0.5, t: rand(0, 9), left: rand(40, 110), fade: 0 });
    }
  }
}
const FLYING = new Set(['whitebutterfly', 'monarch', 'mourningcloak', 'wintermoth', 'lunamoth', 'honeybee', 'dragonfly', 'firefly']);
function spawnBugs() {
  const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].kind === 'bug' && available(id, season, night));
  for (let tries = 0; bugs.length < 6 && tries < 30; tries++) {
    const [x, y] = any(world.grass);
    if (Math.hypot(x - me.x, y - me.y) < 3 || bugs.some((b) => Math.hypot(b.x - x, b.y - y) < 3)) continue;
    const id = rarely(ids);
    bugs.push({ id, x: x + 0.5, y: y + 0.5, hx: x + 0.5, hy: y + 0.5, t: rand(0, 9), left: rand(50, 130), fly: FLYING.has(id), fade: 0 });
  }
}

function found(id, how) {
  const first = !S.book[id];
  S.bag[id] = (S.bag[id] ?? 0) + 1;
  S.book[id] = (S.book[id] ?? 0) + 1;
  saveSoon();
  if (!how && !first) { sounds.pop(); toast(ITEMS[id].name, id); return; }
  if (first || how) sounds.match();
  openSheet(el('div', { className: 'card-find' }, pic(id, 'pic huge'), el('h2', {}, `${how ?? 'You found'} ${a(ITEMS[id].name)}!`),
    first && el('p', { className: 'new' }, 'New in your book'), el('p', {}, ITEMS[id].fact), button('OK', closeSheet)), { close: false });
}

// ---- walking up to things ------------------------------------------------------------------

function walk(score, then, keepNear) {
  const { path, score: got } = world.route(me.x, me.y, score);
  if (then && got > 0) return false;
  me.path = path;
  me.then = then;
  me.keepNear = keepNear;
  return true;
}
const within = (tx, ty, r) => (x, y) => (Math.hypot(x + 0.5 - tx, y + 0.5 - ty) <= r ? 0 : 1);
const face = (x) => { if (Math.abs(x - me.x) > 0.15) me.flip = x < me.x; };

function shake(tree, i) {
  tree.shake = 0.6;
  goal('shake');
  sounds.tap();
  face(tree.x + 0.5);
  const spot = () => any(world.land.filter(([x, y]) => Math.hypot(x - tree.x, y - tree.y) < 2 && !S.ground.some((g) => g.x === x && g.y === y)));
  if (tree.fruit && S.fruit[i] > 0) {
    const n = S.fruit[i];
    S.fruit[i] = 0;
    for (let k = 0; k < n; k++) {
      const to = spot();
      if (!to) continue;
      S.ground.push({ i: tree.fruit, x: to[0], y: to[1] });
      drops.push({ id: tree.fruit, x: tree.x + 0.5 + (k - 1) * 0.5, y: tree.y - 1, tx: to[0] + 0.5, ty: to[1] + 0.6, t: 0, g: S.ground.at(-1) });
    }
    saveSoon();
  } else if (tree.coinDay !== S.day && Math.random() < 0.3) {
    const n = Math.floor(rand(5, 21));
    tree.coinDay = S.day;
    S.coins += n;
    drops.push({ id: 'coin', x: tree.x + 0.5, y: tree.y - 1, tx: me.x, ty: me.y, t: 0 });
    toast(`${n} coins fell out!`, 'coin');
    sounds.pop();
    hud();
    saveSoon();
  } else toast(tree.fruit ? 'No more fruit here until tomorrow.' : any(['Just leaves.', 'Nothing but a tickled tree.', 'A leaf landed on your nose.']));
}

function cast(f) {
  face(f.x);
  casting = { f, t: 0, phase: 'wait', nibbles: Math.floor(rand(0, 4)), next: rand(1.2, 2.4), dip: 0 };
  $('hint').textContent = 'Little dips are nibbles. Tap when the whole bobber goes under!';
  $('hint').hidden = false;
}
function stopCast(message) {
  if (message) { toast(message); sounds.oops(); }
  if (casting) fish = fish.filter((f) => f !== casting.f);
  casting = null;
  $('hint').hidden = true;
}
function swing(b) {
  face(b.x);
  netting = { b, t: 0, misses: 0, speed: 1.5 - 0.17 * (ITEMS[b.id].rare ?? 1) };
  $('hint').textContent = 'Tap when the white ring reaches the yellow one!';
  $('hint').hidden = false;
}
const ringSize = () => 1.7 * (1 - (netting.t % netting.speed) / netting.speed);
const RING = 0.62;
function stopNet(message) {
  if (message) { toast(message); sounds.oops(); }
  if (netting) bugs = bugs.filter((b) => b !== netting.b);
  netting = null;
  $('hint').hidden = true;
}

function tapDown(px, py) {
  if (casting) {
    const { phase, f } = casting;
    if (phase === 'bite') { stopCast(); goal('fish'); found(f.id, 'You caught'); } else stopCast('Too soon! It swam away.');
    return;
  }
  if (netting) {
    if (Math.abs(ringSize() - RING) < 0.24) { const { id } = netting.b; stopNet(); goal('bug'); found(id, 'You caught'); } else if (++netting.misses >= 3) stopNet('It got away!'); else { sounds.oops(); netting.t = 0; }
    return;
  }
  const x = (px - width / 2) / unit + cam.x, y = (py - height / 2) / unit + cam.y;
  const near = (list, r, dy = 0) => list.map((o) => [Math.hypot(o.x - x, o.y - dy - y), o]).filter(([d]) => d < r).sort((p, q) => p[0] - q[0])[0]?.[1];
  marker = null;

  const bug = near(bugs, 0.8, 0.3);
  if (bug) { chase(bug, 0); return; }
  const n = neighbors.find((o) => Math.abs(o.x - x) < 0.6 && y < o.y + 0.25 && y > o.y - 1.5);
  if (n) {
    n.hold = 12;
    n.path = [];
    if (walk(within(n.x, n.y, 1.5), () => { face(n.x); n.flip = me.x < n.x; talk(n.id); })) return;
  }
  const g = near(S.ground.map((o) => ({ x: o.x + 0.5, y: o.y + 0.5, o })), 0.65)?.o;
  if (g) { walk((gx, gy) => (gx === g.x && gy === g.y ? 0 : 1), () => pickUp(g)); return; }
  const f = near(fish, 1.1);
  if (f) { walk(within(f.x, f.y, 2.7), () => { if (fish.includes(f)) cast(f); }); return; }
  const i = world.trees.findIndex((t) => Math.abs(t.x + 0.5 - x) < 0.8 && y < t.y + 1.05 && y > t.y - 1.3);
  if (i >= 0) { walk(within(world.trees[i].x + 0.5, world.trees[i].y + 0.5, 1.5), () => shake(world.trees[i], i)); return; }
  const b = world.buildings.find((o) => x > o.x && x < o.x + o.w && y < o.y + o.h && y > o.y - 1);
  if (b) {
    const [dx, dy] = world.door(b);
    walk((gx, gy) => (gx === dx && gy === dy ? 0 : 1), () => enter(b));
    return;
  }
  stroll(x, y);
}
function stroll(x, y) {
  walk((gx, gy) => Math.max(0, Math.hypot(gx + 0.5 - x, gy + 0.5 - y) - 0.71), null);
  const end = me.path.at(-1);
  marker = end ? { x: end[0], y: end[1], t: 0 } : null;
}
function chase(b, tries) {
  walk(within(b.x, b.y, 1.5), () => {
    if (!bugs.includes(b)) return;
    if (Math.hypot(b.x - me.x, b.y - me.y) < 2.3) swing(b); else if (tries < 5) chase(b, tries + 1);
  });
}
function pickUp(g) {
  if (!S.ground.includes(g)) return;
  S.ground = S.ground.filter((o) => o !== g);
  if (ITEMS[g.i].kind === 'shore') goal('pick');
  found(g.i);
}
function enter(b) {
  if (b.kind === 'home') { enterRoom(); return; }
  if (b.kind === 'shop') { openShop('sell'); return; }
  const n = neighbors.find((o) => o.id === b.who);
  toast(`${NEIGHBORS[b.who].name} is out for a walk.`, portrait(b.who));
  if (n && Math.hypot(n.x - me.x, n.y - me.y) < 3) { n.hold = 6; n.path = []; }
}

// ---- neighbors, shop, bag, book -----------------------------------------------------------

const fill = (line, item) => line.replaceAll('{me}', S.name).replaceAll('{isle}', S.island).replaceAll('{item}', item ? ITEMS[item].name.toLowerCase() : '');
const hearts = (n) => { const s = el('span', { className: 'hearts', ariaLabel: `${n} of 5 hearts` }); for (let i = 0; i < 5; i++) s.append(el('i', { className: i < n ? 'full' : '' }, '♥')); return s; };
function bubble(id, words, ...buttons) {
  openSheet(el('div', { className: 'talk' }, pic(portrait(id), 'pic face-pic'), el('div', {}, el('h2', {}, NEIGHBORS[id].name, hearts(S.friends[id].hearts)), el('p', {}, words), el('div', { className: 'row' }, buttons))), { className: 'low' });
}
let lastLine = '';
function talk(id) {
  const n = NEIGHBORS[id];
  const f = S.friends[id];
  const lines = [...n.lines, ...(night ? n.night : [])].filter((l) => l !== lastLine);
  lastLine = any(lines);
  bubble(id, fill(lastLine), !f.done && button('Need anything?', () => favor(id)), button('Tell me more', () => talk(id), 'btn plain'), button('Bye!', closeSheet, 'btn plain'));
}
function favor(id) {
  const n = NEIGHBORS[id];
  const f = S.friends[id];
  const have = S.bag[f.ask] > 0;
  bubble(id, fill(n.ask, f.ask), have ? button(`Give the ${ITEMS[f.ask].name.toLowerCase()}`, () => give(id)) : el('span', { className: 'note' }, 'You don’t have one yet.'), button(have ? 'Not now' : 'I’ll look!', closeSheet, 'btn plain'));
}
function give(id) {
  const n = NEIGHBORS[id];
  const f = S.friends[id];
  if (f.done || !S.bag[f.ask]) return;
  const reward = ITEMS[f.ask].price * 2 + 30;
  take(f.ask, 1);
  S.coins += reward;
  f.done = true;
  f.hearts = Math.min(5, f.hearts + 1);
  goal('help');
  const gift = f.hearts >= 3 && !f.gift;
  if (gift) { f.gift = true; S.own[n.gift] = (S.own[n.gift] ?? 0) + 1; }
  saveSoon();
  hud();
  sounds.win();
  const next = gift ? () => openSheet(el('div', { className: 'card-find' }, pic(n.gift, 'pic huge'), el('h2', {}, `${n.name} gave you a present!`), el('p', {}, `${FURNITURE[n.gift].name}. It’s waiting in your house.`), button('Thank you!', closeSheet)), { close: false }) : closeSheet;
  bubble(id, `${n.thanks} Here, take ${reward} coins.`, button('You’re welcome!', next));
}
function take(id, n) { S.bag[id] -= n; if (S.bag[id] <= 0) delete S.bag[id]; }

function grid(entries, empty) {
  return entries.length ? el('div', { className: 'grid' }, entries) : el('p', { className: 'empty' }, empty);
}
const tabs = (now, list, go) => el('div', { className: 'tabs' }, list.map(([id, label]) => { const b = button(label, () => go(id), 'tab'); b.setAttribute('aria-pressed', id === now); return b; }));
const byKind = (ids) => KINDS.flatMap(([kind]) => ids.filter((id) => ITEMS[id].kind === kind));

function openShop(tab) {
  const ids = byKind(Object.keys(S.bag));
  let body;
  if (tab === 'sell') {
    const worth = ids.reduce((n, id) => n + ITEMS[id].price * S.bag[id], 0);
    const wanted = new Set(Object.values(S.friends).filter((f) => !f.done).map((f) => f.ask));
    const sell = (list) => {
      const got = list.reduce((n, [id, k]) => n + ITEMS[id].price * k, 0);
      list.forEach(([id, k]) => take(id, k));
      S.coins += got;
      goal('sell');
      saveSoon(); hud(); sounds.match(); openShop('sell');
    };
    body = [grid(ids.map((id) => el('button', { type: 'button', className: 'cell', ariaLabel: `Sell one ${ITEMS[id].name}`, on: () => sell([[id, 1]]) },
      pic(id), el('b', {}, ITEMS[id].name), el('span', { className: 'count' }, `×${S.bag[id]}`), price(ITEMS[id].price), wanted.has(id) && el('em', {}, 'A neighbor wants this'))), 'Your bag is empty. Go and find something!'),
    ids.length > 0 && el('div', { className: 'row' }, el('span', { className: 'note' }, 'Tap one to sell it.'), button(`Sell everything for ${worth}`, () => sell(ids.map((id) => [id, S.bag[id]])))),
    ];
  } else {
    const buy = (cost, get) => { if (S.coins < cost) { sounds.oops(); toast('You need more coins for that.', 'coin'); return; } S.coins -= cost; get(); saveSoon(); hud(); sounds.match(); openShop('buy'); };
    const forSale = S.stock.map((id) => el('button', { type: 'button', className: 'cell', on: () => buy(FURNITURE[id].price, () => { S.own[id] = (S.own[id] ?? 0) + 1; toast(`${FURNITURE[id].name}: sent to your house`, id); }) },
      pic(id), el('b', {}, FURNITURE[id].name), S.own[id] > 0 && el('span', { className: 'count' }, `have ${S.own[id]}`), price(FURNITURE[id].price)));
    for (const id of S.paint) {
      const wall = Object.hasOwn(WALLS, id);
      const [name, color, cost] = (wall ? WALLS : FLOORS)[id];
      const mine = wall ? S.walls : S.floors;
      const swatch = el('span', { className: 'pic swatch' });
      swatch.style.backgroundColor = color;
      const cell = el('button', { type: 'button', className: 'cell', disabled: mine.includes(id), on: () => buy(cost, () => { mine.push(id); toast(`${name}: change it in your house`); }) }, swatch, el('b', {}, name), mine.includes(id) ? el('span', { className: 'note' }, 'Yours') : price(cost));
      forSale.push(cell);
    }
    body = [grid(forSale, ''), el('p', { className: 'note' }, 'New things arrive every day.')];
  }
  openSheet(el('div', {}, el('h2', {}, pic('animal:owl:#e4472e', 'pic keeper'), 'Olive’s Shop', el('span', { className: 'purse' }, price(S.coins))), tabs(tab, [['sell', 'Sell'], ['buy', 'Buy']], openShop), body), { className: 'tall' });
}

function openBag() {
  const ids = byKind(Object.keys(S.bag));
  openSheet(el('div', {}, el('h2', {}, 'Your bag'), grid(ids.map((id) => el('div', { className: 'cell' }, pic(id), el('b', {}, ITEMS[id].name), el('span', { className: 'count' }, `×${S.bag[id]}`))), 'Nothing yet. Try the beach!'),
    el('h2', {}, 'Neighbors want'), el('ul', { className: 'wants' }, Object.entries(S.friends).map(([id, f]) => el('li', {}, pic(portrait(id), 'pic small'), f.done ? `${NEIGHBORS[id].name} is happy today` : `${NEIGHBORS[id].name}: ${a(ITEMS[f.ask].name)}`))),
    el('div', { className: 'row' }, button('Leave the island', leave, 'btn plain'))), { className: 'tall' });
}
const WHEN = { day: 'Daytime', night: 'After 6 at night', any: 'Any time' };
function openBook(kind = 'fish') {
  const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].kind === kind);
  const have = Object.keys(S.book).length;
  const detail = (id) => {
    const it = ITEMS[id];
    const known = S.book[id] > 0;
    openSheet(el('div', { className: 'card-find' }, pic(id, known ? 'pic huge' : 'pic huge unknown'), el('h2', {}, known ? it.name : 'Not found yet'),
      el('p', {}, `${it.seasons.length === 4 ? 'All year' : it.seasons.map((s) => s[0].toUpperCase() + s.slice(1)).join(', ')} · ${WHEN[it.time]}${it.water ? ` · ${it.water === 'sea' ? 'Sea' : 'Pond'}` : ''}`),
      known && el('p', {}, it.fact), known && el('p', { className: 'note' }, `Found ${S.book[id]}`), button('Back', () => openBook(kind))), { close: false });
  };
  openSheet(el('div', {}, el('h2', {}, `Collection: ${have} of ${Object.keys(ITEMS).length}`), tabs(kind, KINDS, openBook),
    grid(ids.map((id) => el('button', { type: 'button', className: 'cell', on: () => { sounds.tap(); detail(id); } }, pic(id, S.book[id] ? 'pic' : 'pic unknown'), el('b', {}, S.book[id] ? ITEMS[id].name : '???'))), '')), { className: 'tall' });
}

// ---- the house -------------------------------------------------------------------------

let drag = null;
let chosen = null;
const room = () => { const c = Math.min((width * 0.94) / ROOM_W, (height - 250) / (ROOM_H + 2)); return { c, x: (width - c * ROOM_W) / 2, y: 84 + c * 2 }; };
function enterRoom() { scene = 'room'; me.path = []; chosen = null; closeSheet(); $('tray').hidden = false; roomTray(); hud(); }
function leaveRoom() { scene = 'island'; drag = chosen = null; $('tray').hidden = true; [me.x, me.y] = world.start; hud(); saveSoon(); }
function free(f, x, y, skip) {
  const A = FURNITURE[f];
  if (x < 0 || y < 0 || x + A.w > ROOM_W || y + A.h > (A.wall ? 1 : ROOM_H)) return false;
  return !S.room.items.some((o) => {
    const B = FURNITURE[o.f];
    return o !== skip && !!A.wall === !!B.wall && !!A.rug === !!B.rug && x < o.x + B.w && o.x < x + A.w && y < o.y + B.h && o.y < y + A.h;
  });
}
function place(f) {
  for (let y = 0; y < (FURNITURE[f].wall ? 1 : ROOM_H); y++) {
    for (let x = 0; x < ROOM_W; x++) {
      if (!free(f, x, y)) continue;
      chosen = { f, x, y, flip: false };
      S.room.items.push(chosen);
      goal('decorate');
      sounds.pop(); saveSoon(); roomTray();
      return;
    }
  }
  sounds.oops();
  toast('There’s no room for that. Put something away first.');
}
function roomTray() {
  const spare = Object.keys(S.own).map((id) => [id, S.own[id] - S.room.items.filter((i) => i.f === id).length]).filter(([, n]) => n > 0);
  const swatches = (mine, all, now, set) => mine.length > 1 && mine.map((id) => { const b = button('', () => { set(id); saveSoon(); roomTray(); }, 'dab'); b.style.backgroundColor = all[id][1]; b.setAttribute('aria-label', all[id][0]); b.setAttribute('aria-pressed', id === now); return b; });
  $('tray').replaceChildren(...[
    button('Go outside', leaveRoom),
    chosen && button('Flip', () => { chosen.flip = !chosen.flip; saveSoon(); }, 'btn plain'),
    chosen && button('Put away', () => { S.room.items = S.room.items.filter((i) => i !== chosen); chosen = null; saveSoon(); roomTray(); }, 'btn plain'),
    ...(chosen ? [] : [swatches(S.walls, WALLS, S.room.wall, (id) => { S.room.wall = id; }), swatches(S.floors, FLOORS, S.room.floor, (id) => { S.room.floor = id; })].flat()),
    el('div', { className: 'spare' }, spare.length ? spare.map(([id, n]) => el('button', { type: 'button', className: 'cell', ariaLabel: `Place ${FURNITURE[id].name}`, on: () => place(id) }, pic(id), n > 1 && el('span', { className: 'count' }, `×${n}`))) : el('p', { className: 'note' }, 'Drag furniture to move it. Buy more at the shop.')),
  ].filter(Boolean));
}
function roomBox(o, x = o.x, y = o.y) {
  const r = room();
  const f = FURNITURE[o.f];
  const bottom = f.wall ? r.y - r.c * 0.5 : r.y + (y + f.h) * r.c;
  return [r.x + x * r.c, bottom - f.tall * r.c, f.w * r.c, f.tall * r.c];
}
const roomOrder = () => [...S.room.items].sort((p, q) => { const rank = (o) => (FURNITURE[o.f].wall ? -2 : FURNITURE[o.f].rug ? -1 : o.y + FURNITURE[o.f].h); return rank(p) - rank(q); });
function roomDown(px, py) {
  const hit = roomOrder().reverse().find((o) => { const [x, y, w, h] = roomBox(o); return px > x && px < x + w && py > y && py < y + h; });
  chosen = hit ?? null;
  drag = hit ? { o: hit, px, py, x: hit.x, y: hit.y } : null;
  roomTray();
}
function roomMove(px, py) {
  if (!drag) return;
  const { c } = room();
  drag.x = drag.o.x + (px - drag.px) / c;
  drag.y = FURNITURE[drag.o.f].wall ? 0 : drag.o.y + (py - drag.py) / c;
}
function roomUp() {
  if (!drag) return;
  const x = Math.round(drag.x), y = Math.round(drag.y);
  if (x !== drag.o.x || y !== drag.o.y) {
    if (free(drag.o.f, x, y, drag.o)) { drag.o.x = x; drag.o.y = y; sounds.pop(); saveSoon(); } else sounds.oops();
  }
  drag = null;
}

// ---- every frame ------------------------------------------------------------------------

function follow(o, speed, dt) {
  let left = speed * dt;
  while (left > 0 && o.path.length) {
    const [tx, ty] = o.path[0];
    const d = Math.hypot(tx - o.x, ty - o.y);
    if (Math.abs(tx - o.x) > 0.05) o.flip = tx < o.x;
    if (d <= left) { o.x = tx; o.y = ty; o.path.shift(); left -= d; } else { o.x += ((tx - o.x) / d) * left; o.y += ((ty - o.y) / d) * left; left = 0; }
  }
}
function step(dt) {
  time += dt;
  if ((nextCheck -= dt) <= 0) { nextCheck = 5; newDay(); hud(); }
  if ((nextShell -= dt) <= 0) {
    nextShell = 60;
    if (S.ground.filter((g) => ITEMS[g.i].kind === 'shore').length < 6) {
      const spot = any(world.sand.filter(([x, y]) => Math.hypot(x - me.x, y - me.y) > 5 && !S.ground.some((g) => g.x === x && g.y === y)));
      if (spot) S.ground.push({ i: any(Object.keys(ITEMS).filter((id) => ITEMS[id].kind === 'shore')), x: spot[0], y: spot[1] });
    }
  }
  if (me.path.length) follow(me, 4.6, dt);
  if (!me.path.length && me.then) { const go = me.then; me.then = null; go(); }
  if (marker && (marker.t += dt) > 0.7) marker = null;

  for (const n of neighbors) {
    if ((n.hold -= dt) > 0) continue;
    if (n.path.length) { follow(n, 1.3, dt); if (!n.path.length) n.hold = rand(2, 7); continue; }
    const [tx, ty] = any(world.land.filter(([x, y]) => Math.hypot(x - n.hx, y - n.hy) < 4));
    n.path = world.route(n.x, n.y, (x, y) => (x === tx && y === ty ? 0 : 1)).path;
  }
  for (const f of fish) {
    f.t += dt;
    f.fade = Math.min(1, f.fade + dt);
    if (casting?.f === f || me.then) continue;
    f.left -= dt;
    f.x = f.hx + Math.sin(f.t * 0.5) * 0.45;
    f.y = f.hy + Math.sin(f.t * 0.37) * 0.2;
  }
  for (const b of bugs) {
    b.t += dt;
    b.fade = Math.min(1, b.fade + dt);
    if (netting?.b === b) continue;
    if (!me.then) b.left -= dt;
    b.x = b.hx + Math.sin(b.t * (b.fly ? 0.7 : 0.25)) * (b.fly ? 0.9 : 0.3);
    b.y = b.hy + Math.sin(b.t * (b.fly ? 0.9 : 0.2)) * (b.fly ? 0.5 : 0.1);
  }
  fish = fish.filter((f) => f.left > 0 || casting?.f === f);
  bugs = bugs.filter((b) => b.left > 0 || netting?.b === b);
  spawnFish();
  spawnBugs();
  for (const t of world.trees) if (t.shake > 0) t.shake -= dt;
  for (const d of drops) d.t += dt * 1.8;
  drops = drops.filter((d) => d.t < 1);

  if (casting) {
    const c = casting;
    c.t += dt;
    c.dip = Math.max(0, c.dip - dt * 3);
    if (c.t > c.next) {
      if (c.phase === 'bite') stopCast('It got away! Tap a bit faster.');
      else if (c.nibbles-- > 0) { c.dip = 0.5; c.t = 0; c.next = rand(0.8, 1.9); sounds.tap(); } else { c.phase = 'bite'; c.t = 0; c.next = 1.05 - 0.12 * (ITEMS[c.f.id].rare ?? 1); sounds.pop(); }
    }
  }
  if (netting) netting.t += dt;
  const ease = calm ? 1 : 1 - Math.exp(-dt * 5);
  cam.x += (me.x - cam.x) * ease;
  cam.y += (me.y - 0.4 - cam.y) * ease;
}

function sprite(id, x, y, w, { flip = false, turn = 0, fade = 1 } = {}) {
  const image = bitmap(id);
  const h = (w * image.height) / image.width;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  if (turn) ctx.rotate(turn);
  ctx.globalAlpha = fade;
  ctx.drawImage(image, -w / 2, -h, w, h);
  ctx.restore();
}
function shadow(x, y, r) { ctx.fillStyle = theme('ink', 0.2); ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.4, 0, 0, 7); ctx.fill(); }
function walker(o, id) {
  const moving = o.path.length > 0;
  const hop = moving && !calm ? Math.abs(Math.sin(time * 11)) * 0.1 : 0;
  shadow(o.x, o.y + 0.02, 0.36);
  sprite(id, o.x, o.y + 0.08 - hop, 0.98, { flip: o.flip, turn: moving && !calm ? Math.sin(time * 11) * 0.05 : 0 });
}

function draw() {
  if (!width) return;
  if (scene === 'room') { drawRoom(); return; }
  ctx.fillStyle = theme('sea');
  ctx.fillRect(0, 0, width, height);
  if (scene !== 'island' || !world) return;
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(unit, unit);
  ctx.translate(-cam.x, -cam.y);
  const vw = width / unit / 2 + 2, vh = height / unit / 2 + 3;
  const seen = (x, y) => Math.abs(x - cam.x) < vw && Math.abs(y - cam.y) < vh;

  ctx.strokeStyle = 'rgba(255,255,255,.35)';
  ctx.lineWidth = 0.06;
  ctx.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const x = ((i * 7.3) % (W + 16)) - 8 + Math.sin(time * 0.4 + i) * 0.4, y = ((i * 4.7) % (H + 14)) - 7;
    if (!seen(x, y)) continue;
    ctx.beginPath(); ctx.moveTo(x - 0.35, y); ctx.quadraticCurveTo(x, y - 0.14, x + 0.35, y); ctx.stroke();
  }
  ctx.drawImage(ground, 0, 0, W, H);

  for (const f of fish) {
    if (!seen(f.x, f.y)) continue;
    const r = 0.34 + 0.08 * (ITEMS[f.id].rare ?? 1);
    ctx.save();
    ctx.translate(f.x, f.y);
    if (Math.cos(f.t * 0.5) < 0) ctx.scale(-1, 1);
    ctx.fillStyle = theme('deep-shadow', Math.round(60 * f.fade) / 100);
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.45, 0, 0, 7);
    const tail = Math.sin(f.t * 5) * 0.08;
    ctx.moveTo(-r * 0.8, 0); ctx.lineTo(-r * 1.6, -r * 0.45 + tail); ctx.lineTo(-r * 1.6, r * 0.45 + tail);
    ctx.fill();
    ctx.restore();
  }
  if (marker) {
    ctx.strokeStyle = `rgba(255,255,255,${1 - marker.t / 0.7})`;
    ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.ellipse(marker.x, marker.y, 0.2 + marker.t * 0.4, 0.1 + marker.t * 0.2, 0, 0, 7); ctx.stroke();
  }

  // Everything standing up, from the back to the front.
  const things = [];
  const add = (y, x, fn) => { if (seen(x, y)) things.push([y, fn]); };
  for (const b of world.buildings) {
    const id = b.kind === 'shop' ? `shop:${season}` : `house:${b.who ?? 'me'}:${season}`;
    add(b.y + b.h, b.x + b.w / 2, () => sprite(id, b.x + b.w / 2, b.y + b.h + 0.02, b.w * 1.06));
  }
  world.trees.forEach((t, i) => {
    const id = t.pine ? `pine:${season}` : `tree:${season}:${t.fruit && S.fruit[i] > 0 ? t.fruit : ''}`;
    add(t.y + 0.85, t.x + 0.5, () => { shadow(t.x + 0.5, t.y + 0.82, 0.6); sprite(id, t.x + 0.5, t.y + 0.9, 1.9, { turn: t.shake > 0 ? Math.sin(t.shake * 40) * 0.05 : 0 }); });
  });
  const falling = new Set(drops.map((d) => d.g));
  for (const g of S.ground) if (!falling.has(g)) add(g.y + 0.75, g.x + 0.5, () => { shadow(g.x + 0.5, g.y + 0.76, 0.22); sprite(g.i, g.x + 0.5, g.y + 0.8, 0.62); });
  for (const n of neighbors) add(n.y, n.x, () => walker(n, portrait(n.id)));
  add(me.y + 0.001, me.x, () => {
    walker(me, `animal:${S.look.species}:${S.look.shirt}`);
  });
  for (const b of bugs) {
    const lift = b.fly ? 0.55 + Math.sin(b.t * 3) * 0.12 : 0;
    add(b.y + 0.1, b.x, () => { shadow(b.x, b.y + 0.1, 0.16); sprite(b.id, b.x, b.y + 0.12 - lift, 0.56, { fade: b.fade, turn: b.fly && !calm ? Math.sin(b.t * 9) * 0.12 : 0 }); });
  }
  things.sort((p, q) => p[0] - q[0]).forEach(([, fn]) => fn());
  for (const d of drops) sprite(d.id, d.x + (d.tx - d.x) * d.t, d.y + (d.ty - d.y) * d.t - Math.sin(d.t * Math.PI) * 0.8 + 0.3, 0.6);

  if (night) {
    ctx.fillStyle = theme('night', 0.5);
    ctx.fillRect(cam.x - vw, cam.y - vh, vw * 2, vh * 2);
    const glow = (x, y, r, c) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, theme('lamplight', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const b of world.buildings) if (seen(b.x + b.w / 2, b.y + b.h)) for (const s of [0.24, 0.78]) glow(b.x + b.w * s, b.y + b.h - 0.75, 1, theme('lamplight', 0.65));
    for (const b of bugs) if (b.id === 'firefly') glow(b.x, b.y - 0.3, 0.9, `rgba(232,255,92,${0.35 + 0.35 * Math.sin(b.t * 2)})`);
    glow(me.x, me.y - 0.4, 2.6, theme('lamplight', 0.24));
  }
  if (casting) {
    const { f, phase, dip } = casting;
    const hand = me.x + (me.flip ? -0.45 : 0.45);
    const bx = f.x, by = f.y - 0.12 + dip * 0.24 + (phase === 'bite' ? 0.3 : Math.sin(time * 2.5) * 0.03);
    ctx.strokeStyle = theme('wood-dark'); ctx.lineWidth = 0.08;
    ctx.beginPath(); ctx.moveTo(hand, me.y - 0.4); ctx.lineTo(hand + (me.flip ? -0.5 : 0.5), me.y - 1.4); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.03;
    ctx.beginPath(); ctx.moveTo(hand + (me.flip ? -0.5 : 0.5), me.y - 1.4); ctx.quadraticCurveTo((hand + bx) / 2, Math.min(me.y, by) - 0.6, bx, by); ctx.stroke();
    if (phase === 'bite') {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.09;
      for (const r of [0.35, 0.65]) { ctx.beginPath(); ctx.ellipse(f.x, f.y, r + (casting.t % 0.3), (r + (casting.t % 0.3)) * 0.45, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = theme('accent'); ctx.strokeStyle = theme('ink'); ctx.lineWidth = 0.12; ctx.font = `900 1.1px ${theme('font')}`; ctx.textAlign = 'center';
      ctx.strokeText('!', me.x, me.y - 1.6); ctx.fillText('!', me.x, me.y - 1.6);
    } else {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, 0.17, 0, 7); ctx.fill();
      ctx.fillStyle = theme('red'); ctx.beginPath(); ctx.arc(bx, by, 0.17, Math.PI, 0); ctx.fill();
    }
  }
  if (netting) {
    const { b } = netting;
    ctx.lineWidth = 0.1;
    for (const [r, c] of [[RING, theme('accent')], [ringSize(), '#fff']]) {
      ctx.strokeStyle = theme('ink', 0.55); ctx.lineWidth = 0.17; ctx.beginPath(); ctx.arc(b.x, b.y - 0.3, r, 0, 7); ctx.stroke();
      ctx.strokeStyle = c; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.arc(b.x, b.y - 0.3, r, 0, 7); ctx.stroke();
    }
  }
  ctx.restore();
  if (season === 'winter' && !calm) {
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 45; i++) {
      const x = (((i * 173 + Math.sin(time + i) * 20 - cam.x * unit * 0.5) % width) + width) % width, y = (((i * 97 + time * (28 + (i % 5) * 9) - cam.y * unit * 0.5) % height) + height) % height;
      ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3), 0, 7); ctx.fill();
    }
  }
}

function drawRoom() {
  const r = room();
  ctx.fillStyle = theme('room');
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = WALLS[S.room.wall][1];
  ctx.fillRect(r.x, r.y - r.c * 2, r.c * ROOM_W, r.c * 2);
  ctx.fillStyle = FLOORS[S.room.floor][1];
  ctx.fillRect(r.x, r.y, r.c * ROOM_W, r.c * ROOM_H);
  ctx.fillStyle = theme('ink', 0.09);
  for (let y = 0; y < ROOM_H; y++) for (let x = y % 2; x < ROOM_W; x += 2) ctx.fillRect(r.x + x * r.c, r.y + y * r.c, r.c, r.c);
  ctx.fillStyle = theme('linen');
  ctx.fillRect(r.x, r.y - r.c * 0.14, r.c * ROOM_W, r.c * 0.14);
  for (const o of roomOrder()) {
    const moving = drag?.o === o;
    if (moving || chosen === o) {
      const f = FURNITURE[o.f];
      const x = moving ? Math.round(drag.x) : o.x, y = moving ? Math.round(drag.y) : o.y;
      ctx.fillStyle = free(o.f, x, y, o) ? 'rgba(255,255,255,.55)' : theme('red', 0.55);
      if (f.wall) ctx.fillRect(r.x + x * r.c, r.y - r.c * 1.5, r.c, r.c); else ctx.fillRect(r.x + x * r.c, r.y + y * r.c, f.w * r.c, f.h * r.c);
    }
    const [x, y, w, h] = moving ? roomBox(o, drag.x, drag.y) : roomBox(o);
    ctx.save();
    ctx.translate(x + w / 2, y);
    if (o.flip) ctx.scale(-1, 1);
    ctx.drawImage(bitmap(o.f), -w / 2, 0, w, h);
    ctx.restore();
  }
}

let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
  last = now;
  if (scene === 'title') return;
  if (scene === 'island' && sheet.hidden && dt) step(dt);
  if (sheet.hidden || dt === 0) draw();
}

// ---- touch ---------------------------------------------------------------------------------

let holding = 0;
let nextStroll = 0;
canvas.addEventListener('pointerdown', (e) => {
  if (!sheet.hidden || scene === 'title' || !e.isPrimary) return;
  e.preventDefault();
  if (scene === 'room') {
    try { canvas.setPointerCapture(e.pointerId); } catch { /* already lifted */ }
    roomDown(e.offsetX, e.offsetY);
    return;
  }
  tapDown(e.offsetX, e.offsetY);
  holding = casting || netting || me.then ? 0 : 1;
});
canvas.addEventListener('pointermove', (e) => {
  if (scene === 'room') { roomMove(e.offsetX, e.offsetY); return; }
  // Keep a finger down and lead the way.
  if (!holding || !e.buttons || casting || netting || me?.then || e.timeStamp < nextStroll) return;
  nextStroll = e.timeStamp + 140;
  stroll((e.offsetX - width / 2) / unit + cam.x, (e.offsetY - height / 2) / unit + cam.y);
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { holding = 0; roomUp(); });
document.addEventListener('visibilitychange', () => { last = 0; if (document.hidden) { saveNow(); if (casting) stopCast(); if (netting) stopNet(); } });

// ---- title page --------------------------------------------------------------------------------

function play(which, state) {
  slot = which;
  S = state;
  world = makeWorld(slot === 2);
  ground = null;
  fish = []; bugs = []; drops = [];
  const back = S.x >= 0 && world.land.some(([x, y]) => x === Math.floor(S.x) && y === Math.floor(S.y));
  me = { x: back ? S.x : world.start[0], y: back ? S.y : world.start[1], path: [], then: null, flip: false };
  neighbors = world.buildings.filter((b) => b.who).map((b) => { const [x, y] = world.door(b); return { id: b.who, x: x + 0.5, y: y + 0.5, hx: x, hy: y + 1, path: [], hold: rand(1, 4), flip: false }; });
  cam = { x: me.x, y: me.y - 0.4 };
  scene = 'island';
  newDay();
  spawnFish(); spawnBugs();
  $('title').hidden = true;
  closeSheet();
  hud();
  saveNow();
  draw();
}
function leave() { saveNow(); scene = 'title'; S = null; slot = 0; casting = netting = null; $('hint').hidden = $('toast').hidden = $('tray').hidden = true; closeSheet(); titlePage(); $('hud').hidden = true; $('bar').hidden = false; draw(); }

function newIsland(which) {
  const look = { species: which === 1 ? 'cat' : 'panda', shirt: SHIRTS[which === 1 ? 4 : 0] };
  const preview = el('div', { className: 'preview' });
  const choices = el('div', {});
  const name = el('input', { type: 'text', maxLength: 14, autocomplete: 'off', id: 'me-name' });
  const isle = el('input', { type: 'text', maxLength: 14, autocomplete: 'off', id: 'isle-name' });
  const show = () => {
    preview.replaceChildren(pic(`animal:${look.species}:${look.shirt}`, 'pic huge'));
    choices.replaceChildren(
      el('div', { className: 'pickers' }, SPECIES.map((s) => { const b = el('button', { type: 'button', className: 'cell', ariaLabel: s, on: () => { look.species = s; sounds.tap(); show(); } }, pic(`animal:${s}:${look.shirt}`)); b.setAttribute('aria-pressed', s === look.species); return b; })),
      el('div', { className: 'pickers' }, SHIRTS.map((c, i) => { const b = el('button', { type: 'button', className: 'dab', ariaLabel: `Jacket ${i + 1}`, on: () => { look.shirt = c; sounds.tap(); show(); } }); b.style.backgroundColor = theme(`jacket-${i + 1}`); b.setAttribute('aria-pressed', c === look.shirt); return b; })),
    );
  };
  show();
  openSheet(el('div', { className: 'maker' }, el('h2', {}, 'Who’s moving in?'), preview, choices,
    el('label', { htmlFor: 'me-name' }, 'Your name (a nickname is great)', name), el('label', { htmlFor: 'isle-name' }, 'Name your island', isle),
    el('div', { className: 'row' }, button('Move in!', () => {
      if (!name.value.trim() || !isle.value.trim()) { toast('Fill in both names first.'); (name.value.trim() ? isle : name).focus(); return; }
      play(which, clean({ name: name.value, island: isle.value, look, coins: 100, own: { bed: 1, table: 1 }, room: { items: [{ f: 'bed', x: 0, y: 0 }, { f: 'table', x: 4, y: 2 }] } }));
    }))), { className: 'tall' });
}
function backup(which) {
  const state = readSlot(which);
  const area = el('textarea', { rows: 4, spellcheck: false, ariaLabel: 'Backup code', value: state ? toCode(state) : '' });
  openSheet(el('div', {}, el('h2', {}, state ? 'Back up this island' : 'Bring an island back'),
    el('p', {}, state ? 'Copy this code into Notes to keep a safe copy of the island as it is now. To bring an island back, paste its code here instead.' : 'Paste a backup code here.'), area,
    el('div', { className: 'row' }, state && button('Copy the code', async () => {
      area.value = toCode(state);
      try { await navigator.clipboard.writeText(area.value); toast('Copied! Now paste it into Notes.'); } catch { area.select(); toast('Press Copy to copy the code.'); }
    }), button('Use this code', () => {
      const next = fromCode(area.value);
      if (!next) { sounds.oops(); toast('That code isn’t right. Copy all of it and try again.'); return; }
      const go = () => { writeSlot(which, next); closeSheet(); titlePage(); toast(`Welcome back to ${next.island} Island!`); };
      if (state) sure(`Replace ${state.island} Island with ${next.island} Island from this code?`, 'Replace it', go); else go();
    }, 'btn plain'), state && button('Erase this island', () => sure(`Erase ${state.island} Island for good? This can’t be undone.`, 'Erase it', () => { localStorage.removeItem(`island-${which}`); closeSheet(); titlePage(); }), 'btn plain'))));
}
function sure(question, yes, go) { openSheet(el('div', { className: 'card-find' }, el('h2', {}, question), el('div', { className: 'row' }, button('No, go back', closeSheet), button(yes, go, 'btn danger'))), { close: false }); }

function titlePage() {
  $('title').hidden = false;
  $('slots').replaceChildren(...[1, 2].map((n) => {
    const s = readSlot(n);
    return el('div', { className: 'slot' }, el('button', { type: 'button', className: 'slot-main', on: () => { sounds.tap(); if (s) play(n, s); else newIsland(n); } },
      s ? pic(`animal:${s.look.species}:${s.look.shirt}`, 'pic big') : el('span', { className: 'plus' }, '+'),
      el('b', {}, s ? `${s.island} Island` : 'New island'), el('span', {}, s ? `${s.name} · found ${Object.keys(s.book).length} of ${Object.keys(ITEMS).length}` : 'Start here')),
    button(s ? 'Back up' : 'Use a backup code', () => backup(n), 'link'));
  }));
}

$('bag').innerHTML = markup('bag');
$('book').innerHTML = markup('book');
$('coin-pic').innerHTML = markup('coin');
const quiet = () => !casting && !netting && sheet.hidden;
$('bag').addEventListener('click', () => { if (quiet()) { sounds.tap(); openBag(); } });
$('book').addEventListener('click', () => { if (quiet()) { sounds.tap(); openBook(); } });
titlePage();
new ResizeObserver(fit).observe(canvas);
requestAnimationFrame(frame);

// For play-testing on this Mac only; never on the real site.
if (location.hostname === 'localhost') {
  window.island = {
    get s() { return S; }, get world() { return world; }, get me() { return me; }, get fish() { return fish; }, get bugs() { return bugs; }, get neighbors() { return neighbors; },
    get casting() { return casting; }, get netting() { return netting; }, get scene() { return scene; }, ringSize, RING, room, step,
    screen: (x, y) => [(x - cam.x) * unit + width / 2, (y - cam.y) * unit + height / 2],
  };
}
