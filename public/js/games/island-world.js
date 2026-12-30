// Downtown Petaluma, squeezed into 56 by 49 squares, what stands on it, and finding a way around it.
// Up is northeast, so the river and the tracks run across, and Washington, Western, B and D Streets run up and down.
// The order of the streets, the bend in the river and the corner each real place is near come from
// OpenStreetMap (© OpenStreetMap contributors, openstreetmap.org/copyright). Distances don't.
export const W = 56;
export const H = 49;

// The painting in island-draw.js reads all of these too, so what you see is where you can walk.
// Streets are two squares wide. Across: the top square of each. Up and down: the left square, and where it starts.
export const ACROSS = [2, 9, 25, 34, 40]; // Lakeville, Copeland, Petaluma Boulevard, Kentucky and 4th, Keller and 5th
export const UP = [[8, 2], [23, 25], [33, 21], [47, 2]]; // Washington, Western, B, D
export const RAIL = 4; // the top square of the tracks
export const FOOTBRIDGE = 23; // two squares wide, in line with Western
export const POND = { x: 4, y: 45, rx: 2.9, ry: 2.1 };
export const PLATFORM = [27, 6, 35, 8]; // around the depot: left, top, right, bottom
// The river's edges at any x. It climbs toward D Street, and is wider at the Turning Basin.
const climb = (x) => { const t = Math.max(0, Math.min(1, (x - 25) / 10)); return 4 * t * t * (3 - 2 * t); };
export const riverTop = (x) => 16 - climb(x);
export const riverBottom = (x) => 20 - climb(x) + (x > 36 && x < 46 ? Math.sin(((x - 36) / 10) * Math.PI) : 0);

// Buildings face down, and their door is the square below the middle.
const BUILDINGS = [
  { kind: 'home', x: 27, y: 43, w: 3, h: 2 }, { kind: 'shop', x: 15, y: 37, w: 4, h: 2 },
  { kind: 'depot', x: 28, y: 6, w: 7, h: 2 }, { kind: 'quickly', x: 16, y: 12, w: 4, h: 2 }, { kind: 'phoenix', x: 11, y: 43, w: 5, h: 2 },
  { kind: 'scoops', x: 14, y: 22, w: 4, h: 2 }, { kind: 'cinema', x: 36, y: 22, w: 5, h: 2 }, { kind: 'candy', x: 42, y: 22, w: 4, h: 2 },
  { kind: 'feed', x: 50, y: 19, w: 4, h: 2 }, { kind: 'jokes', x: 26, y: 31, w: 4, h: 2 },
  { kind: 'goblins', x: 11, y: 37, w: 3, h: 2 }, { kind: 'poppys', x: 11, y: 22, w: 3, h: 2 },
  { kind: 'house', who: 'juniper', x: 36, y: 43, w: 3, h: 2 }, { kind: 'house', who: 'zuzu', x: 42, y: 43, w: 3, h: 2 },
  { kind: 'house', who: 'moss', x: 2, y: 22, w: 3, h: 2 }, { kind: 'house', who: 'biscuit', x: 51, y: 43, w: 3, h: 2 },
];
// The grass between Washington and D is mostly lots waiting for a building.
const TREES = [[26, 47, 'apple'], [31, 44, 'pear'], [40, 46, 'apple'], [18, 46, 'apple'], [12, 47], [45, 47, 'pear'], [53, 47], [3, 29, 'apple'],
  [20, 38, 'pear'], [38, 37, 'apple'], [52, 37, 'pear'], [12, 12], [20, 28, 'pear'], [42, 29, 'apple'], [28, 22, 'pear'], [52, 23, 'apple'], [4, 12, 'apple'], [38, 19]];
const REDWOODS = [[2, 32], [5, 31], [51, 29], [53, 32], [51, 32], [21, 7], [39, 7], [52, 7], [3, 38], [39, 32], [44, 38], [27, 12], [13, 32], [21, 44]];
export const LAMPS = [[10, 11], [21, 14], [26, 8], [36, 8], [46, 8], [7, 21], [22, 21], [25, 21], [46, 21], [10, 24], [35, 24], [49, 24],
  [10, 33], [22, 33], [25, 33], [35, 33], [46, 33], [10, 42], [22, 42], [32, 42], [46, 42]];
export const BOATS = [[38.5, 13.6], [43, 14.6]];

const inside = (x, y, x1, y1, x2, y2) => x >= x1 && x <= x2 && y >= y1 && y <= y2;
const SIDEWALKS = [...ACROSS.slice(1).flatMap((y) => [y - 1, y + 2]), 14, 21, 24, 30, 45]; // the last are along doors
// The first line that fits a square says what is there.
function kindAt(x, y) {
  if (y < 2) return 'hill';
  if (y === RAIL || y === RAIL + 1) return 'rail';
  const street = UP.some(([left, from]) => (x === left || x === left + 1) && y >= from);
  const foot = x === FOOTBRIDGE || x === FOOTBRIDGE + 1;
  const top = riverTop(x + 0.5), bottom = riverBottom(x + 0.5);
  if (y + 0.5 > top && y + 0.5 < bottom) return street || foot ? 'bridge' : 'river';
  if (((x + 0.5 - POND.x) / POND.rx) ** 2 + ((y + 0.5 - POND.y) / POND.ry) ** 2 < 1) return 'pond';
  if (street || ACROSS.some((row) => y === row || y === row + 1)) return 'road';
  if (foot && y >= 11 && y <= 24) return 'walk'; // the way to the footbridge
  if (y > 6 && UP.some(([left, from]) => (x === left - 1 || x === left + 2) && y >= from)) return 'walk';
  if (y + 0.5 > top - 1 && y + 0.5 < bottom + 1) return 'sand';
  if (SIDEWALKS.includes(y) || inside(x, y, ...PLATFORM)) return 'walk';
  return 'grass';
}

export function makeWorld() {
  const kind = Array.from({ length: W * H }, (_, i) => kindAt(i % W, Math.floor(i / W)));
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 'hill' : kind[y * W + x]);
  const buildings = BUILDINGS.map((b) => ({ ...b }));
  const trees = [...TREES.map(([x, y, fruit]) => ({ x, y, fruit })), ...REDWOODS.map(([x, y]) => ({ x, y, redwood: true }))]
    .filter((t) => at(t.x, t.y) === 'grass');
  const solid = new Set(trees.map((t) => t.y * W + t.x));
  for (const b of buildings) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) solid.add(y * W + x);
  const water = (x, y) => at(x, y) === 'river' || at(x, y) === 'pond';
  // The outermost squares stay empty, so nothing is ever half off the screen.
  const walkable = (x, y) => x > 0 && x < W - 1 && y > RAIL && y < H - 1 && !water(x, y) && !['hill', 'rail'].includes(at(x, y)) && !solid.has(y * W + x);
  const door = (b) => [b.x + Math.floor(b.w / 2), b.y + b.h];
  const doors = new Set(buildings.map((b) => { const [x, y] = door(b); return y * W + x; }));

  // Walks outward from a square and returns the way to the best one: the
  // lowest score wins, and the nearest of equals.
  function route(fromX, fromY, score) {
    const start = Math.floor(fromY) * W + Math.floor(fromX);
    const from = new Map([[start, -1]]);
    const queue = [start];
    let best = start;
    let low = Infinity;
    for (let i = 0; i < queue.length; i++) {
      const c = queue[i];
      const x = c % W, y = Math.floor(c / W);
      const s = score(x, y);
      if (s < low - 1e-9) { low = s; best = c; if (s <= 0) break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const n = (y + dy) * W + x + dx;
        if (from.has(n) || !walkable(x + dx, y + dy)) continue;
        if (dx && dy && (!walkable(x + dx, y) || !walkable(x, y + dy))) continue;
        from.set(n, c);
        queue.push(n);
      }
    }
    const path = [];
    for (let c = best; c !== start; c = from.get(c)) path.unshift([(c % W) + 0.5, Math.floor(c / W) + 0.5]);
    return { path, score: low };
  }

  const home = buildings[0];
  const [hx, hy] = door(home);
  const land = []; // every square you can walk to
  route(hx + 0.5, hy + 0.5, (x, y) => { land.push([x, y]); return 1; });
  const open = land.filter(([x, y]) => !doors.has(y * W + x));
  const fishing = []; // water close enough to cast into
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!water(x, y) || x < 1 || x > W - 2 || BOATS.some(([a, b]) => Math.hypot(a - x - 0.5, b - y - 0.5) < 1.6)) continue;
      const near = Math.min(...land.map(([a, b]) => Math.hypot(a - x, b - y)));
      if (near >= 1.4 && near <= 2.4) fishing.push([x, y, at(x, y)]);
    }
  }
  return { at, buildings, trees, door, route, walkable, land, fishing, start: [hx + 0.5, hy + 0.5],
    sand: open.filter(([x, y]) => at(x, y) === 'sand'), grass: open.filter(([x, y]) => at(x, y) === 'grass') };
}
