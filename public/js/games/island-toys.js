// Poppy's: wind up a toy, let it go, and see how near the edge of the table it stops. And toys to take home.
import { sounds } from '../common.js';
import { theme } from '../theme.js';
import { bitmap } from './island-art.js';
import { FURNITURE, POPPYS } from './island-data.js';
import { present } from './island-places.js';
import { any, calm, game, rand, saveSoon, some } from './island-state.js';
import { button, closeSheet, el, goal, hud, openSheet, pic, price, toast } from './island-ui.js';

// Each toy: its name, how many squares it goes for each turn of the key, how that is said, and how short and long its table can be.
export const TOYS = {
  toyrobot: ['Robot', 0.5, 'half a square', 2, 4], toyduck: ['Duck', 1, '1 square', 4, 8],
  toycar: ['Car', 1.5, 'one and a half squares', 6, 12], toyfrog: ['Frog', 2, '2 squares', 8, 14],
};
const GOES = 3;
const MOST = 10; // turns, before the key won't go any further
const WINDING = 1.5; // turns a second
const PAY = 4; // coins a star
const STARS_FOR_GIFT = 8;

export let race = null; // the race being run

// The rules, without any drawing, so tests can play them.
export function newRace() {
  const toys = some(Object.keys(TOYS), GOES).sort((a, b) => TOYS[a][1] - TOYS[b][1]);
  return { goes: toys.map((toy) => ({ toy, table: Math.floor(rand(TOYS[toy][3], TOYS[toy][4] + 1)) })), at: 0, turns: 0, going: 'ready', pos: 0, t: 0, fall: 0, stars: [] };
}
// A star for each: staying near the edge, nearer, and right at it. Falling off earns none.
export const starsFor = (gap) => (gap < 0 ? 0 : gap <= 0.5 ? 3 : gap <= 1.5 ? 2 : gap <= 3 ? 1 : 0);
export const reach = (r) => r.turns * TOYS[r.goes[r.at].toy][1];
export function windUp(r, dt) { if (r.going === 'winding') r.turns = Math.min(MOST, r.turns + dt * WINDING); }
export function letGo(r) {
  if (r.going !== 'winding') return;
  if (r.turns < 0.25) { r.turns = 0; r.going = 'ready'; return; } // only a tap
  r.going = 'running';
  r.t = 0;
}
export function runToy(r, dt) {
  if (r.going === 'falling') { r.fall += dt; if (r.fall > 0.8) end(r, -1); return; }
  if (r.going !== 'running') return;
  const { table } = r.goes[r.at];
  r.t += dt;
  const k = Math.min(1, r.t / (0.8 + r.turns * 0.22));
  r.pos = reach(r) * (1 - (1 - k) ** 2); // slower as the spring runs down
  if (r.pos > table) { r.going = 'falling'; r.fall = 0; } else if (k === 1) end(r, table - r.pos);
}
function end(r, gap) { r.gap = gap; r.stars.push(starsFor(gap)); r.going = 'stopped'; }
export function nextToy(r) { r.at++; r.turns = r.pos = r.t = r.fall = 0; r.going = 'ready'; }

export function openPoppys() {
  const paid = game.save.raced !== game.save.day;
  const buy = (id) => {
    const cost = FURNITURE[id].price;
    if (game.save.coins < cost) { sounds.oops(); toast('You need more coins for that.', 'coin'); return; }
    game.save.coins -= cost;
    game.save.own[id] = (game.save.own[id] ?? 0) + 1;
    saveSoon(); hud(); sounds.match();
    toast(`${FURNITURE[id].name}: sent to your house`, id);
    openPoppys();
  };
  openSheet(el('div', {}, el('h2', {}, 'Poppy’s', el('span', { className: 'purse' }, price(game.save.coins))),
    el('p', {}, `They’re testing the wind-up toys. Get each one to stop as near the edge of the table as you can. ${paid ? `Every star earns ${PAY} coins.` : 'You’ve been paid for today, so this is just playing.'}`),
    el('div', { className: 'row' }, ...Object.keys(TOYS).map((id) => pic(id, 'pic small')), button('Test the toys', () => { race = newRace(); showTable(race); })),
    game.save.raceBest > 0 && el('p', { className: 'note' }, `Your best: ${game.save.raceBest} of ${GOES * 3} stars`),
    el('h3', {}, 'For your house'),
    el('div', { className: 'grid' }, POPPYS.map((id) => el('button', { type: 'button', className: 'cell', on: () => buy(id) }, pic(id), el('b', {}, FURNITURE[id].name), game.save.own[id] > 0 && el('span', { className: 'count' }, `have ${game.save.own[id]}`), price(FURNITURE[id].price))))), { className: 'tall' });
}

function showTable(r) {
  const { toy, table } = r.goes[r.at];
  const [name, , per] = TOYS[toy];
  const canvas = el('canvas', { className: 'stage table', ariaLabel: 'Hold to wind up the toy, and let go to set it off' });
  const note = el('span', { className: 'note', role: 'status' }, 'Hold a finger on the table to wind. Let go to set it off.');
  const next = button(r.at < GOES - 1 ? 'Next toy' : 'All done', () => { if (r.at < GOES - 1) { nextToy(r); showTable(r); } else finish(r); });
  next.hidden = true;
  openSheet(el('div', {}, el('h2', {}, `${name}, toy ${r.at + 1} of ${GOES}`), el('p', {}, 'Each turn of the key goes ', el('b', {}, per), '. The table is ', el('b', {}, `${table} squares`), ' long.'), canvas, el('div', { className: 'row' }, note, next)),
    { className: 'tall', after: () => { if (race === r) race = null; } });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (r.going !== 'ready' || !e.isPrimary) return;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* already lifted */ }
    r.going = 'winding';
  });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { letGo(r); if (r.going === 'running') sounds.pop(); });
  const at = r.at;
  let last = 0;
  const frame = (now) => {
    if (race !== r || r.at !== at || !canvas.isConnected) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    const clicks = Math.floor(r.turns), was = r.going;
    windUp(r, dt);
    if (Math.floor(r.turns) > clicks) sounds.tap(); // the key clicks at every whole turn
    runToy(r, dt);
    if (was === 'running' && r.going === 'falling') sounds.oops();
    if (was !== 'stopped' && r.going === 'stopped') {
      const stars = r.stars.at(-1);
      if (stars === 3) sounds.match();
      note.textContent = r.gap < 0 ? 'Off the edge! It’s fine. It’s built for this.' : `${stars === 3 ? 'Right on the edge!' : stars === 2 ? 'Very close.' : stars === 1 ? 'Not bad.' : 'It could have gone a lot further.'} ${stars} ${stars === 1 ? 'star' : 'stars'}.`;
      next.hidden = false;
    }
    paint(canvas, r, now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function paint(canvas, r, time) {
  const scale = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) { canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale); }
  const c = canvas.getContext('2d');
  c.setTransform(scale, 0, 0, scale, 0, 0);
  const { toy, table } = r.goes[r.at];
  const size = Math.min(96, h * 0.26, w * 0.17); // how big the toy is
  const left = size * 0.6;
  const u = (w - left - size * 0.9) / table; // pixels per square
  const top = h * 0.62;
  c.fillStyle = theme('pane'); c.fillRect(0, 0, w, h);
  c.fillStyle = theme('wood-light'); c.fillRect(0, h - 16, w, 16);
  // The table, in squares, with the edge at the far end.
  const edge = left + table * u;
  c.fillStyle = theme('wood-dark'); c.fillRect(0, top + 20, edge - 6, 12);
  for (const x of [left, edge - 34]) c.fillRect(x, top + 30, 14, h - 16 - top - 30);
  c.fillStyle = theme('wood-mid'); c.fillRect(0, top, left, 22);
  c.textAlign = 'center';
  c.font = `800 14px ${theme('font')}`;
  for (let i = 0; i < table; i++) {
    c.fillStyle = theme(i % 2 ? 'linen' : 'gold'); c.fillRect(left + i * u, top, u, 22);
    c.fillStyle = theme('ink'); c.fillText(i + 1, left + (i + 0.5) * u, top + 16);
  }
  c.fillStyle = theme('red'); c.fillRect(edge - 4, top - 6, 4, 28);

  // The toy. The dot under it is the part that has to stay on the table.
  const running = r.going === 'running';
  const hop = calm || !running ? 0 : toy === 'toyfrog' ? Math.abs(Math.sin(r.t * 7)) * size * 0.3 : toy === 'toycar' ? 0 : Math.abs(Math.sin(r.t * 12)) * size * 0.06;
  const shake = calm ? 0 : r.going === 'winding' ? Math.sin(time * 40) * 0.02 : running && toy !== 'toycar' ? Math.sin(r.t * 12) * 0.06 : 0;
  const x = left + r.pos * u;
  if (!(r.going === 'stopped' && r.gap < 0)) {
    c.save();
    c.translate(x + r.fall * size * 0.9, Math.min(h - 16, top - hop + r.fall ** 2 * h * 1.1));
    c.rotate(shake + (r.fall ? Math.min(1.5, r.fall * 2.4) : 0));
    c.drawImage(bitmap(toy), -size / 2, -size, size, size);
    c.restore();
    if (!r.fall) { c.fillStyle = theme('ink'); c.beginPath(); c.moveTo(x, top - 1); c.lineTo(x - 7, top + 8); c.lineTo(x + 7, top + 8); c.fill(); }
  } else {
    c.save(); c.translate(Math.min(w - size * 0.6, edge + size * 0.5), h - 16 - size * 0.4); c.rotate(1.5); c.drawImage(bitmap(toy), -size / 2, -size / 2, size, size); c.restore();
  }

  // How far the key has been turned.
  const bar = Math.min(460, w - 48), bx = (w - bar) / 2, by = 34;
  c.fillStyle = theme('ink'); c.fillRect(bx - 4, by - 4, bar + 8, 28);
  c.fillStyle = theme('paper-dim'); c.fillRect(bx, by, bar, 20);
  c.fillStyle = theme('accent'); c.fillRect(bx, by, (bar * r.turns) / MOST, 20);
  c.fillStyle = theme('ink');
  for (let i = 1; i <= MOST; i++) { if (i < MOST) c.fillRect(bx + (bar * i) / MOST - 1, by, 2, 20); c.fillText(i, bx + (bar * i) / MOST, by + 42); }
  c.textAlign = 'left'; c.fillText('Turns of the key', bx, by - 12);
}

function finish(r) {
  race = null;
  const s = game.save;
  const stars = r.stars.reduce((a, b) => a + b, 0);
  const pay = s.raced !== s.day ? stars * PAY : 0;
  if (pay) { s.coins += pay; s.raced = s.day; }
  s.raceBest = Math.max(s.raceBest, stars);
  goal('toy');
  saveSoon();
  hud();
  sounds.win();
  openSheet(el('div', { className: 'card-find' }, el('h2', {}, `${stars} of ${GOES * 3} stars`),
    el('ul', { className: 'results' }, r.goes.map((g, i) => el('li', {}, `${TOYS[g.toy][0]}: ${r.stars[i]} ${r.stars[i] === 1 ? 'star' : 'stars'}`))),
    el('p', {}, stars >= STARS_FOR_GIFT ? 'The toys have asked for you by name.' : stars >= 5 ? 'The floor is mostly clear of toys. Good work.' : any(['Everything that fell has been picked up and forgiven.', 'The duck says it slipped.'])),
    pay > 0 && el('p', { className: 'new' }, `You made ${pay} coins`),
    el('div', { className: 'row' }, button('Go again', openPoppys, 'btn plain'), button('Done', () => { if (!(stars >= STARS_FOR_GIFT && present('bigrobot', 'Poppy’s'))) closeSheet(); }))), { close: false });
}
