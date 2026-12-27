// Players and the leaderboard: the rules first, then through the pages.
const ok = (name, pass, more = '') => { console.log(pass ? 'ok  ' : 'FAIL', name, more); if (!pass) process.exitCode = 1; };
const box = { 'stack-best': '500', 'match-best-6': '9' };
globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
globalThis.document = { querySelectorAll: () => [], querySelector: () => null, addEventListener() {}, dispatchEvent() {} };
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '#000000' }); globalThis.addEventListener = () => {}; globalThis.isSecureContext = false; globalThis.window = globalThis;
const s = await import('../public/js/scores.js');
ok('old bests carry over', s.top('stack-fast')[0].s === 500 && s.top('match-6')[0].s === 9 && s.top('catch-fast').length === 0);
const ada = s.addPlayer('  Ada<b> '), bo = s.addPlayer('Bo');
ok('names are tidied', s.nameOf(ada) === 'Adab', s.nameOf(ada)); ok('no doubles or blanks', typeof s.addPlayer('bo') === 'string' && typeof s.addPlayer(' <> ') === 'string');
s.choose(ada); for (let i = 1; i <= 15; i++) s.finished('stack-fast', 1000 + i);
s.started(); s.choose(bo); s.finished('stack-fast', 40); s.started();
const saved = JSON.parse(box.scores)['stack-fast'];
ok('ten kept each, nobody pushed out', saved.filter((r) => r.p === ada).length === 10 && saved.some((r) => r.p === bo) && s.top('stack-fast').length === 10 && s.top('stack-fast')[0].s === 1015);
s.finished('match-6', 7); ok('fewest turns wins', s.top('match-6')[0].s === 7 && s.standing().place === 1);
s.choose(ada); ok('switching moves the last score', s.top('match-6')[0].p === ada && s.playing() === ada);
s.started(); s.choose(bo); ok('but not once a new game starts', s.top('match-6')[0].p === ada);
s.finished('match-6', 7); ok('a tie ranks after', s.standing().place === 2); s.finished('catch-fast', 0); ok('zero is not a score', s.top('catch-fast').length === 0 && s.standing() === null);
s.claim('stack-fast', JSON.parse(box.scores)['stack-fast'][0], bo); s.removePlayer(ada); ok('removing takes their scores', !JSON.parse(box.scores)['stack-fast'].some((r) => r.p === ada) && s.top('match-6').length === 2);
box.scores = '{"stack-fast":[{"p":99,"s":5},{"s":"x"},null],"match-6":7}'; box.players = '[{"id":1,"name":"<>"},4,{"id":2,"name":"Bo"}]'; s.read(); ok('damaged saves still load', s.top('stack-fast').length === 1 && s.top('stack-fast')[0].p === null && s.everyone().length === 1);

const { open, begin, wait } = await import('./lib.mjs');
const b = await open(9397); const { run, click, shot } = b; const text = (q) => run(`document.querySelector('${q}').innerText`);
const add = async (name) => { await run(`document.querySelector('#player-name').value='${name}'`); await click('Add'); };
const lose = async (score) => { await run(`(()=>{const g=stack.game;g.score=${score};g.grid.forEach((r,y)=>r.forEach((_,x)=>{r[x]=y>1&&(x+y)%5?'jay':null}));g.grid[0].fill('jay');g.grid[1].fill('ell');g.mayHold=true;return 0})()`); const p = await run("(r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelector('[data-act=hold]').getBoundingClientRect())"); await b.tap(...p); await wait(150); };
try {
  await b.go('/'); await run("localStorage.setItem('stack-best','900');localStorage.removeItem('scores');0"); await b.go('/');
  await click('Who’s playing?'); await add('Ada'); ok('first player is chosen', /Ada/.test(await text('[data-who]')));
  await click('Ada'); await click('Add a player'); await add('Bo'); await click('Bo'); await shot('who'); await click('Ada'); await wait(100); await shot('home');
  await b.go('/stack/'); await click('Speeds up'); await lose(1234); ok('result shows place', /1,234 points.*Number 1 on/.test(await text('#result')), await text('#result')); await shot('over');
  await click('Ada'); await click('Bo'); ok('forgot to switch: score moves', /Bo/.test(await text('[data-who]'))); await click('Scores'); await wait(250); ok('board names Bo', /1\s*B\s*Bo\s*1,234/.test(await text('.ranks')), JSON.stringify(await text('.ranks'))); await shot('board');
  await click('Add a name'); await click('Ada'); ok('old score gets a name', /A\s*Ada\s*900/.test(await text('.ranks'))); await click('Close');
  await click('Relaxed'); await lose(50); ok('relaxed has its own list', /Number 1 on/.test(await text('#result')));
  await b.go('/match/'); await click('6'); await run("(async()=>{const m={};for(const c of document.querySelectorAll('.card'))(m[c.dataset.name]??=[]).push(c);for(const p of Object.values(m)){p[0].click();p[1].click();await new Promise(r=>setTimeout(r,60))}})()"); await wait(1200); ok('match counts', /3 turns. Number 1/.test(await text('#result')), await text('#result')); await shot('match-over'); await click('Scores'); ok('opens the right list', await run("document.querySelector('.tabs.small [aria-pressed=true]').textContent") === '6 cards');
  await b.go('/catch/'); await run("document.querySelector('[data-mode=fast]').click()"); await wait(200); await shot('catch'); 
  await begin(b, '/island/', 'Ada', 'Fern'); await click('Move in!'); await run("island.s.book.apple=1;0"); await click('Bag'); await click('Leave the island'); await b.go('/'); await click('Scores'); await click('Island'); ok('island list', /Ada, Fern Island/.test(await text('.ranks')) && /1 of 42/.test(await text('.ranks')), JSON.stringify(await text('.ranks')));
  await click('Close'); await click('Bo'); await run("document.querySelectorAll('.person-row')[0].querySelector('.plain').click()"); await shot('edit'); await click('Remove'); await click('Remove'); ok('remove asks, then removes', !/Ada/.test(await text('.people')));
} finally { b.close(); }
