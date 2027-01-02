import { theme } from '../theme.js';
import { button, canvas, choices, el, row, say, slider, squares } from './kit.js';

const COLORS = [['red', '#e4472e'], ['blue', '#2f8fdc'], ['green', '#3f9a4a'], ['purple', '#8a4fc9']];

// A line through points, the way Draw does it: each curve goes between the middles of two joins.
function trace(ctx, p, how = 'curves') {
  if (p.length < 2) { ctx.beginPath(); ctx.arc(p[0][0], p[0][1], ctx.lineWidth / 2, 0, 7); ctx.fillStyle = ctx.strokeStyle; ctx.fill(); return; }
  ctx.beginPath();
  ctx.moveTo(...p[0]);
  for (let i = 1; i < p.length; i++) {
    if (how === 'curves' && i < p.length - 1) ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    else ctx.lineTo(...p[i]);
  }
  ctx.stroke();
}
// Paper to draw on. begin() gives the points to add to, and every() is run after each new one.
function paper(label, { apart = 3, begin, every, done = () => {} }) {
  const pad = canvas(520, 260, label, { touch: true });
  pad.ctx.lineCap = pad.ctx.lineJoin = 'round';
  let line = null;
  pad.node.addEventListener('pointerdown', (e) => { e.preventDefault(); pad.node.setPointerCapture(e.pointerId); line = begin(); line.push(pad.at(e)); every(); });
  pad.node.addEventListener('pointermove', (e) => { if (!line) return; const [x, y] = pad.at(e); const [px, py] = line.at(-1); if (Math.hypot(x - px, y - py) < apart) return; line.push([x, y]); every(); });
  for (const type of ['pointerup', 'pointercancel']) pad.node.addEventListener(type, () => { if (line) { line = null; done(); } });
  return pad;
}
const clear = (pad, color = '#ffffff') => { pad.ctx.fillStyle = color; pad.ctx.fillRect(0, 0, pad.w, pad.h); };

function listing(box, life) {
  let ops = [], stop = () => {};
  const list = el('ol', { className: 'how-list' });
  const note = say('Draw a few lines.');
  const draw = (upTo = Infinity) => {
    clear(pad);
    let n = 0;
    for (const op of ops) { pad.ctx.strokeStyle = op.color[1]; pad.ctx.lineWidth = 12; const some = op.p.slice(0, Math.max(0, upTo - n)); if (some.length) trace(pad.ctx, some); n += op.p.length; }
  };
  const tell = () => list.replaceChildren(...ops.slice(-4).map((op) => { const dab = el('span', { className: 'how-dab' }); dab.style.backgroundColor = op.color[1]; return el('li', {}, dab, `Line ${ops.indexOf(op) + 1}: ${op.color[0]}, through ${op.p.length} ${op.p.length === 1 ? 'dot' : 'dots'}`); }));
  const pad = paper('Paper to draw on', { begin: () => { stop(); const op = { color: COLORS[ops.length % 4], p: [] }; ops.push(op); return op.p; }, every: () => { draw(); tell(); }, done: () => { note.textContent = 'That line is on the list now.'; } });
  draw();
  box.append(pad.node, list, note, row(
    button('Undo', () => { stop(); if (!ops.length) return; ops.pop(); draw(); tell(); note.textContent = 'Crossed the last line off, wiped the paper and drew the rest again.'; }, 'btn plain'),
    button('Play it back', () => { stop(); const all = ops.reduce((n, op) => n + op.p.length, 0); let n = 0; if (all) stop = life.every(16, () => { draw(n += Math.max(1, Math.ceil(all / 200))); if (n >= all) stop(); }); })));
}

function joining(box) {
  let how = 'dots', p = [[60, 190], [95, 95], [150, 60], [205, 110], [240, 185], [300, 205], [355, 140], [400, 70], [460, 90]];
  const draw = () => {
    clear(pad);
    pad.ctx.strokeStyle = COLORS[1][1]; pad.ctx.lineWidth = 9;
    if (how !== 'dots') trace(pad.ctx, p, how);
    pad.ctx.fillStyle = theme('ink');
    for (const [x, y] of p) { pad.ctx.beginPath(); pad.ctx.arc(x, y, 4, 0, 7); pad.ctx.fill(); }
  };
  const pad = paper('Paper that shows the dots in your line', { apart: 40, begin: () => (p = []), every: draw });
  draw();
  box.append(choices([['dots', 'Dots'], ['lines', 'Straight lines'], ['curves', 'Curves']], how, (v) => { how = v; draw(); }), pad.node, say('Draw your own wiggle, then switch between them.'));
}

function erasing(box) {
  const wave = (y) => Array.from({ length: 24 }, (_, i) => [30 + i * 20, y + Math.sin(i / 2) * 30]);
  const ops = [['#2f8fdc', 40, wave(90)], ['#e4472e', 40, wave(170)]];
  let color = '#ffffff';
  const draw = () => { clear(pad, color); for (const [c, wide, p] of ops) { pad.ctx.strokeStyle = c; pad.ctx.lineWidth = wide; trace(pad.ctx, p); } };
  const pad = paper('Paper to erase on', { begin: () => { const p = []; ops.push(['#ffffff', 28, p]); return p; }, every: draw });
  draw();
  box.append(pad.node, say('Your finger is an eraser. Rub out a bit, then change the paper.'), choices([['#ffffff', 'White paper'], [theme('accent'), 'Yellow paper']], color, (v) => { color = v; draw(); }));
}

function rainbow(box) {
  let step = 5, p = Array.from({ length: 160 }, (_, i) => [20 + i * 3, 130 + Math.sin(i / 14) * 80]);
  const note = say();
  const draw = () => {
    clear(pad);
    pad.ctx.lineWidth = 26;
    for (let i = 1; i < p.length; i++) { pad.ctx.strokeStyle = `hsl(${(i * step) % 360} 88% 55%)`; pad.ctx.beginPath(); pad.ctx.moveTo(...p[i - 1]); pad.ctx.lineTo(...p[i]); pad.ctx.stroke(); }
    note.textContent = step ? `The whole rainbow comes round again every ${Math.round(360 / step)} dots.` : 'No turning, so no rainbow.';
  };
  const pad = paper('Paper with a rainbow brush', { begin: () => (p = []), every: draw });
  draw();
  box.append(pad.node, slider('Turn the wheel by', { min: 0, max: 60, value: step, show: (v) => `${v}°` }, (v) => { step = v; draw(); }), note);
}

function pouring(box, life) {
  const COLS = 11, MIDDLE = 38;
  const drawing = ['...........', '..#######..', '..#.....#..', '..#.....#..', '..#.....#..', '..#######..', '...........'].join('');
  let walls, wet, stop = () => {};
  const note = say();
  const start = () => { stop(); walls = [...drawing].map((c) => c === '#'); wet = new Set(); note.textContent = 'Pour some paint. Then tap a dark square to make a gap, and pour again.'; };
  start();
  const { board, draw } = squares(COLS, drawing.length, {
    size: 44,
    tap: (i) => { stop(); wet = new Set(); walls[i] = !walls[i]; draw(); },
    paint: (cell, i) => { cell.style.backgroundColor = walls[i] ? theme('ink') : wet.has(i) ? COLORS[1][1] : '#ffffff'; cell.setAttribute('aria-label', `Row ${Math.floor(i / COLS) + 1}, column ${(i % COLS) + 1}, ${walls[i] ? 'line' : wet.has(i) ? 'paint' : 'paper'}`); },
  });
  const pour = () => {
    stop();
    walls[MIDDLE] = false;
    wet = new Set([MIDDLE]);
    let edge = [MIDDLE];
    draw();
    stop = life.every(120, () => {
      edge = [...new Set(edge.flatMap((i) => [i % COLS ? i - 1 : -1, i % COLS < COLS - 1 ? i + 1 : -1, i - COLS, i + COLS]))].filter((i) => i >= 0 && i < walls.length && !walls[i] && !wet.has(i));
      edge.forEach((i) => wet.add(i));
      draw();
      if (edge.length) return;
      stop();
      note.textContent = wet.has(0) ? 'It leaked! One gap is enough.' : `It stopped at the lines, after ${wet.size} squares.`;
    });
  };
  box.append(board, note, row(button('Pour paint', pour), button('Start again', () => { start(); draw(); }, 'btn plain')));
}

export default {
  title: 'How Draw works',
  pages: [
    {
      title: 'Your picture is a list',
      text: ['Draw doesn’t save a photo of your picture. It keeps a list of what you did: this color, this thickness, through these dots. To show the picture, it goes down the list and draws it all again, too fast to see.'],
      demo: listing,
      more: 'That makes undo easy. It also means your picture stays sharp when you turn the iPad, or zoom in on a coloring page.',
      word: ['Undo', 'for an app, forgetting the last thing on the list and doing everything else over.'],
    },
    {
      title: 'Joining the dots',
      text: ['The iPad never sees a line. It only tells the game where your finger is, many times a second. If you’re quick, the dots are far apart, and joining them with straight lines looks pointy. So Draw bends each piece toward the next.'],
      demo: joining,
      word: ['Bézier curve', 'a smooth line made from a few points. Pierre Bézier used them to design cars at Renault. Most letters on this screen are made of them too.'],
    },
    {
      title: 'The eraser is a trick',
      text: ['You’d think an eraser takes paint away. This one adds more: it’s a white line, twice as thick as your brush. On white paper, nobody can tell.'],
      demo: erasing,
      more: 'Simple tricks like this are everywhere in games. If it looks right, it’s right, until someone changes the paper.',
      word: ['Illusion', 'looking like one thing while doing another.'],
    },
    {
      title: 'How to mix a rainbow',
      text: ['All the bright colors can sit around a wheel, from red through green and blue back to red. The rainbow brush turns the wheel 5 degrees for each new dot. A full turn is 360 degrees.'],
      demo: rainbow,
      word: ['Hue', 'where a color sits on the wheel. Red is 0, green is 120 and blue is 240.'],
    },
    {
      title: 'How paint stays inside the lines',
      text: ['On a coloring page, one tap fills a whole shape. The paint spreads from square to square, up, down, left and right, and stops at anything dark. It doesn’t know what a rocket is. It only knows where it can’t go.'],
      demo: pouring,
      more: 'Every coloring page is 1,000 squares wide and 1,000 tall. Draw works out all the shapes when you open the page, so a tap fills right away. Zooming in makes the page look bigger, but the squares stay the same.',
      word: ['Flood fill', 'spreading to every neighbor until there’s a wall in the way.'],
    },
  ],
};
