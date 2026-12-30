import { BIRDS, FLOORS, FURNITURE, GOALS, ITEMS, NEIGHBORS, PRANKS, RENAMED, SHIRTS, SPECIES, STOPS, TEAS, TOPPINGS, WALLS } from './island-data.js';
import { DICE } from './island-quests.js';
import { load, save } from '../common.js';
import { H, W } from './island-world.js';

export const ROOM_W = 9;
export const ROOM_H = 6;

const text = (v, fallback) => String(v ?? '').replace(/[^\p{L}\p{N} '.!-]/gu, '').trim().slice(0, 14) || fallback;
const whole = (v, max = 9999999) => (Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0);
const pick = (v, list) => (list.includes(v) ? v : list[0]);
const counts = (from, known) => Object.fromEntries(Object.keys(known).map((id) => [id, whole(from?.[id], 99999)]).filter(([, n]) => n));
// A find by the name it has now, or null if there is no such thing.
const known = (id) => { const now = Object.hasOwn(RENAMED, id ?? '') ? RENAMED[id] : id; return typeof now === 'string' && Object.hasOwn(ITEMS, now) ? now : null; };
const finds = (from) => {
  const now = { ...from };
  for (const [old, id] of Object.entries(RENAMED)) if (now[old]) now[id] = whole(now[id]) + whole(now[old]);
  return counts(now, ITEMS);
};
const list = (v) => (Array.isArray(v) ? v : []);

// Builds a save from anything: a new game, an older version or a pasted
// code. Only known things with sensible values get through.
export function clean(raw = {}) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const own = counts(r.own, FURNITURE);
  const placed = {};
  const items = list(r.room?.items).filter((i) => {
    if (!i || !Object.hasOwn(FURNITURE, i.f)) return false;
    placed[i.f] = (placed[i.f] ?? 0) + 1;
    return placed[i.f] <= (own[i.f] ?? 0);
  }).map((i) => {
    const f = FURNITURE[i.f];
    return { f: i.f, x: whole(i.x, ROOM_W - f.w), y: f.wall ? 0 : whole(i.y, ROOM_H - f.h), flip: Boolean(i.flip) };
  });
  // Version 1 was an island. The land has moved since, so start that day over.
  const moved = r.v !== 2;
  return {
    v: 2,
    island: text(r.island, 'Clover'),
    name: text(r.name, 'Friend'),
    look: { species: pick(r.look?.species, SPECIES), shirt: pick(r.look?.shirt, SHIRTS) },
    coins: whole(r.coins),
    bag: finds(r.bag),
    book: finds(r.book),
    own,
    room: { wall: pick(r.room?.wall, Object.keys(WALLS)), floor: pick(r.room?.floor, Object.keys(FLOORS)), items },
    walls: Object.keys(WALLS).filter((id, i) => !i || list(r.walls).includes(id)),
    floors: Object.keys(FLOORS).filter((id, i) => !i || list(r.floors).includes(id)),
    friends: Object.fromEntries(Object.keys(NEIGHBORS).map((id) => {
      const f = r.friends?.[id] ?? {};
      return [id, { hearts: whole(f.hearts, 5), ask: known(f.ask), done: Boolean(f.done), gift: Boolean(f.gift) }];
    })),
    goals: GOALS.map(([id]) => id).filter((id) => list(r.goals).includes(id)),
    day: !moved && typeof r.day === 'string' ? r.day.slice(0, 10) : '',
    ground: list(moved ? [] : r.ground).filter((g) => g && known(g.i)).slice(0, 80).map((g) => ({ i: known(g.i), x: whole(g.x, W - 1), y: whole(g.y, H - 1) })),
    fruit: list(r.fruit).slice(0, 60).map((n) => whole(n, 3)),
    stock: list(r.stock).filter((id) => Object.hasOwn(FURNITURE, id) && !FURNITURE[id].gift).slice(0, 5),
    paint: list(r.paint).filter((p) => typeof p === 'string' && (Object.hasOwn(WALLS, p) || Object.hasOwn(FLOORS, p))).slice(0, 2),
    drinks: [...new Set(list(r.drinks))].filter((d) => { const [tea, top, more] = String(d).split('-'); return Object.hasOwn(TEAS, tea) && Object.hasOwn(TOPPINGS, top ?? '') && more === undefined; }),
    trips: Object.keys(STOPS).filter((id) => list(r.trips).includes(id)),
    rode: typeof r.rode === 'string' ? r.rode.slice(0, 10) : '', // the days of the last train ride and paid show
    played: typeof r.played === 'string' ? r.played.slice(0, 10) : '',
    best: whole(r.best, 100),
    skated: typeof r.skated === 'string' ? r.skated.slice(0, 10) : '', // the day of the last paid skate session
    skateBest: whole(r.skateBest, 9999),
    // The days of the last paid cone, shift at the cinemas and round of candy, and the best of each.
    scooped: typeof r.scooped === 'string' ? r.scooped.slice(0, 10) : '',
    scoopBest: whole(r.scoopBest, 99),
    popped: typeof r.popped === 'string' ? r.popped.slice(0, 10) : '',
    popBest: whole(r.popBest, 99),
    weighed: typeof r.weighed === 'string' ? r.weighed.slice(0, 10) : '',
    seed: whole(r.seed, 99), // visits left in the birdseed
    birds: counts(r.birds, BIRDS),
    pranks: counts(r.pranks, PRANKS), // bought and not used yet
    laughs: [...new Set(list(r.laughs))].filter((l) => { const [who, joke, more] = String(l).split('-'); return Object.hasOwn(NEIGHBORS, who) && Object.hasOwn(PRANKS, joke ?? '') && more === undefined; }),
    // The days of the last paid adventure at Goblin Bros and race at Poppy's, the best of each, and the dice won. The first die is everyone's.
    quested: typeof r.quested === 'string' ? r.quested.slice(0, 10) : '',
    questBest: whole(r.questBest, 6),
    dice: Object.keys(DICE).filter((id, i) => !i || list(r.dice).includes(id)),
    die: pick(r.die, Object.keys(DICE).filter((id, i) => !i || list(r.dice).includes(id))),
    raced: typeof r.raced === 'string' ? r.raced.slice(0, 10) : '',
    raceBest: whole(r.raceBest, 9),
    x: !moved && Number.isFinite(r.x) ? r.x : -1,
    y: !moved && Number.isFinite(r.y) ? r.y : -1,
  };
}

const key = (slot) => `island-${slot}`;
export const readSlot = (slot) => { const raw = load(key(slot), null); return raw ? clean(raw) : null; };
export const writeSlot = (slot, state) => save(key(slot), state);

// A backup code is the save as text, with a checksum to catch a bad copy.
const sum = (s) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
export function toCode(state) {
  const body = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(state))));
  return `ISLAND.${sum(body)}.${body}`;
}
export function fromCode(code) {
  const [tag, check, body] = String(code).replace(/\s+/g, '').split('.');
  if (tag !== 'ISLAND' || !body || sum(body) !== check) return null;
  try {
    return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body), (c) => c.charCodeAt(0)))));
  } catch { return null; }
}
