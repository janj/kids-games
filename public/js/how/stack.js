import { KINDS, cells, newGame } from '../games/stack-rules.js';
import { theme } from '../theme.js';
import { button, canvas, choices, el, row, say, shuffled, slider, squares } from './kit.js';

const paintSquare = (cell, kind) => { cell.style.backgroundColor = kind ? theme(`piece-${kind}`) : ''; };
const NAMES = { bar: 'Bar', block: 'Block', tee: 'Tee', ess: 'Ess', zed: 'Zed', jay: 'Jay', ell: 'Ell' };

function turning(box) {
  let kind = 'tee', turn = 0;
  const holder = el('div');
  const list = say();
  const draw = () => {
    const size = kind === 'bar' ? 4 : kind === 'block' ? 2 : 3;
    const at = cells({ kind, turn, x: 0, y: 0 });
    const { board } = squares(size, size * size, { size: 62, paint: (cell, i) => { const on = at.some(([x, y]) => y * size + x === i); paintSquare(cell, on && kind); cell.textContent = `${i % size},${Math.floor(i / size)}`; cell.style.fontSize = '17px'; cell.classList.toggle('dark', !on); if (!on) cell.style.color = theme('ridge-1'); } });
    board.style.width = `${size * 62 + 8}px`;
    holder.replaceChildren(board);
    list.textContent = `Its four squares: ${at.map(([x, y]) => `(${x},${y})`).join('  ')}`;
  };
  draw();
  box.append(choices(KINDS.map((k) => [k, NAMES[k]]), kind, (k) => { kind = k; turn = 0; draw(); }), holder, list, button('Turn', () => { turn = (turn + 1) % 4; draw(); }));
}

function fitting(box) {
  const W = 7, H = 8;
  const grid = Array(W * H).fill(null);
  for (const [x, y, k] of [[0, 7, 'jay'], [1, 7, 'jay'], [2, 7, 'jay'], [0, 6, 'jay'], [4, 7, 'zed'], [5, 7, 'zed'], [5, 6, 'zed'], [6, 6, 'zed'], [6, 7, 'ess'], [6, 5, 'ess']]) grid[y * W + x] = k;
  let piece = { kind: 'tee', turn: 0, x: 2, y: 0 };
  let tried = null;
  const note = say('Move the tee. Can you make it land in the gap at the bottom?');
  const inside = ([x, y]) => x >= 0 && x < W && y >= 0 && y < H;
  const blocked = (p) => cells(p).filter((c) => !inside(c) || grid[c[1] * W + c[0]]);
  const { board, draw } = squares(W, W * H, {
    size: 40,
    paint: (cell, i) => {
      const is = (p) => p && cells(p).some(([x, y]) => inside([x, y]) && y * W + x === i);
      cell.className = 'how-cell dark';
      paintSquare(cell, is(piece) ? piece.kind : grid[i]);
      cell.textContent = is(tried) ? (blocked(tried).some(([x, y]) => inside([x, y]) && y * W + x === i) ? '×' : '·') : '';
    },
  });
  const go = (change) => {
    const p = { ...piece, ...change };
    const bad = blocked(p);
    if (!bad.length) { piece = p; tried = null; note.textContent = cells(p).some(([, y]) => y === 7) ? 'It’s in! It fits because all four squares were empty.' : 'All four squares are free, so it moves.'; } else {
      tried = p;
      note.textContent = bad.every(inside) ? `No. ${bad.length} of the four squares ${bad.length === 1 ? 'is' : 'are'} already full (×).` : 'No. That would go through the wall.';
    }
    draw();
  };
  box.append(board, note, row(button('Left', () => go({ x: piece.x - 1 })), button('Turn', () => go({ turn: (piece.turn + 1) % 4 })), button('Down', () => go({ y: piece.y + 1 })), button('Right', () => go({ x: piece.x + 1 }))),
    button('Start over', () => { piece = { kind: 'tee', turn: 0, x: 2, y: 0 }; tried = null; draw(); }, 'btn plain'));
}

function bags(box) {
  const N = 28;
  const { node, ctx } = canvas(560, 170, 'Pieces dealt from a bag and with dice');
  const note = say();
  // The most pieces between one bar and the next.
  const wait = (list) => { let most = 0, now = 0; for (const k of list) { if (k === 'bar') now = 0; else most = Math.max(most, ++now); } return most; };
  const deal = () => {
    const dice = Array.from({ length: N }, () => KINDS[Math.floor(Math.random() * 7)]);
    const bag = Array.from({ length: N / 7 }, () => shuffled(KINDS)).flat();
    ctx.clearRect(0, 0, 560, 170);
    ctx.font = `800 20px ${getComputedStyle(document.documentElement).getPropertyValue('--display')}`;
    [['Dice', dice], ['Bag', bag]].forEach(([name, list], r) => {
      ctx.fillStyle = theme('ink');
      ctx.fillText(name, 0, 22 + r * 88);
      list.forEach((kind, i) => {
        const x = i * 20 + (r ? Math.floor(i / 7) * 0 : 0), y = 32 + r * 88;
        ctx.fillStyle = theme(`piece-${kind}`);
        ctx.fillRect(x + 1, y, 18, 30);
        if (kind === 'bar') { ctx.fillStyle = theme('ink'); ctx.fillRect(x + 8, y + 4, 4, 22); }
        if (r && i % 7 === 0) { ctx.fillStyle = theme('ink'); ctx.fillRect(x - 1, y - 4, 2, 38); }
      });
    });
    note.textContent = `Longest run without a bar: dice ${wait(dice)}, bag ${wait(bag)}.`;
  };
  deal();
  box.append(node, note, button('Deal again', deal));
}

function rows(box) {
  const W = 8, H = 7;
  const mess = () => Array.from({ length: H }, (_, y) => Array.from({ length: W }, () => (y > 1 && Math.random() < 0.72 ? KINDS[Math.floor(Math.random() * 7)] : null)));
  let grid = mess();
  const note = say('Tap an empty square to fill it. Finish a row!');
  const { board, draw } = squares(W, W * H, {
    size: 42,
    tap: (i) => {
      const y = Math.floor(i / W);
      grid[y][i % W] ??= 'bar';
      if (grid[y].every(Boolean)) {
        grid.splice(y, 1);
        grid.unshift(Array(W).fill(null));
        note.textContent = `Row ${y + 1} was full. Out it came, and a new empty row went in at the top.`;
      } else { const n = grid[y].filter((c) => !c).length; note.textContent = `Row ${y + 1} needs ${n} more.`; }
      draw();
    },
    paint: (cell, i) => { const y = Math.floor(i / W); cell.className = 'how-cell dark'; paintSquare(cell, grid[y][i % W]); cell.setAttribute('aria-label', `Row ${y + 1}, column ${(i % W) + 1}, ${grid[y][i % W] ? 'full' : 'empty'}`); },
  });
  const speed = say();
  const game = newGame(true);
  const tell = (level) => { game.level = level; speed.textContent = `At level ${level}, a piece takes ${(game.rowTime() * 18).toFixed(1)} seconds to fall all the way down.`; };
  tell(1);
  box.append(board, note, button('New rows', () => { grid = mess(); draw(); }, 'btn plain'), slider('Level', { min: 1, max: 15, value: 1 }, tell), speed);
}

export default {
  title: 'How Stack works',
  pages: [
    {
      title: 'A piece is a list of four squares',
      text: ['The game doesn’t know what a tee looks like. It only knows which four squares are filled, and each square has two numbers: how far across and how far down.',
        'To turn a piece, it reads each column from the bottom up and writes that down as a row.'],
      demo: turning,
      word: ['Coordinates', 'two numbers that say where something is. Computers usually start counting at 0, from the top left corner.'],
    },
    {
      title: '“Does it fit?”',
      text: ['Before anything moves, the game tries the move on a pretend copy. Are all four squares inside the walls, and empty? If so, the move is real. If not, it’s as if you never asked.'],
      demo: fitting,
      more: 'The real game is kinder about turning. If a turn doesn’t fit, it tries seven little nudges, such as one square left, before it gives up. The outline that shows where a piece will land asks “does it fit one lower?” until the answer is no.',
      word: ['Collision check', 'finding out whether two things would be in the same place.'],
    },
    {
      title: 'Pieces come from a bag, not from dice',
      text: ['If every piece were a roll of the dice, you could wait ages for a bar. So the game puts one of each of the seven shapes in a bag, shakes it, and deals them all before filling the bag again.'],
      demo: bags,
      more: 'With the bag, there are never more than 12 other pieces between two bars. Good players use that to plan.',
      word: ['Fair, but still random', 'you know what’s coming soon, but not when. Real dice have no memory, so they can’t promise that.'],
    },
    {
      title: 'Clearing a row, and speeding up',
      text: ['The board is a list of rows, from top to bottom. When a row is full, the game takes it out of the list and puts an empty one in at the top. Everything above moves down by itself.'],
      demo: rows,
      more: 'In “Levels”, every 10 lines is a new level, and each level takes 83% of the time of the one before. That feels gentle at first, and then it doesn’t.',
      word: ['List', 'things in order. A lot of programming is adding to lists, taking things out, and going through them one by one.'],
    },
  ],
};
