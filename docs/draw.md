# Draw

Drawing paper with lines, a rainbow brush, an eraser and picture stamps. [README.md](../README.md) covers running, testing and publishing.

All in `public/js/games/draw.js`, with `public/draw/index.html` and `public/css/draw.css`.

## How it works

The picture is a list of things drawn (`ops`), measured from the middle of the paper. Undo and turning the iPad just draw the list again.
Each finger has its own line (`active`), so two people can draw at once. The eraser is a white line, twice as wide.

## Choices to keep

- **A new page can be undone**, so a stray tap doesn't lose a picture. That works until the page is closed: only the current picture is saved.
- **One picture is kept**, on the device, under `drawing`. There is no gallery or export.

## Settings

Colors are `COLORS`. Line widths are the `data-size` buttons in the page (6, 16 and 38). Stamp sizes go by those widths, so a new width needs a stamp size
in the `pointerdown` code too. Stamps are `FRIENDS` in `public/js/art.js`.

## Traps

- Saved drawings hold stamp names and colors. A stamp taken out of `FRIENDS` disappears from old drawings, unless its picture is still loaded
  at the top of `draw.js`, as `pear` is.
- A very long drawing could fill the browser's storage. Saving then fails without a message.
- **No test draws anything.** `tests/small.mjs` only checks that the page opens. Try changes by hand, or add a test.

## Not checked yet

- How drawing feels on a real iPad, with one finger or several.

## How it works, for players

The ? button opens `public/js/how/draw.js`. Its lines are drawn by its own copy of the curve in `strokeStep`. The words mention the eraser being twice as wide and the rainbow's 5 degrees.
