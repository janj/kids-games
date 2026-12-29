// Quickly, where a drink makes you walk faster, and the depot, where the train takes you out of town for the day.
import { sounds } from '../common.js';
import { DRINKS_FOR_GIFT, DRINK_PRICE, FARE, FURNITURE, ITEMS, STOPS, TEAS, TOPPINGS, available } from './island-data.js';
import { found } from './island-play.js';
import { $, any, game, saveSoon } from './island-state.js';
import { button, closeSheet, el, goal, hud, openSheet, pic, price, toast } from './island-ui.js';

const purse = () => el('span', { className: 'purse' }, price(game.save.coins));

// Something to take home, once. Says whether it was new.
export function present(id, from) {
  if (game.save.own[id]) return false;
  game.save.own[id] = 1;
  saveSoon();
  sounds.win();
  openSheet(el('div', { className: 'card-find' }, pic(id, 'pic huge'), el('h2', {}, `${from} gave you something`), el('p', {}, `${FURNITURE[id].name}. It’s waiting at your house.`), button('Thank you!', closeSheet)), { close: false });
  return true;
}

let tea = 'milk';
let top = 'boba';
export function openQuickly() {
  const tried = game.save.drinks.length;
  const choice = (id, now, name, picture, set) => {
    const b = el('button', { type: 'button', className: 'cell', on: () => { sounds.tap(); set(id); openQuickly(); } }, pic(picture), el('b', {}, name));
    b.setAttribute('aria-pressed', id === now);
    return b;
  };
  openSheet(el('div', {}, el('h2', {}, 'Quickly', purse()), el('p', { className: 'note' }, `Washington Street. You’ve tried ${tried} of ${Object.keys(TEAS).length * Object.keys(TOPPINGS).length} drinks.`),
    el('div', { className: 'grid drinks' }, Object.keys(TEAS).map((id) => choice(id, tea, TEAS[id][0], `cup:${id}:${top}`, (v) => { tea = v; }))),
    el('h3', {}, 'Topping'),
    el('div', { className: 'tabs' }, Object.entries(TOPPINGS).map(([id, name]) => { const b = button(name, () => { top = id; openQuickly(); }, 'tab'); b.setAttribute('aria-pressed', id === top); return b; })),
    el('div', { className: 'row' }, el('span', { className: 'note' }, 'You’ll walk faster while it lasts.'), button(`Order for ${DRINK_PRICE}`, order))), { className: 'tall' });
}
function order() {
  if (game.save.coins < DRINK_PRICE) { sounds.oops(); toast('You need more coins for that.', 'coin'); return; }
  game.save.coins -= DRINK_PRICE;
  const drink = `${tea}-${top}`;
  if (!game.save.drinks.includes(drink)) game.save.drinks.push(drink);
  game.me.drink = `${tea}:${top}`;
  game.me.boost = 90;
  goal('boba');
  saveSoon();
  hud();
  if (game.save.drinks.length >= DRINKS_FOR_GIFT && present('neon', 'Quickly')) return;
  closeSheet();
  sounds.match();
  toast(`${TEAS[tea][0]} with ${TOPPINGS[top].toLowerCase()}`, `cup:${tea}:${top}`);
}

export function openDepot() {
  const today = game.save.rode === game.save.day;
  openSheet(el('div', {}, el('h2', {}, 'Petaluma Downtown', purse()),
    el('p', { className: 'note' }, today ? 'You’ve been out of town today. The next ride is tomorrow.' : `A day trip is ${FARE} coins, and you’ll come back with something.`),
    el('ul', { className: 'stops' }, Object.entries(STOPS).map(([id, [name]]) => el('li', {}, el('b', {}, name), game.save.trips.includes(id) && el('span', { className: 'note' }, 'Visited'),
      el('button', { type: 'button', className: 'btn', disabled: today, ariaLabel: `Go to ${name}`, on: () => { sounds.tap(); ride(id); } }, 'Go'))))), { className: 'tall' });
}
function ride(id) {
  if (game.save.coins < FARE) { sounds.oops(); toast('You need more coins for a ticket.', 'coin'); return; }
  closeSheet();
  game.me.path = [];
  if (!game.train) game.nextTrain = 0;
  // A train that is already leaving is too late to catch; the trip waits for the next one.
  else if (game.train.wait <= 0) { game.train = null; game.nextTrain = 0; }
  sounds.horn();
  $('hint').textContent = `Next train to ${STOPS[id][0]}. Stand clear of the yellow line.`;
  $('hint').hidden = false;
  // Paid for on the way back, so closing the game halfway costs nothing.
  game.trip = () => {
    const [name, about] = STOPS[id];
    game.save.coins -= FARE;
    game.save.rode = game.save.day;
    if (!game.save.trips.includes(id)) game.save.trips.push(id);
    goal('ride');
    saveSoon();
    hud();
    const all = Object.keys(ITEMS).filter((i) => available(i, game.season, game.night) && !(ITEMS[i].rare > 2));
    const fresh = all.filter((i) => !game.save.book[i]);
    openSheet(el('div', { className: 'card-find' }, el('h2', {}, name), el('p', {}, about), button('Head home', () => {
      if (game.save.trips.length === Object.keys(STOPS).length && present('poster', 'The stationmaster')) return;
      found(any(fresh.length ? fresh : all), 'You brought back');
    })), { close: false });
  };
}
