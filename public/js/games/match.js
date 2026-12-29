import { FRIENDS, svg } from '../art.js';
import { load, save, sounds } from '../common.js';
import { finished, standing, standingText, started } from '../scores.js';

const GAP = 14;
const table = document.querySelector('#table');
const done = document.querySelector('#done');
const levels = [...document.querySelectorAll('.levels button')];
let pairs = load('match-pairs', 6);
if (!levels.some((b) => Number(b.dataset.pairs) === pairs)) pairs = 6;
let open = [];
let found = 0;
let turns = 0;
let game = 0; // goes up with each deal, so an old timer can't touch new cards

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// The biggest square cards that fit, with every row full.
function fit() {
  const { width, height } = table.getBoundingClientRect();
  const count = pairs * 2;
  let best = { card: 0, cols: 1 };
  for (let cols = 1; cols <= count; cols++) {
    if (count % cols) continue;
    const rows = count / cols;
    const card = Math.floor(Math.min((width - GAP * (cols - 1)) / cols, (height - GAP * (rows - 1)) / rows, 230));
    if (card > best.card) best = { card, cols };
  }
  table.style.setProperty('--cols', best.cols);
  table.style.setProperty('--card', `${best.card}px`);
}

function label(card, i) {
  card.setAttribute('aria-label', card.classList.contains('up') ? card.dataset.name : `Card ${i + 1}`);
}
function turn(card, up) {
  card.classList.toggle('up', up);
  label(card, [...table.children].indexOf(card));
}

function deal() {
  started();
  document.querySelector('[data-who]').dataset.board = `match-${pairs}`;
  game++;
  open = [];
  found = turns = 0;
  done.hidden = true;
  levels.forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.pairs) === pairs));
  const names = shuffle([...FRIENDS]).slice(0, pairs);
  table.replaceChildren(...shuffle([...names, ...names]).map((name, i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.dataset.name = name;
    // The picture is added only when the card turns over.
    card.innerHTML = '<span><span class="face back"></span><span class="face front"></span></span>';
    card.addEventListener('click', () => pick(card));
    label(card, i);
    return card;
  }));
  fit();
}

function pick(card) {
  if (card.classList.contains('up')) return;
  // A third tap doesn't wait: it turns the last two back over right away.
  if (open.length === 2) closeOpen();
  card.querySelector('.front').innerHTML = svg(card.dataset.name);
  turn(card, true);
  open.push(card);
  sounds.tap();
  if (open.length < 2) return;
  turns++;
  const [a, b] = open;
  const thisGame = game;
  if (a.dataset.name === b.dataset.name) {
    open = [];
    found++;
    const last = found === pairs;
    setTimeout(() => {
      if (thisGame !== game) return;
      a.classList.add('found');
      b.classList.add('found');
      if (!last) sounds.match();
    }, 320);
    if (last) setTimeout(() => { if (thisGame === game) finish(); }, 950);
  } else {
    setTimeout(() => { if (thisGame === game && open[0] === a && open[1] === b) closeOpen(); }, 1200);
  }
}
function closeOpen() {
  open.forEach((card) => turn(card, false));
  open = [];
}

function showResult() {
  document.querySelector('#result').textContent = `${turns} turns. ${standingText()}`;
}
// Switching players on the result screen moves the score, so the words change too.
document.addEventListener('player', () => { if (standing()) showResult(); });
function finish() {
  finished(`match-${pairs}`, turns);
  showResult();
  const parade = document.querySelector('#parade');
  parade.innerHTML = [...new Set([...table.children].map((c) => c.dataset.name))].slice(0, 4).map((n) => `<span>${svg(n)}</span>`).join('');
  done.hidden = false;
  sounds.win();
}

levels.forEach((button) => button.addEventListener('click', () => {
  pairs = Number(button.dataset.pairs);
  save('match-pairs', pairs);
  sounds.tap();
  deal();
}));
document.querySelector('#again').addEventListener('click', () => { sounds.tap(); deal(); });
new ResizeObserver(fit).observe(table);
deal();
