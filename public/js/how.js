// The ? button: how this game works, a few short pages with something to try on each.
// <button data-how="stack"> opens js/how/stack.js, which is loaded only then. The pieces pages are made of are in js/how/kit.js.
import { sounds } from './common.js';
import { button, el, makeLife } from './how/kit.js';

let life = null; // the timers of the page being shown
let back = null; // what to focus after closing
const sheet = el('div', { className: 'sheet', id: 'how-sheet', hidden: true });
document.body.append(sheet);

// Games ask this, so that nothing moves behind the pages. The 'how' event says when it changes.
export const reading = () => !sheet.hidden;

function setOpen(open) {
  for (const other of document.body.children) if (other !== sheet) other.inert = open;
  sheet.hidden = !open;
  document.dispatchEvent(new Event('how'));
}
function close() {
  life?.end();
  life = null;
  sheet.replaceChildren();
  setOpen(false);
  back?.focus({ preventScroll: true });
}

function show(topic, at) {
  life?.end();
  life = makeLife();
  const page = topic.pages[at];
  const last = at === topic.pages.length - 1;
  const heading = el('h3', { tabIndex: -1 }, page.title);
  const demo = el('div', { className: 'how-demo' });
  const paper = el('div', { className: 'paper high how', role: 'dialog', ariaLabel: topic.title },
    el('button', { type: 'button', className: 'x', ariaLabel: 'Close', on: close }, '×'),
    el('h2', {}, topic.title), heading,
    page.text.map((words) => el('p', {}, words)),
    demo,
    page.more && el('p', {}, page.more),
    page.word && el('p', { className: 'how-word' }, el('b', {}, page.word[0]), ` ${page.word[1]}`),
    el('div', { className: 'how-turn' },
      at > 0 ? button('Back', () => show(topic, at - 1), 'btn plain') : el('span'),
      el('span', { className: 'note' }, `${at + 1} of ${topic.pages.length}`),
      last ? button('Done', close) : button('Next', () => show(topic, at + 1))));
  sheet.replaceChildren(paper);
  if (sheet.hidden) setOpen(true);
  page.demo(demo, life, openHow);
  heading.focus({ preventScroll: true });
}

export async function openHow(name) {
  const { default: topic } = await import(`./how/${name}.js`);
  show(topic, 0);
}

for (const opener of document.querySelectorAll('[data-how]')) {
  opener.addEventListener('click', () => { back = opener; sounds.tap(); openHow(opener.dataset.how); });
}
// The games listen for keys everywhere. While reading, they don't get any.
addEventListener('keydown', (e) => {
  if (!reading()) return;
  e.stopImmediatePropagation();
  if (e.key === 'Escape') close();
}, { capture: true });
