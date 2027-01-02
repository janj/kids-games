// Makes the pictures shown when a link is shared, 1200 x 630, from the games' own art.
// Run after changing the look or js/scenes.js, with scripts/serve.py running: node scripts/share.mjs
import { writeFileSync } from 'fs';
import { open, wait } from '../tests/lib.mjs';
const b = await open(9398, 1200, 630);
const keep = async (name) => {
  const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
  writeFileSync(new URL(`../public/share/${name}.jpg`, import.meta.url), Buffer.from(shot.data, 'base64'));
};
try {
  await b.go('/');
  await b.run("document.querySelector('.corner-right').hidden = true; document.querySelector('.corner-right').remove(); 0");
  await wait(200);
  await keep('home');
  // Each game's tile, filling the whole picture.
  for (const name of ['island', 'stack', 'draw', 'match', 'catch', 'sudoku', 'eggsweeper', 'bloom']) {
    await b.run(`(() => { document.querySelectorAll('.big').forEach((e) => e.remove());
      const tile = document.querySelector('.tile[href="/${name}/"]').cloneNode(true);
      tile.classList.add('big'); Object.assign(tile.style, { position: 'fixed', inset: '0', zIndex: 9, borderRadius: '0' });
      Object.assign(tile.querySelector('.name').style, { fontSize: '110px', padding: '26px 60px 22px 44px' });
      document.body.append(tile); return 0; })()`);
    await wait(150);
    await keep(name);
  }
} finally { b.close(); }
