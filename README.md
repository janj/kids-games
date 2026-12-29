# Kids' games

Six web games for an iPad: **Island**, **Stack**, **Draw**, **Match**, **Catch** and **Sudoku**. Plain HTML, CSS and JavaScript,
no build step, nothing loaded from other sites. Made to be hosted on PageSpots.

- `public/` is the site. Each game's code is in `js/games/`; what the games share is in `js/`. `js/art.js` holds every picture, `js/common.js` the sounds, saving and shared buttons.
- `css/theme.css` is the look: every shared color, the type and the corner sizes, for all games. Pages use `var(--gold)`,
  pictures write `$gold`, canvases call `theme('gold')` from `js/theme.js`. Colors used by pictures must be `#rrggbb`.
  Two things can't read it: `site.webmanifest` and the icons.
- `js/scores.js` keeps players and the leaderboard; `js/players.js` is their buttons and dialogs. A game calls `started()`
  and `finished(board, score)`, and a page gets the buttons from `<div data-who>`.
- `share/` holds the pictures link previews show, made by `node scripts/share.mjs`. Titles and descriptions are in each page's head.
- `js/scenes.js` draws the big pictures on the home page.
- Stack, the falling-block game, keeps its rules in `js/games/stack-rules.js` and its drawing and touches in `stack.js`.
- Sudoku makes and grades its puzzles in `js/games/sudoku-rules.js` (`LEVELS` sets how hard each level is); `sudoku.js` is the page.
  Each level keeps its own unfinished puzzle. It isn't on the leaderboard.
- Island is split up, all in `js/games/`: `island-data.js` (creatures, furniture, neighbors and what they say: the file to edit for
  new ideas), `island-art.js` (pictures), `island-world.js` (map), `island-save.js` (saves and backup codes),
  `island.js` (the game). On localhost, `/island/?month=7&hour=20` tries another season or time.
- Pictures, scores and settings are saved only on the device.
- `public/sw.js` keeps a copy for offline play. Add any new file to its list.

Try it (sends PageSpots' security policy, so anything it would block fails here too):

    python3 scripts/serve.py          # http://localhost:8123
    python3 scripts/serve.py --lan    # also reachable from an iPad on the same wifi

Check and zip for upload:

    python3 ~/src/pagespots/scripts/check-site.py public
    (cd public && zip -r -X ../kids-games.zip . -x '.*')

See NOTES.md for what is live, what is untested and what might come next, and how to publish and run the tests.
