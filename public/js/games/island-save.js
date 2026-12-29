import { FLOORS, FURNITURE, GOALS, ITEMS, NEIGHBORS, SHIRTS, SPECIES, WALLS } from './island-data.js';
import { load, save } from '../common.js';
import { H, W } from './island-world.js';

export const ROOM_W = 9;
export const ROOM_H = 6;

const text = (v, fallback) => String(v ?? '').replace(/[^\p{L}\p{N} '.!-]/gu, '').trim().slice(0, 14) || fallback;
const whole = (v, max = 9999999) => (Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0);
const pick = (v, list) => (list.includes(v) ? v : list[0]);
const counts = (from, known) => Object.fromEntries(Object.keys(known).map((id) => [id, whole(from?.[id], 99999)]).filter(([, n]) => n));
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
  return {
    v: 1,
    island: text(r.island, 'Clover'),
    name: text(r.name, 'Friend'),
    look: { species: pick(r.look?.species, SPECIES), shirt: pick(r.look?.shirt, SHIRTS) },
    coins: whole(r.coins),
    bag: counts(r.bag, ITEMS),
    book: counts(r.book, ITEMS),
    own,
    room: { wall: pick(r.room?.wall, Object.keys(WALLS)), floor: pick(r.room?.floor, Object.keys(FLOORS)), items },
    walls: Object.keys(WALLS).filter((id, i) => !i || list(r.walls).includes(id)),
    floors: Object.keys(FLOORS).filter((id, i) => !i || list(r.floors).includes(id)),
    friends: Object.fromEntries(Object.keys(NEIGHBORS).map((id) => {
      const f = r.friends?.[id] ?? {};
      return [id, { hearts: whole(f.hearts, 5), ask: Object.hasOwn(ITEMS, f.ask ?? '') ? f.ask : null, done: Boolean(f.done), gift: Boolean(f.gift) }];
    })),
    goals: GOALS.map(([id]) => id).filter((id) => list(r.goals).includes(id)),
    day: typeof r.day === 'string' ? r.day.slice(0, 10) : '',
    ground: list(r.ground).filter((g) => g && Object.hasOwn(ITEMS, g.i)).slice(0, 80).map((g) => ({ i: g.i, x: whole(g.x, W - 1), y: whole(g.y, H - 1) })),
    fruit: list(r.fruit).slice(0, 60).map((n) => whole(n, 3)),
    stock: list(r.stock).filter((id) => Object.hasOwn(FURNITURE, id) && !FURNITURE[id].gift).slice(0, 5),
    paint: list(r.paint).filter((p) => typeof p === 'string' && (Object.hasOwn(WALLS, p) || Object.hasOwn(FLOORS, p))).slice(0, 2),
    x: Number.isFinite(r.x) ? r.x : -1,
    y: Number.isFinite(r.y) ? r.y : -1,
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
