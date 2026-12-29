// Skate nights at the Phoenix.
import { ok } from './check.mjs';
import { open, begin, wait } from './lib.mjs';
const b = await open(9401);
const { run, click, tap, shot, until } = b;
const text = () => run("document.querySelector('#sheet').innerText");
// Goes in, with chance deciding what is on.
const enter = async (chance) => {
  await run(`(()=>{const o=island.world.buildings.find(o=>o.kind==='phoenix');const[x,y]=island.world.door(o);island.me.x=x+.5;island.me.y=y+.5;island.me.path=[];for(const n of island.neighbors){n.x=2.5;n.y=9.5;n.path=[];n.hold=99}for(let i=0;i<60;i++)island.step(.05);island.bugs.length=0;window.chance??=Math.random;Math.random=()=>${chance}})()`);
  await tap(...await run("(()=>{const o=island.world.buildings.find(o=>o.kind==='phoenix');return island.screen(o.x+o.w/2,o.y+1)})()"));
  await until("!document.querySelector('#sheet').hidden");
  await run('Math.random=window.chance;0');
};
// Skates ahead of the clock. pilot(s, next) says when to press; next is how far off the next thing is.
const skate = (pilot, stop = 'false') => run(`(()=>{const s=island.skate,pilot=${pilot};for(let i=0;i<9000&&!s.over&&!(${stop});i++){const o=s.things.find(o=>!o.past&&!o.hit);if(pilot(s,o?o.x-s.x:99,o))island.press(s);island.roll(s,1/60)}return {score:s.score,boards:s.boards,over:s.over,x:Math.round(s.x)}})()`);
const JUMPER = '(s,d)=>!s.air&&d>0&&d<1.3';
try {
  await begin(b, '/island/?month=7&hour=12');
  await click('Move in!');
  await wait(300);
  await enter(0.1); ok('the first visit is always the band', (await text()).includes('The Phoenix Theater')); await click('Close');
  await run("island.s.goals.push('show');0");
  await enter(0.9); ok('some nights are band nights', (await text()).includes('The Phoenix Theater')); await click('Close');
  await enter(0.1); ok('and some are skate nights', (await text()).includes('Open skate tonight'));

  await click('Drop in'); await wait(400);
  const box = await run("(()=>{const r=document.querySelector('.stage').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
  await tap(...box); ok('a tap jumps', await run('island.skate.air'));
  await tap(...box); ok('a second tap kickflips', await run('island.skate.flipped'));
  await until('!island.skate.air'); ok('landing it scores', await run('island.skate.score>=15&&island.skate.boards===3'), await run('island.skate.score'));
  await skate(JUMPER, "s.grinding&&s.x>s.things[2].x+1"); await shot('s1'); ok('rails can be ground', await run('island.skate.grinding'));
  const coins = await run('island.s.coins');
  const clean = await skate(JUMPER);
  ok('every course can be ridden without a fall', clean.boards === 3 && clean.over && clean.score > 0, JSON.stringify(clean));
  await until("document.querySelector('#sheet').innerText.includes('points')");
  ok('the session pays', await run('island.s.coins') === coins + 20 + Math.floor(clean.score / 4) && await run('island.s.skateBest') === clean.score);
  await click('Done'); if (clean.score >= 200) { ok('a great one brings a skateboard', await run('island.s.own.deck===1')); await click('Thank you!'); }

  const after = await run('island.s.coins');
  await enter(0.1); ok('skating pays once a day', (await text()).includes('paid for skating')); await click('Drop in'); await wait(200);
  await skate('()=>false', 's.down>.5'); await wait(80); await shot('s2');
  const falls = await skate('()=>false'); ok('three falls end it', falls.boards === 0 && falls.score === 0, JSON.stringify(falls));
  await until("document.querySelector('#sheet').innerText.includes('points')"); await click('Done');
  ok('with no second payment', await run('island.s.coins') === after && await run('island.s.skateBest') === clean.score);
  await enter(0.1); await click('Drop in'); await wait(200); await click('Close'); ok('leaving early is fine', await run('island.skate===null'));

  // Other courses, played in one go: each must be possible.
  await enter(0.1); await click('Drop in'); await wait(100);
  const many = await run(`(async()=>{const m=await import('/js/games/island-skate.js');let bad=0;for(let n=0;n<300;n++){const s=m.session();while(!s.over){const o=s.things.find(o=>!o.past&&!o.hit);if(!s.air&&o&&o.x-s.x>0&&o.x-s.x<1.3)m.press(s);m.roll(s,1/60)}if(s.boards<3)bad++}return bad})()`);
  ok('300 more courses are all possible', many === 0, `${many} were not`);
} finally { b.close(); }
