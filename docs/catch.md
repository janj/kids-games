# Catch

Slide a basket to catch falling fruit. [README.md](../README.md) covers running, testing and publishing.

All in `public/js/games/catch.js`, with `public/catch/index.html` and `public/css/catch.css`.

## Choices to keep

- **Slow** has no boots and no way to lose. It ends when the basket is full, and isn't on the leaderboard.
- **Fast** speeds up, adds boots after three catches, and ends after three boots. Missing a fruit costs nothing.
- It stops while the page is hidden and carries on after.

## Settings

| What | Where |
| --- | --- |
| Fruit needed in the slow game | `FULL` |
| How fast fruit falls, how often boots come, and time between drops | `drop`, and `catch-rules.js` for how they change with the score |
| Basket and fruit size | `basketSize`, `itemSize` |
| How close counts as a catch | the `item.y >= rim` line in `step` |
| Sky and sun | `--catch-...` in `public/css/theme.css` |

## Traps

- The leaderboard id `catch-fast` is stored with the scores. Don't rename it.
- Changing the fast game's speed makes old scores unfair to compare with new ones.
- **No test plays it.** `tests/small.mjs` checks that the page opens and `tests/scores.mjs` only starts a game. Try changes by hand, or add a test.

## Not checked yet

- How it feels on a real iPad.

## How it works, for players

The ? button opens `public/js/how/catch.js`. How it gets harder is in `public/js/games/catch-rules.js`, which the pages use too. The words say it stops at 50 catches, that a pop is nine dots, and that a catch has a little extra room. The game stops while they are open.
