// Paints everything on the canvas: the island, who is on it, and the house.
import { theme } from '../theme.js';
import { bitmap, portrait } from './island-art.js';
import { FLOORS, FURNITURE, ITEMS, WALLS } from './island-data.js';
import { chosen, drag, free, room, roomBox, roomOrder } from './island-room.js';
import { ROOM_H, ROOM_W } from './island-save.js';
import { $, calm, game } from './island-state.js';
import { H, W } from './island-world.js';

export const canvas = $('view');
const ctx = canvas.getContext('2d');

export function paintGround() {
  const k = 60;
  game.ground = game.ground ?? document.createElement('canvas');
  game.ground.width = W * k;
  game.ground.height = H * k;
  const g = game.ground.getContext('2d');
  g.scale(k, k);
  const blobs = (kinds, r, color) => {
    g.fillStyle = color;
    g.beginPath();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (kinds.includes(game.world.at(x, y))) { g.moveTo(x + 0.5 + r, y + 0.5); g.arc(x + 0.5, y + 0.5, r, 0, 7); }
    g.fill();
  };
  const land = ['sand', 'grass', 'pond'];
  blobs(land, 1.5, theme('shallows'));
  blobs(land, 1.12, theme('surf'));
  blobs(land, 0.8, theme('sand'));
  blobs(['grass', 'pond'], 0.8, theme(`${game.season}-grass`));
  blobs(['pond'], 0.95, theme('bank'));
  blobs(['pond'], 0.74, theme('shallows'));
  g.strokeStyle = theme(`${game.season}-tuft`);
  g.lineWidth = 0.05;
  g.lineCap = 'round';
  game.world.grass.forEach(([x, y], i) => {
    if (i % 3) return;
    const px = x + 0.2 + ((i * 37) % 60) / 100, py = y + 0.3 + ((i * 53) % 50) / 100;
    g.beginPath();
    g.moveTo(px - 0.1, py - 0.14); g.lineTo(px, py); g.lineTo(px + 0.1, py - 0.14);
    g.stroke();
  });
  // Paths from every door to the player's own.
  g.strokeStyle = theme(game.season === 'winter' ? 'trail-winter' : 'trail');
  g.lineWidth = 0.7;
  g.lineCap = g.lineJoin = 'round';
  for (const b of game.world.buildings.slice(1)) {
    const [dx, dy] = game.world.door(b);
    const { path } = game.world.route(game.world.start[0], game.world.start[1], (x, y) => (x === dx && y === dy ? 0 : 1));
    g.beginPath();
    g.moveTo(...game.world.start);
    path.forEach((p) => g.lineTo(...p));
    g.stroke();
  }
}

export function fit() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  game.width = canvas.clientWidth;
  game.height = canvas.clientHeight;
  canvas.width = Math.round(game.width * scale);
  canvas.height = Math.round(game.height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  game.unit = Math.min(96, Math.max(46, Math.min(game.width, game.height) / 10));
  draw();
}
export const ringSize = () => 1.7 * (1 - (game.netting.t % game.netting.speed) / game.netting.speed);
export const RING = 0.62;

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
  ctx.fillStyle = theme('sea');
  ctx.fillRect(0, 0, game.width, game.height);
  if (game.scene !== 'island' || !game.world) return;
  ctx.save();
  ctx.translate(game.width / 2, game.height / 2);
  ctx.scale(game.unit, game.unit);
  ctx.translate(-game.cam.x, -game.cam.y);
  const vw = game.width / game.unit / 2 + 2, vh = game.height / game.unit / 2 + 3;
  const seen = (x, y) => Math.abs(x - game.cam.x) < vw && Math.abs(y - game.cam.y) < vh;

  ctx.strokeStyle = 'rgba(255,255,255,.35)';
  ctx.lineWidth = 0.06;
  ctx.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const x = ((i * 7.3) % (W + 16)) - 8 + Math.sin(game.time * 0.4 + i) * 0.4, y = ((i * 4.7) % (H + 14)) - 7;
    if (!seen(x, y)) continue;
    ctx.beginPath(); ctx.moveTo(x - 0.35, y); ctx.quadraticCurveTo(x, y - 0.14, x + 0.35, y); ctx.stroke();
  }
  ctx.drawImage(game.ground, 0, 0, W, H);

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
    const id = b.kind === 'shop' ? `shop:${game.season}` : `house:${b.who ?? 'me'}:${game.season}`;
    add(b.y + b.h, b.x + b.w / 2, () => sprite(id, b.x + b.w / 2, b.y + b.h + 0.02, b.w * 1.06));
  }
  game.world.trees.forEach((t, i) => {
    const id = t.pine ? `pine:${game.season}` : `tree:${game.season}:${t.fruit && game.save.fruit[i] > 0 ? t.fruit : ''}`;
    add(t.y + 0.85, t.x + 0.5, () => { shadow(t.x + 0.5, t.y + 0.82, 0.6); sprite(id, t.x + 0.5, t.y + 0.9, 1.9, { turn: t.shake > 0 ? Math.sin(t.shake * 40) * 0.05 : 0 }); });
  });
  const falling = new Set(game.drops.map((d) => d.g));
  for (const g of game.save.ground) if (!falling.has(g)) add(g.y + 0.75, g.x + 0.5, () => { shadow(g.x + 0.5, g.y + 0.76, 0.22); sprite(g.i, g.x + 0.5, g.y + 0.8, 0.62); });
  for (const n of game.neighbors) add(n.y, n.x, () => walker(n, portrait(n.id)));
  add(game.me.y + 0.001, game.me.x, () => {
    walker(game.me, `animal:${game.save.look.species}:${game.save.look.shirt}`);
  });
  for (const b of game.bugs) {
    const lift = b.fly ? 0.55 + Math.sin(b.t * 3) * 0.12 : 0;
    add(b.y + 0.1, b.x, () => { shadow(b.x, b.y + 0.1, 0.16); sprite(b.id, b.x, b.y + 0.12 - lift, 0.56, { fade: b.fade, turn: b.fly && !calm ? Math.sin(b.t * 9) * 0.12 : 0 }); });
  }
  things.sort((p, q) => p[0] - q[0]).forEach(([, fn]) => fn());
  for (const d of game.drops) sprite(d.id, d.x + (d.tx - d.x) * d.t, d.y + (d.ty - d.y) * d.t - Math.sin(d.t * Math.PI) * 0.8 + 0.3, 0.6);

  if (game.night) {
    ctx.fillStyle = theme('night', 0.5);
    ctx.fillRect(game.cam.x - vw, game.cam.y - vh, vw * 2, vh * 2);
    const glow = (x, y, r, c) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, theme('lamplight', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const b of game.world.buildings) if (seen(b.x + b.w / 2, b.y + b.h)) for (const s of [0.24, 0.78]) glow(b.x + b.w * s, b.y + b.h - 0.75, 1, theme('lamplight', 0.65));
    for (const b of game.bugs) if (b.id === 'firefly') glow(b.x, b.y - 0.3, 0.9, `rgba(232,255,92,${0.35 + 0.35 * Math.sin(b.t * 2)})`);
    glow(game.me.x, game.me.y - 0.4, 2.6, theme('lamplight', 0.24));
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
  if (game.season === 'winter' && !calm) {
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 45; i++) {
      const x = (((i * 173 + Math.sin(game.time + i) * 20 - game.cam.x * game.unit * 0.5) % game.width) + game.width) % game.width, y = (((i * 97 + game.time * (28 + (i % 5) * 9) - game.cam.y * game.unit * 0.5) % game.height) + game.height) % game.height;
      ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3), 0, 7); ctx.fill();
    }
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
