# Eggsweeper

Minesweeper with rotten eggs hidden in hay. [README.md](../README.md) covers running, testing and publishing.

- `public/js/games/eggsweeper-rules.js`: hides the eggs and checks the board, with no page code.
- `public/js/games/eggsweeper.js`: the page. `public/eggsweeper/index.html` and `public/css/eggsweeper.css` go with it.
- `tests/eggsweeper.mjs`: checks that boards never need a guess, using a solver of its own, then plays the page. On localhost, `eggsweeper.game` in the console is the open board.

## How it plays

Tap hay to clear it. A number says how many rotten eggs touch that square. Uncovering an egg breaks it and ends the game.
To flag a square, hold it, right-click it, or switch taps from Sweep to Flag. Tapping a number that has all its flags clears the rest around it.

## Choices to keep

- **No guessing.** The eggs are hidden after the first tap, and a board is thrown away unless `solvable` can finish it from there.
- **The first tap is always safe**, and so are the squares around it.
- **A flagged square can't be cleared by accident.**
- **Fastest time wins**, and each size has its own leaderboard. The clock stops while the page is hidden. A lost game isn't scored.
- **An egg's place isn't put on the page** until the game is over.
- The board stands on end when the screen does, so squares stay as big as they can.

## Settings

`LEVELS` in `eggsweeper-rules.js` has the size and number of eggs. More eggs for the size is harder, and takes longer to make, because more
boards are thrown away. The test prints how long. `HOLD` in `eggsweeper.js` is how long a press takes to plant a flag.

## Traps

- The leaderboard ids `eggsweeper-easy`, `-medium` and `-hard` are stored with the scores. Don't rename them.
- Changing a level's size or eggs makes old times unfair to compare with new ones.
- The panel opens on a timer that checks `round`, so that it can't cover a new board. New timers need the same check.
- A game in progress isn't saved.

## Not checked yet

- Whether holding to flag feels right on a real iPad.
- Whether the three levels suit the players.

## How it works, for players

The ? button opens `public/js/how/eggsweeper.js`. The pages use `counts`, `clear` and `solvable`, so they show what the game really does. The clock stops while they are open.
