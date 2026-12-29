// Downtown Petaluma, squeezed into 40 by 28 squares, what stands on it, and finding a way around it.
// Up is northeast, so the river and the tracks run across, and Washington and D Streets run up and down.
export const W = 40;
export const H = 28;

// Buildings face down, and their door is the square below the middle.
const BUILDINGS = [
  { kind: 'home', x: 21, y: 17, w: 3, h: 2 }, { kind: 'shop', x: 15, y: 17, w: 4, h: 2 },
  { kind: 'depot', x: 14, y: 4, w: 7, h: 2 }, { kind: 'quickly', x: 10, y: 17, w: 4, h: 2 }, { kind: 'phoenix', x: 10, y: 23, w: 5, h: 2 },
  { kind: 'house', who: 'juniper', x: 2, y: 4, w: 3, h: 2 }, { kind: 'house', who: 'zuzu', x: 26, y: 4, w: 3, h: 2 },
  { kind: 'house', who: 'moss', x: 26, y: 17, w: 3, h: 2 }, { kind: 'house', who: 'biscuit', x: 35, y: 17, w: 3, h: 2 },
];
const TREES = [[10, 5, 'apple'], [23, 5, 'pear'], [37, 5, 'apple'], [2, 16, 'apple'], [4, 18], [2, 24, 'pear'], [4, 26], [19, 24, 'apple'],
  [22, 26, 'pear'], [30, 25, 'apple'], [36, 24, 'pear'], [30, 17], [1, 18, 'pear']];
const REDWOODS = [[12, 4], [31, 4], [6, 5], [4, 23], [22, 23], [38, 25], [29, 23], [35, 26]];
export const LAMPS = [[9, 9], [16, 9], [24, 9], [31, 9], [9, 22], [16, 22], [24, 22], [31, 22], [19, 16], [25, 16]];
export const BOATS = [[20.5, 12.6], [24.5, 13.2]];

// The first line that fits a square says what is there.
const inside = (x, y, x1, y1, x2, y2) => x >= x1 && x <= x2 && y >= y1 && y <= y2;
function kindAt(x, y) {
  if (y < 2) return 'hill';
  if (y < 4) return 'rail';
  const river = y >= 10 && y <= (x >= 17 && x <= 26 ? 14 : 13); // wider at the Turning Basin
  if (river) return [7, 8, 13, 32, 33].includes(x) ? 'bridge' : 'river';
  if (((x - 26) / 3.1) ** 2 + ((y - 24.5) / 2.1) ** 2 < 1) return 'pond'; // in the park
  if (y === 7 || y === 8 || y === 20 || y === 21 || [7, 8, 32, 33].includes(x)) return 'road';
  if (y === 6 || y === 19 || y === 22 || [6, 9, 31, 34].includes(x) || inside(x, y, 13, 4, 21, 6) || inside(x, y, 9, 23, 16, 26) || inside(x, y, 10, 15, 24, 18)) {
    if (!(y <= 5 && !inside(x, y, 13, 4, 21, 6))) return y === (x >= 17 && x <= 26 ? 15 : 14) ? 'sand' : 'walk';
  }
  return y === 9 || y === 14 || (y === 15 && x >= 17 && x <= 26) ? 'sand' : 'grass';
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
  const walkable = (x, y) => x > 0 && x < W - 1 && y < H - 1 && !water(x, y) && !['hill', 'rail'].includes(at(x, y)) && !solid.has(y * W + x);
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
