import { ART } from '../art.js';
import { NEIGHBORS, SHIRTS } from './island-data.js';
import { paint } from '../theme.js';

const line = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const oval = (x, y, rx, ry, color) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
const box = (x, y, w, h, color, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
const shape = (d, color) => `<path d="${d}" fill="${color}"/>`;
const INK = '$ink';

const fish = (body, fin, extra = '') => shape('M70 50L95 28c-5 15-5 29 0 44z', fin) + shape('M36 30c6-14 22-14 28-6l-4 12z', fin)
  + oval(43, 51, 35, 22, body) + extra + dot(24, 46, 6, '#fff') + dot(23, 46, 3.5, INK) + line('M14 57l9-1', INK, 2.5);
const bloom = (petal, middle, n, r, far, size = 10) => line('M50 50v44', '$leaf', 6) + shape('M50 84c-4-14-16-18-26-16 4 12 14 18 26 16z', '$leaf')
  + Array.from({ length: n }, (_, i) => `<ellipse cx="50" cy="${36 - far}" rx="${r * 0.7}" ry="${r}" fill="${petal}" transform="rotate(${(i * 360) / n} 50 36)"/>`).join('') + dot(50, 36, size, middle);
const wings = (a, b, body = INK, extra = '') => shape('M50 50C34 10 4 12 8 36c2 14 20 18 42 14zM50 50C66 10 96 12 92 36c-2 14-20 18-42 14z', a)
  + shape('M50 50C30 50 14 60 20 78c6 14 26 4 30-28zM50 50c20 0 36 10 30 28-6 14-26 4-30-28z', b) + extra
  + line('M50 34v40', body, 7) + line('M50 34L42 20M50 34l8-14', body, 2.5);
const flier = (body, stripes, wing) => oval(36, 34, 13, 22, wing) + oval(64, 34, 13, 22, wing) + oval(50, 58, 17, 28, body) + stripes + dot(50, 30, 11, INK);

// Animals standing up, 100 x 130.
const COATS = { cat: ['#74839c', '#dfe5ee'], bear: ['#a4703f', '#e6c193'], rabbit: ['#efe3da', '#fff'], fox: ['#e8772e', '#fff3e2'], frog: ['#6cb551', '#d5efb4'], panda: ['#fbf8f3', '#fff'], owl: ['#8b6a4c', '#f0dcb8'] };
export function animal(species, shirt) {
  const [coat, light] = COATS[species];
  const limb = species === 'panda' ? INK : coat;
  const ears = {
    cat: shape('M18 32L20 2l24 16zM82 32L80 2 56 18z', coat) + shape('M24 24l2-13 11 8zM76 24l-2-13-11 8z', '#f3a9b8'),
    bear: dot(22, 16, 13, coat) + dot(78, 16, 13, coat) + dot(22, 16, 6, light) + dot(78, 16, 6, light),
    rabbit: oval(35, 2, 9, 26, coat) + oval(65, 2, 9, 26, coat) + oval(35, 4, 4, 18, '#f3a9b8') + oval(65, 4, 4, 18, '#f3a9b8'),
    fox: shape('M14 34L16 0l28 18zM86 34L84 0 56 18z', coat) + shape('M20 14l-4-14 13 9zM80 14l4-14-13 9z', INK),
    frog: dot(28, 14, 14, coat) + dot(72, 14, 14, coat),
    panda: dot(22, 16, 13, INK) + dot(78, 16, 13, INK),
    owl: shape('M16 30L18 4l24 12zM84 30L82 4 58 16z', coat),
  }[species];
  const eyeY = species === 'frog' ? 14 : 40;
  const eyes = species === 'owl' ? dot(35, 40, 14, light) + dot(65, 40, 14, light) + dot(35, 40, 6, INK) + dot(65, 40, 6, INK)
    : (species === 'frog' ? dot(28, 13, 9, '#fff') + dot(72, 13, 9, '#fff') + dot(29, 14, 5, INK) + dot(71, 14, 5, INK)
      : (species === 'panda' ? oval(33, 41, 10, 12, INK) + oval(67, 41, 10, 12, INK) + dot(34, 40, 4.5, '#fff') + dot(66, 40, 4.5, '#fff') + dot(34, 41, 2.5, INK) + dot(66, 41, 2.5, INK) : dot(33, eyeY, 5, INK) + dot(67, eyeY, 5, INK)));
  const mouth = species === 'frog' ? line('M30 46c12 12 28 12 40 0', INK, 3.5)
    : (species === 'owl' ? shape('M44 46h12l-6 12z', '#ffb02e')
      : oval(50, 54, species === 'fox' ? 24 : 15, 11, light) + oval(50, 49, 5, 3.5, INK) + line('M50 52c-1 6-8 7-10 3M50 52c1 6 8 7 10 3', INK, 2.5));
  const jacket = `$jacket-${Math.max(0, SHIRTS.indexOf(shirt)) + 1}`;
  return box(35, 94, 13, 32, '$trousers', 4) + box(52, 94, 13, 32, '$trousers', 4) + box(32, 120, 17, 9, INK, 4) + box(51, 120, 17, 9, INK, 4)
    + dot(19, 93, 6, limb) + dot(81, 93, 6, limb) + line('M33 66L20 87M67 66l13 21', jacket, 12)
    + shape('M35 54h30c5 0 7 3 8 8l3 40H24l3-40c1-5 3-8 8-8z', jacket) + line('M50 62v38', '$linen', 2.5) + line('M38 60v22M62 60v22', INK, 4) + line('M31 90h11M58 90h11', INK, 2)
    + `<g transform="translate(10 -2) scale(.8)">${ears}${oval(50, 41, 41, 34, coat)}${eyes}${mouth}</g>`;
}

const LEAF = Object.fromEntries(['spring', 'summer', 'fall', 'winter'].map((s) => [s, [`$${s}-leaf`, `$${s}-leaf-2`]]));
const tree = (season, fruit) => {
  const [a, b] = LEAF[season];
  const spots = [[34, 46], [62, 34], [84, 58], [54, 70]];
  const decor = fruit ? spots.map(([x, y]) => `<g transform="translate(${x - 9} ${y - 9}) scale(.2)">${ART[fruit]}</g>`).join('')
    : (season === 'spring' ? [...spots, [24, 62], [76, 40]].map(([x, y]) => dot(x, y, 5, '$blossom')).join('') : '');
  return box(51, 84, 18, 62, '$trunk', 6) + dot(34, 62, 28, a) + dot(86, 62, 28, a) + dot(60, 40, 34, a) + dot(60, 74, 28, a) + dot(48, 34, 20, b) + dot(80, 52, 13, b) + decor;
};
const pine = (season) => {
  const c = season === 'winter' ? '$pine-winter' : '$pine';
  return box(52, 116, 16, 30, '$trunk', 4) + shape('M60 4L98 60H22zM60 34l46 56H14zM60 66l52 58H8z', c)
    + (season === 'winter' ? shape('M60 4l18 27-10-5-8 9-8-9-10 5zM60 34l-20 24 12-5 8 9 8-9 12 5z', '#fff') : '');
};
const house = (wall, roof, n) => box(108, 14, 16, 40, '#7b8791', 2) + box(18, 62, 124, 80, wall, 3) + line('M20 78h120M20 94h120M20 110h120M20 126h120', '$trail', 1.5) + shape('M4 70L80 8l76 62z', roof) + (n === 'winter' ? shape('M30 49L80 8l50 41-12-3-12 8-14-9-12 9-12-9-14 9-12-8z', '#fff') : '')
  + box(64, 88, 32, 54, '$wood-dark', 14) + dot(88, 116, 3, '$gold') + box(30, 88, 22, 22, '$lamplight', 4) + box(108, 88, 22, 22, '$lamplight', 4) + line('M41 88v22M30 99h22M119 88v22M108 99h22', wall, 3);
const shop = (n) => box(12, 48, 186, 94, '$plaster', 6) + box(8, 34, 194, 18, n === 'winter' ? '#fff' : '$wood-dark', 8)
  + [0, 1, 2, 3, 4, 5].map((i) => shape(`M${12 + i * 31} 52h31v18a15.5 13 0 0 1-31 0z`, i % 2 ? '#fff' : '$red')).join('')
  + box(88, 90, 34, 52, '$wood-dark', 6) + dot(114, 118, 3, '$gold') + box(24, 94, 50, 30, '$pane', 4) + box(136, 94, 50, 30, '$pane', 4)
  + dot(49, 113, 8, '$red') + dot(161, 113, 8, '$gold') + box(70, 8, 70, 30, '$go', 8) + `<g transform="translate(92 9) scale(.27)">${ART.star}</g>`;

const P = { // item and furniture pictures; 100 x 100 unless a size comes first
  scallop: shape('M50 88C20 84 6 52 14 34 30 6 70 6 86 34c8 18-6 50-36 54z', '#f6a98f') + line('M50 82V22M44 80L28 28M56 80l16-52M40 78L16 44M60 78l24-34', '#dd7f63', 4) + box(36, 80, 28, 12, '#dd7f63', 5),
  whelk: shape('M22 90C10 56 26 10 62 8c30 0 34 34 14 48C62 66 40 66 22 90z', '#efcfa4') + line('M66 44c-14 6-26-8-14-18 14-10 32 4 24 20M40 24c-8 10-10 22-6 34', '#c08a52', 5),
  sanddollar: dot(50, 50, 40, '#efe5d2') + [0, 72, 144, 216, 288].map((d) => `<ellipse cx="50" cy="32" rx="6" ry="13" fill="#c9b594" transform="rotate(${d} 50 50)"/>`).join('') + dot(50, 50, 4, '#c9b594'),
  seastar: `<g transform="rotate(12 50 50)">${shape('M50 6l13 30 32 4-24 21 7 32-28-17-28 17 7-32L5 40l32-4z', '#ef7a45').replace('/>', ' stroke="#ef7a45" stroke-width="8" stroke-linejoin="round"/>')}</g>` + [[50, 24], [50, 50], [30, 46], [70, 46], [40, 70], [62, 70]].map(([x, y]) => dot(x, y, 4, '#ffc9a3')).join(''),
  seaglass: shape('M24 30L58 14l26 26-8 38-38 8-20-26z', '#5cc3a8') + shape('M34 34l22-9 8 10-24 14z', '#b5ecdd'),
  snowdrop: line('M50 94C46 60 46 30 62 22', '$leaf', 6) + shape('M62 22c-14 6-18 26-12 38 6-4 8-4 12 2 4-6 8-6 12-2 6-12 2-32-12-38z', '#fff') + shape('M50 92C34 84 26 60 28 44c12 10 20 28 22 48z', '$leaf') + line('M56 48h12', '#8cc56a', 5),
  camellia: bloom('#e0355c', '$gold', 7, 19, 15), daisy: bloom('#fff', '$gold', 9, 16, 17), sunflower: bloom('#ffb800', '$wood-dark', 12, 15, 20, 15), aster: bloom('#9a6fe0', '$gold', 12, 15, 17, 9),
  tulip: line('M50 50v44', '$leaf', 6) + shape('M50 92C30 84 22 66 24 52c14 6 24 20 26 40z', '$leaf') + shape('M28 16l11 10L50 10l11 16 11-10c6 28-4 44-22 44S22 44 28 16z', '#f0577d'),
  pinecone: line('M50 6v14', '$wood-dark', 6) + oval(50, 56, 28, 38, '$wood') + line('M28 42l22 12 22-12M24 60l26 14 26-14M30 78l20 10 20-10M38 26l12 8 12-8', '$wood-mid', 5),
  goldfish: fish('#ff8a1f', '#ffb45c'), sardine: fish('#8fb0c9', '#5d7f9b', line('M22 40h50', '#4b6a85', 5)), cod: fish('#a89567', '#7f6d42', dot(46, 42, 4, '#7f6d42') + dot(58, 52, 4, '#7f6d42') + dot(40, 60, 3, '#7f6d42') + line('M20 66l-4 10', '#7f6d42', 3)),
  koi: fish('#fbf4ea', '#f3d7c4', oval(48, 40, 13, 9, '$red') + oval(66, 55, 8, 8, '$red')), perch: fish('#e2c13c', '#e88a2a', line('M40 32v28M52 32v32M63 36v22', '#6e7a2c', 5)),
  catfish: fish('#66707f', '#4c5563', line('M14 58L2 70M18 62l-6 16M14 50L2 44', '#4c5563', 3)), clownfish: fish('#ff7a1a', '#ff9a4a', line('M36 31c5 12 5 28 0 40M60 33c4 12 4 24 0 35', '#fff', 7)),
  lanternfish: fish('#3c4a7c', '#2a345c', [[34, 62], [46, 65], [58, 62], [50, 44]].map(([x, y]) => dot(x, y, 4, '#8ff5e6')).join('')),
  puffer: [0, 45, 90, 135, 180, 225, 270, 315].map((d) => `<path d="M44 14l6-12 6 12z" fill="#c99a35" transform="rotate(${d} 50 52)"/>`).join('') + dot(50, 52, 37, '#f0c75a') + shape('M16 64a37 37 0 0 0 68 0z', '#fff6dd') + dot(36, 44, 8, '#fff') + dot(66, 44, 8, '#fff') + dot(36, 45, 4, INK) + dot(66, 45, 4, INK) + oval(51, 60, 6, 4, '#a5662b'),
  seahorse: line('M56 22c18 6 16 30 4 40-12 10-6 26 6 24 8-2 6-14-2-12', '#e8a13a', 15) + line('M54 24L28 32', '#e8a13a', 9) + shape('M50 14l4-10 5 8 7-7 1 12z', '#c57d1e') + dot(50, 24, 3.5, INK) + shape('M70 44l16-4-4 18-12 2z', '#ffcf78'),
  octopus: line('M30 60c-4 16-16 12-20 24M42 64c0 14-8 16-10 28M58 64c0 14 8 16 10 28M70 60c4 16 16 12 20 24', '#a24d9b', 11) + oval(50, 38, 32, 32, '#bd62b5') + dot(38, 40, 7, '#fff') + dot(62, 40, 7, '#fff') + dot(39, 41, 4, INK) + dot(61, 41, 4, INK) + line('M44 54c4 4 8 4 12 0', INK, 3),
  jelly: line('M30 52c-6 14 6 22 0 38M44 54c-4 14 6 22 2 40M58 54c4 14-6 22-2 40M71 52c6 14-6 22 0 38', '#b9c9f7', 5) + shape('M12 54C12 24 28 8 50 8s38 16 38 46c-8 6-14-2-20 2s-12-4-18 0-12-4-18 0-12 4-20-2z', '#d9e2ff') + [[36, 30], [50, 24], [64, 30]].map(([x, y]) => dot(x, y, 6, '#a7b9f2')).join(''),
  pillbug: shape('M8 70C8 36 28 24 50 24s42 12 42 46z', '#6f7787') + line('M26 34v36M42 26v44M58 26v44M74 34v36', '#4b5261', 4) + line('M20 72v10M36 72v10M52 72v10M68 72v10M84 72v10', '#4b5261', 4) + dot(16, 58, 3, '#fff'),
  whitebutterfly: wings('#fffdf4', '#eef0d8', '#5d6b82', dot(26, 32, 4, '#5d6b82') + dot(74, 32, 4, '#5d6b82')), monarch: wings('#f58220', '#ffa03c', INK, line('M50 50L16 26M50 50L84 26M50 50L26 74M50 50l24 24', INK, 4)),
  mourningcloak: wings('#6a2f3b', '#6a2f3b', INK, line('M12 24c-4 6-4 12-2 18M88 24c4 6 4 12 2 18M22 80c4 2 8 0 12-2M78 80c-4 2-8 0-12-2', '#f3dfa0', 6)), wintermoth: wings('#c2ad93', '#d8c8b2', '#7d6a54'),
  lunamoth: wings('#b7e8a6', '#a3dc95', '#f7f3e4', dot(26, 32, 5, '#e58fb0') + dot(74, 32, 5, '#e58fb0') + line('M28 80c-2 8-6 10-6 16M72 80c2 8 6 10 6 16', '#a3dc95', 7)),
  ladybug: ART.ladybug, snail: ART.snail, apple: ART.apple, pear: ART.pear, strawberry: ART.strawberry, mushroom: ART.mushroom,
  honeybee: flier('$gold', line('M36 52h28M34 64h32M40 76h20', INK, 6), '#dcefff'), firefly: flier('#4c4a5c', oval(50, 76, 13, 11, '#e8ff5c'), '#a39fb8'),
  dragonfly: oval(24, 34, 24, 7, '#bfe8f2') + oval(76, 34, 24, 7, '#bfe8f2') + oval(26, 50, 22, 6, '#a4dbe8') + oval(74, 50, 22, 6, '#a4dbe8') + line('M50 30v62', '#2a9d8f', 8) + dot(50, 22, 12, '#1f7a70') + dot(44, 19, 4, '#fff') + dot(56, 19, 4, '#fff'),
  cricket: oval(52, 58, 32, 13, '#6d8c3a') + dot(20, 52, 12, '#59752c') + line('M60 56l14-26 14 50M36 68l-6 16M48 70l-2 16', '#59752c', 5) + line('M16 42L4 22M22 40l-2-22', '#59752c', 2.5) + dot(16, 50, 3, INK),
  stagbeetle: line('M42 26C22 18 24 2 36 4M58 26C78 18 76 2 64 4', '#5a2d1c', 6) + line('M28 52L10 44M26 66H8M30 80L14 92M72 52l18-8M74 66h18M70 80l16 12', INK, 4) + dot(50, 32, 14, '#5a2d1c') + oval(50, 66, 25, 29, '#7a3b22') + line('M50 40v54', '#5a2d1c', 4),
  snowflea: oval(52, 56, 26, 15, '#41517f') + dot(26, 50, 12, '#41517f') + line('M40 68v14M54 70v12M66 68v12M76 60l16 18', '#2c385c', 4) + line('M20 40L10 26M28 38l0-16', '#2c385c', 3) + dot(22, 48, 3, '#fff'),
  coin: dot(50, 50, 42, '$gold-dark') + dot(50, 50, 34, '$gold') + `<g transform="translate(24 24) scale(.52)">${shape('M50 10l12 27 30 3-22 20 6 30-26-15-26 15 6-30L8 40l30-3z', '$gold-dark')}</g>`,
  bag: line('M32 34C32 4 68 4 68 34', '$wood', 7) + shape('M14 32h72l6 52c0 6-4 10-10 10H18c-6 0-10-4-10-10z', '$wood-mid') + box(34, 48, 32, 20, '$wood', 6),
  book: box(12, 10, 76, 82, '$blue', 8) + box(22, 10, 66, 74, '$linen', 4) + box(18, 10, 62, 74, '$blue-mid', 6) + `<g transform="translate(28 26) scale(.42)">${wings('$gold', '$gold', '#fff')}</g>`,
  table: oval(50, 42, 46, 20, '$wood-mid') + oval(50, 37, 46, 20, '$wood-light') + box(44, 56, 12, 32, '$wood', 3) + oval(50, 90, 24, 7, '$wood'),
  painting: box(6, 12, 88, 70, '$wood', 5) + box(14, 20, 72, 54, '$pane') + box(14, 50, 72, 24, '$blue-mid') + `<g transform="translate(34 24) scale(.36)">${ART.boat}</g>`,
  clock: dot(50, 48, 40, '$red') + dot(50, 48, 32, '$linen') + line('M50 48V26M50 48l14 8', INK, 5),
  window: box(8, 6, 84, 80, '#fff', 8) + box(16, 14, 68, 64, '#9bd3ee') + dot(66, 32, 10, '#ffe27a') + line('M50 14v64M16 46h68', '#fff', 6) + box(4, 82, 92, 10, '#fff', 4),
  chest: box(8, 44, 84, 46, '#a4673a', 6) + shape('M8 48C8 14 92 14 92 48z', '#8a5230') + line('M24 24v66M76 24v66M8 48h84', '$gold', 6) + box(42, 42, 16, 20, '$gold', 4) + dot(50, 52, 3.5, INK),

};
const T = { // taller or wider pictures: [width, height, drawing]
  bed: [100, 230, box(4, 20, 92, 206, '$wood', 10) + box(10, 40, 80, 178, '$linen', 8) + box(20, 48, 60, 34, '#cfe4f7', 12) + shape('M10 100h80v110a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z', '$red') + box(10, 96, 80, 18, '#ff9a84') + dot(34, 150, 9, '$gold') + dot(66, 176, 9, '$gold')],
  chair: [100, 130, box(22, 6, 56, 74, '$wood-mid', 10) + box(32, 18, 36, 40, '#a86d33', 6) + box(16, 72, 68, 18, '$wood-light', 6) + line('M22 90v34M78 90v34', '$wood', 9)],
  lamp: [100, 180, line('M50 60v104', INK, 6) + oval(50, 168, 28, 9, INK) + shape('M30 8h40l20 58H10z', '#ffd98a')],
  bookcase: [100, 180, box(4, 4, 92, 172, '$wood', 6) + [14, 68, 122].map((y, r) => box(12, y, 76, 44, '#5d3a1c') + ['$red', '$gold', '#2f8fdc', '$go', '#f27bb0'].map((c, i) => box(15 + i * 13, y + 8 + ((i + r) % 3) * 4, 11, 36 - ((i + r) % 3) * 4, c, 2)).join('')).join('')],
  plant: [100, 140, shape('M50 92C20 84 4 50 12 26c26 8 38 34 38 66zM50 92c30-8 46-42 38-66-26 8-38 34-38 66z', '$leaf') + shape('M50 94C36 70 36 28 50 6c14 22 14 64 0 88z', '#6bbd5c') + shape('M22 90h56l-8 46H30z', '#e8875a')],
  cactus: [100, 120, line('M50 84V20M50 60H26V40M50 50h24V28', '$leaf', 18) + dot(50, 12, 8, '#f27bb0') + shape('M26 78h48l-7 38H33z', '$gold')],
  sofa: [200, 120, box(14, 10, 172, 76, '$blue-mid', 20) + box(24, 54, 152, 42, '$blue-light', 10) + box(2, 44, 34, 62, '$blue', 14) + box(164, 44, 34, 62, '$blue', 14) + line('M100 56v38', '$blue-mid', 4) + line('M30 104v12M170 104v12', INK, 8)],
  tank: [200, 140, box(10, 96, 180, 42, '$wood', 6) + box(6, 10, 188, 90, '#8ed0ea', 8) + box(6, 84, 188, 16, '#f0d79a', 4) + line('M150 86c-8-14 8-22 0-40M164 86c-6-10 6-18 0-28', '$go', 6) + `<g transform="translate(34 24) scale(.45)">${ART.fish}</g><g transform="translate(92 42) scale(.32)">${fish('#e0355c', '#f0577d')}</g>` + box(6, 6, 188, 9, INK, 4)],
  teddy: [100, 110, dot(26, 18, 12, '#a4703f') + dot(74, 18, 12, '#a4703f') + oval(50, 82, 32, 27, '#a4703f') + oval(50, 84, 18, 17, '#e6c193') + dot(18, 72, 12, '#a4703f') + dot(82, 72, 12, '#a4703f') + dot(28, 100, 12, '#a4703f') + dot(72, 100, 12, '#a4703f') + dot(50, 36, 30, '#a4703f') + oval(50, 46, 13, 10, '#e6c193') + dot(38, 32, 4, INK) + dot(62, 32, 4, INK) + dot(50, 42, 4, INK)],
  guitar: [100, 150, box(44, 14, 12, 74, '$wood-dark') + box(38, 2, 24, 20, INK, 5) + dot(50, 82, 22, '#e8772e') + dot(50, 114, 32, '#e8772e') + dot(50, 98, 10, INK) + line('M50 20v104', '$linen', 2.5) + box(36, 122, 28, 7, INK, 2)],
  arcade: [100, 190, shape('M14 6h72v60l8 26v94H6V92l8-26z', '$purple') + box(20, 12, 60, 18, '$gold', 4) + box(20, 38, 60, 44, INK, 4) + `<g transform="translate(34 44) scale(.32)">${ART.rocket}</g>` + shape('M14 90h72l6 18H8z', '#c9a4f0') + dot(30, 98, 6, '$red') + dot(58, 99, 4, '$gold') + dot(72, 99, 4, '#3fd07a') + box(36, 126, 28, 34, '#6b35a5', 4)],
  rocketlamp: [100, 140, dot(50, 58, 48, '$lamplight') + `<g transform="translate(6 2) scale(.88 1.18)">${ART.rocket}</g>` + oval(50, 128, 30, 10, INK)],
  rug: [300, 200, oval(150, 100, 146, 94, '#e0355c') + oval(150, 100, 112, 70, '#ffd98a') + oval(150, 100, 72, 44, '#3f9a8a')],
  stripes: [300, 200, box(6, 10, 288, 180, '$linen', 12) + [0, 1, 2, 3].map((i) => box(6, 26 + i * 42, 288, 20, i % 2 ? '$gold' : '#2f8fdc')).join('')],
  bouquet: [100, 160, `<g transform="translate(-2 14) scale(.62)">${P.sunflower}</g><g transform="translate(40 14) scale(.62)">${P.aster}</g><g transform="translate(14 -2) scale(.72)">${P.camellia}</g>` + shape('M20 78h60l-8 78H28z', '$blue-light') + line('M24 98h52', '#fff', 5)],
  cake: [100, 140, box(30, 24, 40, 30, '#ffd3e2', 6) + box(18, 52, 64, 34, '$linen', 6) + box(6, 84, 88, 38, '$pink', 8) + line('M34 24v10M50 24v14M66 24v9M22 52v12M42 52v16M62 52v10M78 52v14', '#e0355c', 7) + line('M50 20V8', '#2f8fdc', 5) + dot(50, 5, 5, '#ffb02e') + oval(50, 126, 48, 10, '#cfd6e2')],
  telescope: [100, 150, line('M50 74L24 144M50 74l26 70M50 74v66', '$wood-dark', 7) + `<g transform="rotate(-32 50 60)">${box(4, 46, 66, 28, '$blue', 6) + box(66, 42, 26, 36, '$gold', 5) + box(-8, 52, 14, 16, INK, 3)}</g>`],
};

// [width, height, svg markup] for any picture id, season scenery included.
const owned = {};
export function picture(id) {
  if (owned[id]) return owned[id];
  const [kind, a, b] = id.split(':');
  let out;
  if (kind === 'animal') out = [100, 150, `<g transform="translate(0 22)">${animal(a, b)}</g>`];
  else if (kind === 'tree') out = [120, 150, tree(a, b)];
  else if (kind === 'pine') out = [120, 150, pine(a)];
  else if (kind === 'house') out = [160, 146, house(...{ me: ['$plaster', '$crimson'], juniper: ['#cfc4dc', '$purple'], biscuit: ['#e3c8a4', '#b8582a'], moss: ['#bfd3df', '$blue'], zuzu: ['#c6d8c0', '$go'] }[a], b)];
  else if (kind === 'shop') out = [210, 146, shop(a)];
  else if (T[id]) out = T[id];
  else out = [100, 100, P[id]];
  return (owned[id] = out);
}
export function markup(id) {
  const [w, h, body] = picture(id);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}" aria-hidden="true">${paint(body)}</svg>`;
}
export const portrait = (id) => `animal:${NEIGHBORS[id].species}:${NEIGHBORS[id].shirt}`;

// Drawn once into a bitmap: Safari redraws SVG pictures slowly every frame.
const bitmaps = new Map();
export function bitmap(id) {
  if (bitmaps.has(id)) return bitmaps.get(id);
  const [w, h] = picture(id);
  const canvas = document.createElement('canvas');
  canvas.width = w * 2.6;
  canvas.height = h * 2.6;
  bitmaps.set(id, canvas);
  const img = new Image();
  img.onload = () => canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  img.src = 'data:image/svg+xml,' + encodeURIComponent(markup(id));
  return canvas;
}
