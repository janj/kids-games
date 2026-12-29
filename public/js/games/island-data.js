// Everything there is to find, buy and hear on the island. To add a creature,
// add a line here and a picture with the same id in island-art.js.
const ALL = ['spring', 'summer', 'fall', 'winter'];
const item = (kind, name, price, fact, seasons = ALL, time = 'any', extra = {}) => ({ kind, name, price, fact, seasons, time, ...extra });

export const ITEMS = {
  scallop: item('shore', 'Scallop shell', 12, 'Living scallops can swim by clapping their shells together.'),
  whelk: item('shore', 'Whelk shell', 18, 'A whelk is a sea snail. Its shell grows in a spiral.'),
  sanddollar: item('shore', 'Sand dollar', 24, 'A sand dollar is a flat relative of the sea urchin.'),
  seastar: item('shore', 'Sea star', 30, 'Most sea stars can grow back a lost arm.'),
  seaglass: item('shore', 'Sea glass', 36, 'Waves and sand spend years smoothing broken glass into this.'),

  snowdrop: item('flower', 'Snowdrop', 14, 'Snowdrops can push up through snow to bloom.', ['winter']),
  camellia: item('flower', 'Camellia', 20, 'Tea is made from the leaves of a kind of camellia.', ['winter', 'spring']),
  tulip: item('flower', 'Tulip', 16, 'Tulips keep growing after they are cut.', ['spring']),
  daisy: item('flower', 'Daisy', 12, 'One daisy is really many tiny flowers packed together.', ['spring', 'summer']),
  sunflower: item('flower', 'Sunflower', 22, 'Young sunflowers turn to follow the sun.', ['summer', 'fall']),
  aster: item('flower', 'Aster', 18, 'Aster comes from the Greek word for star.', ['fall']),

  apple: item('fruit', 'Apple', 10, 'Apples float because they are about one quarter air.'),
  pear: item('fruit', 'Pear', 12, 'Most pears ripen best after they are picked.'),
  strawberry: item('forage', 'Strawberry', 15, 'Strawberries wear their seeds on the outside.', ['spring', 'summer']),
  mushroom: item('forage', 'Red mushroom', 25, 'Pretty, but never eat wild mushrooms. Many are poisonous.', ['fall']),
  pinecone: item('forage', 'Pine cone', 14, 'Pine cones close up when the air is damp.', ['fall', 'winter']),

  goldfish: item('fish', 'Goldfish', 30, 'Goldfish can remember things for months.', ALL, 'any', { water: 'pond' }),
  koi: item('fish', 'Koi', 90, 'Koi can live for decades.', ['spring', 'summer'], 'day', { water: 'pond', rare: 2 }),
  perch: item('fish', 'Yellow perch', 45, 'Yellow perch usually swim together in schools.', ['fall', 'winter'], 'any', { water: 'pond' }),
  catfish: item('fish', 'Catfish', 80, 'A catfish has taste buds all over its body.', ALL, 'night', { water: 'pond' }),
  sardine: item('fish', 'Sardine', 25, 'Sardines swim in schools that can number in the millions.', ALL, 'any', { water: 'sea' }),
  clownfish: item('fish', 'Clownfish', 70, 'Clownfish live safely among stinging sea anemones.', ['spring', 'summer'], 'day', { water: 'sea' }),
  puffer: item('fish', 'Pufferfish', 65, 'A pufferfish gulps water to blow itself up.', ALL, 'day', { water: 'sea' }),
  seahorse: item('fish', 'Seahorse', 110, 'Seahorse dads carry the babies.', ['summer', 'fall'], 'any', { water: 'sea', rare: 2 }),
  cod: item('fish', 'Cod', 55, 'Cod have a little whisker on their chin.', ['fall', 'winter'], 'any', { water: 'sea' }),
  octopus: item('fish', 'Octopus', 150, 'An octopus has three hearts and blue blood.', ALL, 'any', { water: 'sea', rare: 3 }),
  jelly: item('fish', 'Moon jelly', 60, 'Jellyfish have no brain, heart or bones.', ALL, 'night', { water: 'sea' }),
  lanternfish: item('fish', 'Lanternfish', 120, 'Lanternfish make their own light.', ALL, 'night', { water: 'sea', rare: 2 }),

  pillbug: item('bug', 'Pill bug', 18, 'Pill bugs are related to crabs, not insects.'),
  whitebutterfly: item('bug', 'Cabbage white', 20, 'Butterflies taste with their feet.', ['spring', 'summer', 'fall'], 'day'),
  monarch: item('bug', 'Monarch', 75, 'Some monarchs fly thousands of miles for the winter.', ['summer', 'fall'], 'day', { rare: 2 }),
  ladybug: item('bug', 'Ladybug', 28, 'One ladybug can eat thousands of aphids in its life.', ['spring', 'summer', 'fall'], 'day'),
  honeybee: item('bug', 'Honeybee', 35, 'Honeybees dance to tell each other where flowers are.', ['spring', 'summer'], 'day'),
  dragonfly: item('bug', 'Dragonfly', 60, 'Dragonflies can fly backward.', ['summer'], 'day'),
  snail: item('bug', 'Garden snail', 22, 'A garden snail has thousands of tiny teeth.', ['spring', 'summer', 'fall']),
  cricket: item('bug', 'Cricket', 40, 'Crickets hear with ears on their front legs.', ['summer', 'fall'], 'night'),
  stagbeetle: item('bug', 'Stag beetle', 130, 'Male stag beetles wrestle with their big jaws.', ['summer'], 'night', { rare: 3 }),
  firefly: item('bug', 'Firefly', 55, 'Fireflies are beetles that flash to find each other.', ['summer'], 'night'),
  lunamoth: item('bug', 'Luna moth', 100, 'Adult luna moths have no working mouth. They never eat.', ['spring', 'summer'], 'night', { rare: 2 }),
  mourningcloak: item('bug', 'Mourning cloak', 65, 'This butterfly spends winter as an adult, hidden in bark.', ['winter', 'spring'], 'day'),
  snowflea: item('bug', 'Snow flea', 32, 'Not a flea at all. It is a tiny springtail that hops on snow.', ['winter'], 'day'),
  wintermoth: item('bug', 'Winter moth', 50, 'Only the male winter moths can fly.', ['fall', 'winter'], 'night'),
};
export const KINDS = [['fish', 'Water'], ['bug', 'Bugs'], ['shore', 'Beach'], ['flower', 'Flowers'], ['fruit', 'Fruit'], ['forage', 'Woods']];

// w and h are floor squares; tall is how high the picture stands, in squares.
const thing = (name, price, w = 1, h = 1, tall = 1, extra = {}) => ({ name, price, w, h, tall, ...extra });
export const FURNITURE = {
  bed: thing('Cozy bed', 180, 1, 2, 2.3),
  table: thing('Round table', 90, 1, 1, 1),
  chair: thing('Wooden chair', 60, 1, 1, 1.3),
  lamp: thing('Floor lamp', 80, 1, 1, 1.8),
  bookcase: thing('Bookcase', 160, 1, 1, 1.8),
  plant: thing('Leafy plant', 50, 1, 1, 1.4),
  cactus: thing('Cactus', 45, 1, 1, 1.2),
  sofa: thing('Blue sofa', 220, 2, 1, 1.2),
  tank: thing('Fish tank', 260, 2, 1, 1.4),
  teddy: thing('Big teddy', 120, 1, 1, 1.1),
  guitar: thing('Guitar', 150, 1, 1, 1.5),
  arcade: thing('Arcade game', 400, 1, 1, 1.9),
  rocketlamp: thing('Rocket lamp', 140, 1, 1, 1.4),
  rug: thing('Round rug', 100, 3, 2, 2, { rug: true }),
  stripes: thing('Striped rug', 110, 3, 2, 2, { rug: true }),
  painting: thing('Sea painting', 95, 1, 1, 1, { wall: true }),
  clock: thing('Wall clock', 70, 1, 1, 1, { wall: true }),
  window: thing('Window', 130, 1, 1, 1, { wall: true }),
  // Gifts from neighbors. Never in the shop.
  bouquet: thing('Giant bouquet', 0, 1, 1, 1.6, { gift: true }),
  cake: thing('Three-layer cake', 0, 1, 1, 1.4, { gift: true }),
  chest: thing('Treasure chest', 0, 1, 1, 1, { gift: true }),
  telescope: thing('Telescope', 0, 1, 1, 1.5, { gift: true }),
};
export const WALLS = { cream: ['Cream walls', '#f6e7c6', 0], mint: ['Mint walls', '#bfe3cb', 120], sky: ['Sky walls', '#b7d9f2', 120], coral: ['Coral walls', '#f6b9a5', 120], night: ['Midnight walls', '#4a4b7c', 160] };
export const FLOORS = { oak: ['Oak floor', '#c9925a', 0], birch: ['Birch floor', '#e3c795', 100], slate: ['Slate floor', '#8792a4', 120], moss: ['Moss floor', '#8bb56b', 140], plum: ['Plum floor', '#93628c', 140] };

export const SPECIES = ['cat', 'bear', 'rabbit', 'fox', 'frog', 'panda'];
// Saved islands remember a jacket by these codes. The colors shown are --jacket-1 to 6 in css/theme.css.
export const SHIRTS = ['#e4472e', '#ff9a2e', '#ffd400', '#3f9a4a', '#2f8fdc', '#8a4fc9'];

// The four neighbors. Swap in the kids' own ideas here.
// {me} is the player's name and {isle} is the island's.
export const NEIGHBORS = {
  juniper: {
    name: 'Juniper', species: 'rabbit', shirt: '#8a4fc9', likes: ['flower', 'forage'], gift: 'bouquet',
    lines: ['Oh! Hello, {me}. I was just telling the daisies a secret.', 'I name every flower I plant. That one over there is Gerald.',
      'If you stand very still, you can hear the grass grow. Maybe.', '{isle} smells nicest right after it rains.', 'I like quiet days. You can be here too, though.',
      'I pressed a flower in a book once and then forgot which book.'],
    night: ['Flowers sleep too, you know. Shhh.'],
    ask: 'Um, {me}? I would love to have a {item} for my collection.', thanks: 'It is perfect. I will take good care of it!',
  },
  biscuit: {
    name: 'Biscuit', species: 'bear', shirt: '#ff9a2e', likes: ['fruit', 'shore'], gift: 'cake',
    lines: ['{me}! Quick question: is soup a drink?', 'I baked a pie so big I had to eat it from the inside.', 'My favorite time of day is lunch. My second favorite is second lunch.',
      'I tried to bake a rock once. It came out... rocky.', 'One day {isle} will be famous for its muffins. My muffins.', 'If you shake a tree and nothing falls, say thank you anyway.'],
    night: ['A midnight snack only counts if you get caught.'],
    ask: 'I have a big recipe idea, {me}, but I need a {item}. Do not ask why.', thanks: 'YES. This is going to be delicious. Or at least interesting.',
  },
  moss: {
    name: 'Captain Moss', species: 'frog', shirt: '#2f8fdc', likes: ['fish'], gift: 'chest',
    lines: ['Ahoy, {me}! I once caught a fish THIS big. My arms are short, but still.', 'I am a captain. My ship is... being repaired. For nine years.', 'Watch the bobber. Little dips are only nibbles.',
      'I sailed all the way around {isle}. Took me eleven minutes.', 'A true sailor never gets lost. We get surprised.', 'The octopus and I have an understanding.'],
    night: ['Some fish only come out after dark. So do some captains.'],
    ask: 'Sailor {me}! Bring me a {item} and I will tell everyone you are brave.', thanks: 'Ha! A fine catch. Almost as good as one of mine.',
  },
  zuzu: {
    name: 'Zuzu', species: 'fox', shirt: '#3f9a4a', likes: ['bug'], gift: 'telescope',
    lines: ['Careful, {me}, that might explode. Just kidding! Probably.', 'I built a robot to clean my room. It ran away.', 'Bugs are basically tiny machines that nobody had to build.',
      'I am inventing a hat that is also a sandwich.', 'Experiment 47 went great. We do not talk about 46.', 'I measured {isle}. It is exactly one island big.'],
    night: ['Night is the best time to invent things. Nobody tells you to stop.'],
    ask: 'For science, {me}, I need to look at a {item}. I will let it go after!', thanks: 'Amazing! Look at those legs! Science thanks you.',
  },
};

export const GOALS = [
  ['pick', 'Pick up something from the beach'],
  ['shake', 'Tap a tree to shake it'],
  ['fish', 'Tap a shadow in the water to go fishing'],
  ['bug', 'Tap a bug to catch it'],
  ['sell', 'Sell something at the shop'],
  ['help', 'Bring a neighbor what they ask for'],
  ['decorate', 'Buy furniture and put it in your house'],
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
