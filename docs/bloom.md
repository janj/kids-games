# Bloom

Claim a meadow before sunset. You're a hedgehog who sows seeds wherever it walks. Loop back to your garden and everything inside the loop flowers.
A mole, a toad and a magpie are doing the same. [README.md](../README.md) covers running, testing and publishing.

- `public/js/games/bloom-rules.js`: the meadow, claiming land and how rivals think, with no page code.
- `public/js/games/bloom.js`: the page. `public/bloom/index.html` and `public/css/bloom.css` go with it.
- `tests/bloom.mjs`: plays whole days with the rules, then the page. On localhost, `bloom.game` in the console is the game being played.

The gardeners and the bulb are in `js/art.js`.

## Choices to keep

- **It's our own game.** Claiming land by looping is a common idea. The name, characters, look, gardens, bulbs and sunset are ours, so keep it that way.
- **Nobody is ever out.** If someone steps on your seeds, you lose the seeds, nap for two seconds and wake up at home with all your flowers.
  Losing every flower gets you a new patch. The same goes for rivals.
- **Your own seeds can't hurt you.** Only other gardeners can step on them.
- **Three levels, any garden.** The level sets the speed and the rivals. Scores are kept by level, not by garden.
- **The Surprise garden is new every time**, and checked so that nobody is walled in.
- **Seed pods** give quick feet, rain (your garden grows two squares wider), sleepy rivals, or safe seeds. Rivals can take them too.
- **Three surprises a day**, each once, in any order: a rabbit that eats flowers until someone reaches it, new bulbs, and a wind that speeds everyone up.
  The last 20 seconds are faster for everyone.
- **A day is two minutes**, and the clock waits for the first drag.
- Steering works from wherever the finger goes down, so it needn't cover the hedgehog. Letting go keeps walking. Arrow keys and WASD work too.
- Land along the fence counts only if the seeds go along the fence too.

## Settings

| What | Where |
| --- | --- |
| Length of a day, walking speed, nap, what a bulb is worth | the top of `bloom-rules.js` |
| Gentle, Normal and Wild: everyone's speed, and how much bolder rivals are | `LEVELS` |
| What seed pods do and for how long, and when surprises come | `TREATS`, `SURPRISES`, `TIMES`, `POD_GAP`, `RABBIT`, `GUST`, `LAST_LIGHT` |
| The gardens: rivals, ponds, hedges, bulbs, and how quick, daring and watchful rivals are | `GARDENS` |
| How much of the meadow shows, how flowers spread, how far a finger steers from | the top of `bloom.js` |
| Colors | `--bloom-...` in `public/css/theme.css` |

## Traps

- The leaderboard ids `bloom-gentle`, `-normal` and `-wild` are stored with the scores. Don't rename them.
- Changing the day, the speeds or a garden makes old scores unfair to compare with new ones.
- Walkers move one direction at a time. Moving diagonally in one go would leave gaps in the seeds, and the inside would leak.
- The flowers are painted once on a hidden canvas, and only squares that change are painted again. Anything that changes `owner` has to say so with a `claim` event.

## Not checked yet

- How it feels on a real iPad, and how hard each garden is for the players.

## How it works, for players

The ? button opens `public/js/how/bloom.js`. Its demos use `flood`, `outing` and the day's `plans` from the rules. The words say that a bulb is 25, that rivals look around twice a second, that they are nearly as fast as you on Wild, and that there are three surprises a day. The game stops while they are open.
