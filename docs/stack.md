# Stack

A falling-block game. [README.md](../README.md) covers running, testing and publishing.

- `public/js/games/stack-rules.js`: the rules, with no drawing, so a test can play whole games in a moment.
- `public/js/games/stack.js`: drawing, touches, buttons and keys. `public/stack/index.html` and `public/css/stack.css`: the page.
- `tests/stack.mjs`: the rules, then the page with real touches. On localhost, `stack.game` in the console is the game being played.

## Choices to keep

- **The name and colors are its own.** Tetris's name and look are protected, and the site is on the open web. Don't move toward either.
- **Two ways to play**, each with its own leaderboard: "Relaxed" never speeds up, "Speeds up" gets faster every 10 lines.
- **On the board:** drag to slide, tap to turn, pull down to speed up, flick down to drop. There are buttons for all but pulling down.
- **It pauses itself** when the page is hidden. An unfinished game isn't saved, so leaving the page ends it.

## Settings

| What | Where |
| --- | --- |
| Board size | `COLS`, `ROWS` in `stack-rules.js` |
| Points for 1 to 4 rows, times the level | `POINTS` |
| How long a landed piece can still be moved | `REST`, and the limit of 12 in `moved` |
| Speed, and how fast it grows | `g.rowTime`: 0.8 seconds a row, 0.83 times that for each level |
| Lines per level | `g.lines / 10` in `lock` |
| How far a drag moves a piece, and what counts as a flick | `pull` and `speed > 0.9` in `stack.js` |
| Piece colors | `--piece-...` in `public/css/theme.css` |

## Traps

- The leaderboard ids `stack-fast` and `stack-relaxed` are stored with the scores. Don't rename them.
- Changing points or speed makes old scores unfair to compare with new ones.
- A drag only moves the piece it started on (`touch.count`). Keep that, or one long drag throws the next piece around.

## Not checked yet

- Whether drag, tap and flick feel right on a real iPad.
- Whether "Speeds up" gets fast too soon.
