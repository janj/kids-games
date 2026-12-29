import { bitmap, portrait } from '../games/island-art.js';
import { H, W, makeWorld } from '../games/island-world.js';
import { theme } from '../theme.js';
import { button, canvas, choices, el, row, say, shuffled, slider } from './kit.js';

const GROUND = { hill: 'summer-tuft', rail: 'ballast', bridge: 'deck', river: 'river', pond: 'river', road: 'road', walk: 'walk', sand: 'sand', grass: 'spring-grass' };

function finding(box, life) {
  const world = makeWorld();
  const s = 10;
  const { node, ctx, at } = canvas(W * s, H * s, 'A map of the town. Tap a place to walk there.', { touch: true });
  const note = say('You’re the red dot. Tap anywhere in town.');
  let me = [...world.start], order = [], path = [], shown = 0, walked = 0, stop = () => {};
  const map = document.createElement('canvas');
  map.width = W * s; map.height = H * s;
  const g = map.getContext('2d');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { g.fillStyle = theme(GROUND[world.at(x, y)]); g.fillRect(x * s, y * s, s, s); }
  g.fillStyle = theme('brick'); for (const b of world.buildings) g.fillRect(b.x * s, b.y * s, b.w * s, b.h * s);
  g.fillStyle = theme('pine'); for (const t of world.trees) { g.beginPath(); g.arc((t.x + 0.5) * s, (t.y + 0.5) * s, s * 0.5, 0, 7); g.fill(); }
  const draw = () => {
    ctx.drawImage(map, 0, 0);
    ctx.fillStyle = theme('accent', 0.55);
    for (let i = 0; i < shown; i++) ctx.fillRect(order[i][0] * s, order[i][1] * s, s, s);
    ctx.strokeStyle = theme('ink'); ctx.lineWidth = 4; ctx.lineJoin = 'round';
    if (shown === order.length && path.length) { ctx.beginPath(); ctx.moveTo(me[0] * s, me[1] * s); for (const [x, y] of path.slice(walked)) ctx.lineTo(x * s, y * s); ctx.stroke(); }
    ctx.fillStyle = theme('red'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(me[0] * s, me[1] * s, 7, 0, 7); ctx.fill(); ctx.stroke();
  };
  const go = (x, y) => {
    stop();
    order = []; shown = walked = 0;
    // The town's own way of finding a path. It asks about each square in the order it reaches them.
    const found = world.route(me[0], me[1], (sx, sy) => { order.push([sx, sy]); return Math.max(0, Math.hypot(sx + 0.5 - x, sy + 0.5 - y) - 0.71); });
    path = found.path;
    note.textContent = 'Spreading out, looking for the way…';
    let rest = 0;
    stop = life.frames((dt) => {
      if (shown < order.length) {
        shown = Math.min(order.length, shown + Math.ceil(dt * 900));
        if (shown === order.length) note.textContent = `${found.score > 0 ? 'You can’t stand there, so this is as close as you can get.' : 'Found it!'} It looked at ${order.length} squares to find a walk of ${path.length}.`;
      } else if ((rest += dt) > 0.05) { rest = 0; if (walked < path.length) me = [...path[walked++]]; else stop(); }
      draw();
    });
  };
  node.addEventListener('pointerdown', (e) => { const [x, y] = at(e); go(x / s, y / s); });
  draw();
  box.append(node, note);
}

function layering(box, life) {
  const { node, ctx, w, h } = canvas(480, 280, 'A cat walking around a tree and a house');
  const cat = 'animal:cat:#2e74a8';
  let sorted = true, y = 215;
  const note = say();
  const put = (id, x, feet, wide) => { const image = bitmap(id); const tall = (wide * image.height) / image.width; ctx.drawImage(image, x - wide / 2, feet - tall, wide, tall); };
  const tell = () => { note.textContent = !sorted ? 'The cat was painted first, so it’s behind everything, even when it should be in front.' : y > 200 ? 'Its feet are lower than both, so it’s painted last, in front.' : y > 160 ? 'In front of the house, behind the tree.' : 'Its feet are the highest, so it’s painted first, behind both.'; };
  tell();
  life.frames(() => {
    ctx.fillStyle = theme('spring-grass'); ctx.fillRect(0, 0, w, h);
    const things = [[y, () => put(cat, 245, y, 70)], [160, () => put('house:zuzu', 185, 160, 140)], [200, () => put('tree:spring:apple', 290, 200, 110)]];
    if (sorted) things.sort((a, b) => a[0] - b[0]);
    things.forEach(([, paint]) => paint());
  });
  box.append(choices([[true, 'Back to front'], [false, 'Any old order']], sorted, (v) => { sorted = v; tell(); }), node, slider('Walk the cat', { min: 120, max: 265, value: y, show: () => '' }, (v) => { y = v; tell(); }), note);
}

function tickets(box) {
  // The same as the river in the game: 3 tickets for each common fish, 2 for each uncommon and 1 for each rare one.
  const KINDS = [['Common', 3, 'go'], ['Uncommon', 2, 'blue-mid'], ['Rare', 1, 'accent']];
  let many = 1, got = [0, 0, 0];
  const bars = el('div', { className: 'how-bars' });
  const hat = el('div', { className: 'how-row' });
  const note = say();
  const tickets = () => [...KINDS.flatMap(([, n], k) => Array(k === 2 ? n * many : n).fill(k))];
  const draw = () => {
    const all = got.reduce((a, b) => a + b);
    hat.replaceChildren(...tickets().map((k) => { const t = el('span', { className: 'how-dab' }); t.style.backgroundColor = theme(KINDS[k][2]); return t; }));
    bars.replaceChildren(...KINDS.map(([name], k) => {
      const bar = el('i');
      bar.style.setProperty('--full', all ? got[k] / all : 0);
      return el('div', { className: 'how-bar' }, el('span', {}, name), bar, el('b', {}, String(got[k])));
    }));
  };
  const pull = (times) => { const from = tickets(); for (let i = 0; i < times; i++) got[from[Math.floor(Math.random() * from.length)]]++; draw(); note.textContent = times === 1 ? 'One ticket out, and back in the hat.' : `The rare fish has ${many} of ${from.length} tickets.`; };
  const reset = () => { got = [0, 0, 0]; draw(); note.textContent = 'The dots are the tickets in the hat: green, blue and yellow.'; };
  reset();
  box.append(hat, bars, note, row(button('Pull one', () => pull(1)), button('Pull 100', () => pull(100))), slider('Tickets for the rare fish', { min: 1, max: 10, value: 1 }, (v) => { many = v; reset(); }));
}

function wandering(box, life) {
  const { node, ctx, w, h } = canvas(480, 300, 'Two neighbors wandering near their homes');
  const s = 34;
  const near = (home) => { for (;;) { const x = Math.random() * 8 - 4, y = Math.random() * 8 - 4; if (Math.hypot(x, y) < 4) return [home[0] + x * s, Math.max(70, Math.min(h - 10, home[1] + y * s))]; } };
  let count = 1;
  const make = (id, x) => ({ id: portrait(id), home: [x, 170], at: [x, 170], to: null, hold: 1 });
  let all = [];
  const fill = () => { all = ['moss', 'zuzu', 'biscuit', 'juniper'].slice(0, count).map((id, i) => make(id, count === 1 ? w / 2 : 150 + (i * (w - 300)) / (count - 1))); };
  fill();
  const note = say();
  life.frames((dt) => {
    ctx.fillStyle = theme('spring-grass'); ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = theme('paper-bright'); ctx.lineWidth = 2; ctx.setLineDash([6, 8]);
    for (const n of all) { ctx.beginPath(); ctx.arc(...n.home, 4 * s, 0, 7); ctx.stroke(); }
    ctx.setLineDash([]);
    for (const n of all) {
      if (n.to) {
        const dx = n.to[0] - n.at[0], dy = n.to[1] - n.at[1], d = Math.hypot(dx, dy), go = 1.3 * s * dt;
        n.flip = dx < 0;
        if (d <= go) { n.to = null; n.hold = 2 + Math.random() * 5; } else n.at = [n.at[0] + (dx / d) * go, n.at[1] + (dy / d) * go];
      } else if ((n.hold -= dt) <= 0) n.to = near(n.home);
    }
    ctx.textAlign = 'center';
    for (const n of [...all].sort((a, b) => a.at[1] - b.at[1])) {
      const image = bitmap(n.id);
      if (n.to) { ctx.fillStyle = theme('red'); ctx.beginPath(); ctx.arc(...n.to, 4, 0, 7); ctx.fill(); }
      ctx.save(); ctx.translate(...n.at); if (n.flip) ctx.scale(-1, 1); ctx.drawImage(image, -22, -64, 44, 66); ctx.restore();
    }
    const words = all[0].to ? 'walking to the red dot' : `waiting ${Math.ceil(all[0].hold)}…`;
    if (note.dataset.words !== words) { note.dataset.words = words; note.textContent = `The first one is ${words}`; }
  });
  note.setAttribute('role', 'note'); // it changes every second, too often to read out
  box.append(node, note, slider('Neighbors', { min: 1, max: 4, value: 1 }, (v) => { count = v; fill(); }));
}

export default {
  title: 'How Petaluma works',
  pages: [
    {
      title: 'How you find your way',
      text: ['When you tap somewhere, your feet don’t know the way. So the game looks for it, like spilled water. From where you stand, it spreads to every square next to you, then every square next to those, going around houses and trees, until it reaches the spot. Then it follows the trail back.'],
      demo: finding,
      more: 'Try the other side of the river. The search has to find a bridge by itself.',
      word: ['Breadth-first search', 'looking at everything one step away, then two steps, then three. Map apps use a clever relative of it.'],
    },
    {
      title: 'Painted from back to front',
      text: ['The town is flat, but you can walk behind a tree. The secret is the order. For every picture, the game lines up everyone and everything by how low their feet are, and paints the ones farthest back first. Whatever is painted later covers what’s behind.'],
      demo: layering,
      word: ['Painter’s algorithm', 'named after painters, who do the sky first and the flowers in front last.'],
    },
    {
      title: 'Rare fish and a hat full of tickets',
      text: ['Which fish turns up? The game puts tickets in a hat and pulls one. A common fish has 3 tickets, an uncommon one 2, and a rare one just 1. It also leaves out fish that aren’t around in this season, or at this time of day.'],
      demo: tickets,
      more: 'Even with 100 pulls, it’s different each time. Luck only evens out when you try a lot.',
      word: ['Probability', 'how likely something is. One ticket out of six means about 17 times in every 100.'],
    },
    {
      title: 'Neighbors who seem alive',
      text: ['The neighbors look like they have plans. They don’t. Each has one small rule: pick a spot near home, walk there, wait 2 to 7 seconds, and do it again.'],
      demo: wandering,
      more: 'Did you find yourself wondering where they’re going? Your brain adds the story. Game makers count on it.',
      word: ['Game AI', 'the rules that decide what characters do. It’s often just a few simple ones, and no thinking at all.'],
    },
  ],
};
