// Hides the rotten eggs, and checks that each board can be finished without guessing. No page code.
export const LEVELS = {
  easy: { name: 'Easy', cols: 9, rows: 7, eggs: 9 },
  medium: { name: 'Medium', cols: 12, rows: 9, eggs: 18 },
  hard: { name: 'Hard', cols: 16, rows: 10, eggs: 30 },
};

// The squares touching each square, corners included.
export function neighbors({ cols, rows }) {
  return Array.from({ length: cols * rows }, (_, i) => {
    const x = i % cols, y = Math.floor(i / cols), list = [];
    for (let v = Math.max(0, y - 1); v <= Math.min(rows - 1, y + 1); v++) {
      for (let u = Math.max(0, x - 1); u <= Math.min(cols - 1, x + 1); u++) if (u !== x || v !== y) list.push(v * cols + u);
    }
    return list;
  });
}
export const counts = (eggs, near) => near.map((list) => list.filter((j) => eggs[j]).length);

// Clears square i, and everything around it for as long as no egg is touching. Returns the squares it cleared.
export function clear(i, open, numbers, near, skip = () => false) {
  const todo = [i], cleared = [];
  while (todo.length) {
    const at = todo.pop();
    if (open[at] || skip(at)) continue;
    open[at] = true;
    cleared.push(at);
    if (numbers[at] === 0) todo.push(...near[at]);
  }
  return cleared;
}

// Plays from the first square using only what a player can see. True if that is enough to finish.
export function solvable(eggs, first, near) {
  const numbers = counts(eggs, near);
  const total = eggs.filter(Boolean).length;
  const open = eggs.map(() => false);
  const egg = eggs.map(() => false); // worked out to be an egg
  clear(first, open, numbers, near);
  for (;;) {
    const hidden = open.map((_, i) => i).filter((i) => !open[i] && !egg[i]);
    if (!hidden.length) return true;
    const left = total - egg.filter(Boolean).length;
    // Each clue says how many eggs are among some hidden squares.
    const clues = open.map((_, i) => i).filter((i) => open[i] && numbers[i]).map((i) => ({
      among: near[i].filter((j) => !open[j] && !egg[j]),
      eggs: numbers[i] - near[i].filter((j) => egg[j]).length,
    })).filter((c) => c.among.length);
    clues.push({ among: hidden, eggs: left });
    const safe = new Set(), rotten = new Set();
    const learn = ({ among, eggs: n }) => {
      if (n === 0) among.forEach((j) => safe.add(j));
      else if (n === among.length) among.forEach((j) => rotten.add(j));
    };
    clues.forEach(learn);
    // Then two clues together: what one has that the other doesn't.
    if (!safe.size && !rotten.size) {
      for (const a of clues) {
        for (const b of clues) {
          if (a === b) continue;
          const shared = a.among.filter((j) => b.among.includes(j));
          if (!shared.length) continue;
          const onlyB = b.among.filter((j) => !a.among.includes(j));
          if (shared.length === a.among.length) learn({ among: onlyB, eggs: b.eggs - a.eggs });
          else if (onlyB.length && b.eggs - a.eggs === onlyB.length) {
            // b needs so many more that all of its own squares are eggs, and none of a's own are.
            onlyB.forEach((j) => rotten.add(j));
            a.among.filter((j) => !shared.includes(j)).forEach((j) => safe.add(j));
          }
        }
      }
    }
    if (!safe.size && !rotten.size) return false;
    rotten.forEach((j) => { egg[j] = true; });
    safe.forEach((j) => clear(j, open, numbers, near));
  }
}

// Made after the first tap, so that square and the ones around it are always safe.
export function hideEggs(level, first) {
  const near = neighbors(level);
  const spots = near.map((_, i) => i).filter((i) => i !== first && !near[first].includes(i));
  for (;;) {
    for (let k = 0; k < level.eggs; k++) {
      const j = k + Math.floor(Math.random() * (spots.length - k));
      [spots[k], spots[j]] = [spots[j], spots[k]];
    }
    const eggs = near.map(() => false);
    spots.slice(0, level.eggs).forEach((i) => { eggs[i] = true; });
    if (solvable(eggs, first, near)) return eggs;
  }
}
