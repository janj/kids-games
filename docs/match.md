# Match

Turn over cards to find pairs: 6, 12 or 20 cards. The pictures are things from around Petaluma and Sonoma County. [README.md](../README.md) covers running, testing and publishing.

All in `public/js/games/match.js`, with `public/match/index.html` and `public/css/match.css`. Pictures are `LOCALS` in `public/js/art.js`, drawn in `ART` there. The home page tile, in `public/js/scenes.js`, shows two of them.
`tests/scores.mjs` plays one game; `tests/small.mjs` checks that the page opens.

## Choices to keep

- **Local, but no wine.** Eggs, hens, dairy, persimmons, Gravenstein apples, redwoods, Dungeness crab and so on.
- **Pictures must be easy to tell apart** at a glance, on a small card. They sit on near-white, so white animals need an outline.
- **Fewest turns wins**, and each size has its own leaderboard.
- **A third tap doesn't wait.** It turns the last two cards back over right away.
- **Cards fill the screen in full rows**, as big as fits (`fit`).

## Add a size

1. A button in the page with `data-pairs`.
2. A board called `match-<pairs>` in `BOARDS` in `public/js/scores.js`, with `low: true` and `before`, like the others. Without it, finishing a game is an error.
3. There are 16 pictures, so 16 pairs is the most. More needs new pictures in `ART` and `LOCALS`.

## Traps

- Board ids are stored with the scores. Don't rename them.
- Cards turn on timers. Each one checks `game`, so that it can't touch a new deal; new timers need the same check.
- Don't put the picture on a card before it is turned over, or the page gives away where it is.

## Ideas

- A harder Match, with bigger boards and maybe two players. Only a suggestion so far; nobody has asked for it.

## How it works, for players

The ? button opens `public/js/how/match.js`. The shuffle, the fitting and the small game are copies of what `match.js` does, so change both.
