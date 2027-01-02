# Draw

Drawing paper with lines, a rainbow brush, an eraser and picture stamps, and coloring pages with tap to fill, in two sections: twelve simple ones and fifteen detailed
storybook ones, five of which (three lion and two mushroom pages) are line art Jan brought in. [README.md](../README.md) covers running, testing and publishing.

Mostly in `public/js/games/draw.js`, with `public/draw/index.html` and `public/css/draw.css`. The coloring pages are in `draw-pages.js` and
`draw-story.js`, drawn with the pieces in `draw-shapes.js`, and `draw-fill.js` finds the shapes in them. Those five pages are in `draw-extra.js` as
square 1,000 x 1,000 black-and-white PNGs embedded in an `<image>`; `pageSvg` returns either kind of art inside an `<svg>`. Draw only needs to know which (`sheet.dotty`) to keep the lines sharp when zoomed in.

## How it works

The picture is a list of things drawn (`ops`), measured from the middle of the paper. Undo and turning the iPad just draw the list again.
Each finger has its own line (`active`), so two people can draw at once. The eraser is a white line, twice as wide.

The picture button opens the coloring pages. A page is a square of 1000 x 1000 steps, scaled to fit, so paint keeps its place when the iPad turns.
Its lines are on a second canvas on top (`#lines`), so nothing painted can cover them. When a page opens, `findShapes` numbers every closed
shape, then grows each one under the lines around it, so no white shows at the edges. A fill (`op.k === 'fill'`) saves only a color and the
place tapped. A tap on a line goes to the nearest shape.

### Zooming

Coloring pages zoom up to 6 times (`CLOSEST`): two fingers zoom and move, and four buttons beside the page (under it when the iPad is upright)
show the whole picture, move it with one finger, zoom out and zoom in. A mouse wheel or trackpad moves the page too, and a trackpad pinch zooms it.
Zoom is only the `view`: saves, previews in the picker and undo don't know about it, and a page always opens whole.

- **Telling a pinch from two people.** A second finger makes a pinch if the first landed in the last quarter of a second (`JUST`), has moved less than
  12 pixels (`HARDLY`), or is filling or stamping. Otherwise it draws its own line. So on coloring pages fills and stamps happen when the finger lifts,
  and the start of a line is taken back when it turns out to be a pinch. A pinch ends anyone else's line.
- **Drawing it.** While the view moves, `showMoving` moves pictures of the page; when it stops, `show` draws everything again at full sharpness.
  The embedded line art gets its edges smoothed and sharpened in `drawLines`, but it is only 1,000 dots wide, so it stays a little bumpy.
- **Finer tools.** Brushes and stamps keep their size on the screen, so they get finer on the page. Positions are then saved in tenths of a step.
- **Smaller shapes.** Shapes under 60 dots normally can't be filled, and the lion pages have up to 1,900 of them. From 2 times closer, a tap reaches
  shapes of 12 dots (`SPECK`). Such a fill saves that as `least`, so older fills still land where they did.

## Choices to keep

- **A new page can be undone**, so a stray tap doesn't lose a picture. That works until the page is closed: only the current picture is saved.
- **Blank paper doesn't zoom.** It has nothing tiny to hit, and two fingers there are always two people drawing.
- **One blank-paper picture is kept**, on the device, under `drawing`. Each coloring page keeps its own, under `coloring-<id>`, and `coloring` says
  which page is open. There is no export.
- **Every page is an original.** The site is public, so no characters, names or scenes from books, films or games.
- **A fill covers what was painted in that shape before.** Details go on after it.

## Settings

Colors are `COLORS`. Line widths are the `data-size` buttons in the page (6, 16 and 38). Stamp sizes go by those widths, so a new width needs a stamp size
in the `pointerdown` code too. Fill uses the same colors. Stamps are `FRIENDS` in `public/js/art.js`.

## Adding a coloring page

Add it to a list in `SECTIONS` in `draw-pages.js`, which are the tabs in the page picker: an id, a name and shapes in a 1000 x 1000 box, from back to front. Shapes are white and closed, and hide what is
behind them, so paint can't leak. Loose lines (`L`) are for smiles and whiskers. Detailed pages use thinner lines (7, not 10), and `tube` draws scaly bodies. The desert and forest pages are drawn more naturally, with lines of 5. Look at it in the page picker, then run `node scripts/test.mjs draw`,
which counts its shapes and the ones too small to tap easily.

## Traps

- Page ids are in saves, so don't change them. Moving the shapes of a published page can move paint someone put there.
- The lines' color is in `INK` and in `drawLines`, which turns white see-through.
- Saved drawings hold stamp names and colors. A stamp taken out of `FRIENDS` disappears from old drawings, unless its picture is still loaded
  at the top of `draw.js`, as `pear` is.
- Very long drawings could fill the browser's storage, which all the games share. Saving then fails without a message. Coloring pages round to whole
  steps to stay small.
- `tests/draw.mjs` tries fill, the brush, stamps, undo, saving, zooming and two people drawing at once. The eraser has no test.
- `redraw` draws for the current `view`. Call `settle()` first if the page could still be moving.

## Not checked yet

- How drawing feels on a real iPad, with one finger or several.
- Coloring on a real iPad: how fast a page opens, and whether small shapes are easy to tap. It works in Safari on the iPad simulator.
- Zooming on a real iPad: whether it moves smoothly, and whether a pinch is ever taken for a line, or a line for a pinch. It works in Safari on the iPad simulator.

## Later

- More coloring pages, a batch at a time, from the players' ideas: see Adding a coloring page. Making them live in the game was considered and dropped
  (January 2027): it needs a server, an AI account and safeguards for children.

## How it works, for players

The ? button opens `public/js/how/draw.js`. Its lines are drawn by its own copy of the curve in `strokeStep`. The words mention the eraser being twice as wide, the rainbow's 5 degrees and
a coloring page's 1,000 squares.
