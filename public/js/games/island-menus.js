// Talking to neighbors, the shop, the bag and the collection book.
import { sounds } from '../common.js';
import { portrait } from './island-art.js';
import { FLOORS, FURNITURE, ITEMS, KINDS, NEIGHBORS, WALLS } from './island-data.js';
import { choosePrank, hasPrank } from './island-shops.js';
import { any, game, saveSoon } from './island-state.js';
import { a, button, closeSheet, el, goal, hud, openSheet, pic, price, toast } from './island-ui.js';

const fill = (line, item) => line.replaceAll('{me}', game.save.name).replaceAll('{isle}', game.save.island).replaceAll('{item}', item ? ITEMS[item].name.toLowerCase() : '');
const hearts = (n) => { const s = el('span', { className: 'hearts', ariaLabel: `${n} of 5 hearts` }); for (let i = 0; i < 5; i++) s.append(el('i', { className: i < n ? 'full' : '' }, '♥')); return s; };
export function bubble(id, words, ...buttons) {
  openSheet(el('div', { className: 'talk' }, pic(portrait(id), 'pic face-pic'), el('div', {}, el('h2', {}, NEIGHBORS[id].name, hearts(game.save.friends[id].hearts)), el('p', {}, words), el('div', { className: 'row' }, buttons.flat()))), { className: 'low' });
}
let lastLine = '';
export function talk(id) {
  const n = NEIGHBORS[id];
  const f = game.save.friends[id];
  const lines = [...n.lines, ...(game.night ? n.night : [])].filter((l) => l !== lastLine);
  lastLine = any(lines);
  bubble(id, fill(lastLine), !f.done && button('Need anything?', () => favor(id)), button('Tell me more', () => talk(id), 'btn plain'), hasPrank() && button('Try a joke', () => choosePrank(id), 'btn plain'), button('Bye!', closeSheet, 'btn plain'));
}
function favor(id) {
  const n = NEIGHBORS[id];
  const f = game.save.friends[id];
  const have = game.save.bag[f.ask] > 0;
  bubble(id, fill(n.ask, f.ask), have ? button(`Give the ${ITEMS[f.ask].name.toLowerCase()}`, () => give(id)) : el('span', { className: 'note' }, 'You don’t have one yet.'), button(have ? 'Not now' : 'I’ll look!', closeSheet, 'btn plain'));
}
function give(id) {
  const n = NEIGHBORS[id];
  const f = game.save.friends[id];
  if (f.done || !game.save.bag[f.ask]) return;
  const reward = ITEMS[f.ask].price * 2 + 30;
  take(f.ask, 1);
  game.save.coins += reward;
  f.done = true;
  f.hearts = Math.min(5, f.hearts + 1);
  goal('help');
  const gift = f.hearts >= 3 && !f.gift;
  if (gift) { f.gift = true; game.save.own[n.gift] = (game.save.own[n.gift] ?? 0) + 1; }
  saveSoon();
  hud();
  sounds.win();
  const next = gift ? () => openSheet(el('div', { className: 'card-find' }, pic(n.gift, 'pic huge'), el('h2', {}, `${n.name} gave you a present!`), el('p', {}, `${FURNITURE[n.gift].name}. It’s waiting in your house.`), button('Thank you!', closeSheet)), { close: false }) : closeSheet;
  bubble(id, `${n.thanks} Here, take ${reward} coins.`, button('You’re welcome!', next));
}
function take(id, n) { game.save.bag[id] -= n; if (game.save.bag[id] <= 0) delete game.save.bag[id]; }

function grid(entries, empty) {
  return entries.length ? el('div', { className: 'grid' }, entries) : el('p', { className: 'empty' }, empty);
}
const tabs = (now, list, go) => el('div', { className: 'tabs' }, list.map(([id, label]) => { const b = button(label, () => go(id), 'tab'); b.setAttribute('aria-pressed', id === now); return b; }));
const byKind = (ids) => KINDS.flatMap(([kind]) => ids.filter((id) => ITEMS[id].kind === kind));

export function openShop(tab) {
  const ids = byKind(Object.keys(game.save.bag));
  let body;
  if (tab === 'sell') {
    const worth = ids.reduce((n, id) => n + ITEMS[id].price * game.save.bag[id], 0);
    const wanted = new Set(Object.values(game.save.friends).filter((f) => !f.done).map((f) => f.ask));
    const sell = (list) => {
      const got = list.reduce((n, [id, k]) => n + ITEMS[id].price * k, 0);
      list.forEach(([id, k]) => take(id, k));
      game.save.coins += got;
      goal('sell');
      saveSoon(); hud(); sounds.match(); openShop('sell');
    };
    body = [grid(ids.map((id) => el('button', { type: 'button', className: 'cell', ariaLabel: `Sell one ${ITEMS[id].name}`, on: () => sell([[id, 1]]) },
      pic(id), el('b', {}, ITEMS[id].name), el('span', { className: 'count' }, `×${game.save.bag[id]}`), price(ITEMS[id].price), wanted.has(id) && el('em', {}, 'A neighbor wants this'))), 'Your bag is empty. Olive only buys what you can carry in.'),
    ids.length > 0 && el('div', { className: 'row' }, el('span', { className: 'note' }, 'Tap one to sell it.'), button(`Sell everything for ${worth}`, () => sell(ids.map((id) => [id, game.save.bag[id]])))),
    ];
  } else {
    const buy = (cost, get) => { if (game.save.coins < cost) { sounds.oops(); toast('You need more coins for that.', 'coin'); return; } game.save.coins -= cost; get(); saveSoon(); hud(); sounds.match(); openShop('buy'); };
    const forSale = game.save.stock.map((id) => el('button', { type: 'button', className: 'cell', on: () => buy(FURNITURE[id].price, () => { game.save.own[id] = (game.save.own[id] ?? 0) + 1; toast(`${FURNITURE[id].name}: sent to your house`, id); }) },
      pic(id), el('b', {}, FURNITURE[id].name), game.save.own[id] > 0 && el('span', { className: 'count' }, `have ${game.save.own[id]}`), price(FURNITURE[id].price)));
    for (const id of game.save.paint) {
      const wall = Object.hasOwn(WALLS, id);
      const [name, color, cost] = (wall ? WALLS : FLOORS)[id];
      const mine = wall ? game.save.walls : game.save.floors;
      const swatch = el('span', { className: 'pic swatch' });
      swatch.style.backgroundColor = color;
      const cell = el('button', { type: 'button', className: 'cell', disabled: mine.includes(id), on: () => buy(cost, () => { mine.push(id); toast(`${name}: change it in your house`); }) }, swatch, el('b', {}, name), mine.includes(id) ? el('span', { className: 'note' }, 'Yours') : price(cost));
      forSale.push(cell);
    }
    body = [grid(forSale, ''), el('p', { className: 'note' }, 'Olive finds new old things every day.')];
  }
  openSheet(el('div', {}, el('h2', {}, pic('animal:owl:#e4472e', 'pic keeper'), 'Olive’s Antiques', el('span', { className: 'purse' }, price(game.save.coins))), tabs(tab, [['sell', 'Sell'], ['buy', 'Buy']], openShop), body), { className: 'tall' });
}

export function openBag(leave) {
  const ids = byKind(Object.keys(game.save.bag));
  openSheet(el('div', {}, el('h2', {}, 'Your bag'), grid(ids.map((id) => el('div', { className: 'cell' }, pic(id), el('b', {}, ITEMS[id].name), el('span', { className: 'count' }, `×${game.save.bag[id]}`))), 'Nothing yet. Try along the river.'),
    el('h2', {}, 'Neighbors want'), el('ul', { className: 'wants' }, Object.entries(game.save.friends).map(([id, f]) => el('li', {}, pic(portrait(id), 'pic small'), f.done ? `${NEIGHBORS[id].name} is happy today` : `${NEIGHBORS[id].name}: ${a(ITEMS[f.ask].name)}`))),
    el('div', { className: 'row' }, button('Leave town', leave, 'btn plain'))), { className: 'tall' });
}
const WHEN = { day: 'Daytime', night: 'After 6 at night', any: 'Any time' };
export function openBook(kind = 'fish') {
  const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].kind === kind);
  const have = Object.keys(game.save.book).length;
  const detail = (id) => {
    const it = ITEMS[id];
    const known = game.save.book[id] > 0;
    openSheet(el('div', { className: 'card-find' }, pic(id, known ? 'pic huge' : 'pic huge unknown'), el('h2', {}, known ? it.name : 'Not found yet'),
      el('p', {}, `${it.seasons.length === 4 ? 'All year' : it.seasons.map((s) => s[0].toUpperCase() + s.slice(1)).join(', ')} · ${WHEN[it.time]}${it.water ? ` · ${it.water === 'river' ? 'River' : 'Park pond'}` : ''}`),
      known && el('p', {}, it.fact), known && el('p', { className: 'note' }, `Found ${game.save.book[id]}`), button('Back', () => openBook(kind))), { close: false });
  };
  openSheet(el('div', {}, el('h2', {}, `Collection: ${have} of ${Object.keys(ITEMS).length}`), tabs(kind, KINDS, openBook),
    grid(ids.map((id) => el('button', { type: 'button', className: 'cell', on: () => { sounds.tap(); detail(id); } }, pic(id, game.save.book[id] ? 'pic' : 'pic unknown'), el('b', {}, game.save.book[id] ? ITEMS[id].name : '???'))), '')), { className: 'tall' });
}
