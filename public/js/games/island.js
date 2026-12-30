// Starts Petaluma, runs every frame and listens for touches. README.md lists the other files, all named island- from when it was one.
import { sounds } from '../common.js';
import { reading } from '../how.js';
import { markup } from './island-art.js';
import { RING, canvas, draw, fit, ringSize } from './island-draw.js';
import { openBag, openBook } from './island-menus.js';
import { step, stopCast, stopNet, stroll, tapDown } from './island-play.js';
import { room, roomDown, roomMove, roomUp } from './island-room.js';
import { round, shift } from './island-counter.js';
import { quest } from './island-dice.js';
import { race } from './island-toys.js';
import { cone } from './island-scoops.js';
import { show } from './island-show.js';
import { press, roll, skate } from './island-skate.js';
import { $, game, saveNow } from './island-state.js';
import { leave, titlePage } from './island-title.js';
import { sheet } from './island-ui.js';

function frame(now) {
  requestAnimationFrame(frame);
  const dt = game.last ? Math.min(0.05, (now - game.last) / 1000) : 0;
  game.last = now;
  if (game.scene === 'title') return;
  if (game.scene === 'island' && sheet.hidden && dt && !reading()) step(dt);
  if (sheet.hidden || dt === 0) draw();
}

let holding = 0;
let nextStroll = 0;
canvas.addEventListener('pointerdown', (e) => {
  if (!sheet.hidden || game.scene === 'title' || !e.isPrimary || game.trip) return;
  e.preventDefault();
  if (game.scene === 'room') {
    try { canvas.setPointerCapture(e.pointerId); } catch { /* already lifted */ }
    roomDown(e.offsetX, e.offsetY);
    return;
  }
  tapDown(e.offsetX, e.offsetY);
  holding = game.casting || game.netting || game.me.then ? 0 : 1;
});
canvas.addEventListener('pointermove', (e) => {
  if (game.scene === 'room') { roomMove(e.offsetX, e.offsetY); return; }
  // Keep a finger down and lead the way.
  if (!holding || !e.buttons || game.casting || game.netting || game.me?.then || e.timeStamp < nextStroll) return;
  nextStroll = e.timeStamp + 140;
  stroll((e.offsetX - game.width / 2) / game.unit + game.cam.x, (e.offsetY - game.height / 2) / game.unit + game.cam.y);
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { holding = 0; roomUp(); });
document.addEventListener('visibilitychange', () => { game.last = 0; if (document.hidden) { saveNow(); if (game.casting) stopCast(); if (game.netting) stopNet(); } });

$('bag').innerHTML = markup('bag');
$('book').innerHTML = markup('book');
$('coin-pic').innerHTML = markup('coin');
const quiet = () => !game.trip && !game.casting && !game.netting && sheet.hidden;
$('bag').addEventListener('click', () => { if (quiet()) { sounds.tap(); openBag(leave); } });
$('book').addEventListener('click', () => { if (quiet()) { sounds.tap(); openBook(); } });
titlePage();
new ResizeObserver(fit).observe(canvas);
requestAnimationFrame(frame);

// For play-testing on this Mac only; never on the real site.
if (location.hostname === 'localhost') {
  window.island = {
    get s() { return game.save; }, get world() { return game.world; }, get me() { return game.me; }, get fish() { return game.fish; }, get bugs() { return game.bugs; }, get birds() { return game.birds; }, get cone() { return cone; }, get shift() { return shift; }, get round() { return round; }, get quest() { return quest; }, get race() { return race; }, get neighbors() { return game.neighbors; },
    get casting() { return game.casting; }, get netting() { return game.netting; }, get train() { return game.train; }, get away() { return game.away; }, get show() { return show; }, get skate() { return skate; }, press, roll, get scene() { return game.scene; }, ringSize, RING, room, step,
    screen: (x, y) => [(x - game.cam.x) * game.unit + game.width / 2, (y - game.cam.y) * game.unit + game.height / 2],
  };
}
