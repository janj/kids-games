// Inside the house: placing, moving and putting away furniture.
import { sounds } from '../common.js';
import { FLOORS, FURNITURE, WALLS } from './island-data.js';
import { ROOM_H, ROOM_W } from './island-save.js';
import { $, game, saveSoon } from './island-state.js';
import { button, closeSheet, el, goal, hud, pic, toast } from './island-ui.js';

export let drag = null;
export let chosen = null;
export const room = () => { const c = Math.min((game.width * 0.94) / ROOM_W, (game.height - 250) / (ROOM_H + 2)); return { c, x: (game.width - c * ROOM_W) / 2, y: 84 + c * 2 }; };
export function enterRoom() { game.scene = 'room'; game.me.path = []; chosen = null; closeSheet(); $('tray').hidden = false; roomTray(); hud(); }
function leaveRoom() { game.scene = 'island'; drag = chosen = null; $('tray').hidden = true; [game.me.x, game.me.y] = game.world.start; hud(); saveSoon(); }
export function free(f, x, y, skip) {
  const A = FURNITURE[f];
  if (x < 0 || y < 0 || x + A.w > ROOM_W || y + A.h > (A.wall ? 1 : ROOM_H)) return false;
  return !game.save.room.items.some((o) => {
    const B = FURNITURE[o.f];
    return o !== skip && !!A.wall === !!B.wall && !!A.rug === !!B.rug && x < o.x + B.w && o.x < x + A.w && y < o.y + B.h && o.y < y + A.h;
  });
}
function place(f) {
  for (let y = 0; y < (FURNITURE[f].wall ? 1 : ROOM_H); y++) {
    for (let x = 0; x < ROOM_W; x++) {
      if (!free(f, x, y)) continue;
      chosen = { f, x, y, flip: false };
      game.save.room.items.push(chosen);
      goal('decorate');
      sounds.pop(); saveSoon(); roomTray();
      return;
    }
  }
  sounds.oops();
  toast('There’s no room for that. Put something away first.');
}
function roomTray() {
  const spare = Object.keys(game.save.own).map((id) => [id, game.save.own[id] - game.save.room.items.filter((i) => i.f === id).length]).filter(([, n]) => n > 0);
  const swatches = (mine, all, now, set) => mine.length > 1 && mine.map((id) => { const b = button('', () => { set(id); saveSoon(); roomTray(); }, 'dab'); b.style.backgroundColor = all[id][1]; b.setAttribute('aria-label', all[id][0]); b.setAttribute('aria-pressed', id === now); return b; });
  $('tray').replaceChildren(...[
    button('Go outside', leaveRoom),
    chosen && button('Flip', () => { chosen.flip = !chosen.flip; saveSoon(); }, 'btn plain'),
    chosen && button('Put away', () => { game.save.room.items = game.save.room.items.filter((i) => i !== chosen); chosen = null; saveSoon(); roomTray(); }, 'btn plain'),
    ...(chosen ? [] : [swatches(game.save.walls, WALLS, game.save.room.wall, (id) => { game.save.room.wall = id; }), swatches(game.save.floors, FLOORS, game.save.room.floor, (id) => { game.save.room.floor = id; })].flat()),
    el('div', { className: 'spare' }, spare.length ? spare.map(([id, n]) => el('button', { type: 'button', className: 'cell', ariaLabel: `Place ${FURNITURE[id].name}`, on: () => place(id) }, pic(id), n > 1 && el('span', { className: 'count' }, `×${n}`))) : el('p', { className: 'note' }, 'Drag furniture to move it. Buy more at the shop.')),
  ].filter(Boolean));
}
export function roomBox(o, x = o.x, y = o.y) {
  const r = room();
  const f = FURNITURE[o.f];
  const bottom = f.wall ? r.y - r.c * 0.5 : r.y + (y + f.h) * r.c;
  return [r.x + x * r.c, bottom - f.tall * r.c, f.w * r.c, f.tall * r.c];
}
export const roomOrder = () => [...game.save.room.items].sort((p, q) => { const rank = (o) => (FURNITURE[o.f].wall ? -2 : FURNITURE[o.f].rug ? -1 : o.y + FURNITURE[o.f].h); return rank(p) - rank(q); });
export function roomDown(px, py) {
  const hit = roomOrder().reverse().find((o) => { const [x, y, w, h] = roomBox(o); return px > x && px < x + w && py > y && py < y + h; });
  chosen = hit ?? null;
  drag = hit ? { o: hit, px, py, x: hit.x, y: hit.y } : null;
  roomTray();
}
export function roomMove(px, py) {
  if (!drag) return;
  const { c } = room();
  drag.x = drag.o.x + (px - drag.px) / c;
  drag.y = FURNITURE[drag.o.f].wall ? 0 : drag.o.y + (py - drag.py) / c;
}
export function roomUp() {
  if (!drag) return;
  const x = Math.round(drag.x), y = Math.round(drag.y);
  if (x !== drag.o.x || y !== drag.o.y) {
    if (free(drag.o.f, x, y, drag.o)) { drag.o.x = x; drag.o.y = y; sounds.pop(); saveSoon(); } else sounds.oops();
  }
  drag = null;
}
