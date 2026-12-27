// The island's shape, what stands on it, and finding a way around it.
export const W = 40;
export const H = 28;

const BUILDINGS = [
  { kind: 'home', x: 18, y: 8, w: 3, h: 2 }, { kind: 'shop', x: 23, y: 11, w: 4, h: 2 },
  { kind: 'house', who: 'juniper', x: 11, y: 8, w: 3, h: 2 }, { kind: 'house', who: 'biscuit', x: 9, y: 15, w: 3, h: 2 },
  { kind: 'house', who: 'moss', x: 29, y: 9, w: 3, h: 2 }, { kind: 'house', who: 'zuzu', x: 18, y: 19, w: 3, h: 2 },
];
const TREES = [[15, 6, 'apple'], [24, 6], [27, 7, 'pear'], [8, 11, 'apple'], [15, 11], [6, 14], [14, 15, 'pear'], [21, 15, 'apple'], [13, 19],
  [16, 21], [24, 21], [23, 18, 'pear'], [32, 13], [33, 16, 'apple'], [30, 20], [27, 21]];
const PINES = [[13, 5], [21, 5], [30, 7], [34, 12], [7, 18], [10, 20], [32, 19], [25, 22]];

// The second player's island is the mirror image of the first.
export function makeWorld(flip) {
  const fx = (x) => (flip ? W - 1 - x : x);
  const kind = []; // 'sea', 'sand', 'grass' or 'pond', by square
  for (let y = 0; y < H; y++) {
    for (let i = 0; i < W; i++) {
      const x = fx(i);
      const d = ((x - 20) / 17) ** 2 + ((y - 13.5) / 11.5) ** 2 + 0.06 * Math.sin(x * 0.9) + 0.05 * Math.cos(y * 1.1 + x * 0.3);
      const pond = ((x - 28) / 3.3) ** 2 + ((y - 16.5) / 2.1) ** 2 < 1;
      kind.push(d >= 1 ? 'sea' : pond ? 'pond' : d > 0.7 ? 'sand' : 'grass');
    }
  }
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 'sea' : kind[y * W + x]);
  const buildings = BUILDINGS.map((b) => ({ ...b, x: flip ? W - b.x - b.w : b.x }));
  const trees = [...TREES.map(([x, y, fruit]) => ({ x: fx(x), y, fruit })), ...PINES.map(([x, y]) => ({ x: fx(x), y, pine: true }))]
    .filter((t) => at(t.x, t.y) === 'grass');
  const solid = new Set(trees.map((t) => t.y * W + t.x));
  for (const b of buildings) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) solid.add(y * W + x);
  const water = (x, y) => at(x, y) === 'sea' || at(x, y) === 'pond';
  const walkable = (x, y) => !water(x, y) && !solid.has(y * W + x);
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
      if (!water(x, y)) continue;
      const near = Math.min(...land.map(([a, b]) => Math.hypot(a - x, b - y)));
      if (near >= 1.4 && near <= 2.4) fishing.push([x, y, at(x, y)]);
    }
  }
  return { at, buildings, trees, door, route, walkable, land, fishing, start: [hx + 0.5, hy + 0.5],
    sand: open.filter(([x, y]) => at(x, y) === 'sand'), grass: open.filter(([x, y]) => at(x, y) === 'grass') };
}
