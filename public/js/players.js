// The "who's playing" button, the player picker and the leaderboard.
import { svg } from './art.js';
import { sounds } from './common.js';
import { ITEMS } from './games/island-data.js';
import { readSlot } from './games/island-save.js';
import { BOARDS, MAX_PLAYERS, addPlayer, choose, claim, everyone, nameOf, playing, removePlayer, rename, standing, top } from './scores.js';
import { theme } from './theme.js';

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'on') node.addEventListener('click', () => { sounds.tap(); v(); });
    else if (k in node) node[k] = v;
    else node.setAttribute(k, v);
  }
  node.append(...children.flat().filter(Boolean));
  return node;
}
const button = (label, on, className = 'btn') => el('button', { type: 'button', className, on }, label);
const badge = (id) => {
  const b = el('span', { className: 'badge' }, (nameOf(id) ?? '?').slice(0, 1).toUpperCase());
  if (nameOf(id)) b.style.backgroundColor = theme(`jacket-${((id + 3) % 6) + 1}`);
  return b;
};

const sheet = el('div', { className: 'sheet', id: 'players', hidden: true });
document.body.append(sheet);
const close = () => { sheet.hidden = true; sheet.replaceChildren(); };
function show(title, content, { high = false } = {}) {
  sheet.replaceChildren(el('div', { className: high ? 'paper high' : 'paper', role: 'dialog', ariaLabel: title },
    el('button', { type: 'button', className: 'x', ariaLabel: 'Close', on: close }, '×'), el('h2', {}, title), content));
  sheet.hidden = false;
}

// Picking a player. then(id) runs instead of switching, to put a name on an old score.
function openPicker(then = null) {
  const done = (id) => { if (then) then(id); else { choose(id); close(); } };
  const list = everyone();
  if (!list.length) { openName(null, done); return; }
  show(then ? 'Whose score is this?' : 'Who’s playing?', el('div', { className: 'people' },
    list.map((p) => {
      const pick = el('button', { type: 'button', className: 'person', on: () => done(p.id) }, badge(p.id), el('b', {}, p.name));
      if (!then) pick.setAttribute('aria-pressed', p.id === playing());
      return el('div', { className: 'person-row' }, pick, !then && button('Edit', () => openName(p.id), 'btn plain'));
    }),
    list.length < MAX_PLAYERS && el('div', { className: 'row' }, button('Add a player', () => openName(null, done)))));
}
function openName(id, done = null) {
  const input = el('input', { type: 'text', id: 'player-name', maxLength: 12, value: id ? nameOf(id) : '', autocomplete: 'off', enterKeyHint: 'done' });
  const wrong = el('p', { className: 'wrong', role: 'status' });
  const keep = () => {
    const result = id ? rename(id, input.value) : addPlayer(input.value);
    if (typeof result === 'string') { wrong.textContent = result; return; }
    if (id) openPicker(); else done(result);
  };
  show(id ? 'Edit player' : 'New player', el('form', { onsubmit: (e) => { e.preventDefault(); keep(); } },
    el('label', { htmlFor: 'player-name' }, 'Name or nickname'), input, wrong,
    el('div', { className: 'row' }, id && button('Remove', () => openRemove(id), 'btn plain'), button(id ? 'Save' : 'Add', keep))), { high: true });
  input.focus();
}
function openRemove(id) {
  show(`Remove ${nameOf(id)}?`, el('div', {}, el('p', {}, 'Their scores come off the leaderboard too. This can’t be undone.'),
    el('div', { className: 'row' }, button('Keep', () => openName(id), 'btn plain'), button('Remove', () => { removePlayer(id); if (everyone().length) openPicker(); else close(); }, 'btn danger'))));
}

const GAMES = [...new Set(Object.values(BOARDS).map((b) => b.game)), 'Petaluma'];
export function openScores(board = 'stack-fast') {
  const game = BOARDS[board]?.game ?? 'Petaluma';
  const tab = (label, on, go) => { const b = button(label, go, 'tab'); b.setAttribute('aria-pressed', on); return b; };
  const boards = Object.keys(BOARDS).filter((id) => BOARDS[id].game === game);
  const fresh = standing()?.row;
  const line = (place, who, value, more = {}) => el('li', more, el('span', { className: 'place' }, String(place)), who, el('span', { className: 'value' }, value));
  let rows;
  if (game === 'Petaluma') {
    rows = [1, 2].map(readSlot).filter(Boolean).map((s) => [s, Object.keys(s.book).length]).sort((a, b) => b[1] - a[1])
      .map(([s, n], i, all) => line(all.findIndex((x) => x[1] === n) + 1, el('b', {}, `${s.name}, ${s.island} House`), `${n} of ${Object.keys(ITEMS).length} found`));
  } else {
    rows = top(board).map((r, i) => line(i + 1,
      nameOf(r.p) ? [badge(r.p), el('b', {}, nameOf(r.p))] : button('Add a name', () => openPicker((id) => { claim(board, r, id); openScores(board); }), 'link'),
      `${r.s.toLocaleString('en-US')} ${BOARDS[board].unit[r.s === 1 ? 0 : 1]}`, r === fresh ? { className: 'fresh' } : {}));
  }
  const none = { Stack: 'Finish a game of Stack to get on the board.', Catch: 'Play Catch on Fast to get on the board.', Match: 'Find every pair to get on the board.', Eggsweeper: 'Find every rotten egg to get on the board.', Bloom: 'Play Bloom until sunset to get on the board.', Petaluma: 'Move into a house in Petaluma to get on the board.' }[game];
  show('Leaderboard', el('div', {},
    el('div', { className: 'tabs' }, GAMES.map((g) => tab(g, g === game, () => openScores(Object.keys(BOARDS).find((id) => BOARDS[id].game === g) ?? 'island')))),
    boards.length > 1 && el('div', { className: 'tabs small' }, boards.map((id) => tab(BOARDS[id].name, id === board, () => openScores(id)))),
    BOARDS[board]?.note && el('p', { className: 'note' }, BOARDS[board].note),
    rows.length ? el('ol', { className: 'ranks' }, rows) : el('p', { className: 'empty' }, none)), { high: true });
}

// <div data-who> becomes the player button and the leaderboard button.
// A game sets data-board to the list it wants opened.
function chips() {
  for (const spot of document.querySelectorAll('[data-who]')) {
    const id = playing();
    const cup = el('button', { type: 'button', className: 'chip cup', ariaLabel: 'Leaderboard', on: () => openScores(spot.dataset.board) });
    cup.innerHTML = svg('trophy');
    cup.append(el('span', {}, 'Scores'));
    spot.replaceChildren(el('button', { type: 'button', className: 'chip', on: () => openPicker() }, badge(id), el('span', {}, nameOf(id) ?? 'Who’s playing?')), cup);
  }
}
document.addEventListener('player', chips);
chips();
