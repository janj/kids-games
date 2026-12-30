// Goblin Bros: a small adventure played with a 20-sided die. Six rooms, three hearts, and one lucky reroll.
import { sounds } from '../common.js';
import { present } from './island-places.js';
import { DICE, HEROES, LAST, MEETINGS, WAYS } from './island-quests.js';
import { any, calm, game, saveSoon, some } from './island-state.js';
import { button, closeSheet, el, goal, hud, openSheet, pic } from './island-ui.js';

const ROOMS = 6; // counting the last one
const HEARTS = 3;
const PAY = 8; // coins for each room that goes well
const DICE_FOR_GIFT = 4;
const SPIN = 700; // how long the die tumbles, in milliseconds

export let quest = null; // the adventure being played

// The rules, without any pages, so tests can play them.
export const newQuest = (hero) => ({ hero, rooms: [...some(MEETINGS, ROOMS - 1), any(LAST)], at: 0, hearts: HEARTS, luck: 1, won: 0, beat: false, roll: null, over: false });
// The lowest number on the die that works. A 1 never does, and a 20 always does.
export const needed = (q, way) => Math.max(2, Math.min(20, q.rooms[q.at].ways[way][1] - HEROES[q.hero][2][way]));
export const throwDie = () => 1 + Math.floor(Math.random() * 20);
export function tryWay(q, way, n = throwDie()) { q.roll = { way, n, ok: n >= needed(q, way) }; return q.roll; }
export function reroll(q, n = throwDie()) { if (!q.luck || !q.roll || q.roll.ok) return q.roll; q.luck--; return tryWay(q, q.roll.way, n); }
// Takes the result and moves on to the next room.
export function moveOn(q) {
  const { ok, n } = q.roll;
  if (ok) { q.won++; if (n === 20) q.hearts = Math.min(HEARTS, q.hearts + 1); } else q.hearts--;
  if (q.at === ROOMS - 1) q.beat = ok;
  q.roll = null;
  q.at++;
  q.over = q.hearts <= 0 || q.at >= ROOMS;
}

const die = (n) => `d20:${game.save.die}:${n}`;
let hero = 'knight';

export function openGoblins() {
  const { dice } = game.save;
  const paid = game.save.quested !== game.save.day;
  const choice = (on, id, now, ...inside) => { const b = el('button', { type: 'button', className: 'cell', on: () => { sounds.tap(); on(id); openGoblins(); } }, ...inside); b.setAttribute('aria-pressed', id === now); return b; };
  openSheet(el('div', {}, el('h2', {}, 'Goblin Bros'),
    el('p', {}, `There’s an open seat at the table. Six rooms, one die. ${paid ? `Each room that goes well earns ${PAY} coins.` : 'You’ve been paid for today, so this one’s for the story.'}`),
    el('h3', {}, 'Who will you be?'),
    el('div', { className: 'grid heroes' }, Object.entries(HEROES).map(([id, [name, about, adds]]) => choice((v) => { hero = v; }, id, hero, el('b', {}, name), el('span', { className: 'fact' }, about), el('span', { className: 'fact' }, WAYS.map((w, i) => adds[i] && `+${adds[i]} ${w}`).filter(Boolean).join(', '))))),
    el('h3', {}, `Your dice: ${dice.length} of ${Object.keys(DICE).length}`),
    el('div', { className: 'grid dice' }, dice.map((id) => choice((v) => { game.save.die = v; saveSoon(); }, id, game.save.die, pic(`d20:${id}:20`, 'pic small'), el('b', {}, DICE[id][0])))),
    el('div', { className: 'row' }, el('span', { className: 'note' }, dice.length < Object.keys(DICE).length ? 'Get past the last room to win another die.' : 'That’s every die in the case.'), button('Start the adventure', () => { quest = newQuest(hero); showRoom(quest); }))), { className: 'tall' });
}

const page = (q, ...inside) => openSheet(el('div', { className: 'quest' }, ...inside), { className: 'tall', after: () => { if (quest === q) quest = null; } });
function status(q) {
  const hearts = el('span', { className: 'hearts', role: 'img', ariaLabel: `${q.hearts} of ${HEARTS} hearts` }, Array.from({ length: HEARTS }, (_, i) => el('i', { className: i < q.hearts ? 'full' : '' }, '♥')));
  return el('p', { className: 'quest-top' }, el('span', { className: 'note' }, q.at === ROOMS - 1 ? 'The last room' : `Room ${q.at + 1} of ${ROOMS}`), hearts, el('span', { className: 'note' }, q.luck ? 'Lucky reroll: ready' : 'Lucky reroll: used'));
}
function showRoom(q) {
  const room = q.rooms[q.at];
  page(q, el('h2', {}, room.name), status(q), pic(room.pic, 'pic foe'), el('p', {}, room.text),
    el('div', { className: 'ways' }, room.ways.map(([what], i) => {
      const plus = HEROES[q.hero][2][i];
      return el('button', { type: 'button', className: 'cell', on: () => { sounds.tap(); tryWay(q, i); showRoll(q); } }, el('b', {}, what), el('span', { className: 'fact' }, `Roll ${needed(q, i)} or more`), plus > 0 && el('span', { className: 'fact' }, `${WAYS[i]} made it ${plus} easier`));
    })));
}
function showRoll(q) {
  const { way, n, ok } = q.roll;
  const room = q.rooms[q.at];
  const [what, , good, bad] = room.ways[way];
  const face = pic(die(n), 'pic huge');
  const said = el('div', { role: 'status' });
  const done = () => {
    if (ok) sounds.match(); else sounds.oops();
    face.replaceChildren(pic(die(n), 'pic huge'));
    face.setAttribute('aria-label', `You rolled ${n}`);
    said.replaceChildren(el('p', { className: ok ? 'new' : 'bad' }, n === 20 ? 'A 20! The whole table cheers.' : n === 1 ? 'A 1. The whole table goes “ooh.”' : `You rolled ${n}. ${ok ? 'It works!' : `You needed ${needed(q, way)}.`}`),
      el('p', {}, ok ? good : bad), el('p', { className: 'note' }, !ok ? 'That costs a heart.' : n === 20 && q.hearts < HEARTS ? 'You get a heart back.' : ''),
      el('div', { className: 'row' }, !ok && q.luck > 0 && button('Use the lucky reroll', () => { reroll(q); showRoll(q); }, 'btn plain'), button('Go on', () => { moveOn(q); if (q.over) finish(q); else showRoom(q); })));
  };
  page(q, el('h2', {}, what), status(q), face, said);
  face.setAttribute('role', 'img');
  if (calm) { done(); return; }
  const until = performance.now() + SPIN;
  const tumble = () => {
    if (quest !== q || !face.isConnected) return;
    if (performance.now() >= until) { done(); return; }
    face.replaceChildren(pic(die(throwDie()), 'pic huge tumbling'));
    setTimeout(tumble, 80);
  };
  said.append(el('p', { className: 'note' }, `You need ${needed(q, way)} or more…`));
  tumble();
}

function finish(q) {
  quest = null;
  const s = game.save;
  const pay = s.quested !== s.day ? q.won * PAY : 0;
  if (pay) { s.coins += pay; s.quested = s.day; }
  s.questBest = Math.max(s.questBest, q.won);
  const prize = q.beat && q.hearts > 0 ? Object.keys(DICE).find((id) => !s.dice.includes(id)) : null;
  if (prize) s.dice.push(prize);
  goal('quest');
  saveSoon();
  hud();
  if (q.beat) sounds.win();
  const boss = q.rooms[ROOMS - 1].name;
  openSheet(el('div', { className: 'card-find' }, prize && pic(`d20:${prize}:20`, 'pic huge'), el('h2', {}, q.hearts <= 0 ? 'Out of hearts' : q.beat ? 'You made it!' : 'So close'),
    el('p', {}, q.hearts <= 0 ? 'You wake up outside with a blanket and a note: “Good try. Same time next week?”' : q.beat ? 'The story gets longer every time you tell it.' : `${boss} wins this one. You shake hands, or whatever that was.`),
    el('p', {}, `${q.won} of ${ROOMS} rooms went well.`),
    prize && el('p', { className: 'new' }, `You won the ${DICE[prize][0]} die`), pay > 0 && el('p', { className: 'new' }, `You made ${pay} coins`),
    el('div', { className: 'row' }, button('Play again', openGoblins, 'btn plain'), button('Done', () => { if (!(s.dice.length >= DICE_FOR_GIFT && present('dragonmini', 'Goblin Bros'))) closeSheet(); }))), { close: false });
}
