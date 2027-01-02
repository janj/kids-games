// Bloom's rules, with no page code: the meadow, the walkers, claiming land, and how rivals think.
export const SIZE = 56; // squares along each side of the meadow
export const DAY = 120; // seconds until sunset
export const BULB_POINTS = 25; // a square of flowers is worth 1
export const NAP = 2; // seconds asleep after being sent home
const START = 2; // the first garden reaches this far each way, so 5 by 5

// How fast everyone walks (squares a second), and how rivals differ from what their garden says.
export const LEVELS = {
  gentle: { name: 'Gentle', speed: 5.5, pace: 0.8, loop: -2, sight: -3, hunt: 0.15 },
  normal: { name: 'Normal', speed: 6.5, pace: 1, loop: 0, sight: 0, hunt: 0.4 },
  wild: { name: 'Wild', speed: 8, pace: 1.04, loop: 3, sight: 4, hunt: 0.7 },
};

// Seed pods: whoever walks into one gets one of these, for this many seconds.
export const TREATS = { dash: 6, rain: 0, sleepy: 5, safe: 10 };
export const DASH = 1.5; // how much faster a dash is
export const SLEEPY = 0.4; // and how slow the others get
export const PODS = 3; // at most this many at once
const POD_GAP = [8, 15]; // seconds between new ones
// Once each a day, in any order, around these seconds into it.
export const SURPRISES = ['rabbit', 'bulbs', 'gust'];
const TIMES = [25, 52, 78];
export const GUST = 7; // seconds the wind blows
export const HURRY = 1.25; // how much faster everyone is in the wind, and in the last light
export const LAST_LIGHT = 20; // seconds before sunset
export const RABBIT = { stays: 14, speed: 5.5, points: 20 };

// ponds: [x, y, radius]. hedges: [x, y, wide, high]. Nobody walks on either, and neither can be claimed.
// loop is how far rivals dare to go, sight how far they notice someone's seeds, and pace how quick they are next to you.
export const GARDENS = {
  meadow: { name: 'Meadow', rivals: ['mole', 'toad'], pace: 0.8, loop: 6, sight: 5, bulbs: 8, ponds: [[28, 28, 3.5]], hedges: [] },
  ponds: { name: 'Ponds', rivals: ['mole', 'toad', 'magpie'], pace: 0.88, loop: 8, sight: 7, bulbs: 10,
    ponds: [[28, 27, 6], [12, 26, 3.5], [44, 30, 3.5], [27, 9, 3], [30, 47, 3]], hedges: [] },
  surprise: { name: 'Surprise', rivals: ['mole', 'toad', 'magpie'], pace: 0.9, loop: 8, sight: 7, bulbs: 11, ponds: [], hedges: [], made: true },
  hedges: { name: 'Hedges', rivals: ['mole', 'toad', 'magpie'], pace: 0.96, loop: 9, sight: 9, bulbs: 12, ponds: [[28, 28, 2.5]],
    hedges: [[20, 4, 2, 13], [34, 39, 2, 13], [4, 27, 13, 2], [39, 27, 13, 2], [20, 20, 6, 2], [30, 34, 6, 2], [20, 34, 2, 6], [34, 16, 2, 6]] },
};
const CORNERS = [[10, 45], [45, 10], [10, 10], [45, 45]];
const WAYS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const at = (x, y) => Math.floor(y) * SIZE + Math.floor(x);
export const spot = (i) => [i % SIZE, Math.floor(i / SIZE)];
const inside = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;

// Pours water in from every edge. Squares where wall(i) is true stop it. Returns which squares got wet.
export function flood(wide, high, wall) {
  const wet = new Uint8Array(wide * high);
  const queue = [];
  const pour = (x, y) => { const i = y * wide + x; if (x >= 0 && y >= 0 && x < wide && y < high && !wet[i] && !wall(i)) { wet[i] = 1; queue.push(i); } };
  for (let x = 0; x < wide; x++) { pour(x, 0); pour(x, high - 1); }
  for (let y = 0; y < high; y++) { pour(0, y); pour(wide - 1, y); }
  while (queue.length) { const i = queue.pop(); for (const [dx, dy] of WAYS) pour((i % wide) + dx, Math.floor(i / wide) + dy); }
  return wet;
}

// Ponds and hedges in new places every time, away from where everyone starts.
function scatter(random) {
  const pick = (from, to) => from + Math.floor(random() * (to - from + 1));
  const clear = (x, y, reach) => CORNERS.every(([a, b]) => Math.hypot(a - x, b - y) > reach + 6);
  const ponds = [], hedges = [];
  for (let n = pick(3, 6); n > 0; n--) { const x = pick(4, SIZE - 5), y = pick(4, SIZE - 5), r = pick(2, 5); if (clear(x, y, r)) ponds.push([x, y, r]); }
  for (let n = pick(3, 7); n > 0; n--) {
    const long = pick(6, 13), [w, h] = random() < 0.5 ? [long, 2] : [2, long], x = pick(2, SIZE - 2 - w), y = pick(2, SIZE - 2 - h);
    if (clear(x + w / 2, y + h / 2, long / 2)) hedges.push([x, y, w, h]);
  }
  return { ponds, hedges };
}

export class Game {
  constructor(garden = 'meadow', level = 'normal', random = Math.random) {
    this.level = LEVELS[level];
    const { pace, loop, sight } = GARDENS[garden];
    this.rules = { ...GARDENS[garden], pace: pace * this.level.pace, loop: loop + this.level.loop, sight: sight + this.level.sight };
    this.random = random;
    this.left = DAY;
    this.over = false;
    this.events = []; // what just happened, for the page to show. The page empties it.
    this.ground = new Uint8Array(SIZE * SIZE); // 0 grass, 1 pond, 2 hedge
    this.owner = new Uint8Array(SIZE * SIZE); // whose flowers, or 0
    this.seeds = new Uint8Array(SIZE * SIZE); // whose trail, or 0
    // A made-up garden could wall off a corner. If so, make another.
    do {
      if (this.rules.made) Object.assign(this.rules, scatter(random));
      this.landscape();
    } while (this.rules.made && !this.joined());
    this.walkers = ['hedgehog', ...this.rules.rivals].map((kind, n) => {
      const [x, y] = CORNERS[n];
      const w = { id: n + 1, kind, x: x + 0.5, y: y + 0.5, dx: 0, dy: 0, pace: this.level.speed * (n ? this.rules.pace : 1), home: at(x, y), cell: at(x, y), trail: [], path: [], nap: 0, look: 0, land: 0, bulbs: 0, rabbits: 0, dash: 0, sleepy: 0, safe: 0 };
      this.plant(w, x, y, START);
      return w;
    });
    this.me = this.walkers[0];
    this.bulbs = new Set();
    this.hideBulbs(this.rules.bulbs);
    this.pods = new Set();
    this.nextPod = 6;
    this.rabbit = null;
    this.gust = 0;
    this.lateSaid = false;
    const order = SURPRISES.map((kind) => [this.random(), kind]).sort((a, b) => a[0] - b[0]);
    this.plans = order.map(([, kind], n) => ({ kind, at: TIMES[n] + this.random() * 16 - 8 }));
    this.count();
  }
  landscape() {
    for (let i = 0; i < this.ground.length; i++) {
      const [x, y] = spot(i);
      this.ground[i] = this.rules.hedges.some(([hx, hy, w, h]) => x >= hx && x < hx + w && y >= hy && y < hy + h) ? 2
        : this.rules.ponds.some(([px, py, r]) => Math.hypot(x - px, y - py) <= r) ? 1 : 0;
    }
  }
  // Can every square of grass be walked to?
  joined() {
    const seen = new Set([at(...CORNERS[0])]);
    for (const i of seen) { const [x, y] = spot(i); for (const [dx, dy] of WAYS) if (this.open(x + dx, y + dy)) seen.add(at(x + dx, y + dy)); }
    return seen.size === this.ground.reduce((n, g) => n + !g, 0);
  }
  // Some square of grass, without flowers if there are any.
  somewhere(free = true) {
    for (let n = 0; ; n++) { const i = Math.floor(this.random() * this.owner.length); if (!this.ground[i] && (n > 500 || !free || !this.owner[i])) return i; }
  }
  hideBulbs(many) { for (let n = 0; n < many; n++) this.bulbs.add(this.somewhere()); }
  score(w) { return w.land + w.bulbs * BULB_POINTS + w.rabbits * RABBIT.points; }
  open(x, y) { return inside(x, y) && !this.ground[at(x, y)]; }
  plant(w, x, y, reach) {
    for (let j = y - reach; j <= y + reach; j++) for (let i = x - reach; i <= x + reach; i++) if (this.open(i, j)) this.owner[at(i, j)] = w.id;
  }
  count() {
    for (const w of this.walkers) w.land = 0;
    for (const o of this.owner) if (o) this.walkers[o - 1].land++;
  }
  // The player's direction, any length. Nothing moves until the first one.
  steer(dx, dy) {
    const far = Math.hypot(dx, dy);
    if (far) { this.me.dx = dx / far; this.me.dy = dy / far; }
  }

  step(dt) {
    if (this.over) return;
    this.left = Math.max(0, this.left - dt);
    this.surprise(dt);
    const hurry = this.gust > 0 || this.left <= LAST_LIGHT ? HURRY : 1;
    for (const w of this.walkers) {
      if (w.nap > 0) { w.nap = Math.max(0, w.nap - dt); continue; }
      for (const t of ['dash', 'sleepy', 'safe']) w[t] = Math.max(0, w[t] - dt);
      let far = w.pace * hurry * (w.dash ? DASH : 1) * (w.sleepy ? SLEEPY : 1) * dt;
      if (w !== this.me) {
        this.think(w, dt);
        if (!w.path.length) continue;
        const [x, y] = spot(w.path[0]);
        const dx = x + 0.5 - w.x, dy = y + 0.5 - w.y, left = Math.hypot(dx, dy);
        if (left <= far) { w.path.shift(); far = left; }
        if (left) { w.dx = dx / left; w.dy = dy / left; }
      }
      // One direction at a time, so walkers slide along hedges and a trail never has a diagonal gap.
      if (this.open(w.x + w.dx * far, w.y)) { w.x += w.dx * far; this.enter(w); }
      if (!w.nap && this.open(w.x, w.y + w.dy * far)) { w.y += w.dy * far; this.enter(w); }
    }
    if (!this.left) this.over = true;
  }

  surprise(dt) {
    this.gust = Math.max(0, this.gust - dt);
    while (this.plans.length && DAY - this.left >= this.plans[0].at) this.happen(this.plans.shift().kind);
    if (!this.lateSaid && this.left <= LAST_LIGHT) { this.lateSaid = true; this.events.push({ type: 'surprise', kind: 'late' }); }
    if ((this.nextPod -= dt) <= 0) {
      this.nextPod = POD_GAP[0] + this.random() * (POD_GAP[1] - POD_GAP[0]);
      if (this.pods.size < PODS) this.pods.add(this.somewhere(false));
    }
    for (const i of this.pods) {
      const [x, y] = spot(i), w = this.walkers.find((v) => !v.nap && Math.hypot(v.x - x - 0.5, v.y - y - 0.5) < 1.2);
      if (w) { this.pods.delete(i); this.treat(w, Object.keys(TREATS)[Math.floor(this.random() * 4)]); }
    }
    if (this.rabbit) this.hop(dt);
  }
  happen(kind) {
    if (kind === 'gust') this.gust = GUST;
    if (kind === 'bulbs') this.hideBulbs(6);
    if (kind === 'rabbit') { const cell = this.somewhere(); const [x, y] = spot(cell); this.rabbit = { x: x + 0.5, y: y + 0.5, cell, left: RABBIT.stays, path: [] }; }
    this.events.push({ type: 'surprise', kind });
  }
  treat(w, kind) {
    if (kind === 'sleepy') { for (const v of this.walkers) if (v !== w) v.sleepy = TREATS.sleepy; } else if (kind === 'rain') this.rain(w); else w[kind] = TREATS[kind];
    this.events.push({ type: 'treat', w, kind });
  }
  // The garden grows two squares wider, over bare grass only.
  rain(w) {
    const cells = [];
    for (let ring = 0; ring < 2; ring++) {
      const edge = new Set();
      this.owner.forEach((o, i) => { if (o === w.id) { const [x, y] = spot(i); for (const [dx, dy] of WAYS) { const j = at(x + dx, y + dy); if (this.open(x + dx, y + dy) && !this.owner[j] && !this.seeds[j]) edge.add(j); } } });
      for (const j of edge) { this.owner[j] = w.id; cells.push(j); }
    }
    this.gained(w, cells, w.cell);
  }
  // The rabbit runs from garden to garden and eats what it lands on, but never a whole garden. The first to reach it chases it off.
  hop(dt) {
    const r = this.rabbit;
    r.left -= dt;
    const w = this.walkers.find((v) => !v.nap && Math.hypot(v.x - r.x, v.y - r.y) < 1.5);
    if (w || r.left <= 0) { this.rabbit = null; if (w) w.rabbits++; this.events.push({ type: 'rabbit', w, x: r.x, y: r.y }); return; }
    if (!r.path.length) { const to = this.somewhere(false); r.path = this.way(r.cell, (i) => i === to || (this.owner[i] && this.random() < 0.03)) ?? []; }
    if (!r.path.length) return;
    const [x, y] = spot(r.path[0]), dx = x + 0.5 - r.x, dy = y + 0.5 - r.y, left = Math.hypot(dx, dy), far = Math.min(left, RABBIT.speed * dt);
    if (left) { r.x += (dx / left) * far; r.y += (dy / left) * far; r.dx = dx; }
    if (far < left) return;
    r.cell = r.path.shift();
    const whose = this.owner[r.cell] && this.walkers[this.owner[r.cell] - 1];
    if (whose && whose.land > 9) { this.owner[r.cell] = 0; whose.land--; this.events.push({ type: 'eaten', i: r.cell }); }
  }
  enter(w) {
    const i = at(w.x, w.y);
    if (i === w.cell) return;
    w.cell = i;
    const whose = this.seeds[i];
    if (whose && whose !== w.id && !this.walkers[whose - 1].safe) this.sendHome(this.walkers[whose - 1], w);
    if (this.owner[i] === w.id) { if (w.trail.length) this.claim(w); } else if (!this.seeds[i]) { this.seeds[i] = w.id; w.trail.push(i); }
  }
  // Back in the garden: the trail and everything it goes around turns into flowers.
  claim(w) {
    const wet = flood(SIZE, SIZE, (i) => this.owner[i] === w.id || this.seeds[i] === w.id);
    for (const i of w.trail) this.seeds[i] = 0;
    w.trail = [];
    const cells = [];
    for (let i = 0; i < wet.length; i++) if (!wet[i] && !this.ground[i] && this.owner[i] !== w.id) { this.owner[i] = w.id; cells.push(i); }
    this.gained(w, cells, w.cell);
    for (const v of this.walkers) if (!v.land) this.sendHome(v, w);
  }
  gained(w, cells, from) {
    for (const i of cells) if (this.bulbs.delete(i)) { w.bulbs++; this.events.push({ type: 'bulb', w, i }); }
    this.count();
    this.events.push({ type: 'claim', w, cells, from });
  }
  // Someone walked over w's seeds, or took all its land. It keeps its flowers, and gets a new patch if it has none.
  sendHome(w, by) {
    for (const i of w.trail) this.seeds[i] = 0;
    w.trail = [];
    w.path = [];
    const was = [w.x, w.y];
    if (!w.land) {
      let best = -1;
      for (let n = 0; n < 60; n++) {
        const x = 2 + Math.floor(this.random() * (SIZE - 4)), y = 2 + Math.floor(this.random() * (SIZE - 4));
        if (this.ground[at(x, y)]) continue;
        let free = 0;
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) free += this.open(x + i, y + j) && !this.owner[at(x + i, y + j)];
        if (free > best) { best = free; w.home = at(x, y); }
      }
      this.plant(w, ...spot(w.home), 1);
      this.count();
      this.events.push({ type: 'claim', w, cells: [], from: w.home });
    }
    const [hx, hy] = spot(w.home);
    let near = w.home, least = Infinity;
    for (let i = 0; i < this.owner.length; i++) if (this.owner[i] === w.id) { const [x, y] = spot(i), d = Math.hypot(x - hx, y - hy); if (d < least) { least = d; near = i; } }
    const [x, y] = spot(near);
    Object.assign(w, { x: x + 0.5, y: y + 0.5, cell: near, nap: NAP });
    this.events.push({ type: 'home', w, by, was });
  }

  // The shortest way from a square to one where goal(i) is true, as a list of squares.
  way(from, goal, avoid = () => false) {
    const came = new Int32Array(SIZE * SIZE).fill(-1);
    came[from] = from;
    const queue = [from];
    for (let n = 0; n < queue.length; n++) {
      let i = queue[n];
      if (i !== from && goal(i)) { const path = []; while (i !== from) { path.unshift(i); i = came[i]; } return path; }
      const [x, y] = spot(i);
      for (const [dx, dy] of WAYS) { const j = at(x + dx, y + dy); if (this.open(x + dx, y + dy) && came[j] < 0 && !avoid(j)) { came[j] = i; queue.push(j); } }
    }
    return null;
  }
  goHome(w, from = w.cell, used = []) {
    const mine = (i) => this.owner[i] === w.id;
    return this.way(from, mine, (i) => this.seeds[i] === w.id || used.includes(i)) ?? this.way(from, mine) ?? [];
  }
  // Out, across, and back home another way.
  outing(w) {
    for (let n = 0; n < 12; n++) {
      const turn = Math.floor(this.random() * 4), [dx, dy] = WAYS[turn], [sx, sy] = WAYS[(turn + (this.random() < 0.5 ? 1 : 3)) % 4];
      const long = () => Math.round(this.rules.loop * (0.6 + this.random() * 0.8));
      let [x, y] = spot(w.cell);
      while (inside(x, y) && this.owner[at(x, y)] === w.id) { x += dx; y += dy; }
      const out = long(), side = long();
      x += dx * out; y += dy * out;
      if (!this.open(x, y) || !this.open(x + sx * side, y + sy * side)) continue;
      const first = this.way(w.cell, (i) => i === at(x, y));
      const second = first && this.way(at(x, y), (i) => i === at(x + sx * side, y + sy * side));
      if (second) return [...first, ...second, ...this.goHome(w, second.at(-1), [...first, ...second])];
    }
    return this.way(w.cell, () => this.random() < 0.02) ?? [];
  }
  think(w, dt) {
    w.look -= dt;
    if (w.look <= 0) {
      w.look = 0.5;
      const [x, y] = spot(w.cell);
      const near = (i, far) => { const [a, b] = spot(i); return Math.abs(a - x) + Math.abs(b - y) <= far; };
      // Someone close by while its own seeds are out: hurry home. Otherwise, someone else's seeds are tempting.
      if (w.trail.length && this.walkers.some((v) => v !== w && !v.nap && near(v.cell, 4)) && this.random() < 0.6) w.path = this.goHome(w);
      else if (this.random() < this.level.hunt) {
        const prey = [...this.pods, ...this.walkers.flatMap((v) => (v === w || v.safe ? [] : v.trail))].find((i) => near(i, this.rules.sight));
        if (prey !== undefined) w.path = this.way(w.cell, (i) => i === prey) ?? w.path;
      }
    }
    if (!w.path.length) w.path = this.owner[w.cell] === w.id ? this.outing(w) : this.goHome(w);
  }
}
