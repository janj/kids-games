// What the "How it works" pages are made of.
import { sounds } from '../common.js';

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'on') node.addEventListener('click', () => { sounds.tap(); v(); });
    else if (k in node) node[k] = v;
    else node.setAttribute(k, v);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}
export const button = (label, on, className = 'btn') => el('button', { type: 'button', className, on }, label);
export const row = (...children) => el('div', { className: 'how-row' }, ...children);
// A line under a demo that says what just happened.
export const say = (words = '') => el('p', { className: 'how-say', role: 'status' }, words);

// Timers that stop by themselves when the page is turned or closed.
export function makeLife() {
  const stops = new Set();
  const until = (stop) => { stops.add(stop); return () => { stop(); stops.delete(stop); }; };
  return {
    every(ms, fn) { const id = setInterval(fn, ms); return until(() => clearInterval(id)); },
    // fn gets the seconds since the last picture.
    frames(fn) {
      let id, last = performance.now();
      const next = (now) => { id = requestAnimationFrame(next); const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; fn(dt); };
      id = requestAnimationFrame(next);
      return until(() => cancelAnimationFrame(id));
    },
    end() { for (const stop of stops) stop(); stops.clear(); },
  };
}

export function slider(label, { min, max, step = 1, value, show = String }, change) {
  const out = el('b', {}, show(value));
  const input = el('input', { type: 'range', min, max, step, ariaLabel: label });
  input.value = value;
  input.addEventListener('input', () => { out.textContent = show(Number(input.value)); change(Number(input.value)); });
  return el('label', { className: 'how-slider' }, el('span', {}, label, ' ', out), input);
}

// Buttons where one is always chosen: [[value, label], ...]
export function choices(list, chosen, change) {
  const buttons = list.map(([value, label]) => button(label, () => { mark(value); change(value); }, 'tab'));
  const mark = (value) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', list[i][0] === value));
  mark(chosen);
  return el('div', { className: 'how-row' }, buttons);
}

// A board of squares. paint(cell, i) is run for each one by the returned draw().
export function squares(cols, count, { size = 48, tap = null, paint }) {
  const cells = Array.from({ length: count }, (_, i) => (tap ? el('button', { type: 'button', className: 'how-cell', on: () => tap(i) }) : el('span', { className: 'how-cell' })));
  const board = el('div', { className: 'how-board' }, cells);
  board.style.setProperty('--cols', cols);
  board.style.maxWidth = `${cols * size + 8}px`;
  board.style.setProperty('--size', `${size}px`);
  const draw = () => cells.forEach(paint);
  draw();
  return { board, cells, draw };
}

// A canvas that is always w by h inside, however big it is on the page.
export function canvas(w, h, label, { touch = false } = {}) {
  const node = el('canvas', { className: touch ? 'how-canvas touch' : 'how-canvas', width: w * 2, height: h * 2, role: 'img', ariaLabel: label });
  node.style.maxWidth = `${w}px`;
  const ctx = node.getContext('2d');
  ctx.scale(2, 2);
  const at = (e) => { const box = node.getBoundingClientRect(); return [((e.clientX - box.left) / box.width) * w, ((e.clientY - box.top) / box.height) * h]; };
  return { node, ctx, at, w, h };
}

export function shuffled(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
