// Paints everything on the canvas: the island, who is on it, and the house.
import { theme } from '../theme.js';
import { bitmap, bitmapsReady, freeBitmaps, portrait } from './island-art.js';
import { FLOORS, FURNITURE, ITEMS, WALLS } from './island-data.js';
import { chosen, drag, free, room, roomBox, roomOrder } from './island-room.js';
import { ROOM_H, ROOM_W } from './island-save.js';
import { $, calm, game } from './island-state.js';
import { ACROSS, BOATS, FOOTBRIDGE, H, LAMPS, PLATFORM, POND, RAIL, UP, W, riverBottom, riverTop } from './island-world.js';

export const canvas = $('view');
const ctx = canvas.getContext('2d');

// The painted map, the pictures and the screen are about 65 MB. Safari can keep a page in memory after it is left, so let go
// of them all. With no width, draw() does nothing until the page comes back.
let left = false;
addEventListener('pagehide', () => {
  left = true;
  if (game.ground) game.ground.width = game.ground.height = 0; // Safari frees it at once this way
  game.ground = null;
  freeBitmaps();
  canvas.width = canvas.height = game.width = 0;
});
function comeBack() {
  if (!left || document.hidden) return;
  left = false;
  fit();
  bitmapsReady().then(draw); // behind an open sheet nothing else would draw again
}
addEventListener('pageshow', comeBack);
document.addEventListener('visibilitychange', comeBack); // in case pageshow never comes

export function paintGround() {
  const k = 52; // bigger is sharper, but iPads run short of memory for very large canvases
  game.ground = game.ground ?? document.createElement('canvas');
  game.ground.width = W * k;
  game.ground.height = H * k;
  const g = game.ground.getContext('2d');
  g.scale(k, k);
  const { at } = game.world;
  const each = (kinds, fn) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (kinds.includes(at(x, y))) fn(x, y); };
  const squares = (kinds, color, grow = 0) => { g.fillStyle = color; each(kinds, (x, y) => g.fillRect(x - grow, y - grow, 1 + grow * 2, 1 + grow * 2)); };
  const stroke = (color, width, ...lines) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); for (const [x1, y1, x2, y2] of lines) { g.moveTo(x1, y1); g.lineTo(x2, y2); } g.stroke(); };
  g.lineCap = g.lineJoin = 'round';

  g.fillStyle = theme(`${game.season}-grass`);
  g.fillRect(0, 0, W, H);
  // The hills east of town.
  for (const [row, color] of [[0.6, `${game.season}-tuft`], [1.5, `${game.season}-grass`]]) {
    g.fillStyle = theme(color);
    g.beginPath();
    g.moveTo(0, 2.2);
    for (let x = 0; x <= W; x += 0.25) g.lineTo(x, row + Math.sin(x * 0.42 + row * 4) * 0.42 + Math.sin(x * 0.17 + row) * 0.3);
    g.lineTo(W, 2.2);
    g.fill();
  }
  const tufts = theme(`${game.season}-tuft`);
  game.world.grass.forEach(([x, y], i) => {
    if (i % 2) return;
    const px = x + 0.2 + ((i * 37) % 60) / 100, py = y + 0.3 + ((i * 53) % 50) / 100;
    stroke(tufts, 0.05, [px - 0.1, py - 0.14, px, py], [px, py, px + 0.1, py - 0.14]);
  });

  // The river between its muddy banks, and the pond in the park.
  squares(['sand'], theme('sand'), 0.04);
  for (const [color, out] of [['bank', 0.3], ['shallows', 0.12], ['river', -0.12]]) {
    g.fillStyle = theme(color);
    g.beginPath();
    for (let x = -1; x <= W + 1; x += 0.25) g.lineTo(x, riverTop(x) - out);
    for (let x = W + 1; x >= -1; x -= 0.25) g.lineTo(x, riverBottom(x) + out);
    g.fill();
  }
  for (const [color, out] of [['bank', 0.1], ['shallows', -0.12], ['river', -0.35]]) {
    g.fillStyle = theme(color);
    g.beginPath();
    g.ellipse(POND.x, POND.y, POND.rx + out, POND.ry + out, 0, 0, 7);
    g.fill();
  }

  // Sidewalks, with a line between slabs, then streets.
  squares(['walk'], theme('walk'), 0.01);
  each(['walk'], (x, y) => stroke(theme('walk-line'), 0.03, [x, y, x + 1, y], [x, y, x, y + 1]));
  squares(['road'], theme('road'), 0.02);
  const crossing = (x, y) => UP.some(([left, from]) => x >= left - 1 && x <= left + 2 && y + 2 >= from);
  for (const y of ACROSS) for (let x = 0; x < W; x++) if (!crossing(x, y)) stroke(theme('road-line'), 0.07, [x + 0.25, y + 1, x + 0.75, y + 1]);
  for (const [x, from] of UP) for (let y = from; y < H; y++) if (at(x, y) === 'road' && !ACROSS.some((row) => y >= row - 1 && y <= row + 2)) stroke(theme('road-line'), 0.07, [x + 1, y + 0.25, x + 1, y + 0.75]);
  g.fillStyle = theme('linen', 0.85);
  for (const [x, from] of UP) for (const row of ACROSS.slice(1)) for (const y of [row - 1, row + 2]) if (y >= from) for (let i = 0; i < 5; i++) g.fillRect(x + 0.1 + i * 0.4, y + 0.15, 0.2, 0.7);

  // Bridges: Washington Street, the footbridge and D Street.
  for (const [x, deck] of [[UP[0][0], 'road'], [FOOTBRIDGE, 'deck'], [UP[3][0], 'road']]) {
    const top = Math.min(riverTop(x), riverTop(x + 2)) - 0.4, bottom = Math.max(riverBottom(x), riverBottom(x + 2)) + 0.4;
    g.fillStyle = theme('ink', 0.22);
    g.fillRect(x - 0.05, top + 0.15, 2.3, bottom - top - 0.1);
    g.fillStyle = theme(deck);
    g.fillRect(x, top, 2, bottom - top);
    if (deck === 'deck') for (let y = top + 0.2; y < bottom; y += 0.3) stroke(theme('wood'), 0.03, [x + 0.05, y, x + 1.95, y]);
    else for (let y = Math.ceil(top); y < bottom - 1; y++) stroke(theme('road-line'), 0.07, [x + 1, y + 0.25, x + 1, y + 0.75]);
    stroke(theme(deck === 'deck' ? 'wood-dark' : 'walk'), 0.16, [x, top, x, bottom], [x + 2, top, x + 2, bottom]);
  }

  // The railroad, and the crossings where the streets go over it.
  squares(['rail'], theme('ballast'), 0.02);
  for (let x = 0.2; x < W; x += 0.45) stroke(theme('wood-dark'), 0.16, [x, RAIL + 0.75, x, RAIL + 1.85]);
  g.fillStyle = theme('road');
  for (const [x, from] of UP) if (from < RAIL) { g.fillRect(x, RAIL - 0.1, 2, 2.3); stroke(theme('linen'), 0.09, [x + 0.15, RAIL + 2.4, x + 1.85, RAIL + 2.4]); }
  stroke(theme('rail'), 0.09, [0, RAIL + 0.98, W, RAIL + 0.98], [0, RAIL + 1.62, W, RAIL + 1.62]);
  // The yellow edge of the platform.
  stroke(theme('accent'), 0.12, [PLATFORM[0] + 0.1, PLATFORM[1] + 0.1, PLATFORM[2] + 0.9, PLATFORM[1] + 0.1]);
}

export function fit() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  game.width = canvas.clientWidth;
  game.height = canvas.clientHeight;
  canvas.width = Math.round(game.width * scale);
  canvas.height = Math.round(game.height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  game.unit = Math.min(96, Math.max(46, Math.min(game.width, game.height) / 10));
  keepCam();
  draw();
}
// Keeps the edge of the map from coming into view, unless the screen is bigger than the map.
export function keepCam() {
  const keep = (v, half, size) => (half * 2 >= size ? size / 2 : Math.min(size - half, Math.max(half, v)));
  game.cam.x = keep(game.cam.x, game.width / game.unit / 2, W);
  game.cam.y = keep(game.cam.y, game.height / game.unit / 2, H);
}
export const ringSize = () => 1.7 * (1 - (game.netting.t % game.netting.speed) / game.netting.speed);
export const RING = 0.62;
export const TRAIN = 13; // how long the train is, in squares
// Where each building shines at night: how far across, how far up, and how wide.
const GLOWS = { house: [[0.3, 0.6, 1], [0.5, 1.7, 1.2]], shop: [[0.24, 0.6, 1.2], [0.76, 0.6, 1.2]], depot: [[0.2, 0.7, 1.2], [0.5, 0.7, 1.6], [0.8, 0.7, 1.2]], quickly: [[0.22, 0.6, 1.3], [0.76, 0.6, 1.3]], phoenix: [[0.5, 0.6, 1.8], [0.5, 1.7, 1.5]],
  scoops: [[0.24, 0.9, 1.3], [0.76, 0.9, 1.3]], cinema: [[0.5, 0.6, 1.8], [0.25, 1.7, 1.5], [0.75, 1.7, 1.5]], candy: [[0.24, 1, 1.3], [0.76, 1, 1.3]], feed: [[0.22, 1.2, 1.1], [0.78, 1.2, 1.1]], jokes: [[0.24, 0.9, 1.3], [0.76, 0.9, 1.3]], goblins: [[0.3, 0.8, 1.2], [0.5, 2, 1]], poppys: [[0.28, 0.8, 1.2], [0.5, 2, 1]] };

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
  const hop = moving && !calm ? Math.abs(Math.sin(game.time * 11)) * 0.1 : 0;
  shadow(o.x, o.y + 0.02, 0.36);
  sprite(id, o.x, o.y + 0.08 - hop, 0.98, { flip: o.flip, turn: moving && !calm ? Math.sin(game.time * 11) * 0.05 : 0 });
}

export function draw() {
  if (!game.width) return;
  if (game.scene === 'room') { drawRoom(); return; }
  ctx.fillStyle = theme(game.world ? `${game.season}-grass` : 'river');
  ctx.fillRect(0, 0, game.width, game.height);
  if (game.scene !== 'island' || !game.world) return;
  if (!game.ground) paintGround();
  ctx.save();
  ctx.translate(game.width / 2, game.height / 2);
  ctx.scale(game.unit, game.unit);
  ctx.translate(-game.cam.x, -game.cam.y);
  const vw = game.width / game.unit / 2 + 2, vh = game.height / game.unit / 2 + 3;
  const seen = (x, y) => Math.abs(x - game.cam.x) < vw && Math.abs(y - game.cam.y) < vh;

  ctx.drawImage(game.ground, 0, 0, W, H);
  // Ripples, on the river only.
  ctx.strokeStyle = 'rgba(255,255,255,.28)';
  ctx.lineWidth = 0.05;
  ctx.lineCap = 'round';
  for (let i = 0; i < 60; i++) {
    const x = (i * 7.3 + game.time * 0.12) % W, y = riverTop(x) + 0.5 + ((i * 1.7) % 3);
    if (!seen(x, y) || [x - 0.5, x + 0.5].some((e) => game.world.at(Math.floor(e), Math.floor(y)) !== 'river')) continue;
    ctx.beginPath(); ctx.moveTo(x - 0.3, y); ctx.quadraticCurveTo(x, y - 0.1, x + 0.3, y); ctx.stroke();
  }

  for (const f of game.fish) {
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
  if (game.marker) {
    ctx.strokeStyle = `rgba(255,255,255,${1 - game.marker.t / 0.7})`;
    ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.ellipse(game.marker.x, game.marker.y, 0.2 + game.marker.t * 0.4, 0.1 + game.marker.t * 0.2, 0, 0, 7); ctx.stroke();
  }

  // Everything standing up, from the back to the front.
  const things = [];
  const add = (y, x, fn) => { if (seen(x, y)) things.push([y, fn]); };
  for (const b of game.world.buildings) {
    const id = b.kind === 'home' || b.kind === 'house' ? `house:${b.who ?? 'me'}` : b.kind;
    things.push([b.y + b.h, () => sprite(id, b.x + b.w / 2, b.y + b.h + 0.02, b.w * 1.06)]);
  }
  if (game.train) things.push([RAIL + 1.9, () => sprite('train', game.train.x, RAIL + 1.98, TRAIN)]);
  for (const [x, y] of LAMPS) add(y + 0.5, x + 0.5, () => { shadow(x + 0.5, y + 0.5, 0.18); sprite('lamp-post', x + 0.5, y + 0.55, 0.85); });
  BOATS.forEach(([x, y], i) => add(y, x, () => sprite(`boat:${i}`, x, y + 0.5 + (calm ? 0 : Math.sin(game.time * 1.3 + i * 2) * 0.04), 2.3)));
  game.world.trees.forEach((t, i) => {
    const id = t.redwood ? 'redwood' : `tree:${game.season}:${t.fruit && game.save.fruit[i] > 0 ? t.fruit : ''}`;
    add(t.y + 0.85, t.x + 0.5, () => { shadow(t.x + 0.5, t.y + 0.82, 0.6); sprite(id, t.x + 0.5, t.y + 0.9, 1.9, { turn: t.shake > 0 ? Math.sin(t.shake * 40) * 0.05 : 0 }); });
  });
  const falling = new Set(game.drops.map((d) => d.g));
  for (const g of game.save.ground) if (!falling.has(g)) add(g.y + 0.75, g.x + 0.5, () => { shadow(g.x + 0.5, g.y + 0.76, 0.22); sprite(g.i, g.x + 0.5, g.y + 0.8, 0.62); });
  for (const n of game.neighbors) add(n.y, n.x, () => walker(n, portrait(n.id)));
  if (!game.away) add(game.me.y + 0.001, game.me.x, () => {
    walker(game.me, `animal:${game.save.look.species}:${game.save.look.shirt}`);
    if (game.me.boost > 0) sprite(`cup:${game.me.drink}`, game.me.x + (game.me.flip ? -0.4 : 0.4), game.me.y - 0.12, 0.42);
  });
  for (const b of game.bugs) {
    const lift = b.fly ? 0.55 + Math.sin(b.t * 3) * 0.12 : 0;
    add(b.y + 0.1, b.x, () => { shadow(b.x, b.y + 0.1, 0.16); sprite(b.id, b.x, b.y + 0.12 - lift, 0.56, { fade: b.fade, turn: b.fly && !calm ? Math.sin(b.t * 9) * 0.12 : 0 }); });
  }
  for (const b of game.birds) add(b.y, b.x, () => {
    const hop = calm ? 0 : Math.max(0, Math.sin(b.t * 5)) * 0.08 * (Math.sin(b.t * 0.9) > 0 ? 1 : 0);
    shadow(b.x, b.y, 0.2);
    sprite(b.id, b.x, b.y + 0.05 - hop - (1 - b.fade) * 3, 0.8, { fade: b.fade, flip: b.flip });
  });
  things.sort((p, q) => p[0] - q[0]).forEach(([, fn]) => fn());
  for (const d of game.drops) sprite(d.id, d.x + (d.tx - d.x) * d.t, d.y + (d.ty - d.y) * d.t - Math.sin(d.t * Math.PI) * 0.8 + 0.3, 0.6);

  if (game.night) {
    ctx.fillStyle = theme('night', 0.5);
    ctx.fillRect(game.cam.x - vw, game.cam.y - vh, vw * 2, vh * 2);
    const glow = (x, y, r, c) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, theme('lamplight', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
    ctx.globalCompositeOperation = 'lighter';
    for (const b of game.world.buildings) if (seen(b.x + b.w / 2, b.y + b.h)) for (const [s, up, r] of GLOWS[b.kind] ?? GLOWS.house) glow(b.x + b.w * s, b.y + b.h - up, r, theme('lamplight', 0.4));
    for (const [x, y] of LAMPS) if (seen(x, y)) glow(x + 0.5, y - 0.95, 1.7, theme('lamplight', 0.42));
    if (game.train) glow(game.train.x + TRAIN / 2 - 0.2, RAIL + 1.5, 2, theme('lamplight', 0.5));
    for (const b of game.bugs) if (b.id === 'glowworm') glow(b.x, b.y - 0.1, 0.8, `rgba(255,224,138,${0.35 + 0.35 * Math.sin(b.t * 2)})`);
    glow(game.me.x, game.me.y - 0.4, 2.6, theme('lamplight', 0.16));
    ctx.globalCompositeOperation = 'source-over';
  }
  if (game.casting) {
    const { f, phase, dip } = game.casting;
    const hand = game.me.x + (game.me.flip ? -0.45 : 0.45);
    const bx = f.x, by = f.y - 0.12 + dip * 0.24 + (phase === 'bite' ? 0.3 : Math.sin(game.time * 2.5) * 0.03);
    ctx.strokeStyle = theme('wood-dark'); ctx.lineWidth = 0.08;
    ctx.beginPath(); ctx.moveTo(hand, game.me.y - 0.4); ctx.lineTo(hand + (game.me.flip ? -0.5 : 0.5), game.me.y - 1.4); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.03;
    ctx.beginPath(); ctx.moveTo(hand + (game.me.flip ? -0.5 : 0.5), game.me.y - 1.4); ctx.quadraticCurveTo((hand + bx) / 2, Math.min(game.me.y, by) - 0.6, bx, by); ctx.stroke();
    if (phase === 'bite') {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.09;
      for (const r of [0.35, 0.65]) { ctx.beginPath(); ctx.ellipse(f.x, f.y, r + (game.casting.t % 0.3), (r + (game.casting.t % 0.3)) * 0.45, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = theme('accent'); ctx.strokeStyle = theme('ink'); ctx.lineWidth = 0.12; ctx.font = `900 1.1px ${theme('font')}`; ctx.textAlign = 'center';
      ctx.strokeText('!', game.me.x, game.me.y - 1.6); ctx.fillText('!', game.me.x, game.me.y - 1.6);
    } else {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, 0.17, 0, 7); ctx.fill();
      ctx.fillStyle = theme('red'); ctx.beginPath(); ctx.arc(bx, by, 0.17, Math.PI, 0); ctx.fill();
    }
  }
  if (game.netting) {
    const { b } = game.netting;
    ctx.lineWidth = 0.1;
    for (const [r, c] of [[RING, theme('accent')], [ringSize(), '#fff']]) {
      ctx.strokeStyle = theme('ink', 0.55); ctx.lineWidth = 0.17; ctx.beginPath(); ctx.arc(b.x, b.y - 0.3, r, 0, 7); ctx.stroke();
      ctx.strokeStyle = c; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.arc(b.x, b.y - 0.3, r, 0, 7); ctx.stroke();
    }
  }
  ctx.restore();
  // Winter here is rain, every other day.
  if (game.season === 'winter' && !calm && game.rainy) {
    ctx.strokeStyle = theme('rain', 0.45);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = (((i * 173 - game.time * 90 - game.cam.x * game.unit * 0.5) % game.width) + game.width) % game.width, y = (((i * 97 + game.time * (620 + (i % 5) * 60) - game.cam.y * game.unit * 0.5) % game.height) + game.height) % game.height;
      ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 18);
    }
    ctx.stroke();
  }
}

function drawRoom() {
  const r = room();
  ctx.fillStyle = theme('room');
  ctx.fillRect(0, 0, game.width, game.height);
  ctx.fillStyle = WALLS[game.save.room.wall][1];
  ctx.fillRect(r.x, r.y - r.c * 2, r.c * ROOM_W, r.c * 2);
  ctx.fillStyle = FLOORS[game.save.room.floor][1];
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
