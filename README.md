# Kids' games

Six web games for an iPad: **Petaluma**, **Stack**, **Draw**, **Match**, **Catch** and **Sudoku**. Plain HTML, CSS and JavaScript,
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
- `css/games.css` is what every page shares; each page's own styles are in a file with its name, such as `css/sudoku.css`.
  A page loads only its own, so two games can use the same class name without upsetting each other.
- Petaluma is a small downtown to live in: the train depot, Quickly, the Phoenix and the river. It used to be called Island, so its
  address, files and saves still are; `RENAMED` in `island-data.js` turns finds in old saves into the new ones.
  It is split up, all in `js/games/`. On localhost, `/island/?month=7&hour=20` tries another season or time, and `?skate` makes the Phoenix always have a skate night.
  - `island-data.js`: finds, furniture, neighbors and what they say, drinks and train stops. The file to edit for new ideas.
  - `island-state.js`: `game`, everything going on right now, which the other files read and change.
  - `island-play.js`: new days, fish and bugs, walking up to things, and time passing.
  - `island-menus.js`: talking, the shop, the bag and the book. `island-room.js`: the house.
  - `island-places.js`: Quickly and the depot. `island-show.js`: playing a show at the Phoenix, and its songs. `island-skate.js`: skate nights there.
  - `island-title.js`: the first page, new houses and backups. `island-ui.js`: buttons, dialogs and messages.
  - `island-draw.js`: paints the canvas. `island-art.js`: the pictures. `island-world.js`: the map.
  - `island-save.js`: saves and backup codes. `island.js`: starts it all, and listens for touches.
- Pictures, scores and settings are saved only on the device.
- `public/sw.js` keeps a copy for offline play. Add any new file to its list.

Try it (sends PageSpots' security policy, so anything it would block fails here too):

    python3 scripts/serve.py          # http://localhost:8123
    python3 scripts/serve.py --lan    # also reachable from an iPad on the same wifi

Run the tests (about half a minute; they need Google Chrome and Node 24, and start their own server):

    node scripts/test.mjs             # all of them
    node scripts/test.mjs play saves  # only some

`tests/files.mjs` fails if a file is missing from the list in `sw.js`. To see Petaluma at a chosen month, hour and size,
with `serve.py` running: `node tests/looks.mjs 9395 7 20 1180 820 july` (port, month, hour, width, height, name).

## Publishing

1. If the look changed, run `node scripts/share.mjs` for new link previews (with `serve.py` running).
2. Run the tests, delete the old `kids-games.zip` (or removed files stay in it), then check and zip:

        python3 ~/src/pagespots/scripts/check-site.py public
        (cd public && zip -r -X ../kids-games.zip . -x '.*')

3. Upload the zip on the site's page at https://pagespots.app.
