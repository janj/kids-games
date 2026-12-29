import { svg } from '../art.js';
import { LEVELS, clear, counts, neighbors, solvable } from '../games/eggsweeper-rules.js';
import { theme } from '../theme.js';
import { button, choices, el, row, say, shuffled, squares } from './kit.js';

const hide = (spots, total, n) => { const eggs = Array(total).fill(false); shuffled(spots).slice(0, n).forEach((i) => { eggs[i] = true; }); return eggs; };

function counting(box) {
  const near = neighbors({ cols: 5, rows: 5 });
  const eggs = Array(25).fill(false);
  eggs[6] = eggs[13] = true;
  const note = say('Tap a square to hide an egg there, or take it away.');
  const { board, draw } = squares(5, 25, {
    size: 60,
    tap: (i) => {
      eggs[i] = !eggs[i];
      draw();
      const most = Math.max(...counts(eggs, near).map((n, j) => (eggs[j] ? 0 : n)));
      note.textContent = most === 8 ? 'An 8! Every square around it has an egg.' : `Your biggest number is ${most}. Can you make an 8?`;
    },
    paint: (cell, i) => {
      const n = counts(eggs, near)[i];
      cell.classList.toggle('egg', eggs[i]);
      if (eggs[i]) cell.innerHTML = svg('rotten'); else cell.textContent = n || '';
      cell.setAttribute('aria-label', eggs[i] ? 'egg' : String(n));
    },
  });
  box.append(board, note);
}

function spreading(box, life) {
  const size = { cols: 10, rows: 7 };
  const near = neighbors(size);
  let eggs, numbers, open, shown, stop = () => {};
  const note = say();
  const fresh = () => {
    stop();
    eggs = hide(near.map((_, i) => i), near.length, 8);
    numbers = counts(eggs, near);
    open = eggs.map(() => false);
    shown = new Set();
    note.textContent = 'Tap some hay. The eggs are showing, so you can aim for an empty patch.';
  };
  fresh();
  let newest = -1;
  const { board, draw } = squares(size.cols, near.length, {
    size: 50,
    tap: (i) => {
      if (open[i]) return;
      if (eggs[i]) { note.textContent = 'That one is an egg. Try a square with nothing around it.'; return; }
      const order = clear(i, open, numbers, near);
      let n = 0;
      stop();
      // Anything still on its way from the last tap shows now.
      open.forEach((o, j) => { if (o && !order.includes(j)) shown.add(j); });
      stop = life.every(70, () => {
        newest = order[n++];
        shown.add(newest);
        if (n === order.length) { stop(); newest = -1; note.textContent = order.length === 1 ? 'Just 1 square, because it touches an egg.' : `One tap cleared ${order.length} squares.`; }
        draw();
      });
    },
    paint: (cell, i) => {
      cell.className = `how-cell ${shown.has(i) ? (i === newest ? 'lit' : '') : 'hay'}`;
      if (shown.has(i)) cell.textContent = numbers[i] || '';
      else if (eggs[i]) cell.innerHTML = svg('rotten');
      else cell.replaceChildren();
      cell.setAttribute('aria-label', shown.has(i) ? String(numbers[i]) : eggs[i] ? 'egg' : 'hay');
    },
  });
  box.append(board, note, button('New hay', () => { fresh(); draw(); }, 'btn plain'));
}

function comparing(box) {
  const note = say('Three squares of hay, three clues. Tap the one that must be safe.');
  let done = false;
  const { board, draw } = squares(3, 6, {
    size: 76,
    tap: (i) => {
      if (i > 2 || done) return;
      if (i === 1) {
        done = true;
        note.textContent = 'Yes! The left 1 says there is one egg in the first two. The 2 needs one more, so the third is an egg. That is the only egg the right 1 can have, so the middle is safe.';
      } else note.textContent = 'Not that one. The left 1 touches two squares of hay, and the 2 touches the same two and one more. Where must that extra egg be?';
      draw();
    },
    paint: (cell, i) => {
      if (i > 2) { cell.textContent = [1, 2, 1][i - 3]; return; }
      cell.className = `how-cell ${!done ? 'hay' : i === 1 ? 'good' : 'egg'}`;
      cell.innerHTML = done ? (i === 1 ? '' : svg('rotten')) : svg('straw');
      cell.setAttribute('aria-label', `Hay ${i + 1}`);
    },
  });
  box.append(board, note);
}

function picture(level, eggs, near) {
  const s = 12;
  const c = el('canvas', { width: level.cols * s, height: level.rows * s });
  const ctx = c.getContext('2d');
  eggs.forEach((egg, i) => {
    ctx.fillStyle = theme(egg ? 'ink' : near.includes(i) ? 'paper-bright' : 'hay');
    ctx.fillRect((i % level.cols) * s, Math.floor(i / level.cols) * s, s - 1, s - 1);
  });
  return c;
}
function testing(box, life) {
  let id = 'hard', stop = () => {}, made = 0, thrown = 0;
  const tries = el('div', { className: 'how-tries' });
  const note = say('Dark squares are eggs. The pale patch is where you tapped first.');
  const make = () => {
    stop();
    tries.replaceChildren();
    const level = LEVELS[id];
    const near = neighbors(level);
    const first = Math.floor(level.rows / 2) * level.cols + Math.floor(level.cols / 2);
    const safe = [first, ...near[first]];
    const spots = near.map((_, i) => i).filter((i) => !safe.includes(i));
    stop = life.every(450, () => {
      const eggs = hide(spots, near.length, level.eggs);
      const good = solvable(eggs, first, near);
      if (tries.children.length > 11) tries.firstChild.remove();
      tries.append(el('div', { className: good ? 'how-try good' : 'how-try' }, picture(level, eggs, safe)));
      if (!good) { thrown++; note.textContent = 'Stuck! That one would need a guess. Hiding the eggs again…'; return; }
      stop();
      made++;
      note.textContent = `Green can be finished, so that’s the one you’d get. So far: ${made} kept, ${thrown} thrown away.`;
    });
  };
  box.append(choices(Object.entries(LEVELS).map(([k, l]) => [k, l.name]), id, (k) => { id = k; made = thrown = 0; make(); }), tries, note, row(button('Make a board', make)));
}

export default {
  title: 'How Eggsweeper works',
  pages: [
    {
      title: 'The numbers are only counting',
      text: ['Once the eggs are hidden, the game visits every square, looks at the squares touching it, and counts the eggs. It writes that number down. That’s all a number is.'],
      demo: counting,
      word: ['Neighbors', 'the squares touching a square, corners too. A square in the middle has 8, one on an edge has 5, and a corner has 3.'],
    },
    {
      title: 'How one tap clears a big patch',
      text: ['If you clear a square with no eggs around it, all its neighbors must be safe. So the game clears those too. If one of them has no eggs around it either, the same thing happens again.',
        'To keep track, it has a to-do list of squares to visit. It takes the newest one off, clears it, maybe adds more, and stops when the list is empty.'],
      demo: spreading,
      word: ['Flood fill', 'spreading out from one spot until something stops you. The paint bucket in drawing apps works this way too.'],
    },
    {
      title: 'Two clues are better than one',
      text: ['Sometimes no number tells you anything by itself. Then you can compare two that are next to each other and look at what one has that the other doesn’t.'],
      demo: comparing,
      more: 'When you’re stuck in the game, look for a 1 and a 2 side by side.',
      word: ['Logic', 'working out something new from things you already know for sure.'],
    },
    {
      title: 'The game plays every board first',
      text: ['Eggs hidden at random often make a board you can only finish by guessing, and losing to a bad guess isn’t fair. So after your first tap, the game secretly plays the whole board itself, seeing only what you would see, and using the trick from the last page.',
        'If it gets stuck, it throws the board away and hides the eggs again. It’s so quick that you never notice.'],
      demo: testing,
      more: 'So if you’re stuck, there is always a way forward. The game found one before you started.',
      word: ['Solver', 'a part of a program that plays the puzzle, to check it or to give hints.'],
    },
  ],
};
