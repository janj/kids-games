import { loadImages, svg } from '../art.js';
import { isMuted, sounds } from '../common.js';
import { theme } from '../theme.js';
import { button, canvas, el, row, say, slider, squares } from './kit.js';

function flipbook(box, life) {
  const { node, ctx, w, h } = canvas(480, 220, 'A ball bouncing across');
  let rate = 4, time = 0, wait = 1, n = 0;
  const note = say();
  life.frames((dt) => {
    time += dt;
    wait += dt;
    if (wait < 1 / rate - 0.004) return;
    wait = 0;
    n++;
    const across = (time * 0.4) % 2;
    ctx.fillStyle = theme('dusk-top'); ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = theme('ridge-2'); ctx.fillRect(0, h - 20, w, 20);
    ctx.fillStyle = theme('accent'); ctx.beginPath(); ctx.arc(30 + (across > 1 ? 2 - across : across) * (w - 60), h - 42 - Math.abs(Math.sin(time * 3)) * 130, 22, 0, 7); ctx.fill();
    ctx.fillStyle = theme('paper-bright'); ctx.textAlign = 'left'; ctx.font = `700 17px ${theme('font')}`; ctx.fillText(`Picture ${n}`, 14, 28);
  });
  const tell = (v) => { note.textContent = v < 10 ? 'You can see each picture.' : v < 24 ? 'Almost. It’s still a bit jumpy.' : 'Now your eyes join them up. Cartoons and films use 24.'; };
  tell(rate);
  box.append(node, slider('Pictures a second', { min: 1, max: 60, value: rate }, (v) => { rate = v; tell(v); }), note);
}

function pixels(box) {
  const COLORS = ['paper-bright', 'orange', 'ink', 'gold'];
  const start = '0011110001111110112112111111111111333311113333110113311000111100';
  let grid = [...start].map(Number), numbers = true;
  const { board, draw } = squares(8, 64, {
    size: 42,
    tap: (i) => { grid[i] = (grid[i] + 1) % 4; draw(); },
    paint: (cell, i) => { cell.style.backgroundColor = theme(COLORS[grid[i]]); cell.style.color = theme(grid[i] === 2 ? 'paper-bright' : 'ink'); cell.textContent = numbers ? grid[i] : ''; cell.setAttribute('aria-label', `Row ${Math.floor(i / 8) + 1}, column ${(i % 8) + 1}, ${grid[i]}`); },
  });
  const hide = button('Hide the numbers', () => { numbers = !numbers; hide.textContent = numbers ? 'Hide the numbers' : 'Show the numbers'; draw(); });
  box.append(board, say('Tap a square to change its number.'), row(hide, button('Clear', () => { grid = grid.map(() => 0); draw(); }, 'btn plain')));
}

function wiggles(box, life) {
  const { node, ctx, w, h } = canvas(480, 140, 'The wave of the sound');
  const TUNE = [523, 659, 784, 1047];
  const note = say();
  let hz = 440, stop = () => {};
  const draw = () => {
    ctx.fillStyle = theme('dusk-top'); ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = theme('accent'); ctx.lineWidth = 4; ctx.beginPath();
    for (let x = 0; x <= w; x += 2) ctx.lineTo(x, h / 2 + Math.sin((x / w) * hz * 0.1) * 50);
    ctx.stroke();
  };
  const quiet = () => { note.textContent = isMuted() ? 'The sound is off. Close this and tap the speaker to turn it on.' : ''; return isMuted(); };
  const input = slider('Wiggles a second', { min: 100, max: 1200, step: 10, value: hz }, (v) => { stop(); hz = v; draw(); });
  draw();
  // These play their own sound, without the usual tap.
  const quietly = (label, on, className) => { const b = el('button', { type: 'button', className }, label); b.addEventListener('click', on); return b; };
  box.append(node, input, row(quietly('Play it', () => { stop(); if (!quiet()) sounds.tone(hz); }, 'btn'), quietly('Play the winning tune', () => {
    stop();
    if (quiet()) return;
    let i = 0;
    const next = () => { if (i === TUNE.length) { stop(); note.textContent = 'You hear this one, faster, when you win.'; return; } sounds.tone(TUNE[i]); note.textContent = TUNE.slice(0, i + 1).join(', '); i++; };
    next();
    stop = life.every(350, next);
  }, 'btn plain')), note);
}

function orders(box, life) {
  const N = 5, HAY = [6, 7, 12, 18, 3], EGG = 14;
  const WAYS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  let steps = [], me, stop = () => {}, now = -1;
  const note = say('Get the chick to the eggs without bumping into hay.');
  const reset = () => { stop(); me = { x: 0, y: 4, way: 0 }; now = -1; };
  reset();
  const { board, draw } = squares(N, N * N, {
    size: 62,
    paint: (cell, i) => {
      const here = me.y * N + me.x === i;
      cell.className = `how-cell ${HAY.includes(i) ? 'hay' : here ? 'lit' : ''}`;
      cell.replaceChildren();
      if (here) {
        const face = el('span');
        face.innerHTML = svg('chick');
        face.style.width = '70%';
        face.style.transform = `rotate(${me.way * 90}deg)`;
        cell.append(face);
      } else if (HAY.includes(i)) cell.innerHTML = svg('straw');
      else if (i === EGG) cell.innerHTML = svg('eggs');
    },
  });
  const list = el('div', { className: 'how-row' });
  const tell = () => list.replaceChildren(...(steps.length ? steps.map((s, i) => { const t = el('span', { className: 'tab' }, `${i + 1}. ${s}`); t.style.minHeight = '0'; t.setAttribute('aria-pressed', i === now); return t; }) : [el('span', { className: 'note' }, 'No orders yet.')]));
  tell();
  const add = (s) => button(s, () => { if (steps.length >= 16) { note.textContent = 'That’s plenty! Try it with 16 orders or fewer.'; return; } reset(); steps.push(s); tell(); draw(); }, 'btn plain');
  const run = () => {
    reset();
    draw();
    if (!steps.length) { note.textContent = 'It did nothing, because you told it nothing.'; return; }
    note.textContent = 'Following your orders…';
    stop = life.every(420, () => {
      now++;
      if (now >= steps.length) { stop(); now = -1; tell(); note.textContent = 'It did all you said, and stopped. It isn’t there yet. What’s missing?'; return; }
      tell();
      if (steps[now] === 'Turn right') me.way = (me.way + 1) % 4;
      else if (steps[now] === 'Turn left') me.way = (me.way + 3) % 4;
      else {
        const x = me.x + WAYS[me.way][0], y = me.y + WAYS[me.way][1];
        if (x < 0 || y < 0 || x >= N || y >= N || HAY.includes(y * N + x)) { stop(); note.textContent = `Bump! Order ${now + 1} has a bug. Fix it and run it again.`; sounds.oops(); return; }
        me.x = x; me.y = y;
      }
      draw();
      if (me.y * N + me.x === EGG) { stop(); note.textContent = `You wrote a program that works, with ${steps.length} orders!`; sounds.win(); }
    });
  };
  box.append(board, list, row(add('Forward'), add('Turn left'), add('Turn right')), row(button('Run', run), button('Take one back', () => { reset(); steps.pop(); tell(); draw(); }, 'btn plain')), note);
}

function tuning(box, life) {
  const { node, ctx, w, h } = canvas(480, 220, 'A hen jumping over hay. Tap to jump.', { touch: true });
  let images, up = 0, speed = 0, hay = w, score = 0, hit = 0;
  const set = { jump: 380, pull: 500, run: 170 };
  const note = say('Tap the picture, or the button, to jump.');
  loadImages(['hen', 'straw']).then((i) => { images = i; });
  const jump = () => { if (up === 0) { speed = set.jump; sounds.tap(); } };
  node.addEventListener('pointerdown', jump);
  life.frames((dt) => {
    if (up > 0 || speed > 0) { up += speed * dt; speed -= set.pull * dt; if (up <= 0) up = speed = 0; }
    hay -= set.run * dt;
    if (hit > 0) hit -= dt;
    else if (Math.abs(hay - 90) < 34 && up < 34) { hit = 1; note.textContent = `Bonk! You cleared ${score}.`; score = 0; hay = w + 40; }
    if (hay < -30) { hay = w + 30; score++; note.textContent = `${score} in a row.`; }
    ctx.fillStyle = theme('catch-glow'); ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = theme('ridge-3'); ctx.fillRect(0, h - 24, w, 24);
    ctx.fillStyle = theme('hay'); ctx.beginPath(); ctx.roundRect(hay - 22, h - 62, 44, 40, 8); ctx.fill();
    if (!images) return;
    ctx.drawImage(images.straw, hay - 20, h - 60, 40, 36);
    ctx.save(); ctx.translate(90, h - 50 - up); if (hit > 0) ctx.rotate(-hit); ctx.drawImage(images.hen, -30, -30, 60, 60); ctx.restore();
  });
  box.append(node, note, button('Jump', jump), slider('Jump power', { min: 150, max: 800, step: 10, value: set.jump }, (v) => { set.jump = v; }), slider('Gravity', { min: 200, max: 2400, step: 50, value: set.pull }, (v) => { set.pull = v; }), slider('Running speed', { min: 80, max: 500, step: 10, value: set.run }, (v) => { set.run = v; }));
}

function games(box, life, open) {
  const GAMES = [['petaluma', 'Petaluma', 'boat'], ['stack', 'Stack', 'crystal'], ['draw', 'Draw', 'pencil'], ['match', 'Match', 'eggs'], ['catch', 'Catch', 'basket'], ['sudoku', 'Sudoku', 'bolt'], ['eggsweeper', 'Eggsweeper', 'rotten'], ['bloom', 'Bloom', 'hedgehog']];
  box.append(el('div', { className: 'how-games' }, GAMES.map(([id, name, art]) => { const picture = el('span'); picture.innerHTML = svg(art); return el('button', { type: 'button', on: () => open(id) }, picture, name); })));
}

export default {
  title: 'How games are made',
  pages: [
    {
      title: 'A game is a flip book',
      text: ['It looks like things are moving, but a game is one still picture after another. About 60 times a second it does the same three things: checks what your fingers did, works out what changed, and draws a new picture.'],
      demo: flipbook,
      more: 'The ball crosses the screen just as fast either way. You only see more or less of the trip.',
      word: ['Game loop', 'those three steps, over and over, until you stop playing.'],
    },
    {
      title: 'Everything is a number',
      text: ['A computer can’t see a face or a color. It only has numbers, so a game has to turn everything into them. This picture is 64 numbers. 0 means empty, 1 orange, 2 black and 3 gold.'],
      demo: pixels,
      more: 'An iPad’s screen has millions of these squares, each too small to see.',
      word: ['Pixel', 'one tiny square of a picture. It’s short for “picture element”.'],
    },
    {
      title: 'Even the sounds',
      text: ['There are no recordings in these games. Sound is air wiggling, so the game says how many times a second it should wiggle, and the speaker does it. More wiggles make a higher note.'],
      demo: wiggles,
      word: ['Frequency', 'how many wiggles in a second. It’s measured in hertz, so 440 hertz is 440 wiggles.'],
    },
    {
      title: 'Computers do exactly what you say',
      text: ['A game is made of orders, in order. The computer follows every one, even the wrong ones, and never guesses what you meant. Try it: give the chick its orders, then run them.'],
      demo: orders,
      word: ['Bug', 'a mistake in the orders. Everyone who makes games makes them. Finding and fixing them is a big part of the job.'],
    },
    {
      title: 'Change one thing, play again',
      text: ['When a game works, it still might not be fun. Somebody chose how high you jump and how fast things come at you, and you can’t tell if they chose well by thinking about it. You have to play. This jump feels floaty. Can you make it feel good?'],
      demo: tuning,
      more: 'Change one number at a time, or you won’t know which one helped. Then let someone else try it, and watch without helping.',
      word: ['Playtesting', 'playing to find out what to change.'],
    },
    {
      title: 'Now look inside each game',
      text: ['Every game here has its own tricks. Pick one, or tap the ? while you’re playing.'],
      demo: games,
      more: 'Which rule would you change? If you have an idea for a game of your own, start by writing down what your finger does, over and over.',
    },
  ],
};
