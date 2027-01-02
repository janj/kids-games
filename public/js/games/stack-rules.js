// The rules of Stack, with no drawing, so tests can play it.
export const COLS = 10;
export const ROWS = 18;
export const HIDDEN = 2; // rows above the top, where pieces come in
const SHAPES = {
  bar: ['....', '####', '....', '....'], block: ['##', '##'], tee: ['.#.', '###', '...'],
  ess: ['.##', '##.', '...'], zed: ['##.', '.##', '...'], jay: ['#..', '###', '...'], ell: ['..#', '###', '...'],
};
export const KINDS = Object.keys(SHAPES);
const turned = (rows) => rows.map((_, y) => rows.map((_, x) => rows[rows.length - 1 - x][y]).join(''));
const CELLS = Object.fromEntries(KINDS.map((kind) => {
  const turns = [SHAPES[kind]];
  while (turns.length < 4) turns.push(turned(turns.at(-1)));
  return [kind, turns.map((rows) => rows.flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [[x, y]] : []))))];
}));
export const cells = ({ kind, turn, x, y }) => CELLS[kind][turn].map(([cx, cy]) => [x + cx, y + cy]);

// All of these are multiplied by the level.
const POINTS = [0, 100, 300, 500, 800]; // for 0 to 4 rows
const TWIST = [400, 800, 1200, 1600]; // instead, when a tee was turned into a tight spot
const EMPTY = [0, 800, 1200, 1800, 2000]; // on top, when nothing is left on the board
const COMBO = 50; // on top, for each piece in a row that clears something, after the first
const AGAIN = 1.5; // times the points when one big clear (four rows, or a twist) follows another
const NUDGES = [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [-2, 0], [2, 0]];
const REST = 0.5; // seconds a landed piece can still be moved
const FLASH = 0.24;
const EACH = 10; // lines in a level
export const FASTEST_START = 10; // the highest level a game can start at

export function newGame(speedsUp, random = Math.random, from = 1) {
  const grid = Array.from({ length: ROWS + HIDDEN }, () => Array(COLS).fill(null));
  const g = { grid, speedsUp, piece: null, next: [], held: null, mayHold: true, lines: 0, score: 0, level: speedsUp ? from : 1, clearing: null, over: false, count: 0, bonus: null };
  let fall = 0, rest = 0, saves = 0;
  let justTurned = false, combo = 0, wasBig = false;

  const fits = (p) => cells(p).every(([x, y]) => x >= 0 && x < COLS && y >= 0 && y < ROWS + HIDDEN && !grid[y][x]);
  function refill() {
    while (g.next.length < 4) { // every shape comes once before any comes again
      const bag = [...KINDS];
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      g.next.push(...bag);
    }
  }
  function enter(kind) {
    if (!kind) { refill(); kind = g.next.shift(); refill(); }
    g.piece = { kind, turn: 0, x: Math.floor((COLS - SHAPES[kind].length) / 2), y: kind === 'bar' ? 0 : HIDDEN - 2 };
    g.count++;
    fall = rest = saves = 0;
    justTurned = false;
    if (!fits(g.piece)) { g.over = true; g.piece = null; }
  }
  // Moving a landed piece gives it a little more time, but not forever.
  const moved = () => { if (saves++ < 12) rest = 0; };
  const attempt = (change) => {
    if (!g.piece || g.over) return false;
    const p = { ...g.piece, ...change };
    if (!fits(p)) return false;
    g.piece = p;
    justTurned = 'turn' in change;
    return true;
  };
  // A tee whose last move was a turn, with both corners by its point filled and at least one behind.
  function twisted() {
    const { kind, turn, x, y } = g.piece;
    if (kind !== 'tee' || !justTurned) return false;
    const filled = ([cx, cy]) => x + cx < 0 || x + cx >= COLS || y + cy >= ROWS + HIDDEN || !!grid[y + cy]?.[x + cx];
    const corners = [[0, 0], [2, 0], [2, 2], [0, 2]].map(filled); // clockwise, so a turn moves the point along by one
    const at = (i) => corners[(turn + i) % 4];
    return at(0) && at(1) && (at(2) || at(3));
  }
  // Adds the points, and keeps what they were for in g.bonus so the page can say it.
  function award(rows, twist) {
    const big = twist || rows === 4;
    const again = rows > 0 && big && wasBig;
    const empty = rows > 0 && grid.every((row) => row.every(Boolean) || !row.some(Boolean));
    combo = rows ? combo + 1 : 0;
    if (rows) wasBig = big;
    if (!rows && !twist) return;
    let points = (twist ? TWIST : POINTS)[rows] * (again ? AGAIN : 1);
    if (rows) points += COMBO * (combo - 1);
    if (empty) points += EMPTY[rows];
    points *= g.level;
    g.score += points;
    g.lines += rows;
    const was = g.level;
    if (speedsUp) g.level = from + Math.floor(g.lines / EACH);
    g.bonus = { rows, twist, again, combo, empty, points, level: g.level > was ? g.level : null };
  }
  function lock() {
    const twist = twisted();
    let above = true;
    for (const [x, y] of cells(g.piece)) { grid[y][x] = g.piece.kind; if (y >= HIDDEN) above = false; }
    g.piece = null;
    g.mayHold = true;
    if (above) { g.over = true; return 'over'; }
    const rows = grid.flatMap((row, y) => (row.every(Boolean) ? [y] : []));
    award(rows.length, twist);
    if (!rows.length) { enter(); return g.over ? 'over' : twist ? 'twist' : 'lock'; }
    g.clearing = { rows, t: 0 };
    return rows.length === 4 ? 'four' : 'clear';
  }

  g.move = (dx) => { const ok = attempt({ x: (g.piece?.x ?? 0) + dx }); if (ok) moved(); return ok; };
  g.rotate = () => {
    if (!g.piece) return false;
    const { x, y, turn } = g.piece;
    const ok = NUDGES.some(([dx, dy]) => attempt({ turn: (turn + 1) % 4, x: x + dx, y: y + dy }));
    if (ok) moved();
    return ok;
  };
  g.down = () => { const ok = attempt({ y: (g.piece?.y ?? 0) + 1 }); if (ok) { g.score++; fall = 0; } return ok; };
  g.landing = () => { const p = { ...g.piece }; while (fits({ ...p, y: p.y + 1 })) p.y++; return p; };
  g.drop = () => {
    if (!g.piece) return null;
    const to = g.landing();
    g.score += (to.y - g.piece.y) * 2;
    if (to.y !== g.piece.y) justTurned = false;
    g.piece = to;
    return lock();
  };
  g.hold = () => {
    if (!g.piece || !g.mayHold) return false;
    const was = g.held;
    g.held = g.piece.kind;
    enter(was);
    g.mayHold = false;
    return true;
  };
  g.toGo = () => EACH - (g.lines % EACH); // lines until the next level
  g.rowTime = () => (speedsUp ? Math.max(0.05, 0.8 * 0.83 ** (g.level - 1)) : 0.8);
  // Says what happened: 'lock', 'twist', 'clear', 'four', 'over' or nothing.
  g.step = (dt) => {
    if (g.over) return null;
    if (g.clearing) {
      g.clearing.t += dt / FLASH;
      if (g.clearing.t < 1) return null;
      for (const y of g.clearing.rows) { grid.splice(y, 1); grid.unshift(Array(COLS).fill(null)); }
      g.clearing = null;
      enter();
      return g.over ? 'over' : null;
    }
    if (!fits({ ...g.piece, y: g.piece.y + 1 })) {
      rest += dt;
      return rest >= REST ? lock() : null;
    }
    fall += dt;
    while (fall >= g.rowTime() && attempt({ y: g.piece.y + 1 })) { fall -= g.rowTime(); rest = 0; }
    return null;
  };
  enter();
  return g;
}
