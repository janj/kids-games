import { loadImages, svg } from '../art.js';
import { sounds } from '../common.js';
import { reading } from '../how.js';
import { finished, standing, standingText, started } from '../scores.js';
import { theme } from '../theme.js';
import { bootChance, dropGap, fallSpeed } from './catch-rules.js';

const FRUIT = ['apple', 'pear', 'strawberry'];
const FULL = 20; // the slow game ends when the basket is full
const canvas = document.querySelector('#field');
const ctx = canvas.getContext('2d');
const menu = document.querySelector('#menu');
const parade = document.querySelector('#parade');
const count = document.querySelector('#count');
const hearts = document.querySelector('#hearts');
const images = await loadImages([...FRUIT, 'boot', 'basket']);

let width = 0;
let height = 0;
let mode = null; // 'easy', 'fast', or null while the menu shows
let score = 0;
let lives = 3;
let items = [];
let bits = [];
let basket = 0.5; // across the screen, 0 to 1
let nextDrop = 0;
let last = 0;
let running = false;
let request = 0;
const keys = new Set();
document.querySelector('[data-who]').dataset.board = 'catch-fast';

function fit() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  draw();
}
const basketSize = () => Math.min(180, Math.max(100, width * 0.19)) * (mode === 'fast' ? 0.88 : 1);
const itemSize = () => Math.min(96, Math.max(58, Math.min(width, height) * 0.115));
const basketTop = () => height * 0.95 - basketSize();

function showHearts() {
  hearts.innerHTML = mode === 'fast' ? [0, 1, 2].map((i) => `<i${i < lives ? '' : ' class="lost"'}>${svg('heart')}</i>`).join('') : '';
}
function start(which) {
  started();
  mode = which;
  score = 0;
  lives = 3;
  items = [];
  bits = [];
  nextDrop = 0.3;
  count.textContent = '0';
  showHearts();
  document.querySelector('#score').hidden = false;
  menu.hidden = true;
  sounds.tap();
  run();
}
let wasFast = false;
function showResult() {
  document.querySelector('#title').textContent = !wasFast ? 'Basket full!' : standing()?.newBest ? 'New best!' : 'Game over';
  document.querySelector('#result').textContent = wasFast ? `You caught ${score}. ${standingText()}` : `${FULL} caught.`;
}
// Switching players on the result screen moves the score, so the words change too.
document.addEventListener('player', () => { if (!mode && standing()) showResult(); });
function finish() {
  wasFast = mode === 'fast';
  if (wasFast) finished('catch-fast', score);
  showResult();
  mode = null;
  running = false;
  items = [];
  draw();
  menu.hidden = false;
  sounds.win();
}

function drop() {
  const size = itemSize();
  const boot = mode === 'fast' && Math.random() < bootChance(score);
  const speedUp = mode === 'fast' ? fallSpeed(score) : 0.62;
  items.push({
    name: boot ? 'boot' : FRUIT[Math.floor(Math.random() * FRUIT.length)],
    x: size / 2 + Math.random() * (width - size),
    y: -size,
    speed: height * 0.34 * speedUp * (0.9 + Math.random() * 0.2),
    angle: Math.random() * 6,
    spin: (Math.random() - 0.5) * 2,
  });
  nextDrop = mode === 'fast' ? dropGap(score) : 1.35;
}
function burst(x, y, color) {
  for (let i = 0; i < 9; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 380, vy: -Math.random() * 320 - 60, life: 0.6, color });
}

function step(dt) {
  if (keys.has('ArrowLeft')) basket -= dt * 0.9;
  if (keys.has('ArrowRight')) basket += dt * 0.9;
  basket = Math.min(1, Math.max(0, basket));
  nextDrop -= dt;
  if (nextDrop <= 0) drop();

  const half = basketSize() / 2;
  const rim = basketTop() + basketSize() * 0.42;
  const bx = basketX();
  const size = itemSize();
  for (const item of items) {
    const before = item.y;
    item.y += item.speed * dt;
    item.angle += item.spin * dt;
    // Caught when it falls past the basket's rim, or the basket slides under it just after.
    if (item.y >= rim && before < rim + basketSize() * 0.3 && Math.abs(item.x - bx) < half + size * 0.12) {
      item.gone = true;
      if (item.name === 'boot') {
        lives--;
        showHearts();
        burst(item.x, rim, theme('wood'));
        sounds.oops();
      } else {
        score++;
        count.textContent = score;
        burst(item.x, rim, theme('gold'));
        sounds.pop();
      }
    }
  }
  items = items.filter((item) => !item.gone && item.y < height + size);
  for (const bit of bits) {
    bit.vy += 900 * dt;
    bit.x += bit.vx * dt;
    bit.y += bit.vy * dt;
    bit.life -= dt;
  }
  bits = bits.filter((bit) => bit.life > 0);
  if (lives <= 0 || (mode === 'easy' && score >= FULL)) finish();
}
function basketX() {
  const half = basketSize() / 2;
  return Math.min(width - half, Math.max(half, basket * width));
}

function hill(color, base, rise, shift) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width + 20; x += 20) ctx.lineTo(x, base - Math.sin((x / width) * Math.PI * 1.6 + shift) * rise);
  ctx.lineTo(width, height);
  ctx.fill();
}
function draw() {
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.8);
  sky.addColorStop(0, theme('catch-sky'));
  sky.addColorStop(1, theme('catch-glow'));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = theme('catch-sun');
  ctx.beginPath();
  ctx.arc(width * 0.7, height * 0.6, Math.min(width, height) * 0.11, 0, Math.PI * 2);
  ctx.fill();
  hill(theme('ridge-1'), height * 0.7, height * 0.07, 2.2);
  hill(theme('ridge-2'), height * 0.79, height * 0.05, 0.6);
  hill(theme('ridge-3'), height * 0.89, height * 0.03, 3.2);

  const size = itemSize();
  for (const item of items) {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(Math.sin(item.angle) * 0.35);
    ctx.drawImage(images[item.name], -size / 2, -size / 2, size, size);
    ctx.restore();
  }
  const b = basketSize();
  ctx.drawImage(images.basket, basketX() - b / 2, basketTop(), b, b);
  for (const bit of bits) {
    ctx.fillStyle = bit.color;
    ctx.beginPath();
    ctx.arc(bit.x, bit.y, 12 * bit.life + 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function run() {
  if (running || !mode || reading()) return;
  running = true;
  last = performance.now();
  cancelAnimationFrame(request); // never two loops after a quick pause
  request = requestAnimationFrame(frame);
}
function frame(now) {
  if (!running) return;
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); // a slow frame never makes fruit jump
  last = now;
  step(dt);
  if (!running) return;
  draw();
  request = requestAnimationFrame(frame);
}

const follow = (e) => {
  basket = e.clientX / width;
  if (!running) draw();
};
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); follow(e); });
canvas.addEventListener('pointermove', follow);
addEventListener('keydown', (e) => keys.add(e.key));
addEventListener('keyup', (e) => keys.delete(e.key));
addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) running = false;
  else run();
});
document.addEventListener('how', () => { if (reading()) running = false; else run(); });
document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => start(b.dataset.mode)));

parade.innerHTML = FRUIT.map((n) => `<span>${svg(n)}</span>`).join('');
new ResizeObserver(fit).observe(canvas);
