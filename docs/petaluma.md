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
| Lala's Creamery | Drop scoops on a cone, and serve it before it topples | `island-scoops.js` |
| Boulevard Cinemas | Hand out snacks for 40 seconds | `openCinema` in `island-counter.js` |
| Cravin's Candy | Mix candy to an exact weight, for three customers | `openCandy` in `island-counter.js` |
| Rivertown Feed | Buy seed; birds come to your yard to be looked at | `openFeed` and `stepBirds` in `island-shops.js` |
| Heebee Jeebee | Buy a joke, then try it on a neighbor | `openJokes` and `choosePrank` in `island-shops.js` |
| Goblin Bros | Pick a hero and roll a 20-sided die through six rooms | `openGoblins` in `island-dice.js` |
| Poppy's | Wind up toys so they stop at the edge of a table; buy toys for the house | `openPoppys` in `island-toys.js` |
| Your house | Arrange furniture | `island-room.js` |

Also there: the river and Turning Basin, a park with a pond, the Washington Street, D Street and foot bridges, lots waiting for more places, and four neighbors' houses.

## The files

- `island-data.js`: finds, furniture, neighbors and what they say, drinks and train stops. The file to edit for new ideas.
- `island-state.js`: `game`, everything going on right now, which the other files read and change.
- `island-play.js`: new days, fish and bugs, walking up to things, and time passing.
- `island-menus.js`: talking, the shop, the bag and the book. `island-room.js`: the house.
- `island-places.js`: Quickly and the depot. `island-show.js`: playing a show at the Phoenix, and its songs. `island-skate.js`: skate nights there.
- `island-scoops.js`: Lala's. `island-counter.js`: the cinemas and Cravin's. `island-shops.js`: the feed store, birds and jokes.
- `island-dice.js`: Goblin Bros. `island-quests.js`: its heroes, dice, creatures and jokes. `island-toys.js`: Poppy's.
- `island-title.js`: the first page, new houses and backups. `island-ui.js`: buttons, dialogs and messages.
- `island-draw.js`: paints the canvas. `island-art.js`: the pictures. `island-world.js`: the map.
- `island-save.js`: saves and backup codes. `island.js`: starts it all, and listens for touches.
- Tests: `play` (a whole visit), `town` (Quickly, the depot and band night), `shops` (Lala's, the cinemas, Cravin's, the feed store and Heebee Jeebee), `dice` (Goblin Bros and Poppy's), `skate`, `days`, `saves`, `unit` (map and saves) and `small` (fits a phone).

## Choices to keep

- **The address `/island/`, the `island-` file names, the save keys `island-1` and `island-2`, and the `ISLAND` tag on backup codes stay.**
  Changing them would lose people's saves, codes and bookmarks. Only the visible name is Petaluma.
- **The first visit to the Phoenix is always the band**, until the `show` goal is reached. After that each visit is a coin toss.
- **Band, skating, scoops, the cinemas, candy, dice and toys are paid separately, once a day each.** Playing again is free and for fun. A toppled cone isn't paid, so it can be tried again.
- **Every choice at Goblin Bros shows the number to roll**, with the hero's help already taken off, so picking one is a real decision. A 1 always fails and a 20 always works.
- **At Poppy's the numbers are given** (squares a turn, squares on the table), so the turns can be worked out before winding.
- **Birds are watched, not caught.** They aren't in `ITEMS`, can't be sold, and don't count toward the 42 finds. Seed is only used up in the daytime near home, so evening players don't waste it.
- **Candy has no clock**, for anyone who doesn't like being rushed.
- **A train trip is paid for on the way back**, so closing the game halfway costs nothing.
- **Tone:** dry, kind humor. Facts about real places and animals should be true; look them up before adding one.
- **Art:** drawn from scratch as SVG, recognizable from the real building without copying a logo or photo.
- **No text or art from other games.**

## Add a place

1. **Map:** add a line to `BUILDINGS` in `island-world.js`: `{ kind: 'library', x, y, w, h }`. `x, y` is the top left square. The door
   is the square below the middle, and must be somewhere you can walk. Leave the home first in the list; the code uses `buildings[0]`.
2. **Sidewalk:** the row below a building is paved if its number is in `SIDEWALKS` in the same file. The lots listed below already have one.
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

    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    ########################################################
    ########################################################
    ========================================================
    ========================================================
    ,,,,,,,,##,,,,,,,,,,,,,,,,,-BBBBBBB-,,,,,,,,,,,##,,,,,,,
    ,,,,,,,-##-,,,,,,,,,,T,,,,,-BBBBBBB-,,,T,,,,,,-##-,,T,,,
    --------##-------------------------------------##-------
    ########################################################
    ########################################################
    --------##-----------------------.............-##-......
    ,,,,T,,-##-,T,,,BBBB,,,--,,T,,,..~~~~~~~~~~~~~~HH~~~~~~~
    ,,,,,,,-##-,,,,,BBBB,,,--,,,,..~~~~~~~~~~~~~~~~HH~~~~~~~
    --------##-----------------..~~~~~~~~~~~~~~~~~~HH~~~~~~~
    .......-##-............--..~~~~~~~~~~~~~~~~~~~~HH~~~~~~~
    ~~~~~~~~HH~~~~~~~~~~~~~HH~~~~~~~~.....~~~~~~..-##-......
    ~~~~~~~~HH~~~~~~~~~~~~~HH~~~~~~..,,,,,......,,-##-,,,,,,
    ~~~~~~~~HH~~~~~~~~~~~~~HH~~~~..,,,,,,,,,,,,,,,-##-,,,,,,
    ~~~~~~~~HH~~~~~~~~~~~~~HH~~..,,,,,,,,,T,,,,,,,-##-BBBB,,
    .......-##-............--..,,,,,,,,,,,,,,,,,,,-##-BBBB,,
    --------##-----------------------##------------##-------
    ,,BBB,,-##-BBBBBBB,,,,,--,,,T,,,-##-BBBBB,BBBB-##-,,,,,,
    ,,BBB,,-##-BBBBBBB,,,,,--,,,,,,,-##-BBBBB,BBBB-##-,,T,,,
    --------##-----------------------##------------##-------
    ########################################################
    ########################################################
    --------##-------------##--------##------------##-------
    ,,,,,,,-##-,,,,,,,,,T,-##-,,,,,,-##-,,,,,,,,,,-##-,,,,,,
    ,,,T,,,-##-,,,,,,,,,,,-##-,,,,,,-##-,,,,,,T,,,-##-,T,,,,
    --------##-------------##--------##------------##-------
    ,,,,,T,-##-,,,,,,,,,,,-##-BBBB,,-##-,,,,,,,,,,-##-,,,,,,
    ,,T,,,,-##-,,T,,,,,,,,-##-BBBB,,-##-,,,T,,,,,,-##-,T,T,,
    --------##-------------##--------##------------##-------
    ########################################################
    ########################################################
    --------##-------------##--------##------------##-------
    ,,,,,,,-##-BBB,BBBB,,,-##-,,,,,,-##-,,T,,,,,,,-##-,,T,,,
    ,,,T,,,-##-BBB,BBBB,T,-##-,,,,,,-##-,,,,,,,,T,-##-,,,,,,
    --------##-------------##--------##------------##-------
    ########################################################
    ########################################################
    --------##-------------##--------##------------##-------
    ,,oooo,-##-BBBBB,,,,,,-##-,BBB,,-##-BBB,,,BBB,-##-,BBB,,
    ,oooooo-##-BBBBB,,,,,T-##-,BBB,T-##-BBB,,,BBB,-##-,BBB,,
    -oooooo-##-------------##--------##------------##-------
    ,,oooo,-##-,,,,,,,T,,,-##-,,,,,,-##-,,,,T,,,,,-##-,,,,,,
    ,,,,,,,-##-,T,,,,,,,,,-##-T,,,,,-##-,,,,,,,,,T-##-,,,T,,
    ,,,,,,,-##-,,,,,,,,,,,-##-,,,,,,-##-,,,,,,,,,,-##-,,,,,,

To move the river, streets, tracks, pond or footbridge, change the numbers at the top of `island-world.js`. `paintGround` in `island-draw.js` reads the same
ones, so the painting follows. Lakeville Street, above the tracks, is only scenery.

### Where real places go

The streets are Lakeville, Copeland, Petaluma Boulevard, Kentucky (4th past B Street) and Keller (5th past B Street) across, and Washington, Western, B and D up and down.
Their order, the river's bend and the corner each place is near come from OpenStreetMap; distances are squeezed. It has to be credited, which the first page does.
Olive's, the pond and the neighbors' houses are made up. These lots are kept as grass for real places that haven't been built:

| Place | Top left square | Size | Idea |
| --- | --- | --- | --- |
| Steamer Landing Park | 50, 6 | 5 by 2 | Borrow a rowboat |
| Fire Station 1 | 42, 19 | 4 by 2 | Get dressed before the bell stops |
| Penry Park | 1, 28 | 6 by 5 | Big trees to shake |
| Della Fattoria | 12, 28 | 4 by 2 | Take loaves out at the right moment |
| Putnam Plaza | 18, 28 | 4 by 2 | Busk for tips |
| Mystic Theatre | 27, 28 | 5 by 2 | A second stage, with harder songs |
| Walnut Park | 50, 28 | 5 by 5 | A market, to swap finds |
| Copperfield's Books | 12, 31 | 4 by 2 | Clues to rare finds |
| Rex Hardware | 36, 31 | 4 by 2 | Paint the outside of your house |
| Hotel Petaluma | 2, 37 | 5 by 2 | Bags to the right rooms |
| History museum | 27, 37 | 5 by 2 | Give finds, fill the cases |
| Post office | 42, 37 | 4 by 2 | Deliver letters |
| Hallie's Diner | 18, 43 | 4 by 2 | Remember a table's order |

Move any tree in the way, and check a business is still open before adding it.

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
- **Someone to meet at Goblin Bros:** `MEETINGS`, or `LAST` for the last room, in `island-quests.js`: a picture, and a brave, a sneaky and a kind way, in that order. **A die:** `DICE`, there too.
- **A wind-up toy:** `TOYS` in `island-toys.js`, and a picture facing right. Keep its table to between 2 and 9 turns; the key stops at 10.
- **A toy for the house:** `FURNITURE` with a price and `gift: true`, which keeps it out of Olive's, and its id in `POPPYS`.
- **A snack or candy:** `SNACKS` or `CANDIES`. **A bird:** `BIRDS`, and draw it with `bird()`. **A joke:** `PRANKS`, and a reaction from every neighbor in `LAUGHS`.
- **A drink or topping:** `TEAS` or `TOPPINGS`. Ids can't contain `-` or `:`.
- **A train stop:** `STOPS`. The railroad poster is for visiting every stop, so a new one makes it take longer.
- **A goal:** `GOALS`, and call `goal(id)` when it is done. People who had finished the list will see the new one.

## Traps

- **The painted map, the pictures and the screen are thrown away when the page is left**, to save the iPad's memory (about 65 MB), and made again
  when it comes back (`comeBack` in `island-draw.js`). Don't count on `game.ground` being there, and call `bitmap(id)` each time instead of keeping what it returns.
- **A new neighbor breaks saves already opened that day.** Their `ask` is empty until the next day, because `newDay()` only hands out
  favors when the date changes, and the bag page then fails on the missing item. Give out missing favors on every run of that check
  before adding a neighbor.
- **Anything new in a save must be added to `clean()`** in `island-save.js`, with a limit or a check. It is dropped otherwise.
- **Never rename or remove an id that saves hold** (finds, furniture, neighbors, drinks, stops, goals, jackets) without a way to carry the
  old one over. For finds that is `RENAMED`.
- **A changed map doesn't need a new save version.** Someone left standing in a wall starts at their front door, and anything lying
  out of reach is moved to some grass when the house is opened (`play` in `island-title.js`). `save.fruit` goes by a tree's place in the list, so adding trees in the middle mixes up
  which have fruit until the next day.
- **Trees vanish or hide without a word.** One that isn't on grass is left out, and one under a building stays there. No test notices either.
- **The unit test doesn't look at building pictures.** A place without one passes it, so always look at the page.
- **`toast()` can't be seen while the keyboard is up**, because Safari slides the top of the page away. In a dialog with a text box, write next to the box instead (`trouble` in `island-title.js`); anything lower down can be under the keyboard.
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
| Scoops: swing, speed, how far off is too far, pay | `SWING`, `SPEED`, `HOLD`, `LEAN`, `PAY` in `island-scoops.js` |
| Cinemas: seconds, cost of a wrong snack, tips; candy: customers and pay | `SHIFT`, `SLIP`, `TIP`, `BAGS`, `payFor` in `island-counter.js` |
| Dice: rooms, hearts, pay, dice for a present | `ROOMS`, `HEARTS`, `PAY`, `DICE_FOR_GIFT` in `island-dice.js` |
| Toys: turns a second, pay, stars for a present, how near earns what | `WINDING`, `PAY`, `STARS_FOR_GIFT`, `starsFor` in `island-toys.js` |
| Seed and joke prices, birds in a sack, jokes and customers for a present | `SEED_PRICE`, `SEED_BIRDS`, `PRANK_PRICE`, `LAUGHS_FOR_GIFT`, `SNACKS_FOR_GIFT` in `island-data.js` |
| How long birds stay, and how often they come | `left` and `nextBird` in `stepBirds`, `island-shops.js` |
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
- whether the bigger map (56 by 49 squares) runs smoothly and looks sharp enough; `k` in `paintGround` is its sharpness
- whether stacking scoops, the snack counter and weighing candy are too easy or too hard
- whether the dice adventure is too long, too easy or too hard, and whether the jokes land. In simulated games, always taking the best odds beats the last room about 58% of the time, and the worst odds about 20% (`dice` prints it)
- whether letting go of the toys at the right moment is too easy or too hard
- whether birds are easy to notice and tap

## Ideas

- **More of downtown.** The lots are listed under "Where real places go". The next place hasn't been picked, so ask.
- **Neighbors invented by the players.** Juniper, Biscuit, Captain Moss and Zuzu are placeholders. Each new one needs a name, an animal, what they
  like, and five or six funny lines.

## How it works, for players

The ? button opens `public/js/how/petaluma.js`. The map page uses `makeWorld` and its `route`, so it follows changes to the town. The words mention 3, 2 and 1 tickets (`rarely`) and neighbors waiting 2 to 7 seconds within 4 squares of home (`step`). The town stands still while they are open.
