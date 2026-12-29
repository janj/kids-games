// The places added with the bigger map: ice cream, the cinemas, candy, birdseed and jokes. First their rules, then a visit to each.
import { ok } from './check.mjs';
import { open, begin, wait } from './lib.mjs';
const b = await open(9394);
const { run, click, tap, shot, until } = b;
const text = () => run("document.querySelector('#sheet').innerText");
const reached = (g) => run(`island.s.goals.includes('${g}')`);
const coins = () => run('island.s.coins');
const alone = 'island.bugs.length=0;for(const n of island.neighbors){n.x=20.5;n.y=8.5;n.path=[];n.hold=99}';
const visit = async (kind) => {
  await run(`(()=>{const o=island.world.buildings.find(o=>o.kind==='${kind}');const[x,y]=island.world.door(o);island.me.x=x+.5;island.me.y=y+.5;island.me.path=[];${alone}for(let i=0;i<60;i++)island.step(.05);island.bugs.length=0;island.birds.length=0})()`);
  await wait(60);
  await tap(...await run(`(()=>{const o=island.world.buildings.find(o=>o.kind==='${kind}');return island.screen(o.x+o.w/2,o.y+1)})()`));
  await until("!document.querySelector('#sheet').hidden");
};
try {
  await begin(b, '/island/?month=5&hour=11');
  await click('Move in!');
  await wait(300);

  // Rules.
  const rules = await run(`(async()=>{const s=await import('/js/games/island-scoops.js'),c=await import('/js/games/island-counter.js');
    const straight=s.newCone();for(let i=0;i<30;i++)s.dropScoop(straight,0);
    const miss=s.newCone();s.dropScoop(miss,0);s.dropScoop(miss,.7);
    const creep=s.newCone();for(let i=1;i<9&&!creep.fell;i++)s.dropScoop(creep,i*.3);
    const back=s.newCone();for(const x of [.2,-.1,.1,-.2,.1,0])s.dropScoop(back,x);
    let orders=true,targets=true;for(let i=0;i<500;i++){const o=c.nextOrder(i%12);if(new Set(o).size!==o.length||o.length<1||o.length>3)orders=false;const t=c.newTarget();if(!(t>=20&&t<=128))targets=false}
    const line={left:40,served:0,order:['soda','nachos'],given:[]};const said=[c.hand(line,'pretzel'),c.hand(line,'soda'),c.hand(line,'soda'),c.hand(line,'nachos')].join();
    return {straight:straight.stack.length,fell:straight.fell,miss:miss.fell,creep:creep.fell&&creep.stack.length,back:back.fell,orders,targets,said,left:line.left,served:line.served,pay:[0,1,3,9].map(c.payFor).join()}})()`);
  ok('scoops dropped straight stay up, to a limit', rules.straight === 20 && !rules.fell);
  ok('a miss falls, and so does a cone that leans too far', rules.miss === 1 && rules.creep > 1 && rules.creep < 6 && !rules.back, JSON.stringify(rules));
  ok('orders are one to three different snacks', rules.orders);
  ok('a wrong or repeated snack costs time, the last one serves', rules.said === 'wrong,right,wrong,served' && rules.left === 36 && rules.served === 1, rules.said);
  ok('candy pays by how close it is', rules.targets && rules.pay === '12,6,3,0', rules.pay);

  // Lala's.
  await visit('scoops'); await shot('s1');
  let had = await coins();
  await click('Start a cone');
  const box = await run("(()=>{const r=document.querySelector('.stage').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
  for (let i = 0; i < 8; i++) { await run('island.cone.t=0;0'); await tap(...box); }
  const tall = await run('[island.cone.stack.length,island.cone.fell]');
  await wait(300); await shot('s2');
  ok('taps stack scoops', tall[0] === 8 && !tall[1], tall);
  await click('Serve it');
  ok('a served cone pays by the scoop', await coins() === had + 40 && await reached('scoop') && await run('island.s.scoopBest===8'), await coins() - had);
  await click('Done'); ok('eight scoops bring a present', await run('island.s.own.bigcone===1')); await click('Thank you!');
  await visit('scoops'); had = await coins(); await click('Start a cone'); await run('island.cone.t=0;0'); await tap(...box); await run("island.cone.t=Math.PI/2/1.81;0"); await tap(...box);
  await until("document.querySelector('#sheet').innerText.includes('Down it goes')"); ok('a dropped cone earns nothing', await coins() === had); await click('Done');

  // The cinemas.
  await visit('cinema'); had = await coins(); await click('Open the counter'); await wait(200); await shot('s3');
  const give = `(()=>{const s=island.shift;const id=s.order.find(i=>!s.given.includes(i));const at=['popcorn','soda','pretzel','hotdog','nachos','slush'].indexOf(id);document.querySelectorAll('.snacks .cell')[at].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));return s.served})()`;
  for (let i = 0; i < 60 && await run(give) < 12; i++);
  ok('customers are served', await run('island.shift.served') >= 12, await run('island.shift.served'));
  await run('island.shift.left=.05;0'); await until("document.querySelector('#sheet').innerText.includes('served')&&!island.shift");
  ok('the shift pays tips', await coins() === had + 60 && await reached('movie'), await coins() - had);
  await click('Done'); ok('twelve customers bring a present', await run('island.s.own.popper===1')); await click('Thank you!');

  // Cravin's.
  await visit('candy'); had = await coins(); await click('Get the scoop'); await shot('s4');
  for (let i = 0; i < 3; i++) {
    await run("island.round.target=20;0"); // gumdrop, licorice and taffy
    for (const name of ['Gumdrop', 'Licorice', 'Taffy']) await click(name);
    if (!i) { await click('Fudge'); await click('Take one out'); }
    await click('Hand it over');
  }
  ok('three exact bags pay in full', await coins() === had + 36 && (await text()).startsWith('3 of 3') && await reached('candy'), await coins() - had);
  await click('Done'); ok('and bring a present', await run('island.s.own.gumballs===1')); await click('Thank you!');

  // Rivertown Feed.
  await run('island.s.coins=100;0'); await visit('feed'); await click('Buy a sack'); await shot('s5');
  ok('a sack of seed costs coins', await coins() === 80 && await run('island.s.seed===8')); await click('Close');
  await run(`(()=>{const[x,y]=island.world.start;island.me.x=x;island.me.y=y;island.me.path=[];${alone}for(let i=0;i<400&&!island.birds.length;i++)island.step(.05);for(let i=0;i<40;i++)island.step(.05);island.bugs.length=0})()`);
  await wait(100); await shot('s6');
  ok('birds come to your yard and eat the seed', await run('island.birds.length>0&&island.s.seed<8&&island.birds.every(b=>Math.hypot(b.x-island.world.start[0],b.y-island.world.start[1])<6)'));
  await run('island.bugs.length=0;island.s.ground=[];0');
  await tap(...await run('(()=>{const o=island.birds[0];return island.screen(o.x,o.y-.3)})()'));
  await run("for(let i=0;i<200&&document.querySelector('#sheet').hidden;i++)island.step(.05);0");
  ok('a close look adds it to your list', (await text()).includes('Bird 1 of 6') && await reached('bird'), (await text()).split('\n')[0]); await click('OK');

  // Heebee Jeebee.
  await visit('jokes'); await click('Rubber spider'); await shot('s7');
  ok('a joke costs coins', await coins() === 65 && await run('island.s.pranks.spider===1')); await click('Close');
  await run(`(()=>{const n=island.neighbors.find(n=>n.id==='moss');${alone}n.x=island.me.x+1;n.y=island.me.y;island.birds.length=0;for(let i=0;i<40;i++)island.step(.05);island.bugs.length=0})()`);
  await wait(60);
  await tap(...await run("(()=>{const n=island.neighbors.find(n=>n.id==='moss');return island.screen(n.x,n.y-.6)})()"));
  await until("document.querySelector('#sheet').innerText.includes('Captain Moss')");
  await click('Try a joke'); await click('Rubber spider'); await shot('s8');
  ok('the neighbor reacts, and the joke is used up', (await text()).includes('in my boots') && await run("!island.s.pranks.spider&&island.s.laughs.join()==='moss-spider'") && await reached('prank'));
  await click('Got you!');

  // A save from before the town was rebuilt.
  await run("island.s.ground=[{i:'apple',x:15,y:22},{i:'pear',x:20,y:17}];0");
  await click('Bag'); await click('Leave town'); await click('Pebble House');
  ok('things left where a building or the river is now can be reached', await run("island.s.ground.length>=2&&island.s.ground.every(g=>island.world.land.some(([x,y])=>x===g.x&&y===g.y))"));
} finally { b.close(); }
