// Some nights the Phoenix has no band, just the ramps: tap to ollie, tap again in the air to kickflip, land on rails to grind.
import { sounds } from '../common.js';
import { theme } from '../theme.js';
import { bitmap } from './island-art.js';
import { present } from './island-places.js';
import { calm, game, rand, saveSoon } from './island-state.js';
import { button, closeSheet, el, goal, hud, openSheet, pic } from './island-ui.js';

const JUMP = 9; // how fast a jump starts and how hard it is pulled back, in squares
const PULL = 24;
const FLIP = 0.34; // how long a kickflip takes, in seconds
const HERE = 2.2; // how far from the left edge the skater stays
const BOARDS = 3; // how many falls end the session
const COUNT = 18;
// How wide and tall each thing is. Rails can be ridden along.
const THINGS = { cable: [0.7, 0.3], crate: [0.9, 0.7], speaker: [0.9, 0.95], rail: [3.4, 0.65] };
export const POINTS = { clear: 10, flip: 15, grind: 20 };

export let skate = null; // the session being skated

export function openSkate() {
  const paid = game.save.skated !== game.save.day;
  openSheet(el('div', { className: 'card-find' }, pic('phoenix', 'pic wide'), el('h2', {}, 'Open skate tonight'),
    el('p', {}, 'No band, so they’ve cleared the floor. Tap to jump. Tap again in the air for a kickflip. Land on a rail to grind it.'),
    el('p', { className: 'note' }, [!paid && 'You’ve been paid for skating today, so this one’s for fun.', game.save.skateBest > 0 && `Your best session: ${game.save.skateBest}`].filter(Boolean).join(' ')),
    el('div', { className: 'row' }, button('Drop in', start))));
}

// The rules, without any drawing, so a test can run them faster than time.
export function session() {
  const things = [];
  let x = 14;
  for (let i = 0; i < COUNT; i++) {
    const kind = i < 2 ? 'cable' : i === 2 ? 'rail' : ['cable', 'crate', 'speaker', 'rail'][Math.floor(Math.random() * 4)];
    const [w, h] = THINGS[kind];
    things.push({ kind, x, w, h, past: false, hit: false });
    x += w + rand(8, 11);
  }
  return { things, x: 0, y: 0, v: 0, t: 0, air: false, left: 0, flip: 0, flipped: false, grinding: false, down: 0, boards: BOARDS, score: 0, said: '', saidAt: -9, end: x - 3, over: false };
}
function say(s, words, points) { s.score += points; s.said = points ? `${words} +${points}` : words; s.saidAt = s.t; }
function fall(s, thing) {
  if (thing) thing.hit = true;
  s.boards--;
  s.down = 1;
  s.y = s.v = s.flip = 0;
  s.air = s.flipped = s.grinding = false;
  say(s, 'Bail!', 0);
  sounds.oops();
}
export function press(s) {
  if (s.down > 0 || s.over) return;
  // Just rolled off a rail: still in time to jump.
  if (!s.air || (s.left > 0 && !s.flipped)) { s.v = JUMP; s.air = true; s.left = 0; s.grinding = false; sounds.pop(); } else if (!s.flipped) { s.flipped = true; s.flip = FLIP; sounds.tap(); }
}
export function roll(s, dt) {
  s.t += dt;
  if (s.down > 0) {
    s.down -= dt;
    s.x += dt * 1.5;
    if (s.down <= 0 && s.boards <= 0) s.over = true;
    return;
  }
  s.x += dt * (5 + Math.min(2.5, s.x / 60));
  const was = s.y;
  s.left = Math.max(0, s.left - dt);
  s.flip = Math.max(0, s.flip - dt);
  if (s.air) { s.v -= PULL * dt; s.y += s.v * dt; }
  let floor = 0;
  let rail = null;
  for (const o of s.things) {
    if (o.hit || o.past) continue;
    if (s.x > o.x + o.w) { o.past = true; if (o.kind !== 'rail') say(s, 'Cleared', POINTS.clear); continue; }
    if (s.x < o.x) break; // they are in order
    if (o.kind === 'rail' && was >= o.h - 0.15) { floor = o.h; rail = o; } else if (s.y < o.h - 0.15) { fall(s, o); return; }
  }
  if (s.air && s.v <= 0 && s.y <= floor) {
    if (s.flip > 0) { fall(s, rail); return; }
    if (s.flipped) say(s, 'Kickflip', POINTS.flip);
    if (rail) { say(s, s.flipped ? 'Kickflip to grind' : 'Grind', POINTS.grind); sounds.match(); }
    s.air = s.flipped = false;
    s.v = 0;
    s.y = floor;
    s.grinding = Boolean(rail);
  } else if (!s.air && s.y > floor) { s.air = true; s.grinding = false; s.v = 0; s.left = 0.15; }
  if (s.x > s.end) s.over = true;
}

function start() {
  const canvas = el('canvas', { className: 'stage', ariaLabel: 'Tap to jump, and tap again in the air to kickflip' });
  const mine = session();
  skate = mine;
  openSheet(el('div', {}, el('h2', {}, 'Open skate'), canvas), { className: 'tall', after: () => { if (skate === mine) skate = null; } });
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(mine); });
  let last = 0;
  const frame = (now) => {
    if (skate !== mine || !canvas.isConnected) return;
    let dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    for (; dt > 0 && !mine.over; dt -= 1 / 60) roll(mine, Math.min(dt, 1 / 60));
    if (mine.over) { finish(mine); return; }
    paint(canvas, mine);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function paint(canvas, s) {
  const scale = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * scale)) { canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale); }
  const c = canvas.getContext('2d');
  const u = Math.min(w / 8.5, h / 5.2); // pixels per square
  const vw = w / u, vh = h / u;
  c.setTransform(scale * u, 0, 0, scale * u, 0, 0);
  const rect = (color, x, y, rw, rh) => { c.fillStyle = color; c.fillRect(x, y, rw, rh); };
  const floor = vh - 1.1;

  // The hall slides by at half speed: painted walls and a string of lights.
  rect(theme('ink'), 0, 0, vw, vh);
  const back = s.x * 0.5;
  for (let i = Math.floor(back / 4) - 1; i * 4 - back < vw; i++) {
    const x = i * 4 - back;
    const color = theme(['purple', 'crimson', 'blue', 'go'][((i % 4) + 4) % 4], 0.55);
    rect(theme('slate', 0.35), x, floor - 3, 0.25, 3);
    c.fillStyle = color;
    c.beginPath();
    if (i % 2) { c.arc(x + 2.1, floor - 1.3, 0.8, 0, 7); } else { c.moveTo(x + 0.9, floor - 0.5); c.quadraticCurveTo(x + 1.4, floor - 2.7, x + 2.2, floor - 1.6); c.quadraticCurveTo(x + 2.9, floor - 2.8, x + 3.4, floor - 0.5); }
    c.fill();
    c.fillStyle = theme('lamplight');
    for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + k, floor - 3.35 + Math.abs(k - 2) * -0.08, 0.06, 0, 7); c.fill(); }
  }
  rect(theme('wood'), 0, floor, vw, 1.1);
  rect(theme('wood-mid'), 0, floor, vw, 0.1);
  c.strokeStyle = theme('wood-dark', 0.6);
  c.lineWidth = 0.03;
  for (let x = -(s.x % 1.5); x < vw; x += 1.5) { c.beginPath(); c.moveTo(x + 0.25, floor + 0.1); c.lineTo(x, vh); c.stroke(); }

  for (const o of s.things) {
    const x = o.x - s.x + HERE;
    if (x > vw || x + o.w < 0) continue;
    const top = floor - o.h;
    c.globalAlpha = o.hit ? 0.35 : 1;
    if (o.kind === 'rail') {
      rect(theme('steel'), x + 0.3, top, 0.1, o.h);
      rect(theme('steel'), x + o.w - 0.4, top, 0.1, o.h);
      rect(theme('accent'), x, top, o.w, 0.13);
    } else if (o.kind === 'cable') {
      c.fillStyle = theme('orange');
      c.beginPath(); c.ellipse(x + o.w / 2, floor, o.w / 2, o.h, 0, Math.PI, 0); c.fill();
      c.fillStyle = theme('wood-dark');
      c.beginPath(); c.ellipse(x + o.w / 2, floor, o.w / 4, o.h / 2, 0, Math.PI, 0); c.fill();
    } else if (o.kind === 'crate') {
      rect(theme('wood-light'), x, top, o.w, o.h);
      c.strokeStyle = theme('wood-dark'); c.lineWidth = 0.07;
      c.strokeRect(x + 0.05, top + 0.05, o.w - 0.1, o.h - 0.1);
      c.beginPath(); c.moveTo(x + 0.05, floor - 0.05); c.lineTo(x + o.w - 0.05, top + 0.05); c.stroke();
    } else {
      rect(theme('steel'), x, top, o.w, o.h);
      rect(theme('glass'), x + 0.06, top + 0.06, o.w - 0.12, o.h - 0.12);
      c.fillStyle = theme('slate');
      for (const [y, r] of [[0.27, 0.12], [0.64, 0.21]]) { c.beginPath(); c.arc(x + o.w / 2, top + y, r, 0, 7); c.fill(); }
    }
    c.globalAlpha = 1;
  }

  const feet = floor - s.y;
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.beginPath(); c.ellipse(HERE, floor + 0.12, 0.5, 0.1, 0, 0, 7); c.fill();
  // The board spins under the skater in a kickflip.
  const fallen = s.down > 0;
  c.save();
  c.translate(HERE + (fallen ? (1 - s.down) * 1.6 : 0), feet - 0.12);
  if (s.air && !s.flip) c.rotate(s.v > 0 ? -0.25 : 0.08);
  if (s.flip > 0) c.scale(1, Math.cos((1 - s.flip / FLIP) * Math.PI * 2));
  c.drawImage(bitmap('board'), -0.6, -0.2, 1.2, 0.36);
  c.restore();
  c.save();
  c.translate(HERE, feet - (fallen ? 0 : 0.2));
  if (fallen) c.rotate(-1.35); else if (s.grinding) c.rotate(-0.12);
  const bob = !s.air && !fallen && !calm ? Math.sin(s.t * 9) * 0.015 : 0;
  c.drawImage(bitmap(`animal:${game.save.look.species}:${game.save.look.shirt}`), -0.6, -1.74 + bob, 1.2, 1.8);
  c.restore();
  if (s.grinding && !calm) {
    c.fillStyle = theme('accent');
    for (let i = 0; i < 5; i++) { const k = (s.t * 4 + i * 0.2) % 1; c.beginPath(); c.arc(HERE - 0.4 - k * 0.9, feet - k * 0.35 + i * 0.05, 0.05 * (1 - k) + 0.01, 0, 7); c.fill(); }
  }

  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.fillStyle = theme('linen');
  c.font = `800 26px ${theme('font')}`;
  c.textAlign = 'left';
  c.fillText(s.score, 18, 38);
  for (let i = 0; i < BOARDS; i++) { c.globalAlpha = i < s.boards ? 1 : 0.2; c.drawImage(bitmap('board'), w - 56 - i * 50, 20, 42, 12.6); }
  c.globalAlpha = 1;
  c.textAlign = 'center';
  if (s.t - s.saidAt < 1) { c.fillStyle = theme('accent'); c.font = `800 24px ${theme('font')}`; c.fillText(s.said, w / 2, 74); }
  if (s.x < 11) { c.font = `700 18px ${theme('font')}`; c.fillStyle = theme('linen'); c.fillText('Tap to jump', w / 2, h - 16); }
}

function finish(s) {
  skate = null;
  const pay = game.save.skated !== game.save.day ? 20 + Math.floor(s.score / 4) : 0;
  const best = s.score > game.save.skateBest;
  game.save.coins += pay;
  game.save.skated = game.save.day;
  game.save.skateBest = Math.max(game.save.skateBest, s.score);
  goal('show');
  saveSoon();
  hud();
  sounds.win();
  const crowd = s.boards === BOARDS ? 'Not one bail. The whole floor went quiet, then loud.' : s.boards > 0 ? 'You rode it out to the end. Nice.' : 'Everybody out there has fallen more than you have.';
  openSheet(el('div', { className: 'card-find' }, el('h2', {}, `${s.score} points`), best && el('p', { className: 'new' }, 'Your best yet'), el('p', {}, crowd), pay > 0 && el('p', { className: 'new' }, `You won ${pay} coins`),
    button('Done', () => { if (!(s.score >= 200 && present('deck', 'The Phoenix'))) closeSheet(); })), { close: false });
}
