# Stack

A falling-block game. [README.md](../README.md) covers running, testing and publishing.

- `public/js/games/stack-rules.js`: the rules, with no drawing, so a test can play whole games in a moment.
- `public/js/games/stack.js`: drawing, touches, buttons and keys. `public/stack/index.html` and `public/css/stack.css`: the page.
- `tests/stack.mjs`: the rules, then the page with real touches. On localhost, `stack.game` in the console is the game being played.

## Choices to keep

- **The name and colors are its own.** Tetris's name and look are protected, and the site is on the open web. Don't move toward either.
- **Two ways to play**, each with its own leaderboard: "Relaxed" never speeds up, "Levels" gets faster every 10 lines.
- **Levels:** the start screen picks the level to start at, 1 to 10, and remembers it on the device (`stack-from`). The panel counts down the
  lines to the next level. Each level has its own color behind the pieces, six in turn, and the edge of the board lights up when one begins.
  The pieces keep their colors, so they stay easy to recognize.
- **On the board:** drag to slide, tap to turn, pull down to speed up, flick down to drop. There are buttons for all but pulling down.
- **Bonuses say what they are.** Words and points float up from the rows. Every clear shows its points, and the reasons for them:
  2 or more rows, "Combo", "Back to back", "Twist", "All clear" and a new level. The words are Stack's own, not Tetris's.
- **It pauses itself** when the page is hidden. An unfinished game isn't saved, so leaving the page ends it.

## Points

Everything but falling is multiplied by the level, which stays 1 in Relaxed.

| What | Points |
| --- | --- |
| 1, 2, 3 or 4 rows at once | 100, 300, 500, 800 |
| Combo: each piece in a row that clears something | 50 more each time, from the second |
| Back to back: four rows or a twist, then another with no smaller clear between | 1.5 times the points for the rows |
| Twist: a tee turned into a tight spot, with 0 to 3 rows | 400, 800, 1200, 1600 instead of the points for the rows |
| All clear: nothing left on the board, with 1 to 4 rows | 800, 1200, 1800, 2000 more |
| Falling | 1 a row pulled down, 2 a row dropped |

Pieces only turn clockwise, so a twist fits gaps with the overhang on the left, not the mirror image.

## Settings

| What | Where |
| --- | --- |
| Board size | `COLS`, `ROWS` in `stack-rules.js` |
| Points and bonuses | `POINTS`, `TWIST`, `EMPTY`, `COMBO`, `AGAIN` |
| How long the bonus words stay | `CHEER` in `stack.js` |
| How long a landed piece can still be moved | `REST`, and the limit of 12 in `moved` |
| Speed, and how fast it grows | `g.rowTime`: 0.8 seconds a row, 0.83 times that for each level |
| Lines per level | `EACH` in `stack-rules.js` |
| Highest starting level | `FASTEST_START` in `stack-rules.js` |
| Color behind each level | `--stack-...` in `public/css/theme.css`, and how many in `GROUNDS` in `stack.js` |
| How far a drag moves a piece, and what counts as a flick | `pull` and `speed > 0.9` in `stack.js` |
| Piece colors | `--piece-...` in `public/css/theme.css` |

## Traps

- `frame` asks for the next frame before doing anything else, and catches errors. Keep it that way: asked for last, one error froze the game.
  After 30 bad frames in a row it pauses itself.
- The leaderboard ids `stack-fast` and `stack-relaxed` are stored with the scores. Don't rename them.
- Changing points or speed makes old scores unfair to compare with new ones. Starting at a higher level earns more a line, on the same leaderboard.
- Under 700px wide, the panel with the score, level and countdown is hidden.
- A drag only moves the piece it started on (`touch.count`). Keep that, or one long drag throws the next piece around.

## Not checked yet

- Whether drag, tap and flick feel right on a real iPad.
- Whether the bonus words are easy to read in play, or get in the way.
- Whether "Levels" gets fast too soon, and whether the players find the starting level.
- Whether every level's color is easy to see the pieces on.

## How it works, for players

The ? button opens `public/js/how/stack.js`. The board, pieces, bag and row speed come from `stack-rules.js`. The words mention the 10 lines a level, the 83% speed-up, the seven nudges and at most 12 pieces between bars. Opening it pauses the game.
