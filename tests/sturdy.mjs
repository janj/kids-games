// When something goes wrong: Stack carries on, the error can be read, Petaluma's map comes back, and quick taps don't zoom.
import { ok } from './check.mjs'; import { begin, open, wait } from './lib.mjs';
const b = await open(9410); const { run, click, until, send } = b;
const problems = "JSON.parse(localStorage.getItem('errors')??'[]')";
try {
  await b.go('/stack/'); await run("document.querySelector('[data-mode=easy]').click()"); await wait(200);
  await run("(()=>{const g=stack.game,s=g.step;g.step=()=>{g.step=s;throw new TypeError('just once')};return 0})()"); await wait(200);
  const y = await run('stack.game.piece.y'); await wait(1800);
  ok('Stack carries on after an error', await run('stack.game.piece.y') > y && await run("document.querySelector('#menu').hidden"));
  ok('the error is remembered', await run(`${problems}.length===1&&${problems}[0].what==='TypeError: just once'&&${problems}[0].page==='/stack/'`), await run(`JSON.stringify(${problems})`));
  await run("(()=>{const g=stack.game;g.keepStep=g.step;g.step=()=>{throw new Error('every time')};return 0})()");
  await until("!document.querySelector('#menu').hidden"); ok('an error that stays pauses the game', await run("document.querySelector('#title').textContent") === 'Paused');
  ok('and is saved once, not every frame', await run(`${problems}.length`) === 2);
  await run('stack.game.step=stack.game.keepStep;0'); await click('Keep playing'); const y2 = await run('stack.game.piece.y'); await wait(1200); ok('Keep playing works afterward', await run('stack.game.piece.y') > y2);

  // Quick taps: the second is stopped on the board and Stack's buttons, but other buttons still get their click.
  await run("window.ends=[];addEventListener('touchend',(e)=>ends.push(e.defaultPrevented));0"); await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const twice = async (sel) => { await wait(500); await run('ends.length=0;0'); const [x, y] = await run(`(r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelector('${sel}').getBoundingClientRect())`);
    for (let i = 0; i < 2; i++) { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(40); } return run('ends.join()'); };
  for (const sel of ['#board', '[data-act=left]']) { const got = await twice(sel); ok(`a double tap on ${sel} is stopped`, got === 'false,true', got); }
  await run("window.clicks=0;document.querySelector('#sound').addEventListener('click',()=>clicks++);0"); const got = await twice('#sound'); await wait(100);
  ok('other buttons get both taps', got === 'false,false' && await run('clicks') === 2, `${got} ${await run('clicks')}`);
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  for (const page of ['/', '/island/', '/stack/', '/draw/', '/match/', '/catch/', '/sudoku/', '/eggsweeper/', '/bloom/']) { await b.go(page);
    const loose = await run("[...document.querySelectorAll('body, body *')].filter(e=>/auto|scroll/.test(getComputedStyle(e).overflow)&&!/pan-|none/.test(getComputedStyle(e).touchAction)).map(e=>e.className||e.tagName).join()"); ok(`${page} has no scrolling area that can zoom`, loose === '', loose); }

  await b.go('/'); await click('Version'); const text = await run("document.querySelector('#problems').innerText");
  ok('the home page lists them', /just once/.test(text) && /every time/.test(text), text.slice(0, 80)); await b.shot('problems');
  await click('Clear the list'); ok('and can clear them', /Nothing has gone wrong/.test(await run("document.querySelector('#problems').innerText")) && await run(`${problems}.length`) === 0);
  await click('Done');

  await begin(b, '/island/?month=12&hour=14'); await click('Move in!'); await wait(500);
  const look = "(()=>{const c=document.querySelector('#view');const p=document.createElement('canvas');p.width=c.width;p.height=c.height;const g=p.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0);const d=g.getImageData(0,0,c.width,c.height).data;const s=new Set();for(let i=0;i<d.length;i+=4004)s.add(d[i]+','+d[i+1]+','+d[i+2]);return s.size})()";
  const before = await run(look);
  // Keeps hold of the map and pictures by watching what is drawn, to see that they are emptied.
  await run("(()=>{window.drawn=new Set();const c=document.querySelector('#view').getContext('2d'),d=c.drawImage;c.drawImage=function(i,...a){drawn.add(i);return d.call(this,i,...a)};return 0})()"); await wait(200);
  // Behind an open sheet the town stands still, so it should come back exactly the same.
  await click('Bag'); await wait(300);
  const pixels = "document.querySelector('#view').toDataURL()";
  await run(`window.was=${pixels};window.old=[...drawn];0`); const big = await run('Math.max(...old.map(c=>c.width))');
  await run("dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));0"); await wait(300);
  ok("leaving frees Petaluma's map, pictures and screen", big > 2000 && await run("old.length>5&&[...drawn].every(c=>c.width===0)&&document.querySelector('#view').width===0"), `${await run('old.length')} canvases, the widest ${big}`);
  await run("dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));0"); await wait(500); const after = await run(look);
  ok('they come back behind an open sheet', await run(`${pixels}===was`) && after > 5, `${before} colors, then ${after}`); await b.shot('map-back');
  await click('Close'); await run('drawn.clear()'); await wait(300);
  ok('and the town carries on', await run('drawn.size>5&&[...drawn].every(c=>c.width>0)'));
} finally { b.close(); }
