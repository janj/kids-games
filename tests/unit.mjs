import { ok } from './check.mjs';
globalThis.getComputedStyle=()=>({getPropertyValue:()=>'#000000'});
globalThis.localStorage={getItem:()=>null,setItem(){}}; globalThis.document={documentElement:null,querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}}; globalThis.addEventListener=()=>{}; globalThis.isSecureContext=false; globalThis.window=globalThis;
const {makeWorld,W,H}=await import('../public/js/games/island-world.js'); const {clean,toCode,fromCode}=await import('../public/js/games/island-save.js');
for(const flip of [false,true]){const w=makeWorld(flip); const L=new Set(w.land.map(([x,y])=>y*W+x)); let walk=0; for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(w.walkable(x,y))walk++;
 const doors=w.buildings.every(b=>{const[x,y]=w.door(b);return L.has(y*W+x)}); const near=(x,y,r)=>w.land.some(([a,b])=>Math.hypot(a-x,b-y)<=r);
 const name=flip?'second island':'first island';
 ok(`${name}: every door opens onto land`,doors);
 ok(`${name}: every tree can be reached`,w.trees.every(t=>near(t.x,t.y,1.5)),`${w.trees.length} trees`);
 ok(`${name}: every fishing spot can be reached`,w.fishing.length>0&&w.fishing.every(f=>near(f[0],f[1],2.4)),`${w.fishing.length} spots`);
 ok(`${name}: has a pond, sand and grass`,w.fishing.some(f=>f[2]==='pond')&&w.sand.length>=8&&w.grass.length>=13,`${walk} squares to walk on`);
 if(!flip)for(let y=0;y<H;y++)console.log([...Array(W)].map((_,x)=>w.buildings.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)?'B':w.trees.some(t=>t.x==x&&t.y==y)?'T':{sea:'~',pond:'o',sand:'.',grass:','}[w.at(x,y)]).join(''))}
const s=clean({name:'Zoë 🐱',island:'<img src=x>',coins:55,bag:{apple:2,__proto__:3,evil:9},own:{bed:1,sofa:1},room:{items:[{f:'bed',x:2,y:1},{f:'bed',x:0,y:0},{f:'constructor',x:0,y:0},{f:'sofa',x:99,y:99}]},day:'2026-12-26',friends:{moss:{hearts:99,ask:'toString'}}});
ok('keeps what is good in a save',s.coins===55&&s.bag.apple===2&&s.own.bed===1,JSON.stringify(s));
ok('drops what is not',!('evil' in s.bag)&&!s.room.items.some(i=>i.f==='constructor'||i.x===99)&&s.friends.moss.hearts<=5&&s.friends.moss.ask!=='toString');
const c=toCode(s);
ok('a backup code survives being split over lines',JSON.stringify(fromCode(c.match(/.{1,40}/g).join('\n ')))===JSON.stringify(s),`${c.length} characters`);
ok('wrong codes are refused',!fromCode(c.slice(0,-3))&&!fromCode('hello')&&!fromCode(''));
for(const junk of [null,[],{ground:[null],room:null,friends:null}])ok(`opens a damaged save: ${JSON.stringify(junk)}`,clean(junk).coins>=0);
