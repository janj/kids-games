# Building the game

For Claude, not for the kid. Read [README.md](../../../README.md) for what the games share.

## First version

Everything in `public/` gets published with the next upload, so work on a branch named `game/<name>` until a grown-up wants the game on the site.
If there are uncommitted changes that aren't yours, ask the grown-up before switching branches.

Pick a short lowercase name for the folder, and add:

- `public/<name>/index.html`: copy the shape of `public/catch/index.html`, with this game's title and descriptions.
- `public/js/games/<name>.js`, and `public/css/<name>.css` for its own styles.
- `public/js/games/<name>-rules.js` if the rules are more than a few lines, with no page code, so a test can play whole games. Stack and Eggsweeper do this.
- `docs/<name>.md`: the notes, below.

Good models: Catch for things that move on a canvas, Eggsweeper for a board, Draw for making things.

What to use and what to avoid:

- The site's security policy blocks inline scripts, inline `style` attributes in HTML, and anything from another site. `scripts/serve.py` applies
  the same policy, so test with that. Setting `element.style.x` from JavaScript works.
- Pictures: `svg(name)` and `loadImages` from `js/art.js`. Look there for one that fits before drawing a new one.
- Sounds: `sounds` from `js/common.js`. Saving: `load` and `save` from there too.
- Colors: from `css/theme.css`. Add the game's own there.
- Pointer events, not mouse or touch ones. Big targets, both orientations, and nothing important under the finger.
- Scores: `finished(board, score)` fails for a board that isn't in `BOARDS`, so show the score on the page until the game joins the site.
- Movement goes by time passed, with a cap on slow frames, and stops while the page is hidden. See `frame` in `catch.js`.
- Put the numbers a designer would want to change (speed, size, how many) together at the top, with clear names, so trying one is quick.

The `files` test fails until the game joins the site, because its files aren't in the offline list yet. That's expected.

Try it at `http://localhost:8123/<name>/` in an iPad-sized window, in both orientations, and check the console for errors. To play on the iPad,
run `python3 scripts/serve.py --lan`; both need to be on the same wifi. That is worth doing early, since a mouse hides touch problems.

## Notes for the game

`docs/<name>.md` follows the other games' notes: what it is, files, how it plays, choices to keep, settings, traps, not checked yet.
Put the designer's reasons under "Choices to keep", so a later session doesn't undo them, and their saved ideas under "Later".
It's in a public repo: write "the designer", never a name or age.

## Joining the site

Do this once a grown-up says the game should go on the home page:

- `public/index.html`: a tile, and the number and names of games in the descriptions. `public/css/home.css` lays out an exact number of tiles, so
  change it for the new count, in both orientations.
- `public/js/how/<name>.js`: how it works, for players, with a `data-how` button on the page and a line in `games` in `js/how/home.js`. Let the designer
  help explain it.
- `public/js/scenes.js`: the tile's picture.
- `public/sw.js`: every new file, and the page itself.
- If it has scores: ids in `BOARDS` in `js/scores.js`, and what to say when the board is empty in `openScores` in `js/players.js`. Ids are
  stored with the scores, so choose ones that can stay.
- `scripts/share.mjs`: the name in its list, then run it for the link previews.
- Tests: the page in the lists in `tests/small.mjs` and `tests/offline.mjs`, and a `tests/<name>.mjs` for the rules, added to `ALL` in `scripts/test.mjs`.
- README.md: the count, the names and the link to the notes. If a game in progress isn't saved, add it where that is mentioned.
- Run `node scripts/version.mjs`, then all the tests.

Publishing is a separate step and needs its own clear yes from a grown-up. The steps are in README.md.
