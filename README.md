# Kids' games

Eight web games for an iPad: **Petaluma**, **Stack**, **Draw**, **Match**, **Catch**, **Sudoku**, **Eggsweeper** and **Bloom**. Plain HTML, CSS and JavaScript,
no build step, nothing loaded from other sites. Made to be hosted on PageSpots.

## Each game's notes

Read the one for the game you're working on. It says how the game works, what to keep, what breaks easily, and what's next.

[Petaluma](docs/petaluma.md) · [Stack](docs/stack.md) · [Draw](docs/draw.md) · [Match](docs/match.md) · [Catch](docs/catch.md) · [Sudoku](docs/sudoku.md) · [Eggsweeper](docs/eggsweeper.md) · [Bloom](docs/bloom.md)

Keep them up to date with the game. They stay out of `public/`, because everything in there is published.

## Making a new one

The `make-a-game` skill in `.claude/skills/` helps a kid design a game of their own, one question at a time, then build it and try it out.
Start it in Claude Code with `/make-a-game`. Its `building.md` lists everything a new game has to be added to.

## What the games share

- `public/` is the site. Each game's code is in `js/games/`; what the games share is in `js/`. `js/art.js` holds the pictures (Petaluma's own are in `island-art.js`), `js/common.js` the sounds, saving and shared buttons.
- `css/theme.css` is the look: every shared color, the type and the corner sizes, for all games. Pages use `var(--gold)`,
  pictures write `$gold`, canvases call `theme('gold')` from `js/theme.js`. Colors used by pictures must be `#rrggbb`.
  Two things can't read it: `site.webmanifest` and the icons.
- `js/scores.js` keeps players and the leaderboard; `js/players.js` is their buttons and dialogs. A game calls `started()`
  and `finished(board, score)`, and a page gets the buttons from `<div data-who>`.
- `share/` holds the pictures link previews show, made by `node scripts/share.mjs`. Titles and descriptions are in each page's head.
- `js/how.js` is the ? button: how this game works, in a few short pages with something to try on each. `<button data-how="stack">` opens
  `js/how/stack.js`; `js/how/home.js` is "How games are made", on the home page. `js/how/kit.js` has the pieces pages are made of, and
  `css/how.css` their styles. The demos use the games' own rules where they can, and the words quote real numbers, so **when a game's rules
  change, read its pages again**. A game asks `reading()` and listens for the `how` event, so that nothing moves meanwhile.
- `js/errors.js` remembers the last five errors, only on the device. Tap the version in the corner of the home page to read them
  (`js/problems.js`). An app that Safari closes, or that runs out of memory, leaves nothing there.
- Double-tap zoom is off: `touch-action` in `css/games.css`, and a check in `js/common.js`. Anything that scrolls needs its own
  `touch-action: pan-x` or `pan-y`, because Safari starts over at a scrolling area.
- `js/scenes.js` draws the big pictures on the home page.
- `css/games.css` is what every page shares; each page's own styles are in a file with its name, such as `css/sudoku.css`.
  A page loads only its own, so two games can use the same class name without upsetting each other.
- Pictures, scores and settings are saved only on the device. People have saves now, so old ones must keep loading.
- Names of pictures in `FRIENDS`, jacket codes in `SHIRTS` and board ids in `BOARDS` are stored in saves, so don't change them.
- Deleting the Home Screen icon could erase the saves, and Safari and the Home Screen app may keep separate ones. iPads usually keep an old icon until it
  is removed and added again, so back up Petaluma houses before doing that.
- `public/sw.js` keeps a copy for offline play. Add any new file to its list.
- `js/update.js` checks for a newer version when a page loads and whenever the app is opened again. The home page then reloads by itself;
  a game shows an Update button, because Stack, Match, Catch, Eggsweeper and Bloom don't save a game in progress. The version is in `js/version.js`,
  written by `node scripts/version.mjs`, and shown in the bottom corner of the home page.

## Trying and testing

Try it (sends PageSpots' security policy, so anything it would block fails here too):

    python3 scripts/serve.py          # http://localhost:8123
    python3 scripts/serve.py --lan    # also reachable from an iPad on the same wifi

Run the tests (about half a minute; they need Google Chrome and Node 24, and start their own server):

    node scripts/test.mjs             # all of them
    node scripts/test.mjs play saves  # only some

`tests/files.mjs` fails if a file is missing from the list in `sw.js`.

## Publishing

1. If the look changed, run `node scripts/share.mjs` for new link previews (with `serve.py` running).
2. Run `node scripts/version.mjs`, or iPads won't notice the update. The `files` test fails if it's forgotten.
3. Run the tests.
4. Run `scripts/publish.sh`. It checks and zips the site, and has PageSpots check the zip too. Nothing changes yet.
5. Run `scripts/publish.sh --publish` to make it live. It needs a PageSpots access token in the macOS Keychain; the top of the script says how
   to save one. Without a token, upload `kids-games.zip` on the site's page at https://pagespots.app.

PageSpots keeps the last five versions, so an earlier one can be put back.

## Ideas for all the games

- A leaderboard across devices. For now it is kept on one iPad on purpose. Sharing would need a score service in PageSpots and a family code.
