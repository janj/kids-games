// The pieces Island's pages are made of: buttons, pictures, dialogs, messages and the top bar.
import { sounds } from '../common.js';
import { markup } from './island-art.js';
import { GOALS } from './island-data.js';
import { $, game, saveSoon } from './island-state.js';

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'on') node.addEventListener('click', v);
    else if (k in node && k !== 'list') node[k] = v;
    else node.setAttribute(k, v);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}
export const pic = (id, className = 'pic') => { const s = el('span', { className }); s.innerHTML = markup(id); return s; };
export const button = (label, on, className = 'btn') => el('button', { type: 'button', className, on: () => { sounds.tap(); on(); } }, label);
export const price = (n) => el('span', { className: 'price' }, pic('coin', 'pic tiny'), String(n));

export const sheet = $('sheet');
let onClose = null;
export function openSheet(content, { close = true, className = '', after = null } = {}) {
  onClose = after;
  sheet.replaceChildren(el('div', { className: `paper ${className}`, role: 'dialog' }, close && el('button', { type: 'button', className: 'x', ariaLabel: 'Close', on: () => { sounds.tap(); closeSheet(); } }, '×'), content));
  sheet.hidden = false;
}
export function closeSheet() {
  const then = onClose;
  onClose = null;
  sheet.hidden = true;
  sheet.replaceChildren();
  game.last = 0;
  then?.();
}
let toastTimer;
export function toast(message, id) {
  $('toast').replaceChildren(...(id ? [pic(id, 'pic small')] : []), message);
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2600);
}
export function hud() {
  $('coins').textContent = game.save.coins;
  const next = GOALS.find(([id]) => !game.save.goals.includes(id));
  $('goal').hidden = !next || game.scene !== 'island';
  if (next) $('goal').textContent = next[1];
  $('hud').hidden = game.scene === 'title';
  $('bar').hidden = game.scene !== 'title';
}
export function goal(id) {
  if (game.save.goals.includes(id)) return;
  game.save.goals.push(id);
  saveSoon();
  hud();
}
export const a = (name) => `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name.toLowerCase()}`;
