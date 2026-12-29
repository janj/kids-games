// What the ? pages lead to, and what the games do while they are open.
import { ok } from './check.mjs';
import { open, wait } from './lib.mjs';
import { LEVELS } from '../public/js/games/sudoku-rules.js';

const b = await open(9403);
const { run, click, send } = b;
const text = () => run("document.querySelector('#how-sheet').innerText");
const enter = () => run("[...document.querySelectorAll('[data-how]')].find((o) => o.offsetParent).click()");
const shut = "document.querySelector('#how-sheet').hidden";
try {
  await b.go('/');
  await enter();
  for (let i = 1; i < 6; i++) { await b.until(`document.querySelector('#how-sheet').innerText.includes('${i} of 6')`); await click('Next'); }
  await click('Sudoku');
  await b.until("document.querySelector('#how-sheet h2')?.textContent === 'How Sudoku works'");
  ok('the last home page leads to each game', (await text()).includes('1 of 4'));
  for (let i = 1; i < 4; i++) await click('Next');
  const listed = [];
  for (const { name } of Object.values(LEVELS)) { await click(name); listed.push(await run("document.querySelectorAll('.how-list li').length")); }
  ok('Sudoku shows its ten tricks', listed.join() === '1,2,3,4', listed.join());

  // Following the right orders gets the chick to the eggs.
  await b.go('/');
  await enter();
  for (let i = 1; i < 4; i++) { await b.until(`document.querySelector('#how-sheet').innerText.includes('${i} of 6')`); await click('Next'); }
  for (const order of ['Turn right', 'Forward', 'Forward', 'Forward', 'Forward', 'Turn left', 'Forward', 'Forward']) await click(order);
  await click('Run');
  ok('the chick can reach the eggs', !!await b.until("document.querySelector('.how').innerText.includes('a program that works')"));

  await b.go('/stack/');
  await click('Relaxed');
  await enter();
  await b.until(`!${shut}`);
  const was = await run('JSON.stringify(stack.game.piece)');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowLeft' });
  await wait(1200);
  ok('Stack waits while you read', await run('JSON.stringify(stack.game.piece)') === was);
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape' });
  ok('Escape closes it, and Stack stays paused', await run(shut) && await run("document.querySelector('#title').textContent") === 'Paused');

  await b.go('/eggsweeper/');
  await run("document.querySelectorAll('#board .cell')[30].click()");
  await enter();
  await b.until(`!${shut}`);
  const clock = await run('eggsweeper.game.seconds');
  await wait(1300);
  ok('the Eggsweeper clock stops while you read', await run('eggsweeper.game.seconds') === clock);
  await click('Close');
  ok('and starts again', !!await b.until(`eggsweeper.game.seconds > ${clock}`, 3000));

  await b.go('/catch/');
  await click('Fast');
  await wait(300);
  await enter();
  await b.until(`!${shut}`);
  const field = "document.querySelector('#field').toDataURL().length + document.querySelector('#field').toDataURL().slice(-4000)";
  const still = await run(field);
  await wait(700);
  ok('Catch stops while you read', await run(field) === still);
  await click('Close');
  await wait(500);
  ok('and carries on', await run(field) !== still);
} finally { b.close(); }
