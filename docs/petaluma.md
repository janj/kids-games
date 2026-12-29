# Petaluma

How the game works, how to add to it, and what breaks if you miss a step. [README.md](../README.md) covers running, testing and publishing.
All files below are in `public/js/games/` unless they say otherwise. The page is `public/island/index.html`, with `public/css/island.css`.

## What it is

A small, squeezed-together downtown: walk around, fish, catch bugs, do favors for neighbors, furnish a house. It was a made-up
island first. The request behind the change was to start with a few real spots, "in a similar style, just a little more mature".

| Place | What you do there | Code |
| --- | --- | --- |
| Depot | One train trip a day, to one of six stops | `openDepot` in `island-places.js` |
| Quickly | Order a drink; it makes you walk faster for 90 seconds | `openQuickly` in `island-places.js` |
| The Phoenix, band night | Tap notes as they reach the line | `island-show.js` |
| The Phoenix, skate night | Tap to jump, tap again to kickflip, ride the rails | `island-skate.js` |
| Olive's Antiques | Sell finds, buy furniture | `openShop` in `island-menus.js` |
| Your house | Arrange furniture | `island-room.js` |

Also there: the river and Turning Basin, a park with a pond, the Washington Street, D Street and foot bridges, and four neighbors' houses.

## The files

- `island-data.js`: finds, furniture, neighbors and what they say, drinks and train stops. The file to edit for new ideas.
- `island-state.js`: `game`, everything going on right now, which the other files read and change.
- `island-play.js`: new days, fish and bugs, walking up to things, and time passing.
- `island-menus.js`: talking, the shop, the bag and the book. `island-room.js`: the house.
- `island-places.js`: Quickly and the depot. `island-show.js`: playing a show at the Phoenix, and its songs. `island-skate.js`: skate nights there.
- `island-title.js`: the first page, new houses and backups. `island-ui.js`: buttons, dialogs and messages.
- `island-draw.js`: paints the canvas. `island-art.js`: the pictures. `island-world.js`: the map.
- `island-save.js`: saves and backup codes. `island.js`: starts it all, and listens for touches.
- Tests: `play` (a whole visit), `town` (Quickly, the depot and band night), `skate`, `days`, `saves`, `unit` (map and saves) and `small` (fits a phone).

## Choices to keep

- **The address `/island/`, the `island-` file names, the save keys `island-1` and `island-2`, and the `ISLAND` tag on backup codes stay.**
  Changing them would lose people's saves, codes and bookmarks. Only the visible name is Petaluma.
- **The first visit to the Phoenix is always the band**, until the `show` goal is reached. After that each visit is a coin toss.
- **Band and skating are paid separately, once a day each.** Playing again is free and for fun.
- **A train trip is paid for on the way back**, so closing the game halfway costs nothing.
- **Tone:** dry, kind humor. Facts about real places and animals should be true; look them up before adding one.
- **Art:** drawn from scratch as SVG, recognizable from the real building without copying a logo or photo.
- **No text or art from other games.**

## Add a place

1. **Map:** add a line to `BUILDINGS` in `island-world.js`: `{ kind: 'library', x, y, w, h }`. `x, y` is the top left square. The door
   is the square below the middle, and must be somewhere you can walk. Leave the home first in the list; the code uses `buildings[0]`.
2. **Sidewalk:** the `inside(...)` parts of `kindAt` in the same file pave around the depot, the Phoenix and the shops. Add one if it needs paving.
3. **Picture:** draw it in `island-art.js` and add a line for its `kind` in `picture()`. It is drawn `w * 1.06` squares wide, with its
   bottom edge on the building's bottom edge; anything taller rises above it.
4. **Night:** add its lit windows to `GLOWS` in `island-draw.js`, or it glows like a house.
5. **Going in:** add a line to `enter()` in `island-play.js` that opens its sheet. Without one, tapping it is an error,
   because `enter()` treats anything it doesn't know as a neighbor's house.
6. **Its page:** use `openSheet`, `button`, `el` and `toast` from `island-ui.js`. Small places can go in `island-places.js`. A game gets
   its own file, which must be added to the list in `public/sw.js` and to the list above.
7. **Test:** visit it in `tests/town.mjs`, whose `visit(kind)` walks you to the door and taps it.

`node tests/unit.mjs` prints the map. Today it is below: `B` building, `T` tree, `,` grass, `-` sidewalk, `#` road, `=` railroad,
`~` river, `H` bridge, `.` riverbank, `o` pond, `^` hills. The first character of each row is x = 0, and the first row is y = 0.

    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    ========================================
    ========================================
    ,,BBB,,##,,,T-BBBBBBB-,,,,BBB,,T##,,,,,,
    ,,BBB,T##,T,,-BBBBBBB-,T,,BBB,,,##,,,T,,
    -------##-----------------------##------
    ########################################
    ########################################
    ......-##-.....................-##-.....
    ~~~~~~~HH~~~~H~~~~~~~~~~~~~~~~~~HH~~~~~~
    ~~~~~~~HH~~~~H~~~~~~~~~~~~~~~~~~HH~~~~~~
    ~~~~~~~HH~~~~H~~~~~~~~~~~~~~~~~~HH~~~~~~
    ~~~~~~~HH~~~~H~~~~~~~~~~~~~~~~~~HH~~~~~~
    .......##........~~~~~~~~~~.....##......
    ,,,,,,-##--------..........,,,,-##-,,,,,
    ,,T,,,-##----------------,,,,,,-##-,,,,,
    ,,,,,,-##-BBBB-BBBB--BBB-,BBB,T-##-BBB,,
    ,T,,T,-##-BBBB-BBBB--BBB-,BBB,,-##-BBB,,
    -------##-----------------------##------
    ########################################
    ########################################
    -------##-----------------------##------
    ,,,,T,-##-BBBBB--,,,,,T,oooooT,-##-,,,,,
    ,,T,,,-##-BBBBB--,,T,,,ooooooo,-##-,T,,,
    ,,,,,,-##--------,,,,,,oooooooT-##-,,,T,
    ,,,,T,-##--------,,,,,T,ooooo,,-##-T,,,,
    ,,,,,,-##-,,,,,,,,,,,,,,,,,,,,,-##-,,,,,

Open grass is mostly along the bottom, between the Phoenix and the pond, and in the gaps on the top row.
To move the river, streets, bridges or tracks, change **both** `kindAt` and `paintGround` in `island-draw.js`: the painting has its own copy of those positions.

### A minigame

Copy the shape of `island-skate.js`: the rules (`session`, `press`, `roll`) are apart from the drawing, so `tests/skate.mjs` can play
300 random courses in a moment. Pass `after` to `openSheet` to stop the game when someone closes it early. Keep the state in an
exported `let`, and add it to `window.island` at the bottom of `island.js` so tests can see it.

If a place should sometimes be different, like the Phoenix, add a localhost-only option such as `?skate` (see `pretend` in `island-state.js`),
or you will be going in and out until chance is on your side.

## Add smaller things

All of these start in `island-data.js`.

- **A find, fish or bug:** a line in `ITEMS` and a picture with the same id in `P` in `island-art.js`. Flying bugs also go in `FLYING`
  in `island-play.js`. Then change the `42` in `tests/unit.mjs` and `tests/scores.mjs`, which count them.
- **Furniture:** a line in `FURNITURE` and a picture in `P` or `T`. `gift: true` keeps it out of the shop; give it with `present(id, from)`.
- **What a neighbor says:** add to `lines` or `night`.
- **A neighbor:** an entry in `NEIGHBORS`, a `{ kind: 'house', who: 'their-id', ... }` in `BUILDINGS`, and their house colors in the `house` line of
  `picture()`. Without the colors the game throws an error. Animals drawn so far: cat, bear, rabbit, fox, frog, panda (and an owl, for Olive).
  **Also fix `newDay()` first**, see below.
- **A drink or topping:** `TEAS` or `TOPPINGS`. Ids can't contain `-` or `:`.
- **A train stop:** `STOPS`. The railroad poster is for visiting every stop, so a new one makes it take longer.
- **A goal:** `GOALS`, and call `goal(id)` when it is done. People who had finished the list will see the new one.

## Traps

- **A new neighbor breaks saves already opened that day.** Their `ask` is empty until the next day, because `newDay()` only hands out
  favors when the date changes, and the bag page then fails on the missing item. Give out missing favors on every run of that check
  before adding a neighbor.
- **Anything new in a save must be added to `clean()`** in `island-save.js`, with a limit or a check. It is dropped otherwise.
- **Never rename or remove an id that saves hold** (finds, furniture, neighbors, drinks, stops, goals, jackets) without a way to carry the
  old one over. For finds that is `RENAMED`.
- **A changed map doesn't need a new save version.** Someone left standing in a wall starts at their front door, and flowers and shells are laid
  out again each day. Fallen fruit stays put, though, and may end up out of reach. `save.fruit` goes by a tree's place in the list, so adding trees in the middle mixes up
  which have fruit until the next day.
- **Trees vanish or hide without a word.** One that isn't on grass is left out, and one under a building stays there. No test notices either.
- **The unit test doesn't look at building pictures.** A place without one passes it, so always look at the page.
- **No inline scripts or styles.** The site's security policy blocks them. Set styles from code (`node.style.x = ...`) or in `public/css/island.css`.
- **Colors** in pictures are `$name` from `public/css/theme.css`, or `#rrggbb`.
- **The home page's picture of the town** is in `public/js/scenes.js`, and the link previews are made from it.

## Settings

| What | Where |
| --- | --- |
| Drink price, drinks needed for the neon sign, train fare | `DRINK_PRICE`, `DRINKS_FOR_GIFT`, `FARE` in `island-data.js` |
| How often it's a skate night | `Math.random() < 0.5` in `openPhoenix`, `island-show.js` |
| Songs, their speed, and how exact a tap must be | `SONGS`, `BEAT`, `FALL`, `CLOSE` in `island-show.js` |
| Skating: jump, falls allowed, number of obstacles, points | `JUMP`, `PULL`, `BOARDS`, `COUNT`, `POINTS` in `island-skate.js` |
| Skating speed | the `s.x +=` line in `roll`, `island-skate.js` |
| Presents: an amp for 80% of the notes, a skateboard for 200 points | `finish` in `island-show.js`, the end of `island-skate.js` |
| Walking speed, with and without a drink | `follow(game.me, ...)` in `step`, `island-play.js` |
| How often the train comes | `game.nextTrain = rand(45, 80)` in `runTrain`, `island-play.js` |

## Trying things out

With `python3 scripts/serve.py` running, on localhost only:

- `http://localhost:8123/island/?month=1&hour=20` picks the season and time of day. `?skate` makes every Phoenix visit a skate night. They combine.
- `window.island` in the browser console has the game's state. `island.s` is the save, so `island.s.coins = 500` works, and `island.me.x` moves you.
- `node tests/looks.mjs 9395 7 20 1180 820 july` takes a screenshot and measures frames per second.

Stop that server before `node scripts/test.mjs`; the tests start their own.

## Saves

- There are two houses, each its own save, kept only on the device. "Back up" on the first page gives a code to keep somewhere safe.
- The two houses aren't locked from each other. Erasing asks first.
- The leaderboard's Petaluma list reads both saves (`public/js/players.js`).
- Saves from when this was an island still open: coins, furniture, friends and collection carry over, and the day starts again in town.
  It doesn't go both ways: a save opened in Petaluma can't go back to the island version whole.

## Not checked yet

On a real iPad, with real players:

- whether fishing and bug catching are too easy or too hard
- whether walking around stutters
- whether skating is too easy or too hard
- whether the band's notes are too easy or too hard, and whether taps feel on time
- whether the keyboard covers the name boxes or the "Move in!" button

## Ideas

- **More of downtown.** The plan was to start with a few spots and add from there. The next place hasn't been picked, so ask.
- **Neighbors invented by the players.** Juniper, Biscuit, Captain Moss and Zuzu are placeholders. Each new one needs a name, an animal, what they
  like, and five or six funny lines.
