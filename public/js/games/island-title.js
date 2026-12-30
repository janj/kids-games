// The first page: choosing, making, backing up and erasing houses. Each save is one house in the same town.
import { sounds } from '../common.js';
import { theme } from '../theme.js';
import { ITEMS, SHIRTS, SPECIES } from './island-data.js';
import { draw, keepCam } from './island-draw.js';
import { newDay, spawnBugs, spawnFish } from './island-play.js';
import { clean, fromCode, readSlot, toCode, writeSlot } from './island-save.js';
import { $, any, game, rand, saveNow } from './island-state.js';
import { button, closeSheet, el, hud, openSheet, pic, toast } from './island-ui.js';
import { makeWorld } from './island-world.js';

function play(which, state) {
  game.slot = which;
  game.save = state;
  game.world = makeWorld();
  game.ground = null;
  // The town may have been rebuilt since. Anything lying where nobody can get to it now turns up on some grass.
  const reach = new Set(game.world.land.map(([x, y]) => `${x},${y}`));
  for (const g of state.ground) if (!reach.has(`${g.x},${g.y}`)) [g.x, g.y] = any(game.world.grass);
  game.fish = []; game.bugs = []; game.birds = []; game.drops = [];
  game.train = game.trip = null; game.away = false; game.nextTrain = 12;
  const back = game.save.x >= 0 && game.world.land.some(([x, y]) => x === Math.floor(game.save.x) && y === Math.floor(game.save.y));
  game.me = { x: back ? game.save.x : game.world.start[0], y: back ? game.save.y : game.world.start[1], path: [], then: null, flip: false, boost: 0, drink: '' };
  game.neighbors = game.world.buildings.filter((b) => b.who).map((b) => { const [x, y] = game.world.door(b); return { id: b.who, x: x + 0.5, y: y + 0.5, hx: x, hy: y + 1, path: [], hold: rand(1, 4), flip: false }; });
  game.cam = { x: game.me.x, y: game.me.y - 0.4 };
  keepCam();
  game.scene = 'island';
  newDay();
  spawnFish(); spawnBugs();
  $('title').hidden = true;
  closeSheet();
  hud();
  saveNow();
  draw();
}
export function leave() { saveNow(); game.scene = 'title'; game.save = null; game.slot = 0; game.casting = game.netting = game.train = game.trip = null; game.away = false; $('hint').hidden = $('toast').hidden = $('tray').hidden = true; closeSheet(); titlePage(); $('hud').hidden = true; $('bar').hidden = false; draw(); }

// Says what's wrong inside the dialog, until something is typed. The keyboard pushes the top of the page, where toast() writes, out of sight.
function trouble(...boxes) {
  const problem = el('p', { className: 'wrong', role: 'alert' });
  for (const box of boxes) box.addEventListener('input', () => { problem.textContent = ''; });
  return problem;
}
function newIsland(which) {
  const look = { species: which === 1 ? 'cat' : 'panda', shirt: SHIRTS[which === 1 ? 4 : 0] };
  const preview = el('div', { className: 'preview' });
  const choices = el('div', {});
  const name = el('input', { type: 'text', maxLength: 14, autocomplete: 'off', id: 'me-name' });
  const isle = el('input', { type: 'text', maxLength: 14, autocomplete: 'off', id: 'isle-name' });
  const problem = trouble(name, isle);
  const show = () => {
    preview.replaceChildren(pic(`animal:${look.species}:${look.shirt}`, 'pic huge'));
    choices.replaceChildren(
      el('div', { className: 'pickers' }, SPECIES.map((s) => { const b = el('button', { type: 'button', className: 'cell', ariaLabel: s, on: () => { look.species = s; sounds.tap(); show(); } }, pic(`animal:${s}:${look.shirt}`)); b.setAttribute('aria-pressed', s === look.species); return b; })),
      el('div', { className: 'pickers' }, SHIRTS.map((c, i) => { const b = el('button', { type: 'button', className: 'dab', ariaLabel: `Jacket ${i + 1}`, on: () => { look.shirt = c; sounds.tap(); show(); } }); b.style.backgroundColor = theme(`jacket-${i + 1}`); b.setAttribute('aria-pressed', c === look.shirt); return b; })),
    );
  };
  show();
  openSheet(el('div', { className: 'maker' }, el('h2', {}, 'Who’s moving in?'), preview, choices,
    el('label', { htmlFor: 'me-name' }, 'Your name (a nickname is great)', name), el('label', { htmlFor: 'isle-name' }, 'Name your house', isle),
    el('div', { className: 'row' }, button('Move in!', () => {
      if (!name.value.trim() || !isle.value.trim()) {
        const empty = name.value.trim() ? isle : name;
        problem.textContent = 'Fill in both names first.';
        empty.before(problem); // Safari keeps the box in view, but the button can be under the keyboard
        empty.focus();
        return;
      }
      play(which, clean({ name: name.value, island: isle.value, look, coins: 100, own: { bed: 1, table: 1 }, room: { items: [{ f: 'bed', x: 0, y: 0 }, { f: 'table', x: 4, y: 2 }] } }));
    }))), { className: 'tall' });
}
function backup(which) {
  const state = readSlot(which);
  const area = el('textarea', { rows: 4, spellcheck: false, ariaLabel: 'Backup code', value: state ? toCode(state) : '' });
  const problem = trouble(area);
  openSheet(el('div', {}, el('h2', {}, state ? 'Back up this house' : 'Bring a house back'),
    el('p', {}, state ? 'Copy this code into Notes to keep a safe copy of the house as it is now. To bring a house back, paste its code here instead.' : 'Paste a backup code here.'), area, problem,
    el('div', { className: 'row' }, state && button('Copy the code', async () => {
      area.value = toCode(state);
      try { await navigator.clipboard.writeText(area.value); toast('Copied! Now paste it into Notes.'); } catch { area.select(); toast('Press Copy to copy the code.'); }
    }), button('Use this code', () => {
      const next = fromCode(area.value);
      if (!next) { sounds.oops(); problem.textContent = 'That code isn’t right. Copy all of it and try again.'; return; }
      const go = () => { writeSlot(which, next); closeSheet(); titlePage(); toast(`Welcome back to ${next.island} House!`); };
      if (state) sure(`Replace ${state.island} House with ${next.island} House from this code?`, 'Replace it', go); else go();
    }, 'btn plain'), state && button('Erase this house', () => sure(`Erase ${state.island} House for good? This can’t be undone.`, 'Erase it', () => { localStorage.removeItem(`island-${which}`); closeSheet(); titlePage(); }), 'btn plain'))));
}
function sure(question, yes, go) { openSheet(el('div', { className: 'card-find' }, el('h2', {}, question), el('div', { className: 'row' }, button('No, go back', closeSheet), button(yes, go, 'btn danger'))), { close: false }); }

export function titlePage() {
  $('title').hidden = false;
  $('slots').replaceChildren(...[1, 2].map((n) => {
    const s = readSlot(n);
    return el('div', { className: 'slot' }, el('button', { type: 'button', className: 'slot-main', on: () => { sounds.tap(); if (s) play(n, s); else newIsland(n); } },
      s ? pic(`animal:${s.look.species}:${s.look.shirt}`, 'pic big') : el('span', { className: 'plus' }, '+'),
      el('b', {}, s ? `${s.island} House` : 'New house'), el('span', {}, s ? `${s.name} · found ${Object.keys(s.book).length} of ${Object.keys(ITEMS).length}` : 'Start here')),
    button(s ? 'Back up' : 'Use a backup code', () => backup(n), 'link'));
  }));
}
