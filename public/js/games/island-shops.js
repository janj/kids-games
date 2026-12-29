// Rivertown Feed, whose seed brings birds to your yard, and Heebee Jeebee, whose jokes you try on the neighbors.
import { sounds } from '../common.js';
import { BIRDS, LAUGHS, LAUGHS_FOR_GIFT, NEIGHBORS, PRANKS, PRANK_PRICE, SEED_BIRDS, SEED_PRICE } from './island-data.js';
import { bubble } from './island-menus.js';
import { present } from './island-places.js';
import { any, game, rand, saveSoon } from './island-state.js';
import { button, closeSheet, el, goal, hud, openSheet, pic, price, toast } from './island-ui.js';

const purse = () => el('span', { className: 'purse' }, price(game.save.coins));
function pay(cost) {
  if (game.save.coins < cost) { sounds.oops(); toast('You need more coins for that.', 'coin'); return false; }
  game.save.coins -= cost;
  saveSoon();
  hud();
  sounds.match();
  return true;
}

// The feed store.
export function openFeed() {
  const { seed, birds } = game.save;
  openSheet(el('div', {}, el('h2', {}, 'Rivertown Feed', purse()),
    el('p', { className: 'note' }, seed ? `There’s seed in your yard for ${seed} more ${seed === 1 ? 'bird' : 'birds'}. They come in the daytime, while you’re near home.` : 'Put seed in your yard and birds will come in the daytime, while you’re near home. Tap one for a good look.'),
    el('div', { className: 'row' }, pic('seed', 'pic small'), el('span', { className: 'note' }, `One sack is enough for ${SEED_BIRDS} birds.`),
      button(`Buy a sack for ${SEED_PRICE}`, () => { if (game.save.seed > 90) { toast('Your yard is mostly seed already.', 'seed'); return; } if (pay(SEED_PRICE)) { game.save.seed += SEED_BIRDS; toast('It’s in your yard. Now wait nearby.', 'seed'); openFeed(); } })),
    el('h3', {}, `Birds you’ve seen: ${Object.keys(birds).length} of ${Object.keys(BIRDS).length}`),
    el('div', { className: 'grid' }, Object.entries(BIRDS).map(([id, [name, fact]]) => el('div', { className: 'cell' }, pic(id, birds[id] ? 'pic' : 'pic unknown'), el('b', {}, birds[id] ? name : '???'), birds[id] > 0 && el('span', { className: 'fact' }, fact))))), { className: 'tall' });
}

const NEAR = 11; // how near home you must be for birds to come, in squares
const yard = () => game.world.start;
const atHome = () => Math.hypot(game.me.x - yard()[0], game.me.y - yard()[1]) < NEAR;
// Birds come one or two at a time, stay a while, and use up the seed whether or not you look.
export function stepBirds(dt) {
  if (!atHome()) return; // they wait for you to come back
  for (const b of game.birds) {
    b.t += dt;
    if ((b.left -= dt) > 0 && !game.night) b.fade = Math.min(1, b.fade + dt * 1.5); else b.fade -= dt * 1.5;
  }
  game.birds = game.birds.filter((b) => b.fade > 0);
  if (game.night || !game.save.seed || game.birds.length >= Math.min(2, game.save.seed) || (game.nextBird -= dt) > 0) return;
  game.nextBird = rand(4, 10);
  const [hx, hy] = yard();
  const spots = game.world.grass.filter(([x, y]) => Math.hypot(x - hx, y - hy) < 5 && Math.hypot(x - game.me.x, y - game.me.y) > 1.5 && !game.birds.some((b) => Math.hypot(b.x - x, b.y - y) < 2)
    && !game.save.ground.some((g) => g.x === x && g.y === y));
  if (!spots.length) return;
  const [x, y] = any(spots);
  // Twice as likely to be one you haven't seen.
  const ids = Object.keys(BIRDS).flatMap((id) => (game.save.birds[id] ? [id] : [id, id])).filter((id) => !game.birds.some((b) => b.id === id));
  game.birds.push({ id: any(ids), x: x + 0.5, y: y + 0.6, t: rand(0, 9), left: rand(25, 45), fade: 0.01, flip: Math.random() < 0.5 });
  game.save.seed--;
  saveSoon();
}
export function watchBird(b) {
  if (!game.birds.includes(b)) return;
  const [name, fact] = BIRDS[b.id];
  const first = !game.save.birds[b.id];
  game.save.birds[b.id] = (game.save.birds[b.id] ?? 0) + 1;
  b.left = 0; // it has had enough of being looked at
  goal('bird');
  saveSoon();
  if (!first) { sounds.pop(); toast(name, b.id); return; }
  sounds.match();
  openSheet(el('div', { className: 'card-find' }, pic(b.id, 'pic huge'), el('h2', {}, name), el('p', { className: 'new' }, `Bird ${Object.keys(game.save.birds).length} of ${Object.keys(BIRDS).length}`), el('p', {}, fact),
    button('OK', () => { if (!(Object.keys(game.save.birds).length === Object.keys(BIRDS).length && present('birdhouse', 'Rivertown Feed'))) closeSheet(); })), { close: false });
}

// The joke shop.
export function openJokes() {
  openSheet(el('div', {}, el('h2', {}, 'Heebee Jeebee', purse()), el('p', { className: 'note' }, 'Buy a joke, then talk to a neighbor.'),
    el('div', { className: 'grid' }, Object.entries(PRANKS).map(([id, name]) => el('button', { type: 'button', className: 'cell', on: () => { if (pay(PRANK_PRICE)) { game.save.pranks[id] = (game.save.pranks[id] ?? 0) + 1; openJokes(); } } },
      pic(id), el('b', {}, name), game.save.pranks[id] > 0 && el('span', { className: 'count' }, `have ${game.save.pranks[id]}`), price(PRANK_PRICE)))),
    el('p', { className: 'note' }, `You’ve heard ${game.save.laughs.length} of ${Object.keys(NEIGHBORS).length * Object.keys(PRANKS).length} reactions.`)), { className: 'tall' });
}
export const hasPrank = () => Object.keys(game.save.pranks).length > 0;
export function choosePrank(who) {
  bubble(who, 'You have something behind your back. I can tell.', Object.keys(game.save.pranks).map((id) => button(PRANKS[id], () => playPrank(who, id))), button('Never mind', closeSheet, 'btn plain'));
}
function playPrank(who, id) {
  if (!game.save.pranks[id]) return;
  if (--game.save.pranks[id] <= 0) delete game.save.pranks[id];
  const key = `${who}-${id}`;
  if (!game.save.laughs.includes(key)) game.save.laughs.push(key);
  goal('prank');
  saveSoon();
  if (id === 'cushion') sounds.drum(); else sounds.pop();
  bubble(who, LAUGHS[who][id].replaceAll('{me}', game.save.name), button('Got you!', () => { if (!(game.save.laughs.length >= LAUGHS_FOR_GIFT && present('chicken', 'Heebee Jeebee'))) closeSheet(); }));
}
