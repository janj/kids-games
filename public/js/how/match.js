import { LOCALS, svg } from '../art.js';
import { button, choices, el, row, say, shuffled, slider } from './kit.js';

const SIX = ['hen', 'cow', 'crab', 'poppy', 'cheese', 'tractor'];
const picture = (name) => { const s = el('span'); s.innerHTML = svg(name); s.className = 'how-card'; return s; };

function swapping(box, life) {
  let cards, at, stop = () => {};
  const table = el('div', { className: 'how-cards' });
  const note = say();
  const draw = (lit = []) => table.replaceChildren(...cards.map((name, i) => { const c = picture(name); if (lit.includes(i)) c.classList.add('lit'); else if (i > at) c.classList.add('done'); return c; }));
  const reset = () => { stop(); cards = [...SIX]; at = 5; note.textContent = 'Six cards, in order. Start from the last one.'; draw(); };
  const step = () => {
    if (at < 1) { note.textContent = 'Shuffled! Every card has had its turn.'; draw(); return false; }
    const j = Math.floor(Math.random() * (at + 1));
    note.textContent = j === at ? `Card ${at + 1} picked itself, so it stays. That’s allowed.` : `Card ${at + 1} swaps with card ${j + 1}.`;
    [cards[at], cards[j]] = [cards[j], cards[at]];
    const lit = [at, j];
    at--;
    draw(lit);
    return true;
  };
  reset();
  box.append(table, note, row(button('Next swap', () => { stop(); step(); }), button('Do the rest', () => { stop(); stop = life.every(600, () => { if (!step()) stop(); }); }, 'btn plain'), button('Start over', reset, 'btn plain')));
}

function fairness(box) {
  const TIMES = 6000;
  // Not good enough: swap any two cards, three times.
  const quick = (list) => { const out = [...list]; for (let k = 0; k < 3; k++) { const i = Math.floor(Math.random() * 6), j = Math.floor(Math.random() * 6); [out[i], out[j]] = [out[j], out[i]]; } return out; };
  let how = 'good';
  const bars = el('div', { className: 'how-bars' });
  const note = say();
  const run = () => {
    const ended = Array(6).fill(0);
    for (let k = 0; k < TIMES; k++) ended[(how === 'good' ? shuffled : quick)(SIX).indexOf('hen')]++;
    bars.replaceChildren(...ended.map((n, i) => {
      const bar = el('i');
      bar.style.setProperty('--full', Math.min(1, n / (TIMES / 2)));
      return el('div', { className: 'how-bar' }, el('span', {}, `Place ${i + 1}`), bar, el('b', {}, String(n)));
    }));
    note.textContent = how === 'good' ? 'All about 1,000. The hen could be anywhere, so it’s fair.' : `The hen started in place 1, and stayed there ${ended[0].toLocaleString('en-US')} times. You could learn to win by cheating!`;
  };
  run();
  box.append(choices([['good', 'The game’s shuffle'], ['quick', 'Three quick swaps']], how, (v) => { how = v; run(); }), bars, note, button('Shuffle 6,000 times', run));
}

function remembering(box, life) {
  let cards, up, found, turns, stop = () => {};
  const table = el('div', { className: 'how-cards' });
  const facts = el('ul', { className: 'how-list' });
  const note = say();
  const draw = () => {
    table.replaceChildren(...cards.map((c, i) => {
      const face = c.found || up.includes(i);
      const b = el('button', { type: 'button', className: `how-card ${c.found ? 'done' : face ? 'lit' : ''}`, ariaLabel: face ? c.name : `Card ${i + 1}`, on: () => pick(i) });
      b.innerHTML = face ? svg(c.name) : svg('star');
      return b;
    }));
    facts.replaceChildren(el('li', {}, 'Turned over now: ', el('b', {}, up.map((i) => cards[i].name).join(' and ') || 'nothing')), el('li', {}, 'Pairs found: ', el('b', {}, `${found} of 3`)), el('li', {}, 'Turns taken: ', el('b', {}, String(turns))));
  };
  const deal = () => { stop(); const names = shuffled(LOCALS).slice(0, 3); cards = shuffled([...names, ...names]).map((name) => ({ name, found: false })); up = []; found = turns = 0; note.textContent = 'Play, and watch what the game writes down.'; draw(); };
  const pick = (i) => {
    if (cards[i].found || up.includes(i)) return;
    if (up.length === 2) { stop(); up = []; }
    up.push(i);
    if (up.length === 2) {
      turns++;
      const [a, b] = up.map((k) => cards[k]);
      if (a.name === b.name) { a.found = b.found = true; found++; up = []; note.textContent = found === 3 ? 'All found! That’s how it knows to stop.' : `Both are called “${a.name}”, so they match.`; } else {
        note.textContent = `“${a.name}” isn’t “${b.name}”. Turning them back soon…`;
        stop = life.every(1200, () => { stop(); up = []; draw(); });
      }
    }
    draw();
  };
  deal();
  box.append(table, facts, note, button('Deal again', deal, 'btn plain'));
}

function fitting(box) {
  const GAP = 14, high = 400;
  const table = el('div', { className: 'how-bars' });
  const note = say();
  const draw = (wide) => {
    const tries = [1, 2, 3, 4, 6, 12].map((cols) => { const rows = 12 / cols; return { cols, rows, card: Math.max(0, Math.floor(Math.min((wide - GAP * (cols - 1)) / cols, (high - GAP * (rows - 1)) / rows))) }; });
    const best = tries.reduce((a, b) => (b.card > a.card ? b : a));
    table.replaceChildren(...tries.map((t) => {
      const bar = el('i');
      bar.style.setProperty('--full', t.card / 200);
      return el('div', { className: 'how-bar' }, el('span', {}, `${t.cols} across`), bar, el('b', {}, `${t.card}${t === best ? ' ★' : ''}`));
    }));
    note.textContent = `${best.cols} across and ${best.rows} down makes the biggest cards.`;
  };
  draw(700);
  box.append(slider('Screen width', { min: 200, max: 1200, step: 10, value: 700 }, draw), table, note);
}

export default {
  title: 'How Match works',
  pages: [
    {
      title: 'How a computer shuffles',
      text: ['A computer has no hands, so it shuffles with swaps. It starts at the last card, picks any card from the first up to that one, and swaps them. Then it moves back one card and does it again.'],
      demo: swapping,
      word: ['Fisher-Yates shuffle', 'named after two people who described a version of it in 1938, for doing by hand with pencil and paper.'],
    },
    {
      title: 'Is the shuffle fair?',
      text: ['“It looks mixed up” isn’t good enough. To check, shuffle thousands of times and count where the first card, the hen, ends up. If it’s fair, all six places get about the same.'],
      demo: fairness,
      word: ['Bias', 'when something that should be equal leans to one side.'],
    },
    {
      title: 'What the game remembers',
      text: ['The game doesn’t see a hen or a cow. Every card just has a name, and two cards match if their names are the same. Besides the cards, it only has to remember three small things.'],
      demo: remembering,
      more: 'What if you tap a third card before the others turn back? Someone had to decide. In Match they flip back right away, so quick players never wait.',
      word: ['State', 'everything a game has to remember about right now.'],
    },
    {
      title: 'Making cards fit any screen',
      text: ['Phones are thin and iPads are wide. For 12 cards, the game tries every way to make full rows, works out how big the cards would be, and keeps the biggest.'],
      demo: fitting,
      word: ['Brute force', 'trying every answer and keeping the best one. It sounds silly, but it’s a good plan when there are only a few answers.'],
    },
  ],
};
