// Who is playing, and everyone's best scores. Saved only on this device.
import { load, save } from './common.js';

// Fewer is better where low is set. The ids are stored with the scores, so don't rename one.
export const BOARDS = {
  'stack-fast': { game: 'Stack', name: 'Speeds up', unit: ['point', 'points'], before: 'stack-best' },
  'stack-relaxed': { game: 'Stack', name: 'Relaxed', unit: ['point', 'points'], before: 'stack-best-relaxed' },
  'catch-fast': { game: 'Catch', name: 'Fast', unit: ['caught', 'caught'], before: 'catch-best' },
  'match-3': { game: 'Match', name: '6 cards', unit: ['turn', 'turns'], low: true, note: 'Fewest turns wins.', before: 'match-best-3' },
  'match-6': { game: 'Match', name: '12 cards', unit: ['turn', 'turns'], low: true, note: 'Fewest turns wins.', before: 'match-best-6' },
  'match-10': { game: 'Match', name: '20 cards', unit: ['turn', 'turns'], low: true, note: 'Fewest turns wins.', before: 'match-best-10' },
  'eggsweeper-easy': { game: 'Eggsweeper', name: 'Easy', unit: ['second', 'seconds'], low: true, note: 'Fastest time wins.' },
  'eggsweeper-medium': { game: 'Eggsweeper', name: 'Medium', unit: ['second', 'seconds'], low: true, note: 'Fastest time wins.' },
  'eggsweeper-hard': { game: 'Eggsweeper', name: 'Hard', unit: ['second', 'seconds'], low: true, note: 'Fastest time wins.' },
  'bloom-gentle': { game: 'Bloom', name: 'Gentle', unit: ['point', 'points'] },
  'bloom-normal': { game: 'Bloom', name: 'Normal', unit: ['point', 'points'] },
  'bloom-wild': { game: 'Bloom', name: 'Wild', unit: ['point', 'points'] },
};
export const SHOWN = 10;
export const MAX_PLAYERS = 6;
export const tidyName = (v) => String(v ?? '').replace(/[^\p{L}\p{N} '.!-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim();

let players = [];
let current = null;
let scores = {};
let latest = null; // the game just finished, which can still move to another player

const better = (board) => (a, b) => (BOARDS[board].low ? a.s - b.s : b.s - a.s) || a.t - b.t;
export function read() {
  const list = load('players', []);
  players = (Array.isArray(list) ? list : []).map((p) => ({ id: Number(p?.id), name: tidyName(p?.name) })).filter((p) => p.id > 0 && p.name).slice(0, MAX_PLAYERS);
  const known = (id) => players.some((p) => p.id === id);
  current = known(load('player', null)) ? load('player', null) : null;
  const raw = load('scores', null);
  scores = {};
  for (const id of Object.keys(BOARDS)) {
    const old = BOARDS[id].before ? load(BOARDS[id].before, null) : null;
    // Best scores from before there were names join the board without one.
    const rows = raw ? raw[id] : [{ p: null, s: old, t: 0 }];
    scores[id] = (Array.isArray(rows) ? rows : []).filter((r) => Number.isFinite(r?.s) && r.s > 0).map((r) => ({ p: known(r.p) ? r.p : null, s: Math.floor(r.s), t: Number(r.t) || 0 }));
  }
  if (!raw) store();
}
function store() {
  save('players', players);
  save('player', current);
  save('scores', scores);
}
const changed = () => { store(); document.dispatchEvent(new Event('player')); };
// Each player keeps their ten best, so one champion can't push the others out.
function trim(board) {
  const kept = {};
  scores[board] = scores[board].sort(better(board)).filter((r) => (kept[r.p] = (kept[r.p] ?? 0) + 1) <= SHOWN);
}

export const everyone = () => players;
export const nameOf = (id) => players.find((p) => p.id === id)?.name ?? null;
export const playing = () => current;
export const top = (board) => [...scores[board]].sort(better(board)).slice(0, SHOWN);

export function choose(id) {
  current = id;
  if (latest) { latest.row.p = id; }
  changed();
}
export function claim(board, row, id) {
  const mine = scores[board].find((r) => r === row);
  if (mine) { mine.p = id; trim(board); changed(); }
}
export function addPlayer(name) {
  const tidy = tidyName(name);
  if (!tidy) return 'Type a name first.';
  if (players.length >= MAX_PLAYERS) return `There’s room for ${MAX_PLAYERS} players.`;
  if (players.some((p) => p.name.toLowerCase() === tidy.toLowerCase())) return 'That name is taken.';
  const id = Math.max(0, ...players.map((p) => p.id)) + 1;
  players.push({ id, name: tidy });
  store();
  return id;
}
export function rename(id, name) {
  const tidy = tidyName(name);
  if (!tidy) return 'Type a name first.';
  if (players.some((p) => p.id !== id && p.name.toLowerCase() === tidy.toLowerCase())) return 'That name is taken.';
  players.find((p) => p.id === id).name = tidy;
  changed();
  return id;
}
export function removePlayer(id) {
  players = players.filter((p) => p.id !== id);
  for (const board of Object.keys(scores)) scores[board] = scores[board].filter((r) => r.p !== id);
  if (latest?.row.p === id) latest = null;
  if (current === id) current = null;
  changed();
}

// A game calls started() when it begins and finished() when it ends.
export function started() {
  if (latest) trim(latest.board);
  latest = null;
  store();
}
export function finished(board, s) {
  started();
  if (!(s > 0)) return;
  latest = { board, row: { p: current, s, t: Date.now() } };
  scores[board].push(latest.row);
  store();
}
// How the last game did: its place on the board, and that player's best.
export function standing() {
  if (!latest) return null;
  const { board, row } = latest;
  const others = scores[board].filter((r) => r !== row && r.p === row.p).sort(better(board));
  const place = [...scores[board]].sort(better(board)).indexOf(row) + 1;
  const newBest = others.length > 0 && (BOARDS[board].low ? row.s < others[0].s : row.s > others[0].s);
  return { place, newBest, best: others[0]?.s ?? null, row };
}
export function standingText() {
  const now = standing();
  if (!now) return '';
  const best = now.newBest ? 'Your best yet!' : now.best !== null && `Your best: ${now.best.toLocaleString('en-US')}.`;
  return [now.place <= SHOWN && `Number ${now.place} on the leaderboard.`, best].filter(Boolean).join(' ');
}
read();
