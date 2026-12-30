// Goblin Bros and Poppy's: first their rules, then a visit to each.
import { ok } from './check.mjs';
import { open, begin, wait } from './lib.mjs';
const b = await open(9396);
const { run, click, tap, mouse, shot, until, send } = b;
const text = () => run("document.querySelector('#sheet').innerText");
const coins = () => run('island.s.coins');
const visit = async (kind) => {
  await run(`(()=>{const o=island.world.buildings.find(o=>o.kind==='${kind}');const[x,y]=island.world.door(o);island.me.x=x+.5;island.me.y=y+.5;island.me.path=[];island.bugs.length=0;for(const n of island.neighbors){n.x=20.5;n.y=8.5;n.path=[];n.hold=99}for(let i=0;i<60;i++)island.step(.05);island.bugs.length=0})()`);
  await wait(300); await shot(`${kind}-outside`);
  await tap(...await run(`(()=>{const o=island.world.buildings.find(o=>o.kind==='${kind}');return island.screen(o.x+o.w/2,o.y+1)})()`));
  await until("!document.querySelector('#sheet').hidden");
};
const fits = () => run("(()=>{const p=document.querySelector('.paper');return p.scrollWidth<=p.clientWidth+1})()");
const size = (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
try {
  await begin(b, '/island/?month=5&hour=11');
  await click('Move in!');
  await wait(300);

  const r = await run(`(async()=>{const d=await import('/js/games/island-dice.js'),q=await import('/js/games/island-quests.js'),t=await import('/js/games/island-toys.js');
    let bounds=true,wins=0,poor=0,rooms=true;const N=4000;
    const play=(pick)=>{const g=d.newQuest(['knight','burglar','bard'][Math.floor(Math.random()*3)]);if(new Set(g.rooms).size!==6||!q.LAST.includes(g.rooms[5]))rooms=false;
      while(!g.over){const need=[0,1,2].map(w=>d.needed(g,w));if(need.some(n=>n<2||n>20))bounds=false;const w=pick(need);if(!d.tryWay(g,w).ok)d.reroll(g);d.moveOn(g)}return g.beat&&g.hearts>0};
    for(let i=0;i<N;i++){wins+=play(n=>n.indexOf(Math.min(...n)));poor+=play(n=>n.indexOf(Math.max(...n)))}
    const g=d.newQuest('bard');g.hearts=2;d.tryWay(g,0,20);d.moveOn(g);const healed=g.hearts;d.tryWay(g,0,1);const one=g.roll.ok;d.reroll(g,1);d.reroll(g,20);const once=g.roll.n===1&&g.luck===0;d.moveOn(g);
    let tables=true;const go=(turns,table,toy='toyduck')=>{const x={goes:[{toy,table}],at:0,turns,going:'winding',pos:0,t:0,fall:0,stars:[]};t.letGo(x);for(let i=0;i<400&&x.going!=='stopped';i++)t.runToy(x,.05);return x.stars[0]};
    for(let i=0;i<500;i++)for(const {toy,table} of t.newRace().goes){const turns=table/t.TOYS[toy][1];if(!(turns>=2&&turns<=9)||go(turns,table,toy)!==3)tables=false}
    const tapped={goes:[{toy:'toyduck',table:5}],turns:.1,going:'winding'};t.letGo(tapped);
    return {bounds,rooms,wins:wins/N,poor:poor/N,healed,one,once,hearts:g.hearts,won:g.won,tables,stars:[go(5,5),go(4.2,5),go(2.5,5),go(1,5),go(5.2,5)].join(),tapped:tapped.going}})()`);
  ok('an adventure is five different rooms and a last one', r.rooms && r.bounds);
  ok('choosing well wins more often than choosing badly', r.wins > 0.45 && r.wins < 0.85 && r.wins > r.poor + 0.15, `${r.wins} against ${r.poor}`);
  ok('a 20 heals, a 1 fails, and there is one reroll', r.healed === 3 && !r.one && r.once && r.hearts === 2 && r.won === 1, JSON.stringify(r));
  ok('every table can be done exactly', r.tables);
  ok('stars go by how near the edge it stops', r.stars === '3,2,1,0,0' && r.tapped === 'ready', r.stars);

  // Goblin Bros.
  await visit('goblins'); await shot('g1');
  let had = await coins();
  await click('Burglar'); await click('Start the adventure'); await shot('g2');
  ok('the hero you picked goes in', await run("island.quest.hero==='burglar'"));
  const choose = async (random) => {
    await run(`window.real??=Math.random;Math.random=()=>${random};0`);
    await run("document.querySelector('.ways .cell').click()");
    await until("[...document.querySelectorAll('.quest button')].some(b=>b.textContent==='Go on')");
    await run('Math.random=window.real;0');
  };
  await choose(0); await shot('g3');
  ok('a 1 offers the reroll', (await text()).includes('A 1.') && (await text()).includes('Use the lucky reroll'));
  await run('Math.random=()=>.99;0'); await click('Use the lucky reroll'); await until("document.querySelector('#sheet').innerText.includes('A 20!')"); await run('Math.random=window.real;0');
  await click('Go on');
  for (let i = 1; i < 6; i++) { await choose(0.99); if (i === 5) await shot('g4'); await click('Go on'); }
  await shot('g5');
  ok('six good rooms pay, and win a die', await coins() === had + 48 && await run("island.s.dice.join()==='cherry,river'&&island.s.questBest===6&&island.s.goals.includes('quest')"), await coins() - had);
  await run("island.s.dice.push('redwood','grape');0"); await click('Done');
  ok('four dice bring a present', await run('island.s.own.dragonmini===1')); await click('Thank you!');
  await visit('goblins'); had = await coins(); await click('River'); await click('Start the adventure');
  ok('a die you won can be used', await run("island.s.die==='river'"));
  await run('island.quest.luck=0;0');
  for (let i = 0; i < 3; i++) { await choose(0); await click('Go on'); }
  ok('three bad rooms end it, for nothing', (await text()).includes('Out of hearts') && await coins() === had); await click('Done');
  await visit('goblins'); await click('Start the adventure'); await click('Close');
  ok('closing it ends the adventure', await run('island.quest===null'));

  // Poppy's.
  await run('island.s.coins=100;0'); await visit('poppys'); await shot('p1');
  await click('Block tower'); ok('toys can be bought', await coins() === 20 && await run('island.s.own.blocks===1'));
  await click('Test the toys'); had = await coins();
  for (let i = 0; i < 3; i++) {
    const [x, y] = await run("(()=>{const r=document.querySelector('.stage').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
    await mouse('mousePressed', x, y); await wait(700);
    if (!i) { ok('holding winds the key', await run('island.race.turns') > 0.5); await shot('p2'); }
    await run("(()=>{const r=island.race,g=r.goes[r.at];r.turns=g.table/{toyrobot:.5,toyduck:1,toycar:1.5,toyfrog:2}[g.toy]-.12})()");
    await mouse('mouseReleased', x, y);
    await until("island.race.going==='stopped'"); await wait(100); await shot(`p3-${i}`);
    await click(i < 2 ? 'Next toy' : 'All done');
  }
  ok('stars pay', await coins() === had + 36 && await run("island.s.raceBest===9&&island.s.goals.includes('toy')"), await coins() - had);
  await shot('p4'); await click('Done'); ok('eight stars bring a present', await run('island.s.own.bigrobot===1')); await click('Thank you!');
  await visit('poppys'); await click('Test the toys');
  const [x, y] = await run("(()=>{const r=document.querySelector('.stage').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
  await mouse('mousePressed', x, y); await run('island.race.turns=9.9;0'); await mouse('mouseReleased', x, y);
  await until("island.race.going==='falling'"); await wait(250); await shot('p5'); await until("island.race.going==='stopped'");
  ok('too many turns go off the edge', (await text()).includes('Off the edge') && await run('island.race.stars[0]===0')); await click('Close');

  // On a phone, and with every creature and toy side by side.
  await size(390, 780); await wait(200);
  await visit('goblins'); ok('Goblin Bros fits a phone', await fits()); await shot('n1'); await click('Start the adventure'); ok('so does a room', await fits()); await shot('n2'); await click('Close');
  await visit('poppys'); ok('Poppy’s fits a phone', await fits()); await shot('n3'); await click('Test the toys'); ok('so does the table', await fits()); await shot('n4'); await click('Close');
  await size(1180, 820);
  await run(`(async()=>{const {markup}=await import('/js/games/island-art.js');const p=document.createElement('div');p.id='all';p.style.cssText='position:fixed;inset:0;z-index:99;background:#e4ebe4;display:flex;flex-wrap:wrap;gap:10px';
    for(const id of ['goblin','slime','chest','ghost','mushroom','skeleton','riddledoor','troll','dragon','goblinking','wizard','toyduck','toyrobot','toycar','toyfrog','rockinghorse','kite','blocks','bigrobot','dragonmini','d20:grape:20','goblins','poppys']){const s=document.createElement('span');s.innerHTML=markup(id);s.firstChild.style.cssText='width:auto;height:185px';p.append(s)}document.body.append(p)})()`);
  await wait(200); await shot('all');
} finally { b.close(); }
