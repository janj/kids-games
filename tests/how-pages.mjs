// Opens every ? page at one screen size, checks that it fits, and uses everything in its demo once.
import { ok } from './check.mjs';
import { open, wait } from './lib.mjs';

const PAGES = [['/', 'home', 6], ['/stack/', 'stack', 4], ['/draw/', 'draw', 5], ['/match/', 'match', 4], ['/catch/', 'catch', 4], ['/sudoku/', 'sudoku', 4], ['/eggsweeper/', 'eggsweeper', 4], ['/bloom/', 'bloom', 4], ['/island/', 'petaluma', 4]];
export async function readAll(port, wide, high) {
  const b = await open(port, wide, high);
  const { run, click, shot, until } = b;
  try {
    for (const [url, name, count] of PAGES) {
      await b.go(url);
      const outside = await run(`[...document.querySelectorAll('.bar button, .bar a, .rail > *, .side a, .side button, .corner-right button')].filter((o) => o.offsetParent).filter((o) => { const r = o.getBoundingClientRect(); return r.left < 0 || r.right > ${wide} || r.bottom > ${high}; }).length`);
      ok(`${name} buttons fit`, outside === 0, `${outside} outside`);
      await shot(`${name}-0`);
      await run("[...document.querySelectorAll('[data-how]')].find((o) => o.offsetParent).click()");
      const seen = new Set();
      for (let i = 1; i <= count; i++) {
        await until(`document.querySelector('#how-sheet').innerText.includes('${i} of ${count}')`);
        await wait(300);
        seen.add(await run("document.querySelector('.how h3').textContent"));
        const wrong = await run("(() => { const p = document.querySelector('.how'); return [p.scrollWidth > p.clientWidth && 'too wide', !p.querySelector('.how-demo').children.length && 'no demo'].filter(Boolean).join(); })()");
        if (wrong) ok(`${name} page ${i}`, false, wrong);
        await shot(`${name}-${i}`);
        // The buttons on the last home page leave it, so how-games.mjs tries those.
        if (name !== 'home' || i < count) {
          await run(`document.querySelectorAll('.how-demo input').forEach((s) => { s.value = (Number(s.min) + Number(s.max)) / 2; s.dispatchEvent(new Event('input')); });
            for (let k = 0; k < document.querySelectorAll('.how-demo button').length && k < 90; k++) document.querySelectorAll('.how-demo button')[k].click()`);
          await wait(150);
        }
        await click(i < count ? 'Next' : 'Done');
      }
      ok(`${name} has ${count} pages`, seen.size === count && await run("document.querySelector('#how-sheet').hidden"));
    }
  } finally { b.close(); }
}
