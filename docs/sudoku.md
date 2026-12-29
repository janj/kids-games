# Sudoku

Makes its own puzzles, in four levels. [README.md](../README.md) covers running, testing and publishing.

- `public/js/games/sudoku-rules.js`: makes and grades puzzles, with no page code.
- `public/js/games/sudoku.js`: the page. `public/sudoku/index.html` and `public/css/sudoku.css` go with it.
- `tests/sudoku.mjs`: makes 60 puzzles of each level and checks each has one answer, then uses the page. On localhost, `sudoku.game` in the console is the open puzzle.

## How puzzles are made

A puzzle starts as a full grid. Clues come out in opposite pairs for as long as a person could still solve it with the thinking its level allows
(`STEPS`, easiest first). Logic alone solving it means it has only one answer. Hard and Expert must also *need* their level's thinking
(`needs`), or the puzzle is thrown away and another is made.

## Choices to keep

- **It never gives away an answer.** A wrong digit is marked only while "Show mistakes" is on. A full board that is wrong says so, but not where.
  A digit fades once nine are placed, right or wrong.
- **Each level keeps its own unfinished puzzle**, so two people on different levels don't lose their place.
- **Notes stay under a digit** and come back when it is erased.
- **It isn't on the leaderboard.**

## Settings

`LEVELS` in `sudoku-rules.js`: `tier` is the hardest thinking allowed, `clues` is when to stop taking clues out. Fewer clues or a higher tier
is harder, and can take longer to make. The test prints how long each level takes.

## Traps

- Everything is saved under `sudoku` and checked by `sound()` when it is read. A puzzle that fails the check is thrown away without a word,
  so a change to what is saved must still accept puzzles already under way.
- Undo lasts only until the page or level changes. It isn't saved.
- A new way of thinking goes in `STEPS` with its tier. It changes what counts as Hard or Expert, so run the test.

## Not checked yet

- Whether the four levels suit the players.
- Whether notes are easy to read on a real iPad.

## How it works, for players

The ? button opens `public/js/how/sudoku.js`. The pages use `solve`, `makePuzzle` and `LEVELS`. The ten tricks are described in `TRICKS`, one for each of `STEPS`, so add a new one there too.
