import {open,begin,wait} from './lib.mjs'; const b=await open(9392); const {run,click,mouse,until,shot}=b;
try{ await begin(b,'/island/?month=5&hour=12'); await click('Move in!'); await wait(300);
 // hold and lead the way
 const p0=await run("[island.me.x,island.me.y]"); await mouse('mousePressed',590,560); for(let i=0;i<12;i++){await mouse('mouseMoved',590-i*18,600+i*8);await wait(150)} await mouse('mouseReleased',400,690); console.log('drag walk',p0,'->',await run("[island.me.x,island.me.y].map(n=>+n.toFixed(1))"));
 // third heart brings a present
 await run("(()=>{const f=island.s.friends.moss;f.hearts=2;f.done=false;island.s.bag[f.ask]=1;const n=island.neighbors.find(n=>n.id==='moss');n.x=island.me.x+1;n.y=island.me.y;n.path=[];n.hold=30})()"); await wait(200); const p=await run("island.screen(island.neighbors.find(n=>n.id==='moss').x,island.me.y-.6)"); await b.tap(...p); await until("!document.querySelector('#sheet').hidden"); await click('Need anything?'); await click('Give the'); await click('You’re welcome!'); await wait(250); await shot('q3'); console.log('gift',await run("JSON.stringify(island.s.own)")); await click('Thank you!');
 // tomorrow
 await run("island.s.day='2020-1-1';island.s.fruit=island.s.fruit.map(()=>0);island.s.ground=[];for(let i=0;i<130;i++)island.step(.05)"); console.log('new day',await run("JSON.stringify({day:island.s.day,ground:island.s.ground.length,fruit:island.s.fruit.filter(Boolean).length,stock:island.s.stock.length,mossDone:island.s.friends.moss.done})"));
 // long soak: an hour of island time
 console.log('soak',await run("(()=>{const t=performance.now();for(let i=0;i<72000;i++)island.step(.05);return JSON.stringify({ms:Math.round(performance.now()-t),fish:island.fish.length,bugs:island.bugs.length,ground:island.s.ground.length,ok:island.neighbors.every(n=>island.world.walkable(Math.floor(n.x),Math.floor(n.y)))})})()"));
}finally{b.close()}
