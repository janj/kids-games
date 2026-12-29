import { load, save, sounds } from '../common.js';
import { LEVELS, PEERS, makePuzzle } from './sudoku-rules.js';

const $ = (id) => document.getElementById(id);
const board = $('board');
const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const levels = [...document.querySelectorAll('.levels button')];

// Each level keeps its own unfinished puzzle, so two kids on different levels don't lose their place.
// grid is what is on the board, notes has one bit per digit, show is the "Show mistakes" switch.
const saved = load('sudoku', {});
const games = {};
for (const id of Object.keys(LEVELS)) if (sound(saved?.games?.[id])) games[id] = saved.games[id];
let level = Object.hasOwn(LEVELS, saved?.level) ? saved.level : 'easy';
let game;
let picked = null;
let noting = false;
let past = []; // for Undo: [square, digit before, notes before]

function sound(g) {
  const list = (v, min, max) => Array.isArray(v) && v.length === 81 && v.every((n) => Number.isInteger(n) && n >= min && n <= max);
  return g && list(g.solution, 1, 9) && list(g.puzzle, 0, 9) && list(g.grid, 0, 9) && list(g.notes, 0, 511)
    && g.puzzle.every((d, i) => !d || (d === g.solution[i] && d === g.grid[i]));
}
const keep = () => save('sudoku', { level, games });
const solved = () => game.grid.every((d, i) => d === game.solution[i]);
const touched = () => game.grid.some((d, i) => d !== game.puzzle[i]) || game.notes.some(Boolean);

const cells = [...Array(81).keys()].map((i) => {
  const cell = document.createElement('button');
  cell.type = 'button';
  cell.className = 'cell';
  if (i % 9 === 2 || i % 9 === 5) cell.classList.add('edge-right');
  if ([2, 5].includes(Math.floor(i / 9))) cell.classList.add('edge-below');
  cell.addEventListener('click', () => { picked = i; sounds.tap(); draw(); });
  return cell;
});
board.append(...cells);
const keys = NINE.map((d) => {
  const key = document.createElement('button');
  key.type = 'button';
  key.textContent = d;
  key.addEventListener('click', () => press(d));
  return key;
});
$('digits').append(...keys);

function draw() {
  const over = solved();
  const same = picked === null ? 0 : game.grid[picked];
  cells.forEach((cell, i) => {
    const d = game.grid[i];
    const notes = d ? [] : NINE.filter((n) => game.notes[i] & (1 << (n - 1)));
    const wrong = game.show && d > 0 && d !== game.solution[i];
    cell.classList.toggle('given', game.puzzle[i] > 0);
    cell.classList.toggle('picked', i === picked);
    cell.classList.toggle('near', picked !== null && PEERS[picked].includes(i));
    cell.classList.toggle('same', same > 0 && d === same);
    cell.classList.toggle('wrong', wrong);
    if (notes.length) {
      const small = document.createElement('span');
      small.className = 'notes';
      small.append(...NINE.map((n) => { const spot = document.createElement('i'); spot.textContent = notes.includes(n) ? n : ''; return spot; }));
      cell.replaceChildren(small);
    } else cell.textContent = d || '';
    cell.tabIndex = i === (picked ?? 0) ? 0 : -1;
    const what = d ? `${d}${game.puzzle[i] ? ', given' : ''}${wrong ? ', incorrect' : ''}` : notes.length ? `notes ${notes.join(' ')}` : 'empty';
    cell.setAttribute('aria-label', `Row ${Math.floor(i / 9) + 1}, column ${(i % 9) + 1}, ${what}`);
  });
  // A digit fades once nine are on the board, right or wrong, so this gives nothing away.
  keys.forEach((key, k) => {
    key.classList.toggle('used', game.grid.filter((d) => d === k + 1).length >= 9);
    key.setAttribute('aria-label', noting ? `Note ${k + 1}` : `${k + 1}`);
  });
  $('digits').classList.toggle('noting', noting);
  $('notes').setAttribute('aria-pressed', noting);
  $('mistakes').setAttribute('aria-checked', game.show);
  $('undo').disabled = over || !past.length;
  $('erase').disabled = over;
  levels.forEach((b) => b.setAttribute('aria-pressed', b.dataset.level === level));
  // Says that a full board isn't solved, never which square is wrong.
  const status = game.grid.every(Boolean) && !over ? 'Not solved yet. Something needs another look.' : '';
  if ($('status').textContent !== status) $('status').textContent = status;
}

function change(i, digit, notes) {
  past.push([i, game.grid[i], game.notes[i]]);
  game.grid[i] = digit;
  game.notes[i] = notes;
  keep();
  draw();
  if (solved()) { ask(true); sounds.win(); } else sounds.tap();
}
const canWrite = () => picked !== null && !game.puzzle[picked] && !solved();
function press(d) {
  if (!canWrite()) return;
  const now = game.grid[picked];
  // Notes stay underneath a digit and come back if it is erased. Pressing a digit again takes it away.
  if (!noting) change(picked, now === d ? 0 : d, game.notes[picked]);
  else if (!now) change(picked, 0, game.notes[picked] ^ (1 << (d - 1)));
}
function erase() {
  if (!canWrite()) return;
  if (game.grid[picked]) change(picked, 0, game.notes[picked]);
  else if (game.notes[picked]) change(picked, 0, 0);
}
function undo() {
  if (!past.length || solved()) return;
  const [i, digit, notes] = past.pop();
  game.grid[i] = digit;
  game.notes[i] = notes;
  picked = i;
  sounds.tap();
  keep();
  draw();
}

// The panel, either for a solved puzzle or to check before throwing one away.
function ask(done) {
  $('title').textContent = done ? 'Solved!' : 'Start a new puzzle?';
  $('result').textContent = done ? `You finished ${LEVELS[level].name === 'Easy' || LEVELS[level].name === 'Expert' ? 'an' : 'a'} ${LEVELS[level].name} puzzle.` : `Your ${LEVELS[level].name} puzzle will be gone for good.`;
  $('stay').textContent = done ? 'Look at the board' : 'Keep this one';
  $('panel').hidden = false;
  $('stay').focus({ preventScroll: true });
}
function open(id, fresh = false) {
  level = id;
  if (fresh || !games[id]) {
    const { puzzle, solution } = makePuzzle(id);
    games[id] = { puzzle, solution, grid: [...puzzle], notes: Array(81).fill(0), show: false };
  }
  game = games[id];
  picked = null;
  noting = false;
  past = [];
  $('panel').hidden = true;
  keep();
  draw();
}

levels.forEach((b) => b.addEventListener('click', () => { sounds.tap(); if (b.dataset.level !== level) open(b.dataset.level); }));
$('notes').addEventListener('click', () => { noting = !noting; sounds.tap(); draw(); });
$('erase').addEventListener('click', erase);
$('undo').addEventListener('click', undo);
$('mistakes').addEventListener('click', () => { game.show = !game.show; sounds.tap(); keep(); draw(); });
$('new').addEventListener('click', () => { sounds.tap(); if (touched() && !solved()) ask(false); else open(level, true); });
$('again').addEventListener('click', () => { sounds.tap(); open(level, true); });
$('stay').addEventListener('click', () => { sounds.tap(); $('panel').hidden = true; });

const ARROWS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
addEventListener('keydown', (e) => {
  if (!$('panel').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
  if (ARROWS[e.key]) {
    const [down, right] = ARROWS[e.key];
    const from = picked ?? 0;
    picked = ((Math.floor(from / 9) + down + 9) % 9) * 9 + ((from % 9) + right + 9) % 9;
    draw();
    cells[picked].focus();
  } else if (/^[1-9]$/.test(e.key)) press(Number(e.key));
  else if (e.key === 'Backspace' || e.key === 'Delete') erase();
  else if (e.key === 'n') $('notes').click();
  else return;
  e.preventDefault();
});

open(level);
if (location.hostname === 'localhost') window.sudoku = { get game() { return game; } }; // for tests
