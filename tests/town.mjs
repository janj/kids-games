// Quickly, the depot and the Phoenix.
import { ok } from './check.mjs';
import { open, begin, wait } from './lib.mjs';
const b = await open(9398);
const { run, click, tap, shot, until } = b;
// Stands at a building's door and taps the building.
const visit = async (kind) => {
  await run(`(()=>{const o=island.world.buildings.find(o=>o.kind==='${kind}');const[x,y]=island.world.door(o);island.me.x=x+.5;island.me.y=y+.5;island.me.path=[];island.bugs.length=0;for(const n of island.neighbors){n.x=2.5;n.y=9.5;n.path=[];n.hold=99}for(let i=0;i<60;i++)island.step(.05);island.bugs.length=0})()`);
  await tap(...await run(`(()=>{const o=island.world.buildings.find(o=>o.kind==='${kind}');return island.screen(o.x+o.w/2,o.y+1)})()`));
  await until("!document.querySelector('#sheet').hidden");
};
const text = () => run("document.querySelector('#sheet').innerText");
const reached = (g) => run(`island.s.goals.includes('${g}')`);
try {
  await begin(b, '/island/?month=7&hour=12');
  await click('Move in!');
  await wait(300);
  await visit('quickly'); await shot('t1');
  await click('Taro'); await click('Lychee jelly'); await click('Order for');
  ok('a drink costs coins and speeds you up', await run("island.s.coins===88&&island.me.boost>80&&island.s.drinks.join()==='taro-jelly'") && await reached('boba'), await run('island.s.coins'));
  await run("island.s.drinks=['milk-boba','milk-jelly','milk-pudding','taro-boba','taro-jelly'];0");
  await visit('quickly'); await click('Mango'); await click('Order for');
  ok('the sixth new drink brings a present', (await text()).includes('Neon boba sign') && await run('island.s.own.neon===1')); await click('Thank you!');

  await visit('depot'); await shot('t2');
  const before = await run('island.s.coins');
  await click('Go to Cotati');
  await run('for(let i=0;i<400&&!island.away;i++)island.step(.05)');
  ok('the train takes you away', await run('island.away'));
  ok('nothing is paid until you are back', await run('island.s.coins') === before);
  await run("for(let i=0;i<600&&document.querySelector('#sheet').hidden;i++)island.step(.05)");
  ok('and brings you back', (await text()).includes('Cotati') && !await run('island.away') && await run('island.s.coins') === before - 25 && await reached('ride'));
  await click('Head home'); ok('with something from the trip', (await text()).startsWith('You brought back'), (await text()).split('\n')[0]); await click('OK');
  await visit('depot'); ok('one trip a day', await run("[...document.querySelectorAll('.stops button')].every(b=>b.disabled)")); await click('Close');

  await run('window.chance=Math.random;0');
  await visit('phoenix'); await shot('t3');
  const had = await run('island.s.coins');
  await click('Slough City');
  // Plays every note but the first two, by tapping its string on time.
  const box = await run("(()=>{const r=document.querySelector('.stage').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()");
  // The first part of the song is enough.
  const count = await run('(()=>{const s=island.show;s.notes.length=14;s.end=s.notes[13].at+.5;return 14})()');
  for (let i = 2; i < count; i++) {
    const lane = await until(`(()=>{const s=island.show,n=s.notes[${i}];return s.t>=n.at-.06?n.lane+1:0})()`);
    await tap(box[0] + box[2] * (lane - 0.5) / 3, box[1] + box[3] * 0.8);
    if (i === 8) await shot('t4');
  }
  await until("document.querySelector('#sheet').innerText.includes('notes')");
  const said = (await text()).split('\n')[0];
  const hits = Number(said.split(' ')[0]);
  ok('notes played on time count, and missed ones do not', hits > count * 0.8 && hits <= count - 2, said);
  ok('the show pays', await run('island.s.coins') === had + 20 + hits * 3 && await reached('show'));
  await click('Done'); ok('a great show brings an amp', await run('island.s.own.amp===1')); await click('Thank you!');
  await run('Math.random=()=>.9;0'); // a band night
  await visit('phoenix'); await run('Math.random=window.chance;0'); ok('but only once a day', (await text()).includes('paid for today')); await click('Last Train'); await wait(300); await click('Close');
  ok('leaving a show early is fine', await run('island.show===null'));
} finally { b.close(); }
