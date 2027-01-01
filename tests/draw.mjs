// Colors in a page: tap to fill, the brush, undo, and coming back to it. The drawing on blank paper is left alone.
import { ok } from './check.mjs';
import { open, wait } from './lib.mjs';
import { PAGES, SECTIONS } from '../public/js/games/draw-pages.js';

const b = await open(9421);
const { run, click, shot, mouse, tap } = b;
const at = (x, y) => run(`(()=>{const r=document.querySelector('#paper').getBoundingClientRect();return [r.x+r.width*${x}/1000,r.y+r.height*${y}/1000]})()`);
const press = async (x, y) => { await tap(...await at(x, y)); await wait(80); };
const color = (x, y) => run(`(()=>{const c=document.querySelector('#paper'),o=document.createElement('canvas');o.width=o.height=1;const g=o.getContext('2d');g.drawImage(c,-Math.floor(c.width*${x}/1000),-Math.floor(c.height*${y}/1000));return [...g.getImageData(0,0,1,1).data].slice(0,3).join()})()`);
const drag = async (from, to) => { await mouse('mousePressed', ...await at(...from)); for (let i = 1; i <= 12; i++) await mouse('mouseMoved', ...await at(from[0] + (to[0] - from[0]) * i / 12, from[1] + (to[1] - from[1]) * i / 12)); await mouse('mouseReleased', ...await at(...to)); await wait(80); };
const pick = async (name) => { await click('Coloring pages'); await wait(1500); await click(name); await wait(700); };
const WHITE = '255,255,255', RED = '228,71,46', BLUE = '47,143,220', GREEN = '63,154,74';
try {
  await b.go('/draw/');
  await drag([200, 500], [800, 500]);
  await wait(700);
  const before = await run("localStorage.drawing");
  ok('blank paper still draws', before.length > 20 && await color(500, 500) === BLUE);

  await click('Coloring pages'); await wait(1800); await shot('draw-picker');
  ok('the picker has every page', await run("document.querySelectorAll('.pick button').length") === SECTIONS[0][1].length + 1 && await run("document.querySelectorAll('.tab').length") === SECTIONS.length);
  await click('Rocket in space'); await wait(700);
  // Lines behind a shape must stay hidden: the layer on top has as much ink as the page itself.
  const [ink, inked] = await run(`(async()=>{const {pageSvg}=await import('/js/games/draw-pages.js');const top=document.querySelector('#lines'),w=top.width,h=top.height;
    const img=new Image();img.src='data:image/svg+xml,'+encodeURIComponent(pageSvg('rocket'));await img.decode();const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h);
    const a=g.getImageData(0,0,w,h).data,z=top.getContext('2d').getImageData(0,0,w,h).data;let m=0,n=0;for(let i=0;i<a.length;i+=4){if(a[i]<100)m++;if(z[i+3]>177)n++}return [m,n]})()`);
  ok('only the lines you should see are on top', ink > 1000 && Math.abs(ink - inked) < ink * 0.02, `${inked} dots of ink, ${ink} on the page`);
  await click('Red'); await press(500, 480 - 40);
  await click('Green'); await press(50, 50);
  ok('a tap fills the shape', await color(500, 440) === RED && await color(50, 50) === GREEN, `${await color(500, 440)} and ${await color(50, 50)}`);
  ok('and stays inside its lines', await color(150, 180) === WHITE, await color(150, 180));
  await press(60, 60); await click('Undo');
  ok('filling the same shape twice is one step to undo', await color(50, 50) === WHITE);
  await click('Rainbow'); await press(50, 50);
  await click('Medium line'); await click('Blue'); await drag([300, 300], [600, 300]);
  ok('the brush paints on a page', await color(400, 300) === BLUE);
  await shot('draw-rocket');
  await wait(700);
  const kept = await color(500, 440);
  await b.send('Emulation.setDeviceMetricsOverride', { width: 820, height: 1180, deviceScaleFactor: 1, mobile: false }); await wait(300);
  ok('turning the iPad keeps the paint in its shapes', await color(500, 440) === kept && await color(400, 300) === BLUE && await color(150, 180) === WHITE);
  await shot('draw-upright');
  await b.go('/draw/');
  ok('the page is there after a reload', await run("!document.querySelector('#lines').hidden") && await color(500, 440) === kept);
  await click('Start this page over');
  ok('starting over clears it', await color(500, 440) === WHITE);
  await click('Undo');
  ok('and can be undone', await color(500, 440) === kept);

  await pick('Blank paper');
  await wait(300);
  ok('the drawing on blank paper is untouched', await run('localStorage.drawing') === before && await run("document.querySelector('#fill').hidden && document.querySelector('#lines').hidden"));
  await pick('Rocket in space');
  ok('each page keeps its own colors', await color(500, 440) === kept);

  await click('Coloring pages'); await click('Storybook'); await wait(1500); await shot('draw-story');
  ok('the second section has its own pages', await run("document.querySelectorAll('.pick button').length") === SECTIONS[1][1].length);
  await click('Sea serpent and the little boat'); await wait(800);
  await click('Purple'); await press(440, 300); await shot('draw-serpent');
  ok('a detailed page fills too', await color(440, 300) === '138,79,201' && await color(840, 150) === WHITE);
  await click('Coloring pages'); await wait(300);
  ok('the picker opens at the section in use', await run("document.querySelector('.tab[aria-pressed=true]').textContent") === 'Storybook');
  await click('Close');
  ok('page ids are all different', new Set(PAGES.map(([id]) => id)).size === PAGES.length);

  // Every page is made of shapes a finger can hit.
  for (const [id, name] of PAGES) {
    const [count, biggest, small] = await run(`(async()=>{const {pageSvg}=await import('/js/games/draw-pages.js'),{findShapes}=await import('/js/games/draw-fill.js');
      const img=new Image();img.src='data:image/svg+xml,'+encodeURIComponent(pageSvg('${id}'));await img.decode();
      const c=document.createElement('canvas');c.width=c.height=1000;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1000,1000);g.drawImage(img,0,0);
      const s=findShapes(g.getImageData(0,0,1000,1000).data).shapes.slice(1);return [s.length,Math.max(...s.map(o=>o.dots)),s.filter(o=>o.dots>=60&&o.dots<250).length]})()`);
    ok(name, count >= 20 && biggest < 750000, `${count} shapes, the biggest ${Math.round(biggest / 10000)}% of the page, ${small} fiddly`);
  }
} finally { b.close(); }
