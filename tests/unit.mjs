import { ok } from './check.mjs';
globalThis.getComputedStyle=()=>({getPropertyValue:()=>'#000000'});
globalThis.localStorage={getItem:()=>null,setItem(){}}; globalThis.document={documentElement:null,querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}}; globalThis.addEventListener=()=>{}; globalThis.isSecureContext=false; globalThis.window=globalThis;
const {makeWorld,W,H}=await import('../public/js/games/island-world.js'); const {clean,toCode,fromCode}=await import('../public/js/games/island-save.js');
{const w=makeWorld(); const L=new Set(w.land.map(([x,y])=>y*W+x)); let walk=0; for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(w.walkable(x,y))walk++;
 const doors=w.buildings.every(b=>{const[x,y]=w.door(b);return L.has(y*W+x)}); const near=(x,y,r)=>w.land.some(([a,b])=>Math.hypot(a-x,b-y)<=r);
 const name='Petaluma';
 ok(`${name}: every door opens onto land`,doors);
 ok(`${name}: every tree can be reached`,w.trees.every(t=>near(t.x,t.y,1.5)),`${w.trees.length} trees`);
 ok(`${name}: every fishing spot can be reached`,w.fishing.length>0&&w.fishing.every(f=>near(f[0],f[1],2.4)),`${w.fishing.length} spots`);
 ok(`${name}: has a pond, a riverbank and grass`,w.fishing.some(f=>f[2]==='pond')&&w.sand.length>=8&&w.grass.length>=13,`${walk} squares to walk on`);
 for(let y=0;y<H;y++)console.log([...Array(W)].map((_,x)=>w.buildings.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)?'B':w.trees.some(t=>t.x==x&&t.y==y)?'T':{hill:'^',rail:'=',river:'~',bridge:'H',road:'#',walk:'-',pond:'o',sand:'.',grass:','}[w.at(x,y)]).join(''))}
const s=clean({name:'Zoë 🐱',island:'<img src=x>',coins:55,bag:{apple:2,__proto__:3,evil:9},own:{bed:1,sofa:1},room:{items:[{f:'bed',x:2,y:1},{f:'bed',x:0,y:0},{f:'constructor',x:0,y:0},{f:'sofa',x:99,y:99}]},day:'2026-12-26',v:2,friends:{moss:{hearts:99,ask:'toString'}}});
ok('keeps what is good in a save',s.coins===55&&s.bag.apple===2&&s.own.bed===1,JSON.stringify(s));
ok('drops what is not',!('evil' in s.bag)&&!s.room.items.some(i=>i.f==='constructor'||i.x===99)&&s.friends.moss.hearts<=5&&s.friends.moss.ask!=='toString');
const c=toCode(s);
ok('a backup code survives being split over lines',JSON.stringify(fromCode(c.match(/.{1,40}/g).join('\n ')))===JSON.stringify(s),`${c.length} characters`);
ok('wrong codes are refused',!fromCode(c.slice(0,-3))&&!fromCode('hello')&&!fromCode(''));
for(const junk of [null,[],{ground:[null],room:null,friends:null}])ok(`opens a damaged save: ${JSON.stringify(junk)}`,clean(junk).coins>=0);
// Saves from when the game was an island: everything found is kept, under its new name.
const {ITEMS,RENAMED}=await import('../public/js/games/island-data.js'); const {picture}=await import('../public/js/games/island-art.js');
const old=clean({v:1,name:'Ada',island:'Fern',coins:300,bag:{octopus:2,apple:1},book:{octopus:3,scallop:1,apple:4},friends:{moss:{hearts:3,ask:'cod'}},day:'2026-12-26',ground:[{i:'whelk',x:20,y:12}],x:20,y:12});
ok('an island save keeps its collection',old.coins===300&&old.bag.sturgeon===2&&old.book.sturgeon===3&&old.book.oyster===1&&old.book.apple===4&&old.friends.moss.ask==='mudsucker'&&old.friends.moss.hearts===3,JSON.stringify(old.book));
ok('and starts the day over in town',old.day===''&&!old.ground.length&&old.x===-1);
ok('every old find has a new one',Object.entries(RENAMED).every(([a,b])=>!ITEMS[a]&&ITEMS[b])&&Object.keys(ITEMS).length===42);
ok('every find has a picture',Object.keys(ITEMS).every(id=>typeof picture(id)[2]==='string'));
const odd=clean({drinks:['taro-boba','taro-boba','constructor-boba','milk-toString',7],trips:['cotati','oakland'],best:900});
ok('drinks and trips are checked too',odd.drinks.join()==='taro-boba'&&odd.trips.join()==='cotati'&&odd.best===100,JSON.stringify(odd.drinks));
