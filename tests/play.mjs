import { ok } from './check.mjs'; import {open,begin,wait} from './lib.mjs'; const b=await open(9381); const {run,tap,mouse,click,shot}=b;
try{ await b.go('/'); await shot('p0'); await begin(b,'/island/?month=12&hour=14'); await shot('p1'); await click('Move in!'); await wait(500); await shot('p2');
 const at=(e)=>run(`(()=>{const o=${e};return o?island.screen(o.x,o.y):null})()`);
 const closest=(l,dx=0,dy=0)=>`[...${l}].map(o=>({o,x:o.x+${dx},y:o.y+${dy}})).sort((p,q)=>Math.hypot(p.x-island.me.x,p.y-island.me.y)-Math.hypot(q.x-island.me.x,q.y-island.me.y))[0]`;
 const text=()=>run("document.querySelector('#sheet').innerText"); const reached=(g)=>run(`island.s.goals.includes('${g}')`);
 // Runs island time ahead until e is true, a dialog opens or two minutes have passed, instead of waiting for it.
 const skip=(e,dt=.05)=>run(`(()=>{for(let t=0;t<120&&document.querySelector('#sheet').hidden&&!(${e});t+=${dt})island.step(${dt});return !!(${e})})()`);
 const arrive=()=>skip('!island.me.path.length&&!island.me.then');
 // Island is alive: a bug or a neighbor can get in the way of any tap. Finish whatever that started.
 const clear=async()=>{for(let k=0;k<12;k++){ if(!await run("document.querySelector('#sheet').hidden"))await run("[...document.querySelectorAll('#sheet button')].find(b=>['OK','Bye!'].includes(b.textContent)||b.className==='x')?.click()");
  else if(await run("island.scene==='room'"))await click('Go outside'); // walked into the house on the way somewhere else
  else if(await run('!!island.casting||!!island.netting'))await tap(600,400); else return; await wait(60)}};
 const walkNear=async(e)=>{for(let i=0;i<8;i++){await clear(); const p=await at(e); if(!p)return null; const[x,y]=p; if(x>90&&x<1090&&y>110&&y<740)return p; await tap(Math.min(1000,Math.max(180,x)),Math.min(680,Math.max(150,y))); await arrive(); await clear();} return at(e)};
 // Walks up to e and taps it until check is true, whatever gets in the way.
 const visit=async(e,check)=>{for(let n=0;n<8;n++){const p=await walkNear(e); if(!p)continue; await tap(...p); await arrive(); await wait(60); if(await run(check))return true} return false};
 const saw=(word)=>`document.querySelector('#sheet').innerText.includes('${word}')`;
 // something by the river
 const left='island.s.fruit.reduce((a,b)=>a+b)'; const full=await run(left);
 const near="island.s.ground.filter(g=>['oyster','guitarpick','ticket','flyer','riverglass'].includes(g.i))"; let p;
 for(let n=0;n<8&&!await reached('pick');n++){p=await walkNear(closest(near,.5,.5)); await tap(...p); await arrive()} ok('picks up a find',await reached('pick'),await run('JSON.stringify(island.s.bag)')); await clear();
 // tree
 for(let n=0;n<8&&await run(left)===full;n++){p=await walkNear(closest("island.world.trees.filter((t,i)=>island.s.fruit[i]>0)",.5,.0)); await tap(...p); await arrive()} await wait(200); await shot('p3'); await clear();
 const fruit=await run("island.s.ground.filter(g=>['apple','pear'].includes(g.i)).length+(island.s.bag.apple||0)+(island.s.bag.pear||0)"); ok('shaking a tree drops its fruit',await reached('shake')&&fruit>=3&&fruit===full-await run(left),fruit);
 // fish: one too-early tap, then a real catch
 let early='',caught='';
 for(let n=0;n<20&&!caught;n++){p=await walkNear(closest('island.fish')); if(!p)continue; await tap(...p); if(!await skip('island.casting'))continue;
  if(!early){await shot('p4');await tap(600,400);early=await run("document.querySelector('#toast').textContent");continue}
  if(await skip("!island.casting||island.casting.phase==='bite'",.02)&&await run('!!island.casting')){await shot('p5');await tap(600,400);await wait(60);if(await reached('fish'))caught=await text()}}
 ok('an early tap scares the fish',early.startsWith('Too soon!'),early); await shot('p6'); ok('catches a fish',caught.startsWith('You caught'),caught.split('\n')[0]); await clear();
 // bug
 let bug=''; await run("island.s.goals=island.s.goals.filter(g=>g!=='bug')");
 for(let n=0;n<20&&!bug;n++){p=await walkNear(closest('island.bugs',0,-.3)); if(!p)continue; await tap(...p); if(!await skip('island.netting'))continue; await shot('p7'); await skip('!island.netting||Math.abs(island.ringSize()-island.RING)<.06',.01); await tap(600,400); await wait(60); if(await reached('bug'))bug=await text()}
 ok('catches a bug',bug.startsWith('You caught'),bug.split('\n')[0]); await clear();
 // neighbor: make sure we hold what they want, then help
 await run("for(const f of Object.values(island.s.friends))island.s.bag[f.ask]=(island.s.bag[f.ask]||0)+1"); const before=await run('island.s.coins'); await visit(closest('island.neighbors',0,-.6),saw('Need anything?')); await shot('p8'); await click('Need anything?'); await click('Give the'); await shot('p9'); await click('You’re welcome!'); const paid=await run('island.s.coins'); ok('helping a neighbor pays',paid>before&&await run("island.s.goals.includes('help')"),`${before} -> ${paid}`);
 // shop
 await visit("(b=>({x:b.x+b.w/2,y:b.y+1}))(island.world.buildings.find(b=>b.kind==='shop'))",saw('Olive’s Antiques')); await shot('p10'); const cut=await run("[...document.querySelectorAll('#sheet .cell')].filter(c=>c.scrollHeight>c.clientHeight+1).length"); ok('nothing in the shop is cut off',cut===0,cut); await click('Sell everything'); const sold=await run('island.s.coins'); ok('selling empties the bag for coins',sold>paid&&await run('!Object.keys(island.s.bag).length'),`${paid} -> ${sold}`); await run('island.s.coins+=900'); await click('Buy'); await run("document.querySelector('#sheet .cell').click()"); await wait(200); await shot('p11'); const own=await run('Object.values(island.s.own).reduce((a,b)=>a+b)'); ok('buying adds furniture',own===3&&await run('island.s.coins')<sold+900,await run('JSON.stringify(island.s.own)')); await click('Close');
 // house: place, drag, flip, put away
 await visit("(b=>({x:b.x+b.w/2,y:b.y+1}))(island.world.buildings[0])","island.scene==='room'"); await wait(200); await run("document.querySelector('.spare .cell').click()"); await wait(150); const r=await run('({...island.room()})'); const tb=await run("JSON.stringify(island.s.room.items.find(i=>i.f==='table'))"); await mouse('mousePressed',r.x+4.5*r.c,r.y+2.6*r.c); await mouse('mouseMoved',r.x+6*r.c,r.y+4*r.c); await mouse('mouseMoved',r.x+7.5*r.c,r.y+4.6*r.c); await mouse('mouseReleased',r.x+7.5*r.c,r.y+4.6*r.c); await wait(200); await shot('p12'); const ta=await run("JSON.stringify(island.s.room.items.find(i=>i.f==='table'))"); ok('furniture can be placed',await run('island.s.room.items.length')===3); ok('and dragged',ta!==tb,`${tb} -> ${ta}`); await click('Go outside');
 await click('Collection book'); await shot('p13'); await click('Close'); await click('Bag'); await wait(100); await shot('p14'); await click('Leave town'); await wait(300); await shot('p15');
 const goals=await run("JSON.parse(localStorage['island-2']).goals.join()"); ok('every goal is saved',['shake','pick','fish','bug','help','sell','decorate'].every(g=>goals.split(',').includes(g)),goals);
}finally{b.close()}
