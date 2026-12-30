// Tap the version in the corner of the home page to see what went wrong lately. js/errors.js keeps the list.
import { forget, problems } from './errors.js';
import { button, el } from './how/kit.js';
import { VERSION } from './version.js';

const opener = document.querySelector('#version');
const sheet = el('div', { className: 'sheet', id: 'problems', hidden: true });
document.body.append(sheet);

function close() {
  sheet.hidden = true;
  sheet.replaceChildren();
  opener.focus({ preventScroll: true });
}
function show() {
  const list = problems();
  sheet.replaceChildren(el('div', { className: 'paper', role: 'dialog', ariaLabel: 'Recent problems' },
    el('button', { type: 'button', className: 'x', ariaLabel: 'Close', on: close }, '×'),
    el('h2', {}, 'Recent problems'),
    list.length ? null : el('p', {}, 'Nothing has gone wrong that the games noticed.'),
    list.map((p) => el('p', {}, `${new Date(p.t).toLocaleString('en-US')}, ${p.page}`, el('br'), p.what, el('br'),
      el('span', { className: 'note' }, [p.at, `version ${p.version}`].filter(Boolean).join(', ')))),
    el('p', { className: 'note' }, `Now on version ${VERSION}. This list stays on this device.`),
    el('div', { className: 'row' }, list.length ? button('Clear the list', () => { forget(); show(); }, 'btn plain') : null, button('Done', close))));
  sheet.hidden = false;
}
opener.addEventListener('click', show);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) close(); });
