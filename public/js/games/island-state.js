// What is going on in the game right now, in one place that every Island file reads and changes.
import { writeSlot } from './island-save.js';

export const game = {
  slot: 0,
  save: null, // the save
  world: null,
  ground: null, // the painted map
  season: 'spring',
  night: false,
  scene: 'title', // 'title', 'island' (outdoors) or 'room'
  me: null,
  neighbors: [],
  fish: [],
  bugs: [],
  birds: [], // in your yard, eating the seed
  nextBird: 3, // seconds until another comes, while you're home
  drops: [], // coins and fruit on their way out of a tree
  casting: null,
  netting: null,
  marker: null,
  train: null, // the train while it is in town
  nextTrain: 20, // seconds until it comes
  trip: null, // what to do when the train brings you back
  away: false, // on the train
  rainy: false,
  time: 0,
  width: 0,
  height: 0,
  unit: 70, // pixels per square
  cam: { x: 0, y: 0 },
  last: 0, // when the last frame was; 0 means don't count the time since
};

export const $ = (id) => document.getElementById(id);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const rand = (a, b) => a + Math.random() * (b - a);
export const any = (list) => list[Math.floor(Math.random() * list.length)];
export const some = (list, n) => { const from = [...list]; const out = []; while (out.length < n && from.length) out.push(from.splice(Math.floor(Math.random() * from.length), 1)[0]); return out; };

// On this Mac only, ?hour=20&month=7 tries out another time of day or year, and ?skate makes every night a skate night.
export const pretend = new URLSearchParams(location.hostname === 'localhost' ? location.search : '');
export function clock() {
  const d = new Date();
  if (pretend.has('month')) d.setMonth(pretend.get('month') - 1, 15);
  if (pretend.has('hour')) d.setHours(pretend.get('hour'));
  return d;
}

let saveTimer;
export function saveNow() { clearTimeout(saveTimer); if (game.save && game.slot) { game.save.x = game.me.x; game.save.y = game.me.y; writeSlot(game.slot, game.save); } }
export function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400); }
addEventListener('pagehide', saveNow);
