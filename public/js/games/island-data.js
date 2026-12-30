// Everything there is to find, buy and hear around town. To add a creature,
// add a line here and a picture with the same id in island-art.js.
const ALL = ['spring', 'summer', 'fall', 'winter'];
const item = (kind, name, price, fact, seasons = ALL, time = 'any', extra = {}) => ({ kind, name, price, fact, seasons, time, ...extra });

export const ITEMS = {
  oyster: item('find', 'Oyster shell', 12, 'Olympia oysters are the only oysters native to the West Coast.'),
  guitarpick: item('find', 'Guitar pick', 18, 'Somebody at the Phoenix is looking for this.'),
  ticket: item('find', 'Old train ticket', 24, 'The downtown depot opened in 1914.'),
  flyer: item('find', 'Show flyer', 30, 'The Phoenix opened in 1904 as the Hill Opera House.'),
  riverglass: item('find', 'River glass', 36, 'Tumbling in sand and water wears broken glass smooth.'),

  mustard: item('flower', 'Wild mustard', 14, 'Mustard turns Sonoma County fields yellow at the end of winter.', ['winter']),
  camellia: item('flower', 'Camellia', 20, 'Tea is made from the leaves of a kind of camellia.', ['winter', 'spring']),
  poppy: item('flower', 'California poppy', 16, 'The state flower. It closes up at night and on gray days.', ['spring', 'summer']),
  daisy: item('flower', 'Daisy', 12, 'One daisy is really many tiny flowers packed together.', ['spring', 'summer']),
  sunflower: item('flower', 'Sunflower', 22, 'Young sunflowers turn to follow the sun.', ['summer', 'fall']),
  aster: item('flower', 'Aster', 18, 'Aster comes from the Greek word for star.', ['fall']),

  apple: item('fruit', 'Apple', 10, 'Sonoma County is known for its Gravenstein apples, which ripen early.'),
  pear: item('fruit', 'Pear', 12, 'Most pears ripen best after they are picked.'),
  strawberry: item('forage', 'Strawberry', 15, 'Strawberries wear their seeds on the outside.', ['spring', 'summer']),
  mushroom: item('forage', 'Red mushroom', 25, 'Pretty, but never eat wild mushrooms. Many are poisonous.', ['fall']),
  pinecone: item('forage', 'Redwood cone', 14, 'The tallest trees on Earth grow from cones the size of an olive.', ['fall', 'winter']),

  goldfish: item('fish', 'Goldfish', 30, 'Goldfish can remember things for months.', ALL, 'any', { water: 'pond' }),
  koi: item('fish', 'Koi', 90, 'Koi can live for decades.', ['spring', 'summer'], 'day', { water: 'pond', rare: 2 }),
  perch: item('fish', 'Yellow perch', 45, 'Yellow perch usually swim together in schools.', ['fall', 'winter'], 'any', { water: 'pond' }),
  catfish: item('fish', 'Catfish', 80, 'A catfish has taste buds all over its body.', ALL, 'night', { water: 'pond' }),
  splittail: item('fish', 'Splittail', 25, 'Splittail live around San Francisco Bay and its rivers, and nowhere else.', ALL, 'any', { water: 'river' }),
  flounder: item('fish', 'Starry flounder', 70, 'A young flounder has an eye on each side. Then one moves over.', ['spring', 'summer'], 'day', { water: 'river' }),
  stripedbass: item('fish', 'Striped bass', 65, 'Striped bass first came to California by train, in 1879.', ALL, 'day', { water: 'river' }),
  steelhead: item('fish', 'Steelhead', 110, 'A steelhead is a rainbow trout that goes to sea and comes back.', ['fall', 'winter', 'spring'], 'any', { water: 'river', rare: 2 }),
  mudsucker: item('fish', 'Longjaw mudsucker', 55, 'When the tide leaves it behind, it can breathe air.', ['fall', 'winter'], 'any', { water: 'river' }),
  sturgeon: item('fish', 'White sturgeon', 150, 'White sturgeon can live for a hundred years. They have no teeth.', ALL, 'any', { water: 'river', rare: 3 }),
  jelly: item('fish', 'Moon jelly', 60, 'Jellyfish have no brain, heart or bones.', ALL, 'night', { water: 'river' }),
  batray: item('fish', 'Bat ray', 120, 'Bat rays flap their wings over the mud to uncover clams.', ALL, 'night', { water: 'river', rare: 2 }),

  pillbug: item('bug', 'Pill bug', 18, 'Pill bugs are related to crabs, not insects.'),
  whitebutterfly: item('bug', 'Cabbage white', 20, 'Butterflies taste with their feet.', ['spring', 'summer', 'fall'], 'day'),
  monarch: item('bug', 'Monarch', 75, 'Some monarchs fly thousands of miles for the winter.', ['summer', 'fall'], 'day', { rare: 2 }),
  ladybug: item('bug', 'Ladybug', 28, 'One ladybug can eat thousands of aphids in its life.', ['spring', 'summer', 'fall'], 'day'),
  honeybee: item('bug', 'Honeybee', 35, 'Honeybees dance to tell each other where flowers are.', ['spring', 'summer'], 'day'),
  dragonfly: item('bug', 'Dragonfly', 60, 'Dragonflies can fly backward.', ['summer'], 'day'),
  snail: item('bug', 'Garden snail', 22, 'A garden snail has thousands of tiny teeth.', ['spring', 'summer', 'fall']),
  cricket: item('bug', 'Cricket', 40, 'Crickets hear with ears on their front legs.', ['summer', 'fall'], 'night'),
  stagbeetle: item('bug', 'Stag beetle', 130, 'Male stag beetles wrestle with their big jaws.', ['summer'], 'night', { rare: 3 }),
  glowworm: item('bug', 'Pink glowworm', 55, 'A beetle, really. The females never grow wings, and they glow.', ['summer'], 'night'),
  silkmoth: item('bug', 'Ceanothus silkmoth', 100, 'The adults have no working mouth. They never eat.', ['spring', 'summer'], 'night', { rare: 2 }),
  mourningcloak: item('bug', 'Mourning cloak', 65, 'This butterfly spends winter as an adult, hidden in bark.', ['winter', 'spring'], 'day'),
  bananaslug: item('bug', 'Banana slug', 32, 'Not a bug, but nobody at the library minds. It is the mascot of UC Santa Cruz.', ['winter']),
  wintermoth: item('bug', 'Winter moth', 50, 'Only the male winter moths can fly.', ['fall', 'winter'], 'night'),
};
// What the finds were called when the game was set on an island. Old saves keep their collection.
export const RENAMED = { scallop: 'oyster', whelk: 'guitarpick', sanddollar: 'ticket', seastar: 'flyer', seaglass: 'riverglass', snowdrop: 'mustard', tulip: 'poppy',
  sardine: 'splittail', clownfish: 'flounder', puffer: 'stripedbass', seahorse: 'steelhead', cod: 'mudsucker', octopus: 'sturgeon', lanternfish: 'batray',
  firefly: 'glowworm', lunamoth: 'silkmoth', snowflea: 'bananaslug' };
export const KINDS = [['fish', 'Water'], ['bug', 'Bugs'], ['find', 'Finds'], ['flower', 'Flowers'], ['fruit', 'Fruit'], ['forage', 'Woods']];

// w and h are floor squares; tall is how high the picture stands, in squares.
const thing = (name, price, w = 1, h = 1, tall = 1, extra = {}) => ({ name, price, w, h, tall, ...extra });
export const FURNITURE = {
  bed: thing('Bed', 180, 1, 2, 2.3),
  table: thing('Round table', 90, 1, 1, 1),
  chair: thing('Wooden chair', 60, 1, 1, 1.3),
  lamp: thing('Floor lamp', 80, 1, 1, 1.8),
  bookcase: thing('Bookcase', 160, 1, 1, 1.8),
  plant: thing('Leafy plant', 50, 1, 1, 1.4),
  cactus: thing('Cactus', 45, 1, 1, 1.2),
  sofa: thing('Blue sofa', 220, 2, 1, 1.2),
  tank: thing('Fish tank', 260, 2, 1, 1.4),
  teddy: thing('Old teddy bear', 120, 1, 1, 1.1),
  guitar: thing('Guitar', 150, 1, 1, 1.5),
  arcade: thing('Arcade game', 400, 1, 1, 1.9),
  rocketlamp: thing('Rocket lamp', 140, 1, 1, 1.4),
  rug: thing('Round rug', 100, 3, 2, 2, { rug: true }),
  stripes: thing('Striped rug', 110, 3, 2, 2, { rug: true }),
  painting: thing('Boat painting', 95, 1, 1, 1, { wall: true }),
  clock: thing('Wall clock', 70, 1, 1, 1, { wall: true }),
  window: thing('Window', 130, 1, 1, 1, { wall: true }),
  // Gifts from neighbors. Never in the shop.
  bouquet: thing('Giant bouquet', 0, 1, 1, 1.6, { gift: true }),
  cake: thing('Three-layer cake', 0, 1, 1, 1.4, { gift: true }),
  chest: thing('Treasure chest', 0, 1, 1, 1, { gift: true }),
  telescope: thing('Telescope', 0, 1, 1, 1.5, { gift: true }),
  // Earned at Quickly, the depot and the Phoenix.
  neon: thing('Neon boba sign', 0, 1, 1, 1, { gift: true, wall: true }),
  poster: thing('Railroad poster', 0, 1, 1, 1, { gift: true, wall: true }),
  amp: thing('Guitar amp', 0, 1, 1, 1.1, { gift: true }),
  deck: thing('Signed skateboard', 0, 1, 1, 1, { gift: true, wall: true }),
  // From the ice cream, movie, candy, feed and joke shops.
  bigcone: thing('Giant ice cream cone', 0, 1, 1, 1.8, { gift: true }),
  popper: thing('Popcorn machine', 0, 1, 1, 1.7, { gift: true }),
  gumballs: thing('Gumball machine', 0, 1, 1, 1.6, { gift: true }),
  birdhouse: thing('Birdhouse', 0, 1, 1, 1.7, { gift: true }),
  chicken: thing('Rubber chicken', 0, 1, 1, 1, { gift: true, wall: true }),
  dragonmini: thing('Painted dragon', 0, 1, 1, 1, { gift: true }),
  bigrobot: thing('Giant wind-up robot', 0, 1, 1, 1.6, { gift: true }),
  // Sold at Poppy's, so never at Olive's.
  rockinghorse: thing('Rocking horse', 170, 1, 1, 1.1, { gift: true }),
  blocks: thing('Block tower', 80, 1, 1, 1.4, { gift: true }),
  kite: thing('Fish kite', 90, 1, 1, 1, { gift: true, wall: true }),
};
export const POPPYS = ['rockinghorse', 'blocks', 'kite'];
export const WALLS = { cream: ['Cream walls', '#f6e7c6', 0], mint: ['Mint walls', '#bfe3cb', 120], sky: ['Sky walls', '#b7d9f2', 120], coral: ['Coral walls', '#f6b9a5', 120], night: ['Midnight walls', '#4a4b7c', 160] };
export const FLOORS = { oak: ['Oak floor', '#c9925a', 0], birch: ['Birch floor', '#e3c795', 100], slate: ['Slate floor', '#8792a4', 120], moss: ['Moss floor', '#8bb56b', 140], plum: ['Plum floor', '#93628c', 140] };

export const SPECIES = ['cat', 'bear', 'rabbit', 'fox', 'frog', 'panda'];
// Saved islands remember a jacket by these codes. The colors shown are --jacket-1 to 6 in css/theme.css.
export const SHIRTS = ['#e4472e', '#ff9a2e', '#ffd400', '#3f9a4a', '#2f8fdc', '#8a4fc9'];

// The four neighbors. Swap in the kids' own ideas here.
// {me} is the player's name and {isle} is what they call their house.
export const NEIGHBORS = {
  juniper: {
    name: 'Juniper', species: 'rabbit', shirt: '#8a4fc9', likes: ['flower', 'forage'], gift: 'bouquet',
    lines: ['Morning, {me}. The hills changed color again. Nobody ever asks them why.', 'I press flowers in library books. The library has asked me to stop.',
      'Half this town was built on eggs. They shipped them down the river by the million.', 'If you sit by the river long enough, the tide turns around. I find that reassuring.',
      '{isle} House looks good. You should see it from the footbridge.', 'I came for a weekend. That was six years ago.'],
    night: ['Poppies close up at night. Sensible of them.'],
    ask: 'I’m short one thing for my collection: a {item}. If you happen to see one.', thanks: 'Oh, that’s a good one. Thank you, {me}.',
  },
  biscuit: {
    name: 'Biscuit', species: 'bear', shirt: '#ff9a2e', likes: ['fruit', 'find'], gift: 'cake',
    lines: ['{me}! Serious question: is boba a drink or a snack?', 'I’m working on a sourdough. It’s working on me too.', 'The secret to a good pie is telling nobody what went wrong.',
      'I got the taro milk tea. Then I got another one, to be sure.', 'You can smell the dairies when the wind turns. That’s how you know you’re home.', 'I tried to open a bakery once. I ate the opening.'],
    night: ['It’s not a midnight snack until midnight. Right now it’s research.'],
    ask: 'I have an idea, {me}, and it needs a {item}. I’ll explain if it works.', thanks: 'Perfect. If you hear a noise from my kitchen later, that’s normal.',
  },
  moss: {
    name: 'Captain Moss', species: 'frog', shirt: '#2f8fdc', likes: ['fish'], gift: 'chest',
    lines: ['That’s my boat in the Turning Basin. It’s being repaired. It has been for nine years.', 'It’s called a river, but it’s really a slough. Congress changed the name in 1959.',
      'Watch the bobber. Small dips are nibbles. Wait for the real one.', 'Steamboats used to turn around right there. Hence the name.', 'I’ve never been lost, {me}. I’ve been early to the wrong place.',
      'There’s a sturgeon down there older than the bridge. We respect each other.'],
    night: ['The good ones come up after dark.'],
    ask: 'I need a {item}, {me}. Don’t ask what for. All right: I told someone I’d already caught one.', thanks: 'That’s the one. As far as anybody knows, I caught it.',
  },
  zuzu: {
    name: 'Zuzu', species: 'fox', shirt: '#3f9a4a', likes: ['bug'], gift: 'telescope',
    lines: ['I’m doing sound at the Phoenix tonight. If it hums, that’s on purpose.', 'My band has three members and four names.', 'I built a robot to clean my room. It moved to Santa Rosa.',
      'Bugs are tiny machines that nobody had to charge.', 'I timed the train. It’s on time. I was hoping for a mystery.', 'We rehearse at my place. Sorry in advance, {me}.'],
    night: ['Everything sounds better after dark. That’s physics. Probably.'],
    ask: 'I want to sample the sound a {item} makes. Can you find me one? I’ll let it go after.', thanks: 'Listen to that! That’s our next intro. You get a credit.',
  },
};

// What Quickly pours. A drink is a tea and a topping.
export const TEAS = { milk: ['Black milk tea', '#c99a6b'], taro: ['Taro', '#a98bc4'], matcha: ['Matcha', '#8fb06a'], mango: ['Mango', '#eeb046'], strawberry: ['Strawberry', '#e08a96'], thai: ['Thai tea', '#dd8045'] };
export const TOPPINGS = { boba: 'Boba', jelly: 'Lychee jelly', pudding: 'Egg pudding' };
export const DRINK_PRICE = 12;
export const DRINKS_FOR_GIFT = 6;

// Where the train goes, from south to north.
export const STOPS = {
  larkspur: ['Larkspur', 'The end of the line. The ferry to San Francisco leaves from here.'],
  sanrafael: ['San Rafael', 'It grew up around a mission founded in 1817.'],
  novato: ['Novato', 'Hamilton Field, once an Air Force base, is a neighborhood now.'],
  cotati: ['Cotati', 'The plaza has six sides, and the streets around it are named for the founder’s sons.'],
  santarosa: ['Santa Rosa', 'Charles Schulz drew “Peanuts” here for more than thirty years.'],
  windsor: ['Windsor', 'The train started running this far in 2025.'],
};
export const FARE = 25;

// What the counter at the cinemas sells.
export const SNACKS = { popcorn: 'Popcorn', soda: 'Soda', pretzel: 'Pretzel', hotdog: 'Hot dog', nachos: 'Nachos', slush: 'Slush' };
export const SNACKS_FOR_GIFT = 12; // customers in one shift

// What Cravin's weighs out, in grams.
export const CANDIES = { gumdrop: ['Gumdrop', 4], licorice: ['Licorice', 7], taffy: ['Taffy', 9], lollipop: ['Lollipop', 13], fudge: ['Fudge', 16] };

// Birds that come for seed from Rivertown Feed. They are watched, not caught.
export const BIRDS = {
  finch: ['House finch', 'The red on a male house finch comes from the food he eats.'],
  dove: ['Mourning dove', 'When a mourning dove takes off, its wings whistle.'],
  junco: ['Dark-eyed junco', 'Juncos hop forward and back to scratch seeds out of the leaves.'],
  goldfinch: ['Lesser goldfinch', 'It works bits of other birds’ songs into its own.'],
  scrubjay: ['California scrub-jay', 'It hides thousands of acorns, and remembers where a lot of them are.'],
  quail: ['California quail', 'The state bird. The plume on its head looks like one feather, but it is six.'],
};
export const SEED_PRICE = 20;
export const SEED_BIRDS = 8; // how many visits a sack is good for

// Heebee Jeebee's jokes, and what each neighbor makes of them.
export const PRANKS = { cushion: 'Whoopee cushion', spider: 'Rubber spider', teeth: 'Wind-up teeth', glasses: 'Funny glasses' };
export const PRANK_PRICE = 15;
export const LAUGHS_FOR_GIFT = 6;
export const LAUGHS = {
  juniper: { cushion: 'I’d like it noted that it wasn’t me.', spider: 'Oh, he’s lovely. Does he need a jar?', teeth: 'They’re walking away. I respect that.', glasses: 'You look like my dentist, {me}. Exactly like my dentist.' },
  biscuit: { cushion: 'That was the chair. That was the CHAIR.', spider: 'I’m not scared. I’m standing on this table for the view.', teeth: 'Finally, something that eats faster than I do.', glasses: 'Hello, stranger. Have you seen {me}? You’d get along.' },
  moss: { cushion: 'Foghorn. I’d know it anywhere.', spider: 'I’ve had bigger ones in my boots. I left them there.', teeth: 'So that’s where I left those.', glasses: 'A disguise! Who are we hiding from? Is it the harbormaster?' },
  zuzu: { cushion: 'Do that again, but closer to the microphone.', spider: 'Eight legs. That’s two drummers.', teeth: 'Good rhythm. Can they play Friday?', glasses: 'That’s it. That’s the album cover.' },
};

export const GOALS = [
  ['pick', 'Pick up something along the river'],
  ['boba', 'Order a drink at Quickly'],
  ['shake', 'Tap a tree to shake it'],
  ['fish', 'Tap a shadow in the river to go fishing'],
  ['bug', 'Tap a bug to catch it'],
  ['show', 'Play a show at the Phoenix'],
  ['sell', 'Sell something at Olive’s Antiques'],
  ['ride', 'Take the train from the depot'],
  ['help', 'Bring a neighbor what they ask for'],
  ['decorate', 'Buy furniture and put it in your house'],
  ['scoop', 'Stack a cone at Lala’s Creamery'],
  ['movie', 'Work the snack counter at the cinemas'],
  ['candy', 'Weigh out candy at Cravin’s'],
  ['bird', 'Get seed at Rivertown Feed and watch a bird'],
  ['prank', 'Try a joke from Heebee Jeebee on a neighbor'],
  ['quest', 'Play a dice adventure at Goblin Bros'],
  ['toy', 'Test the wind-up toys at Poppy’s'],
];

export function seasonOf(date) {
  return ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'fall', 'fall', 'fall', 'winter'][date.getMonth()];
}
// "Night" starts at 6, so night creatures show up before bedtime.
export const isNight = (date) => date.getHours() >= 18 || date.getHours() < 7;
export function available(id, season, night) {
  const it = ITEMS[id];
  return it.seasons.includes(season) && (it.time === 'any' || (it.time === 'night') === night);
}
export const dayKey = (date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
