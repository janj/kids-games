// Makes Sudoku puzzles and measures how hard they are. No page code in here, so tests can run it.
//
// A puzzle starts as a full grid, and clues come out one pair at a time for as long as a person could still solve it
// with the ways of thinking its level allows. A puzzle solved by logic alone can only have one answer.
// Hard and Expert must also need their level's thinking: if easier steps finish the puzzle, it is thrown away.

// tier: the hardest thinking allowed (see STEPS). clues: stop taking clues out at this many.
export const LEVELS = {
  easy: { name: 'Easy', tier: 1, clues: 42 },
  medium: { name: 'Medium', tier: 2, clues: 31 },
  hard: { name: 'Hard', tier: 3, clues: 24, needs: true },
  expert: { name: 'Expert', tier: 4, clues: 22, needs: true },
};

const ALL = 0b111111111; // a square's possible digits, one bit each
const NINE = [...Array(9).keys()];
const rows = NINE.map((r) => NINE.map((c) => r * 9 + c));
const cols = NINE.map((c) => NINE.map((r) => r * 9 + c));
const boxes = NINE.map((b) => NINE.map((i) => (Math.floor(b / 3) * 3 + Math.floor(i / 3)) * 9 + (b % 3) * 3 + (i % 3)));
const UNITS = [...boxes, ...rows, ...cols];
// Every square that shares a row, column or box with this one.
export const PEERS = [...Array(81).keys()].map((i) => [...new Set(UNITS.filter((u) => u.includes(i)).flat())].filter((j) => j !== i));

const size = (bits) => { let n = 0; for (; bits; bits &= bits - 1) n++; return n; };
const digit = (bit) => 32 - Math.clz32(bit);

function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
function groups(list, n) {
  if (!n) return [[]];
  return list.flatMap((x, i) => groups(list.slice(i + 1), n - 1).map((rest) => [x, ...rest]));
}

function place(state, i, bit) {
  state.grid[i] = digit(bit);
  state.can[i] = 0;
  state.left--;
  for (const j of PEERS[i]) state.can[j] &= ~bit;
  return true;
}
function rule(state, squares, bits) {
  let changed = false;
  for (const i of squares) if (state.can[i] & bits) { state.can[i] &= ~bits; changed = true; }
  return changed;
}

// Each step looks for one thing to do and says whether it did it.
// "This digit can only go here in this box" (or row, or column).
const onlyPlace = (units) => (state) => {
  for (const unit of units) {
    let once = 0, twice = 0;
    for (const i of unit) { twice |= once & state.can[i]; once |= state.can[i]; }
    const bit = once & ~twice & -(once & ~twice);
    if (bit) return place(state, unit.find((i) => state.can[i] & bit), bit);
  }
  return false;
};
// "Only one digit is left for this square."
const onlyDigit = (state) => {
  const i = state.can.findIndex((bits) => bits && !(bits & (bits - 1)));
  return i >= 0 && place(state, i, state.can[i]);
};
// "In this box the 5 must be in this row, so it's nowhere else in the row", and the other way around.
const pointing = (state) => {
  for (const unit of UNITS) for (let bit = 1; bit < ALL; bit <<= 1) {
    const spots = unit.filter((i) => state.can[i] & bit);
    if (spots.length < 2 || spots.length > 3) continue;
    for (const other of UNITS) {
      if (other !== unit && spots.every((i) => other.includes(i)) && rule(state, other.filter((i) => !spots.includes(i)), bit)) return true;
    }
  }
  return false;
};
// "These two squares hold 3 and 7, so nothing else in the row does." Works for n squares and n digits.
const sharing = (n) => (state) => {
  for (const unit of UNITS) {
    const open = unit.filter((i) => state.can[i]);
    for (const some of groups(open.filter((i) => size(state.can[i]) <= n), n)) {
      const bits = some.reduce((all, i) => all | state.can[i], 0);
      if (size(bits) === n && rule(state, open.filter((i) => !some.includes(i)), bits)) return true;
    }
  }
  return false;
};
// "3 and 7 only fit in these two squares, so nothing else goes there."
const hiding = (n) => (state) => {
  for (const unit of UNITS) {
    const open = unit.filter((i) => state.can[i]);
    const spots = NINE.map((d) => open.filter((i) => state.can[i] & (1 << d)));
    for (const some of groups(NINE.filter((d) => spots[d].length > 0 && spots[d].length <= n), n)) {
      const squares = [...new Set(some.flatMap((d) => spots[d]))];
      if (squares.length === n && rule(state, squares, ALL & ~some.reduce((all, d) => all | (1 << d), 0))) return true;
    }
  }
  return false;
};
// X-wing: a digit has the same two columns to choose from in two rows, so it's nowhere else in those columns.
const xWing = (state) => {
  for (const [lines, across] of [[rows, cols], [cols, rows]]) for (let bit = 1; bit < ALL; bit <<= 1) {
    const pairs = lines.map((line) => NINE.filter((k) => state.can[line[k]] & bit));
    for (const [a, b] of groups(NINE.filter((n) => pairs[n].length === 2), 2)) {
      if (pairs[a].join() !== pairs[b].join()) continue;
      const others = pairs[a].flatMap((k) => across[k].filter((_, n) => n !== a && n !== b));
      if (rule(state, others, bit)) return true;
    }
  }
  return false;
};
// XY-wing: whichever of its two digits the middle square takes, one of its two wings must be z.
const xyWing = (state) => {
  const twos = (i) => size(state.can[i]) === 2;
  for (let i = 0; i < 81; i++) {
    if (!twos(i)) continue;
    for (const [a, b] of groups(PEERS[i].filter((j) => twos(j) && size(state.can[j] & state.can[i]) === 1), 2)) {
      const z = state.can[a] & state.can[b] & ~state.can[i];
      if (z && (state.can[a] | state.can[b]) === (state.can[i] | z) && state.can[a] !== state.can[b]
        && rule(state, PEERS[a].filter((j) => j !== i && PEERS[b].includes(j)), z)) return true;
    }
  }
  return false;
};
// Easiest thinking first. The number is the tier that allows it.
const STEPS = [
  [1, onlyPlace(boxes)],
  [2, onlyPlace([...rows, ...cols])], [2, onlyDigit],
  [3, pointing], [3, sharing(2)], [3, hiding(2)],
  [4, sharing(3)], [4, hiding(3)], [4, xWing], [4, xyWing],
];

// Solves the way a person would. tier is the hardest thinking it needed, or null if maxTier wasn't enough.
export function solve(puzzle, maxTier = 4) {
  const state = { grid: Array(81).fill(0), can: Array(81).fill(ALL), left: 81 };
  for (let i = 0; i < 81; i++) {
    if (!puzzle[i]) continue;
    const bit = 1 << (puzzle[i] - 1);
    if (!(state.can[i] & bit)) return { tier: null, grid: state.grid };
    place(state, i, bit);
  }
  let tier = 1;
  while (state.left) {
    const step = STEPS.find(([t, go]) => t <= maxTier && go(state));
    if (!step) return { tier: null, grid: state.grid };
    tier = Math.max(tier, step[0]);
  }
  return { tier, grid: state.grid };
}

// A full, correct grid: fill the square with the fewest choices, and back up when stuck.
function fullGrid(random) {
  const grid = Array(81).fill(0);
  const fill = (can) => {
    let best = -1;
    for (let i = 0; i < 81; i++) if (!grid[i] && (best < 0 || size(can[i]) < size(can[best]))) best = i;
    if (best < 0) return true;
    for (const d of shuffle(NINE.filter((n) => can[best] & (1 << n)), random)) {
      const next = [...can];
      for (const j of PEERS[best]) next[j] &= ~(1 << d);
      grid[best] = d + 1;
      if (fill(next)) return true;
    }
    grid[best] = 0;
    return false;
  };
  fill(Array(81).fill(ALL));
  return grid;
}

function attempt({ tier, clues, needs }, random) {
  const solution = fullGrid(random);
  const puzzle = [...solution];
  let left = 81;
  // Opposite squares go together, which gives the board its balanced look.
  for (const i of shuffle([...Array(41).keys()], random)) {
    const pair = i === 40 ? [40] : [i, 80 - i];
    if (left - pair.length < clues) continue;
    for (const j of pair) puzzle[j] = 0;
    if (solve(puzzle, tier).tier) left -= pair.length;
    else for (const j of pair) puzzle[j] = solution[j];
  }
  return { puzzle, solution, fits: !needs || solve(puzzle, tier).tier === tier };
}
export function makePuzzle(level, random = Math.random) {
  for (;;) {
    const { puzzle, solution, fits } = attempt(LEVELS[level], random);
    if (fits) return { puzzle, solution };
  }
}
