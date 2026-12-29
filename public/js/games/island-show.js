// A night at the Phoenix: notes come down three strings, and you play each one as it reaches the line.
import { sounds } from '../common.js';
import { theme } from '../theme.js';
import { present } from './island-places.js';
import { openSkate } from './island-skate.js';
import { game, pretend, saveSoon } from './island-state.js';
import { button, closeSheet, el, goal, hud, openSheet, pic } from './island-ui.js';

const BEAT = 0.5; // seconds
const FALL = 1.7; // how long a note takes to reach the line
const CLOSE = 0.19; // how far off a tap can be, in seconds
const LINE = 0.82; // how far down the line is
const NAMES = ['Drums', 'Bass', 'Guitar'];
const COLORS = ['orange', 'blue-light', 'pink'];

// Each row is eight half beats; a number is the string to play, and a dot is a rest.
const SONGS = [
  ['Slough City', ['0...1...', '0...2...', '0.1.0.2.', '0.1.2.2.', '0.1.0.1.', '2.2.1.0.', '0.12..0.', '2.1.0...']],
  ['Last Train to Larkspur', ['0.0.1...', '0.0.2...', '1.2.1.2.', '0.0.1.1.', '2.1.2.1.', '0.01..2.', '0.01..2.', '2.2.0...']],
  ['Chicken Town', ['0...0.1.', '2...2.1.', '0.0.2.2.', '1.1.0...', '0.2.0.2.', '01..01..', '0.2.1.2.', '1.0.2...']],
];
const BASS = [110, 131, 147, 98];
const LEAD = [440, 523, 587, 659, 784, 659, 587, 523];

export let show = null; // the show being played

// About half the time it's a skate night, once you have played your first show.
export function openPhoenix() {
  if (pretend.has('skate') || (game.save.goals.includes('show') && Math.random() < 0.5)) { openSkate(); return; }
  const paid = game.save.played !== game.save.day;
  openSheet(el('div', { className: 'card-find' }, pic('phoenix', 'pic wide'), el('h2', {}, 'The Phoenix Theater'),
    el('p', {}, paid ? 'Tonight’s band is short a player. Tap each note as it reaches the line. The door money is yours.' : 'You’ve been paid for today. Play again for the fun of it.'),
    game.save.best > 0 && el('p', { className: 'note' }, `Your best show: ${game.save.best}% of the notes`),
    el('div', { className: 'row' }, SONGS.map(([name], i) => button(name, () => start(i), i ? 'btn plain' : 'btn')))));
}

function start(which) {
  const [name, rows] = SONGS[which];
  const notes = [];
  rows.forEach((r, bar) => [...r].forEach((c, i) => { if (c !== '.') notes.push({ lane: Number(c), at: FALL + 0.6 + (bar * 4 + i / 2) * BEAT, hit: 0, missed: false }); }));
  const canvas = el('canvas', { className: 'stage', ariaLabel: 'Tap a string as each note reaches the line' });
  const mine = { notes, t: 0, hits: 0, flash: [0, 0, 0], end: notes.at(-1).at + 1 };
  show = mine;
  openSheet(el('div', {}, el('h2', {}, name), canvas), { className: 'tall', after: () => { if (show === mine) show = null; } });
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); play(mine, Math.min(2, Math.max(0, Math.floor((e.offsetX / canvas.clientWidth) * 3)))); });
  let last = 0;
  const frame = (now) => {
    if (show !== mine || !canvas.isConnected) return;
    mine.t += last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    for (const n of notes) if (!n.hit && !n.missed && mine.t > n.at + CLOSE) n.missed = true;
    if (mine.t > mine.end) { finish(mine); return; }
    paint(canvas, mine);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function play(s, lane) {
  s.flash[lane] = s.t;
  const n = s.notes.filter((o) => o.lane === lane && !o.hit && Math.abs(o.at - s.t) <= CLOSE).sort((a, b) => a.at - b.at)[0];
  if (!n) { sounds.tap(); return; }
  n.hit = s.t;
  s.hits++;
  const beat = Math.round((n.at - FALL - 0.6) / BEAT);
  if (lane === 0) sounds.drum(); else if (lane === 1) sounds.tone(BASS[Math.floor(beat / 8) % 4]); else sounds.tone(LEAD[beat % LEAD.length], 'sawtooth');
}

function paint(canvas, s) {
  const scale = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * scale)) { canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale); }
  const c = canvas.getContext('2d');
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.fillStyle = theme('ink');
  c.fillRect(0, 0, w, h);
  const line = h * LINE, lane = w / 3, r = Math.min(26, lane * 0.22);
  for (let i = 0; i < 3; i++) {
    const x = lane * (i + 0.5);
    // A stage light over each string.
    c.fillStyle = theme(COLORS[i], s.t - s.flash[i] < 0.12 && s.flash[i] ? 0.35 : 0.1);
    c.beginPath(); c.moveTo(x - 8, 0); c.lineTo(x + 8, 0); c.lineTo(x + lane * 0.42, h); c.lineTo(x - lane * 0.42, h); c.fill();
    c.strokeStyle = theme('steel', 0.5); c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, line); c.stroke();
    c.strokeStyle = theme(COLORS[i]); c.lineWidth = 4;
    c.beginPath(); c.arc(x, line, r + 5, 0, 7); c.stroke();
    c.fillStyle = theme('linen'); c.font = `700 16px ${theme('font')}`; c.textAlign = 'center';
    c.fillText(NAMES[i], x, h - 12);
  }
  for (const n of s.notes) {
    const x = lane * (n.lane + 0.5);
    if (n.hit) {
      const since = s.t - n.hit;
      if (since < 0.3) { c.strokeStyle = theme('linen'); c.globalAlpha = 1 - since / 0.3; c.lineWidth = 4; c.beginPath(); c.arc(x, line, r + 8 + since * 80, 0, 7); c.stroke(); c.globalAlpha = 1; }
      continue;
    }
    const y = line * (1 - (n.at - s.t) / FALL);
    if (y < -r || y > h + r) continue;
    c.globalAlpha = n.missed ? 0.25 : 1;
    c.fillStyle = theme(COLORS[n.lane]);
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.globalAlpha = 1;
  }
}

function finish(s) {
  show = null;
  const score = Math.round((s.hits / s.notes.length) * 100);
  const paid = game.save.played !== game.save.day;
  const pay = paid ? 20 + s.hits * 3 : 0;
  game.save.coins += pay;
  game.save.played = game.save.day;
  game.save.best = Math.max(game.save.best, score);
  goal('show');
  saveSoon();
  hud();
  sounds.win();
  const crowd = score >= 90 ? 'They want an encore.' : score >= 60 ? 'A good night. Somebody bought a shirt.' : score >= 30 ? 'The front row was into it.' : 'Every band has a first show.';
  openSheet(el('div', { className: 'card-find' }, el('h2', {}, `${s.hits} of ${s.notes.length} notes`), el('p', {}, crowd), pay > 0 && el('p', { className: 'new' }, `You made ${pay} coins`),
    button('Done', () => { if (!(score >= 80 && present('amp', 'The Phoenix'))) closeSheet(); })), { close: false });
}
