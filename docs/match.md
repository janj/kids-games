# Match

Turn over cards to find pairs: 6, 12 or 20 cards. [README.md](../README.md) covers running, testing and publishing.

All in `public/js/games/match.js`, with `public/match/index.html` and `public/css/match.css`. Pictures are `FRIENDS` in `public/js/art.js`, which Draw's stamps also use.
`tests/scores.mjs` plays one game; `tests/small.mjs` checks that the page opens.

## Choices to keep

- **Fewest turns wins**, and each size has its own leaderboard.
- **A third tap doesn't wait.** It turns the last two cards back over right away.
- **Cards fill the screen in full rows**, as big as fits (`fit`).

## Add a size

1. A button in the page with `data-pairs`.
2. A board called `match-<pairs>` in `BOARDS` in `public/js/scores.js`, with `low: true` and `before`, like the others. Without it, finishing a game is an error.
3. There are 16 pictures, so 16 pairs is the most. More needs new pictures in `ART` and `FRIENDS`.

## Traps

- Board ids are stored with the scores. Don't rename them.
- Cards turn on timers. Each one checks `game`, so that it can't touch a new deal; new timers need the same check.
- Don't put the picture on a card before it is turned over, or the page gives away where it is.

## Ideas

- A harder Match, with bigger boards and maybe two players. Only a suggestion so far; nobody has asked for it.
