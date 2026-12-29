// Two shop counters: snacks at the cinemas, against the clock, and candy by weight at Cravin's, with no clock at all.
import { sounds } from '../common.js';
import { CANDIES, SNACKS, SNACKS_FOR_GIFT } from './island-data.js';
import { present } from './island-places.js';
import { any, game, rand, saveSoon } from './island-state.js';
import { button, closeSheet, el, goal, hud, openSheet, pic } from './island-ui.js';

const SHIFT = 40; // seconds until the movie starts
const SLIP = 2; // seconds a wrong snack costs
const TIP = 5; // coins a customer
const BAGS = 3; // orders in a round of candy

// The cinemas.
export let shift = null;

// What the next customer wants: one thing at first, then up to three, all different.
export function nextOrder(served) {
  const most = served < 2 ? 1 : served < 5 ? 2 : 3;
  const from = Object.keys(SNACKS);
  return Array.from({ length: served < 5 ? most : Math.floor(rand(2, 4)) }, () => from.splice(Math.floor(rand(0, from.length)), 1)[0]);
}
// Hands over a snack. Says 'wrong', 'right', or 'served' when that was the last one they wanted.
export function hand(s, id) {
  if (!s.order.includes(id) || s.given.includes(id)) { s.left -= SLIP; return 'wrong'; }
  s.given.push(id);
  if (s.given.length < s.order.length) return 'right';
  s.served++;
  s.order = nextOrder(s.served);
  s.given = [];
  return 'served';
}

export function openCinema() {
  const paid = game.save.popped !== game.save.day;
  openSheet(el('div', { className: 'card-find' }, pic('cinema', 'pic wide'), el('h2', {}, 'Boulevard Cinemas'),
    el('p', {}, `The movie starts in ${SHIFT} seconds and there’s a line. Tap what each customer wants. ${paid ? `You keep the tips, ${TIP} coins each.` : 'You’ve been paid for today, but the line is still there.'}`),
    game.save.popBest > 0 && el('p', { className: 'note' }, `Your best shift: ${game.save.popBest} customers`),
    button('Open the counter', startShift)));
}
function startShift() {
  const mine = { left: SHIFT, served: 0, order: nextOrder(0), given: [] };
  shift = mine;
  const bar = el('i', {});
  const wants = el('div', { className: 'wanted' });
  const count = el('p', { className: 'note' });
  const show = () => {
    wants.replaceChildren(...mine.order.map((id) => { const p = pic(id, `pic${mine.given.includes(id) ? ' given' : ''}`); p.setAttribute('role', 'img'); p.setAttribute('aria-label', `${SNACKS[id]}${mine.given.includes(id) ? ', done' : ''}`); return p; }));
    count.textContent = `${mine.served} served`;
  };
  const cell = ([id, name]) => {
    const b = el('button', { type: 'button', className: 'cell' }, pic(id), el('b', {}, name));
    // Counts when the finger goes down, which is faster than a click. A keyboard's click has no detail.
    const give = () => {
      if (shift !== mine) return;
      const how = hand(mine, id);
      if (how === 'wrong') sounds.oops(); else if (how === 'served') sounds.match(); else sounds.pop();
      wants.classList.toggle('wrong', how === 'wrong');
      show();
    };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); give(); });
    b.addEventListener('click', (e) => { if (e.detail === 0) give(); });
    return b;
  };
  show();
  openSheet(el('div', {}, el('h2', {}, 'Next in line wants'), el('div', { className: 'clock' }, bar), wants, el('div', { className: 'grid snacks' }, Object.entries(SNACKS).map(cell)), count),
    { className: 'tall', after: () => { if (shift === mine) shift = null; } });
  let last = 0;
  const frame = (now) => {
    if (shift !== mine || !bar.isConnected) return;
    mine.left -= last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    bar.style.width = `${Math.max(0, (mine.left / SHIFT) * 100)}%`;
    if (mine.left <= 0) { endShift(mine); return; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
function endShift(s) {
  shift = null;
  const paid = s.served > 0 && game.save.popped !== game.save.day;
  if (paid) { game.save.coins += s.served * TIP; game.save.popped = game.save.day; }
  game.save.popBest = Math.max(game.save.popBest, s.served);
  goal('movie');
  saveSoon();
  hud();
  sounds.win();
  openSheet(el('div', { className: 'card-find' }, el('h2', {}, `${s.served} ${s.served === 1 ? 'customer' : 'customers'} served`),
    el('p', {}, s.served >= SNACKS_FOR_GIFT ? 'Everybody made it in for the previews.' : s.served >= 6 ? 'Most of them only missed the previews.' : 'The rest are watching the movie hungry. It’s a sad movie now.'),
    paid && el('p', { className: 'new' }, `You made ${s.served * TIP} coins`),
    button('Done', () => { if (!(s.served >= SNACKS_FOR_GIFT && present('popper', 'The cinemas'))) closeSheet(); })), { close: false });
}

// Cravin's.
export let round = null;

// A weight that some five to eight candies come to, so there is always a way.
export const newTarget = () => Array.from({ length: Math.floor(rand(5, 9)) }, () => any(Object.values(CANDIES))[1]).reduce((a, b) => a + b);
export const weigh = (bag) => bag.reduce((n, id) => n + CANDIES[id][1], 0);
export const payFor = (off) => (off === 0 ? 12 : off <= 2 ? 6 : off <= 6 ? 3 : 0);

export function openCandy() {
  const paid = game.save.weighed !== game.save.day;
  openSheet(el('div', { className: 'card-find' }, pic('candy', 'pic wide'), el('h2', {}, 'Cravin’s Candy'),
    el('p', {}, `${BAGS} customers, and each wants an exact weight. Mix the candy any way you like. ${paid ? 'The closer you get, the better they pay.' : 'You’ve been paid for today. This one’s for practice.'}`),
    button('Get the scoop', () => { round = { target: newTarget(), bag: [], done: [], pay: 0 }; showBag(round); })));
}
function showBag(r) {
  const now = weigh(r.bag);
  const gap = r.target - now;
  const add = ([id, [name, grams]]) => el('button', { type: 'button', className: 'cell', on: () => { if (r.bag.length >= 40) return; r.bag.push(id); sounds.pop(); showBag(r); } }, pic(id), el('b', {}, name), el('span', {}, `${grams} g`));
  const hold = document.activeElement?.closest?.('.candies') ? [...document.querySelectorAll('.candies .cell')].indexOf(document.activeElement) : -1;
  const back = button('Take one out', () => { r.bag.pop(); showBag(r); }, 'btn plain');
  const give = button('Hand it over', () => handBag(r));
  back.disabled = give.disabled = !r.bag.length;
  openSheet(el('div', {}, el('h2', {}, `Customer ${r.done.length + 1} of ${BAGS}`),
    el('div', { className: 'scale' }, pic('candybag'), el('div', {}, el('p', {}, 'They want ', el('b', {}, `${r.target} g`)), el('p', {}, 'In the bag: ', el('b', {}, `${now} g`)),
      el('p', { className: 'note' }, gap > 0 ? `${gap} g to go` : gap < 0 ? `${-gap} g too much` : 'Exactly right'))),
    el('div', { className: 'grid candies' }, Object.entries(CANDIES).map(add)), el('div', { className: 'row' }, back, give)), { className: 'tall', after: () => { if (round === r) round = null; } });
  if (hold >= 0) document.querySelectorAll('.candies .cell')[hold]?.focus();
}
function handBag(r) {
  const off = Math.abs(r.target - weigh(r.bag));
  r.done.push(off);
  r.pay += payFor(off);
  if (off === 0) sounds.match(); else sounds.pop();
  if (r.done.length < BAGS) { r.target = newTarget(); r.bag = []; showBag(r); return; }
  round = null;
  const exact = r.done.filter((d) => d === 0).length;
  const paid = r.pay > 0 && game.save.weighed !== game.save.day;
  if (paid) { game.save.coins += r.pay; game.save.weighed = game.save.day; }
  goal('candy');
  saveSoon();
  hud();
  sounds.win();
  openSheet(el('div', { className: 'card-find' }, el('h2', {}, `${exact} of ${BAGS} exactly right`),
    el('ul', { className: 'results' }, r.done.map((d, i) => el('li', {}, `Customer ${i + 1}: ${d ? `${d} g off` : 'exact'}`))),
    paid && el('p', { className: 'new' }, `You made ${r.pay} coins`),
    button('Done', () => { if (!(exact === BAGS && present('gumballs', 'Cravin’s'))) closeSheet(); })), { close: false });
}
