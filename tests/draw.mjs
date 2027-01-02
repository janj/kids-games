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

  // Zooming, on one of the most detailed pages. spot() says where a place on the page is on the screen.
  await b.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 2, mobile: false });
  await b.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await pick('Lion with the sword');
  await click('Start this page over');
  const ops = () => run("new Promise((r) => setTimeout(() => r(JSON.parse(localStorage['coloring-tale-lion-sword'] ?? '[]')), 700))");
  const zoom = () => run("Number(document.querySelector('#paper').dataset.zoom)");
  const touch = async (type, ...points) => { await b.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y, id]) => ({ x, y, id })) }); await wait(20); };
  const marks = () => run("(()=>{const p=document.querySelector('#paper'),c=document.createElement('canvas');c.width=p.width;c.height=p.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(p,0,0);const d=g.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]<700)n++;return n})()");
  const [mx, my] = await at(500, 500);
  // Two fingers that land one after the other, move from being `near` apart to `far` apart, and lift one after the other.
  const pinch = async (near, far, dx = 0, dy = 0) => {
    const two = (d, t) => [[mx - d / 2 + dx * t, my + dy * t, 1], [mx + d / 2 + dx * t, my + dy * t, 2]];
    await touch('touchStart', two(near, 0)[0]);
    await touch('touchStart', ...two(near, 0));
    for (let i = 1; i <= 10; i++) await touch('touchMove', ...two(near + (far - near) * i / 10, i / 10));
    await touch('touchEnd', two(far, 1)[1]);
    await touch('touchEnd');
    await wait(150);
  };
  ok('a page starts out whole', await zoom() === 1 && await run("document.querySelector('#farther').disabled"));
  await shot('draw-lion');
  await click('Red'); await pinch(100, 400);
  ok('two fingers zoom in', Math.abs(await zoom() - 4) < 0.1, await zoom());
  await shot('draw-lion-close');
  ok('and fill nothing', (await ops()).length === 0 && await marks() === 0);
  await pinch(200, 200, 120, 80);
  await click('Medium line'); await pinch(200, 190, -120, -80); await pinch(200, 200, 60, 0);
  await click('Picture stamps'); await click('cat'); await pinch(200, 210, 0, 60);
  ok('nor leave a line or a stamp', (await ops()).length === 0 && await marks() === 0);
  await pinch(400, 60);
  ok('pinching back shows the whole page', await zoom() === 1);

  await click('Zoom in'); await click('Zoom in');
  ok('the buttons zoom too', await zoom() === 4);
  await b.send('Emulation.setTouchEmulationEnabled', { enabled: false });
  // The smallest shape in view that can be filled, found from the page itself.
  const [sx, sy, dots] = await run(`(async()=>{const {pageSvg}=await import('/js/games/draw-pages.js'),{findShapes}=await import('/js/games/draw-fill.js');
    const img=new Image();img.src='data:image/svg+xml,'+encodeURIComponent(pageSvg('tale-lion-sword'));await img.decode();const c=document.createElement('canvas');c.width=c.height=1000;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1000,1000);g.drawImage(img,0,0);
    const f=findShapes(g.getImageData(0,0,1000,1000).data);for(let y=400;y<600;y++)for(let x=400;x<600;x++){const o=f.shapes[f.map[y*1000+x]];if(!o||o.dots<20||o.dots>50)continue;let clear=true;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)clear&&=!f.isLine[(y+j)*1000+x+i];if(clear)return [x,y,o.dots]}return [0,0,0]})()`);
  const spot = (x, y, z = 4) => [500 + (x - 500) * z, 500 + (y - 500) * z];
  await click('Tap to fill'); await click('Red'); await press(...spot(sx, sy));
  ok('zoomed in, a tap fills even a tiny shape', dots > 0 && await color(...spot(sx + 0.5, sy + 0.5)) === RED, `${dots} dots`);
  let list = await ops();
  ok('in the right place', Math.abs(list[0].x + 500 - sx) < 1 && Math.abs(list[0].y + 500 - sy) < 1, JSON.stringify(list[0]));
  await click('Medium line'); await click('Blue'); await drag(spot(420, 560), spot(580, 560));
  list = await ops();
  ok('a line follows the finger', await color(...spot(500, 560)) === BLUE && Math.abs(list[1].p[0] + 80) < 1 && Math.abs(list[1].p[1] - 60) < 1 && Math.abs(list[1].p.at(-2) - 80) < 1.5);
  ok('and is finer on the page', list[1].w > 4 && list[1].w < 8, list[1].w);
  await click('Picture stamps'); await click('cat'); await press(...spot(450, 450));
  list = await ops();
  ok('a stamp lands where it is put', list[2].k === 'stamp' && Math.abs(list[2].x + 50) < 1 && Math.abs(list[2].y + 50) < 1);
  await shot('draw-lion-painted');
  await click('Undo');
  ok('undo works zoomed in', (await ops()).length === 2 && await zoom() === 4);

  await click('Move the picture');
  await drag([500, 500], [700, 500]);
  ok('the move button moves the page with one finger', (await ops()).length === 2 && await color(...[700, 500 + 60 * 4]) === BLUE && await color(...spot(590, 560)) === BLUE);
  await click('Show the whole picture');
  ok('one button shows the whole page again', await zoom() === 1 && await color(500, 560) === BLUE && await run("document.querySelector('#move').getAttribute('aria-pressed')") === 'false');
  await shot('draw-lion-whole');
  await b.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: mx, y: my, deltaX: 0, deltaY: -60, modifiers: 2 }); await wait(400);
  ok('a trackpad pinch zooms the page, not the browser', await zoom() > 1.2 && await run('visualViewport.scale') === 1, await zoom());
  await b.send('Emulation.setDeviceMetricsOverride', { width: 820, height: 1180, deviceScaleFactor: 2, mobile: false }); await wait(400);
  await shot('draw-lion-upright');
  ok('turning the iPad stays zoomed', await zoom() > 1.2);
  await b.go('/draw/');
  ok('zoom is not saved, and the paint is', await zoom() === 1 && await color(500, 560) === BLUE && (await ops()).length === 2);
  await shot('draw-lion-upright-whole');

  // Two people can still draw at once: the second finger comes after the first has got going.
  await b.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await click('Medium line');
  const [ax, ay] = await at(200, 200), [cx, cy] = await at(200, 800);
  await touch('touchStart', [ax, ay, 1]);
  for (let i = 1; i <= 15; i++) await touch('touchMove', [ax + i * 10, ay, 1]);
  await touch('touchStart', [ax + 150, ay, 1], [cx, cy, 2]);
  for (let i = 1; i <= 15; i++) await touch('touchMove', [ax + 150 + i * 10, ay, 1], [cx + i * 10, cy, 2]);
  await touch('touchEnd'); await wait(100);
  list = await ops();
  ok('two people can still draw at once', list.length === 4 && await zoom() === 1, `${list.length} things drawn`);
  await b.send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await click('Coloring pages'); await click('All sorts'); await wait(300); await click('Blank paper'); await wait(300);
  ok('blank paper has no zoom', await run("document.querySelector('#zoom').hidden"));

  // Every page is made of shapes a finger can hit.
  for (const [id, name] of PAGES) {
    const [count, biggest, small] = await run(`(async()=>{const {pageSvg}=await import('/js/games/draw-pages.js'),{findShapes}=await import('/js/games/draw-fill.js');
      const img=new Image();img.src='data:image/svg+xml,'+encodeURIComponent(pageSvg('${id}'));await img.decode();
      const c=document.createElement('canvas');c.width=c.height=1000;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1000,1000);g.drawImage(img,0,0);
      const s=findShapes(g.getImageData(0,0,1000,1000).data).shapes.slice(1);return [s.length,Math.max(...s.map(o=>o.dots)),s.filter(o=>o.dots>=60&&o.dots<250).length]})()`);
    ok(name, count >= 20 && biggest < 750000, `${count} shapes, the biggest ${Math.round(biggest / 10000)}% of the page, ${small} fiddly`);
  }
} finally { b.close(); }
