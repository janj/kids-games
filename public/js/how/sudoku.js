import { LEVELS, PEERS, makePuzzle, solve } from '../games/sudoku-rules.js';
import { button, choices, el, row, say, shuffled, squares } from './kit.js';

const lines = (cell, i) => { cell.classList.toggle('thick-right', i % 9 === 2 || i % 9 === 5); cell.classList.toggle('thick-below', [2, 5].includes(Math.floor(i / 9))); };

function lists(box) {
  let grid = Array(81).fill(0), picked = null;
  const digits = el('div', { className: 'how-digits' });
  const note = say();
  const could = (i) => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !PEERS[i].some((j) => grid[j] === d));
  const ones = () => grid.filter((d, i) => !d && could(i).length === 1).length;
  const { board, draw } = squares(9, 81, {
    size: 40,
    tap: (i) => { if (grid[i]) return; picked = i; tell(); draw(); },
    paint: (cell, i) => {
      cell.textContent = grid[i] || '';
      cell.className = `how-cell ${i === picked ? 'lit' : picked !== null && PEERS[picked].includes(i) ? 'near' : ''}`;
      lines(cell, i);
      cell.setAttribute('aria-label', `Row ${Math.floor(i / 9) + 1}, column ${(i % 9) + 1}, ${grid[i] || 'empty'}`);
    },
  });
  const tell = () => {
    if (picked === null) { digits.replaceChildren(); note.textContent = 'Tap an empty square to see its list.'; return; }
    const list = could(picked);
    digits.replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => el('span', { className: list.includes(d) ? '' : 'out' }, String(d))));
    if (list.length > 1) note.textContent = `It could still be ${list.slice(0, -1).join(', ')} or ${list.at(-1)}. ${ones() ? 'Can you find a square with only one left?' : ''}`;
    else {
      note.replaceChildren('Only one left, so it must be ', el('b', {}, String(list[0])), '. ');
      digits.append(button('Write it in', () => { grid[picked] = list[0]; picked = null; tell(); if (grid.every(Boolean)) note.textContent = 'You finished the whole thing!'; draw(); }, 'btn'));
      digits.lastChild.style.width = 'auto';
    }
  };
  const fresh = () => { do grid = [...makePuzzle('easy').puzzle]; while (!ones()); picked = null; tell(); draw(); };
  fresh();
  box.append(board, digits, note, button('Another board', fresh, 'btn plain'));
}

// A 6 by 6 grid with boxes three wide and two high, filled one square after another so that it gets stuck more.
function backing(box, life) {
  let grid, left, at, backs, stuck, stop = () => {};
  const note = say();
  const clash = (i, d) => grid.some((g, j) => g === d && j !== i && (Math.floor(i / 6) === Math.floor(j / 6) || i % 6 === j % 6 || (Math.floor(i / 12) === Math.floor(j / 12) && Math.floor((i % 6) / 3) === Math.floor((j % 6) / 3))));
  const { board, draw } = squares(6, 36, {
    size: 52,
    paint: (cell, i) => {
      cell.textContent = grid?.[i] || '';
      cell.className = `how-cell ${i === at && grid ? (stuck ? 'bad' : 'lit') : ''}`;
      cell.classList.toggle('thick-right', i % 6 === 2);
      cell.classList.toggle('thick-below', [1, 3].includes(Math.floor(i / 6)));
    },
  });
  const step = () => {
    if (at === 36) { stop(); note.textContent = `Full! It had to back up ${backs} ${backs === 1 ? 'time' : 'times'}.`; draw(); return; }
    left[at] ??= shuffled([1, 2, 3, 4, 5, 6]);
    grid[at] = 0;
    const d = left[at].find((n) => !clash(at, n));
    stuck = d === undefined;
    if (stuck) {
      left[at] = null;
      draw();
      at--;
      backs++;
      note.textContent = 'Nothing fits there! Go back one square and try something else.';
      return;
    }
    left[at] = left[at].slice(left[at].indexOf(d) + 1);
    grid[at] = d;
    draw();
    at++;
  };
  const start = () => { stop(); grid = Array(36).fill(0); left = Array(36).fill(null); at = backs = 0; stuck = false; note.textContent = 'Trying any digit that fits…'; stop = life.every(130, step); };
  start();
  box.append(board, note, button('Fill another one', start));
}

function removing(box, life) {
  let level = 'easy', puzzle, note = say(), stop = () => {}, lit = [], kept = false;
  const { board, draw } = squares(9, 81, {
    size: 40,
    paint: (cell, i) => {
      cell.textContent = puzzle?.[i] || '';
      cell.className = `how-cell ${lit.includes(i) ? (kept ? 'bad' : 'lit') : ''}`;
      lines(cell, i);
    },
  });
  const start = () => {
    stop();
    const { solution } = makePuzzle('easy');
    puzzle = [...solution];
    const { tier, clues } = LEVELS[level];
    const order = shuffled(Array.from({ length: 41 }, (_, i) => i));
    let back = 0;
    stop = life.every(160, () => {
      const left = puzzle.filter(Boolean).length;
      const i = order.pop();
      if (i === undefined || left <= clues) { stop(); lit = []; draw(); note.textContent = `Done, with ${left} digits left. It put a pair back ${back} ${back === 1 ? 'time' : 'times'}.`; return; }
      lit = i === 40 ? [40] : [i, 80 - i];
      for (const j of lit) puzzle[j] = 0;
      kept = left - lit.length < clues || !solve(puzzle, tier).tier;
      if (kept) { back++; for (const j of lit) puzzle[j] = solution[j]; }
      note.textContent = kept ? 'Can’t do without those two. Put them back!' : `Still solvable. ${left - lit.length} digits left.`;
      draw();
    });
  };
  start();
  box.append(choices(Object.entries(LEVELS).map(([k, l]) => [k, l.name]), level, (v) => { level = v; start(); }), board, note, button('Make another', start));
}

const TRICKS = {
  easy: ['This digit has only one place to go in its box.'],
  medium: ['This digit has only one place to go in its row or column.', 'This square has only one digit left on its list.'],
  hard: ['In this box the 5 must be somewhere in this row, so cross it off the rest of the row.', 'Two squares share the same two digits, so no other square there can have them.', 'Two digits fit in only the same two squares, so nothing else goes there.'],
  expert: ['Three squares share three digits.', 'Three digits fit in only the same three squares.', 'X-wing: a digit has the same two columns to choose from in two different rows.', 'XY-wing: whichever digit the middle square takes, one of two others must be the same digit.'],
};
function tricks(box) {
  const list = el('ul', { className: 'how-list' });
  const show = (id) => list.replaceChildren(...TRICKS[id].map((t) => el('li', {}, t)));
  show('easy');
  const answers = el('div', { className: 'how-digits' });
  const note = say('These three squares are the last empty ones in a row. The first two can each be 3 or 7. The third could be 1, 3 or 7 on its own. What must it be?');
  const { board } = squares(3, 3, { size: 86, paint: (cell, i) => { cell.textContent = ['3 7', '3 7', '1 3 7'][i]; cell.style.fontSize = '24px'; if (i === 2) cell.classList.add('lit'); } });
  answers.append(...[1, 3, 7].map((d) => button(String(d), () => {
    note.textContent = d === 1 ? 'Yes! The first two use up the 3 and the 7 between them, even though you don’t know which is which.' : `If it were ${d}, the first two squares would both have to be ${d === 3 ? 7 : 3}. Try again.`;
  }, 'tab')));
  box.append(choices(Object.entries(LEVELS).map(([k, l]) => [k, l.name]), 'easy', show), list, el('p', {}, el('b', {}, 'Try a Hard one:')), board, answers, note);
}

export default {
  title: 'How Sudoku works',
  pages: [
    {
      title: 'Every empty square has a list',
      text: ['To solve a puzzle, the game keeps a list for each empty square: the digits it could still be. A digit is crossed off as soon as it’s anywhere in the same row, column or box.'],
      demo: lists,
      more: 'The Notes button in the game is for keeping lists like these yourself.',
      word: ['Candidates', 'the digits still on a square’s list.'],
    },
    {
      title: 'First, fill a whole grid',
      text: ['Nobody typed in these puzzles. The game makes each one, starting with a full, correct grid. It puts in any digit that fits, then the next, and carries on until it gets stuck. Then it backs up and tries a different one.'],
      demo: backing,
      more: 'This small one goes square by square. The real one always does the square with the shortest list next, so it hardly ever gets stuck.',
      word: ['Backtracking', 'going back to your last choice when you hit a dead end, like in a maze.'],
    },
    {
      title: 'Then make the puzzle backwards',
      text: ['Now the game takes digits away, two at a time from opposite sides, which is why the boards look balanced. Each time, it tries to solve what’s left without guessing. If it can’t, it puts those two back.'],
      demo: removing,
      more: 'This is also how it knows there’s only one answer. If there were two, you’d have to guess, and it never needed to.',
      word: ['Working backwards', 'starting from the answer. Lots of puzzle makers do it, for mazes too.'],
    },
    {
      title: 'What makes a puzzle hard?',
      text: ['It isn’t only how many digits you get. It’s what kind of thinking you need. The game knows ten tricks, and each level allows a few more of them. Hard and Expert puzzles are thrown away if the easier tricks are enough.'],
      demo: tricks,
      word: ['Difficulty', 'here, the hardest trick the game needed when it solved the puzzle itself.'],
    },
  ],
};
