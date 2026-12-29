import { loadImages } from '../art.js';
import { bootChance, dropGap, fallSpeed } from '../games/catch-rules.js';
import { theme } from '../theme.js';
import { button, canvas, choices, el, say, slider } from './kit.js';

const pictures = loadImages(['apple', 'pear', 'boot', 'basket']);

function timing(box, life) {
  const { node, ctx, w, h } = canvas(480, 300, 'Two apples falling, one on a quick iPad and one on a slow one');
  let by = 'pictures';
  const lanes = [{ name: 'Quick iPad', every: 1 / 60 }, { name: 'Slow iPad', every: 1 / 12 }];
  const note = say();
  let images, over;
  const start = () => { over = 0; lanes.forEach((l) => { l.y = 62; l.wait = 0; l.count = 0; }); note.textContent = by === 'pictures' ? 'Each new picture moves the apple the same bit.' : 'Each new picture asks: how long since the last one?'; };
  start();
  pictures.then((i) => { images = i; });
  life.frames((dt) => {
    for (const l of lanes) {
      l.wait += dt;
      // Two seconds to fall, on an iPad that manages 60 pictures a second.
      while (l.wait >= l.every) { l.wait -= l.every; l.count++; l.y = Math.min(h - 40, l.y + (by === 'pictures' ? 2 : 120 * l.every)); }
    }
    if (lanes[0].y >= h - 40 && (over += dt) > 1.6) start();
    ctx.fillStyle = theme('catch-sky'); ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = theme('ridge-3'); ctx.fillRect(0, h - 16, w, 16);
    ctx.textAlign = 'center';
    lanes.forEach((l, i) => {
      const x = w * (0.27 + i * 0.46);
      ctx.fillStyle = theme('paper-bright');
      ctx.font = `700 18px ${theme('font')}`; ctx.fillText(l.name, x, 24);
      ctx.font = `600 15px ${theme('font')}`; ctx.fillText(`${l.count} pictures`, x, 44);
      if (images) ctx.drawImage(images.apple, x - 24, l.y - 24 + 14, 48, 48);
    });
  });
  box.append(choices([['pictures', 'Count pictures'], ['time', 'Count time']], by, (v) => { by = v; start(); }), node, note);
}

function catching(box) {
  const { node, ctx, at, w, h } = canvas(480, 280, 'An apple above a basket, with the lines the game checks', { touch: true });
  const note = say();
  const size = 60, basket = 130, half = basket / 2, reach = half + size * 0.12;
  const rim = h - basket + basket * 0.42 - 6;
  let x = 90, images;
  const draw = () => {
    const caught = Math.abs(x - w / 2) < reach;
    ctx.fillStyle = theme('catch-sky'); ctx.fillRect(0, 0, w, h);
    if (images) { ctx.drawImage(images.basket, w / 2 - half, h - basket - 6, basket, basket); ctx.drawImage(images.apple, x - size / 2, rim - size / 2, size, size); }
    ctx.fillStyle = theme('accent', 0.35); ctx.fillRect(w / 2 - reach, 20, reach * 2, h - 40);
    ctx.strokeStyle = theme('paper-bright'); ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(0, rim); ctx.lineTo(w, rim); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = theme(caught ? 'go' : 'danger'); ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(x, rim, 9, 0, 7); ctx.fill(); ctx.stroke();
    note.textContent = caught ? (Math.abs(x - w / 2) > half ? 'Caught, thanks to the extra room.' : 'Caught! The dot is in the yellow part.') : 'Missed. The dot is outside, even if the apple seems to touch.';
  };
  pictures.then((i) => { images = i; draw(); });
  draw();
  const move = (e) => { if (e.type === 'pointerdown') node.setPointerCapture(e.pointerId); else if (!e.buttons) return; x = Math.max(20, Math.min(w - 20, at(e)[0])); draw(); };
  node.addEventListener('pointerdown', move);
  node.addEventListener('pointermove', move);
  box.append(node, note);
}

function harder(box) {
  const bars = el('div', { className: 'how-bars' });
  const note = say();
  const draw = (score) => {
    const boot = bootChance(score);
    bars.replaceChildren(...[['Fruit speed', fallSpeed(score) / 2.1, `${fallSpeed(score).toFixed(2)}×`], ['Boots', boot / 0.4, `${Math.round(boot * 100)}%`], ['Drops', 0.42 / dropGap(score), `${dropGap(score).toFixed(2)}s`]].map(([name, full, words]) => {
      const bar = el('i');
      bar.style.setProperty('--full', full);
      return el('div', { className: 'how-bar' }, el('span', {}, name), bar, el('b', {}, words));
    }));
    note.textContent = score < 3 ? 'No boots yet, so you can get used to it.' : score < 50 ? 'Everything creeps up a tiny bit with each catch.' : 'This is as hard as it gets. After 50 catches, nothing changes.';
  };
  draw(0);
  box.append(slider('Your score', { min: 0, max: 80, value: 0 }, draw), bars, note);
}

function bursting(box, life) {
  const { node, ctx, at, w, h } = canvas(480, 280, 'Tap for a burst', { touch: true });
  let bits = [], gravity = 900, many = 9;
  const burst = (x, y) => { for (let i = 0; i < many; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 380, vy: -Math.random() * 320 - 60, life: 0.6 }); };
  node.addEventListener('pointerdown', (e) => burst(...at(e)));
  life.frames((dt) => {
    ctx.fillStyle = theme('catch-sky'); ctx.fillRect(0, 0, w, h);
    if (!bits.length) { ctx.fillStyle = theme('paper-bright'); ctx.font = `700 20px ${theme('font')}`; ctx.textAlign = 'center'; ctx.fillText('Tap here', w / 2, h / 2); }
    ctx.fillStyle = theme('gold');
    for (const b of bits) { b.vy += gravity * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (b.life > 0) { ctx.beginPath(); ctx.arc(b.x, b.y, 12 * b.life + 1, 0, 7); ctx.fill(); } }
    bits = bits.filter((b) => b.life > 0);
  });
  box.append(node, slider('How many dots', { min: 1, max: 80, value: many }, (v) => { many = v; }), slider('Gravity', { min: -900, max: 2700, step: 100, value: gravity }, (v) => { gravity = v; }), button('Burst', () => burst(w / 2, h / 2), 'btn'));
}

export default {
  title: 'How Catch works',
  pages: [
    {
      title: 'Nothing is really falling',
      text: ['Each fruit has a number for how far down it is. About 60 times a second, the game makes that number a bit bigger and draws a new picture.',
        'But some screens manage fewer pictures than others. If you add the same bit for every picture, the game runs slower on a slow iPad. So Catch checks how much time has passed, and moves the fruit by that much.'],
      demo: timing,
      word: ['Delta time', 'the time since the last picture. Delta is a Greek letter that scientists use for “change”.'],
    },
    {
      title: 'Did you catch it?',
      text: ['When a fruit falls past the rim of the basket, the game asks one question: is the middle of the fruit between the basket’s sides? It adds a little extra room at each side, because a miss that looked like a catch feels unfair.'],
      demo: catching,
      more: 'Drag the apple to see where the edge is.',
      word: ['Hitbox', 'the simple, invisible shape a game checks instead of the real picture.'],
    },
    {
      title: 'Getting harder, bit by bit',
      text: ['In the fast game, your score decides how fast fruit falls, how long until the next one, and how many are boots. Move the slider to see what the game does at each score.'],
      demo: harder,
      more: 'Why does it stop at 50? Because past some speed, nobody could play it.',
      word: ['Difficulty curve', 'how a game gets harder over time. Too steep and people give up. Too flat and they get bored.'],
    },
    {
      title: 'What happens in the pop',
      text: ['A catch throws nine dots into the air. Each one gets its own random push, then gravity pulls it down while it shrinks. No one drew how they fly. It comes out different every time.'],
      demo: bursting,
      more: 'What happens when gravity is less than zero?',
      word: ['Particles', 'lots of tiny things with simple rules. Games use them for smoke, sparks, rain and snow.'],
    },
  ],
};
