import { loadImages } from '../art.js';
import { BULB_POINTS, DAY, Game, SIZE, SURPRISES, flood, spot } from '../games/bloom-rules.js';
import { theme } from '../theme.js';
import { button, canvas, choices, el, row, say, slider, squares } from './kit.js';

function pouring(box) {
  const W = 9, H = 7;
  const seeds = new Set([20, 21, 22, 23, 29, 32, 38, 41, 47, 49, 50]); // one square short of a loop
  let wet = null;
  const note = say('There is a gap in the seeds. Pour the water, then tap the gap to close it.');
  const { board, draw } = squares(W, W * H, {
    size: 44,
    tap: (i) => { if (!seeds.delete(i)) seeds.add(i); wet = null; note.textContent = 'Now pour the water.'; draw(); },
    paint: (cell, i) => { cell.style.background = theme(seeds.has(i) ? 'bloom-hedgehog-bed' : !wet ? 'bloom-grass' : wet[i] ? 'river' : 'bloom-hedgehog'); cell.ariaLabel = `Square ${i + 1}`; },
  });
  const pour = () => {
    wet = flood(W, H, (i) => seeds.has(i));
    const dry = wet.reduce((n, w, i) => n + (!w && !seeds.has(i)), 0);
    note.textContent = dry ? `${dry} dry ${dry === 1 ? 'square' : 'squares'}! Those turn into flowers.` : 'The water got in everywhere, so nothing is inside.';
    draw();
  };
  box.append(board, row(button('Pour the water', pour), button('Clear', () => { seeds.clear(); wet = null; note.textContent = 'Tap squares to sow seeds.'; draw(); }, 'btn plain')), note);
}

function planning(box) {
  const { node, ctx, w, h } = canvas(360, 360, 'The path a mole plans, out of its garden and back');
  const note = say();
  const game = new Game('meadow');
  const mole = game.walkers[1];
  const s = w / 26, left = SIZE - 26;
  const plan = () => {
    const path = game.outing(mole);
    ctx.fillStyle = theme('bloom-grass'); ctx.fillRect(0, 0, w, h);
    game.owner.forEach((o, i) => { const [x, y] = spot(i); if (o === mole.id) { ctx.fillStyle = theme('bloom-mole'); ctx.fillRect((x - left) * s, y * s, s + 0.5, s + 0.5); } });
    path.forEach((i, n) => { const [x, y] = spot(i); ctx.fillStyle = theme(n === path.length - 1 ? 'gold' : 'bloom-mole-bed'); ctx.beginPath(); ctx.arc((x - left + 0.5) * s, (y + 0.5) * s, s * 0.38, 0, 7); ctx.fill(); });
    const [x, y] = spot(mole.cell);
    pictures.then((i) => ctx.drawImage(i.mole, (x - left) * s - 14, y * s - 18, 42, 42));
    note.textContent = `This trip is ${path.length} squares long.`;
  };
  const pictures = loadImages(['mole']);
  box.append(node, slider('How daring', { min: 2, max: 12, value: game.rules.loop }, (v) => { game.rules.loop = v; plan(); }), button('Plan another', plan), note);
  plan();
}

const SAYS = { rabbit: 'a hungry rabbit', bulbs: 'new bulbs', gust: 'a gust of wind' };
function days(box) {
  const list = el('ol', { className: 'how-list' });
  const note = say();
  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  let seen = 0;
  const plan = () => {
    const { plans } = new Game('meadow');
    list.replaceChildren(...plans.map((p) => el('li', {}, `With ${clock(DAY - p.at)} left: ${SAYS[p.kind]}`)));
    note.textContent = `Day ${++seen}. Always ${SURPRISES.length} surprises, never at quite the same time.`;
  };
  plan();
  box.append(list, button('Plan another day', plan), note);
}

function watching(box, life) {
  const { node, ctx, w, h } = canvas(480, 280, 'A hedgehog walking around a big meadow');
  let by = 'hedgehog', t = 0, images;
  loadImages(['hedgehog', 'bulb']).then((i) => { images = i; });
  life.frames((dt) => {
    t += dt;
    const x = 480 + Math.cos(t * 0.7) * 330, y = 280 + Math.sin(t * 0.7) * 170;
    const [ex, ey] = by === 'hedgehog' ? [x, y] : [480, 280];
    ctx.fillStyle = theme('bloom-grass'); ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w / 2 - ex, h / 2 - ey);
    ctx.fillStyle = theme('river'); ctx.beginPath(); ctx.arc(480, 280, 70, 0, 7); ctx.fill();
    ctx.fillStyle = theme('bloom-tuft'); for (let n = 0; n < 60; n++) ctx.fillRect((n * 173) % 1100 - 60, (n * 97) % 700 - 60, 12, 12);
    if (images) { for (const [a, b] of [[160, 120], [800, 130], [200, 450], [780, 440]]) ctx.drawImage(images.bulb, a, b, 40, 40); ctx.save(); ctx.translate(x, y); ctx.scale(Math.sin(t * 0.7) > 0 ? -1 : 1, 1); ctx.drawImage(images.hedgehog, -32, -32, 64, 64); ctx.restore(); }
    ctx.restore();
  });
  box.append(choices([['hedgehog', 'Follow the hedgehog'], ['meadow', 'Stay still']], by, (v) => { by = v; }), node);
}

export default {
  title: 'How Bloom works',
  pages: [
    {
      title: 'What counts as inside?',
      text: ['You can see at a glance what’s inside a loop. A computer can’t. So when you get back to your garden, the game pours pretend water in from the edges of the meadow. Your flowers and seeds hold it back. Any square that stays dry must be inside.'],
      demo: pouring,
      more: `The water is why a loop against the fence doesn’t count until you walk along the fence too. Every square is a point, and a bulb inside your loop is ${BULB_POINTS}.`,
      word: ['Flood fill', 'spreading from square to square until something stops you. Coloring apps use it too.'],
    },
    {
      title: 'What is the mole thinking?',
      text: ['Not much! It picks a way out, a way across, and the shortest way home that isn’t over its own seeds. Twice a second it looks around. If someone is close, it may hurry home. If it sees your seeds, it may go for them.'],
      demo: planning,
      more: 'A daring mole wins more land, but its seeds are out for longer. On Wild, the others go further, see further, and are nearly as fast as you.',
      word: ['Pathfinding', 'how a game works out a way from here to there, around the things in between.'],
    },
    {
      title: 'Planning a surprise',
      text: ['Before the day starts, the game shuffles its surprises and picks a time for each. If it only rolled dice all day, you might get three rabbits at once, or a day when nothing happens.'],
      demo: days,
      more: 'Seed pods are luckier. What’s inside isn’t decided until someone touches one, and the others can take them too.',
      word: ['Random, within limits', 'most games do this. Real luck often feels unfair.'],
    },
    {
      title: 'The meadow is bigger than the screen',
      text: ['The hedgehog really moves across the meadow. But the game slides the whole picture the other way, so that you always see what’s around you.'],
      demo: watching,
      more: 'The little map in the corner shows the rest.',
      word: ['Camera', 'the part of the world a game shows you. There’s no real camera, only numbers for where to look.'],
    },
  ],
};
