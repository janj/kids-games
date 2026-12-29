// Lala's Creamery: a scoop swings over the cone, and a tap drops it. Stack as many as you dare, then serve it before it topples.
import { sounds } from '../common.js';
import { theme } from '../theme.js';
import { present } from './island-places.js';
import { calm, game, saveSoon } from './island-state.js';
import { button, closeSheet, el, goal, hud, openSheet, pic } from './island-ui.js';

// Everything sideways is measured in scoops: 1 is as wide as a scoop.
const SWING = 1.25; // how far the scoop swings to each side
const SPEED = [1.7, 0.11]; // how fast, and how much faster with each scoop
const HOLD = 0.62; // a scoop falls off if it lands further than this from the one below
const LEAN = 0.5; // the cone topples when what is above any scoop is off its middle by more than this
const MOST = 20;
const PAY = 5; // coins a scoop
const FOR_GIFT = 8;
const FLAVORS = ['pink', 'linen', 'leaf', 'wood-light', 'purple', 'orange', 'blue-light', 'gold'];

export let cone = null; // the cone being stacked

// The rules, without any drawing, so tests can play them.
export const newCone = () => ({ stack: [], t: 0, fell: 0, lean: 0 });
export const swingAt = (s) => Math.sin(s.t * (SPEED[0] + SPEED[1] * s.stack.length)) * SWING;
// How close the tallest lean is to toppling: 1 is over.
export function leanOf(stack) {
  let worst = 0;
  let sum = 0;
  for (let i = stack.length - 1; i >= 0; i--) {
    sum += stack[i];
    const base = i ? stack[i - 1] : 0;
    worst = Math.max(worst, Math.abs(sum / (stack.length - i) - base) / LEAN);
  }
  return worst;
}
// Drops the scoop at x. Returns whether everything is still standing.
export function dropScoop(s, x = swingAt(s)) {
  if (s.fell || s.stack.length >= MOST) return !s.fell;
  const under = s.stack.at(-1) ?? 0;
  s.stack.push(x);
  s.lean = leanOf(s.stack);
  if (Math.abs(x - under) > HOLD || s.lean > 1) s.fell = x < under ? -1 : 1;
  else s.t = s.stack.length % 2 ? Math.PI / (SPEED[0] + SPEED[1] * s.stack.length) / 2 : 0; // the next one starts from the side or the middle
  return !s.fell;
}

export function openScoops() {
  const paid = game.save.scooped !== game.save.day;
  openSheet(el('div', { className: 'card-find' }, pic('scoops', 'pic wide'), el('h2', {}, 'Lala’s Creamery'),
    el('p', {}, `Tap to drop each scoop onto the cone. ${paid ? `A cone that stays up earns ${PAY} coins a scoop. One that falls earns nothing.` : 'You’ve been paid for today. Stack one for the fun of it.'}`),
    game.save.scoopBest > 0 && el('p', { className: 'note' }, `Your tallest cone: ${game.save.scoopBest}`),
    button('Start a cone', start)));
}

function start() {
  const mine = newCone();
  cone = mine;
  const canvas = el('canvas', { className: 'stage', ariaLabel: 'Tap to drop the scoop' });
  const count = el('span', { className: 'note' }, 'Tap to drop a scoop.');
  const serve = button('Serve it', () => finish(mine));
  serve.disabled = true;
  openSheet(el('div', {}, el('h2', {}, 'Lala’s Creamery'), canvas, el('div', { className: 'row' }, count, serve)), { className: 'tall', after: () => { if (cone === mine) cone = null; } });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (mine.fell || mine.stack.length >= MOST) return;
    if (!dropScoop(mine)) { sounds.oops(); serve.disabled = true; mine.since = 0; return; }
    sounds.pop();
    serve.disabled = false;
    const n = mine.stack.length;
    count.textContent = `${n} ${n === 1 ? 'scoop' : 'scoops'}. ${n >= MOST ? 'That’s all the ice cream there is.' : mine.lean > 0.7 ? 'It’s wobbling!' : 'One more?'}`;
  });
  let last = 0;
  const frame = (now) => {
    if (cone !== mine || !canvas.isConnected) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    mine.t += dt;
    if (mine.fell && (mine.since += dt) > 1.1) { finish(mine); return; }
    paint(canvas, mine);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function paint(canvas, s) {
  const scale = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) { canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale); }
  const c = canvas.getContext('2d');
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.fillStyle = theme('dusk-mid');
  c.fillRect(0, 0, w, h);
  const size = Math.min(72, h / 6.5, w / 4.6); // how wide a scoop is
  const step = size * 0.62;
  const n = s.stack.length - (s.fell ? 1 : 0);
  // Moves down as the cone grows, so the top always has room above it.
  const foot = h - size * 1.7;
  const want = Math.max(0, n * step - (foot - size * 2.6));
  s.view = calm || s.view === undefined ? want : s.view + (want - s.view) * 0.12;
  const wobble = calm || s.fell ? 0 : Math.sin(s.t * 6) * Math.max(0, s.lean - 0.4) * 0.06;
  const ball = (x, y, i) => {
    c.fillStyle = theme(FLAVORS[i % FLAVORS.length]);
    c.beginPath(); c.arc(x, y, size / 2, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.beginPath(); c.arc(x - size * 0.16, y - size * 0.18, size * 0.1, 0, 7); c.fill();
  };
  c.save();
  c.translate(w / 2, foot + s.view);
  c.rotate(wobble + (s.fell ? s.fell * Math.min(1.5, s.since ** 2 * 2) : 0));
  c.fillStyle = theme('wood-light');
  c.beginPath(); c.moveTo(-size * 0.48, 0); c.lineTo(size * 0.48, 0); c.lineTo(0, size * 1.5); c.fill();
  c.strokeStyle = theme('wood-mid'); c.lineWidth = 3;
  c.beginPath(); c.moveTo(-size * 0.3, 0); c.lineTo(size * 0.15, size); c.moveTo(size * 0.3, 0); c.lineTo(-size * 0.15, size); c.stroke();
  s.stack.forEach((x, i) => ball(x * size, -size * 0.22 - i * step, i));
  c.restore();
  if (!s.fell && s.stack.length < MOST) {
    const x = w / 2 + swingAt(s) * size;
    c.strokeStyle = theme('steel'); c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, size * 0.5); c.lineTo(x + size * 0.7, 6); c.stroke();
    ball(x, size * 0.75, s.stack.length);
  }
}

function finish(s) {
  cone = null;
  const n = s.fell ? 0 : s.stack.length;
  const paid = n > 0 && game.save.scooped !== game.save.day;
  if (paid) { game.save.coins += n * PAY; game.save.scooped = game.save.day; }
  game.save.scoopBest = Math.max(game.save.scoopBest, n);
  goal('scoop');
  saveSoon();
  hud();
  if (n) sounds.win();
  openSheet(el('div', { className: 'card-find' }, el('h2', {}, n ? `${n} ${n === 1 ? 'scoop' : 'scoops'}, still standing` : 'Down it goes'),
    el('p', {}, !n ? 'A dog outside has never been happier.' : n >= FOR_GIFT ? 'They had to open the door sideways.' : n >= 4 ? 'The customer needed both hands.' : 'Sensible. Nobody ever dropped a sensible cone.'),
    paid && el('p', { className: 'new' }, `You made ${n * PAY} coins`),
    el('div', { className: 'row' }, button('Try another', start, 'btn plain'), button('Done', () => { if (!(n >= FOR_GIFT && present('bigcone', 'Lala’s'))) closeSheet(); }))), { close: false });
}
