import { ART } from '../art.js';
import { NEIGHBORS, SHIRTS, TEAS } from './island-data.js';
import { DICE } from './island-quests.js';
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
    + `<g transform="translate(15.5 5) scale(.69)">${ears}${oval(50, 41, 41, 34, coat)}${eyes}${mouth}</g>`;
}

const LEAF = Object.fromEntries(['spring', 'summer', 'fall', 'winter'].map((s) => [s, [`$${s}-leaf`, `$${s}-leaf-2`]]));
const tree = (season, fruit) => {
  const [a, b] = LEAF[season];
  const spots = [[34, 46], [62, 34], [84, 58], [54, 70]];
  const decor = fruit ? spots.map(([x, y]) => `<g transform="translate(${x - 9} ${y - 9}) scale(.2)">${ART[fruit]}</g>`).join('')
    : (season === 'spring' ? [...spots, [24, 62], [76, 40]].map(([x, y]) => dot(x, y, 5, '$blossom')).join('') : '');
  return box(51, 84, 18, 62, '$trunk', 6) + dot(34, 62, 28, a) + dot(86, 62, 28, a) + dot(60, 40, 34, a) + dot(60, 74, 28, a) + dot(48, 34, 20, b) + dot(80, 52, 13, b) + decor;
};
const words = (text, x, y, size, color, more = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}" font-family="Avenir Next Condensed, Arial Narrow, Roboto Condensed, sans-serif" font-weight="700" ${more}>${text}</text>`;
const row = (n, from, by, draw) => Array.from({ length: n }, (_, i) => draw(from + i * by, i)).join('');

const redwood = box(54, 120, 12, 40, '#7a4a36', 3) + shape('M60 0l12 32-6-2 16 32-8-3 18 34-9-3 20 42H17l20-42-9 3 18-34-8 3 16-32-6 2z', '$pine')
  + shape('M60 0l12 32-6-2 16 32-8-3 18 34-9-3 20 42H62z', '$ink').replace('/>', ' opacity=".14"/>');
// A small Victorian with a bay window and a porch.
const house = (wall, roof, trim) => box(112, 14, 13, 40, '$brick', 1) + box(20, 62, 120, 106, wall, 2) + line('M20 74h120M20 86h120M20 98h120M20 110h120M20 122h120M20 134h120M20 146h120', INK, 0.8).replace('/>', ' opacity=".18"/>')
  + shape('M6 68L80 10l74 58z', roof) + shape('M34 62l46-36 46 36z', wall) + line('M8 67L80 11l72 56', trim, 5) + dot(80, 45, 7, '$lamplight') + line('M80 38v14M73 45h14', trim, 2)
  + box(18, 64, 124, 6, trim)
  + [[34, 80], [66, 80], [98, 80]].map(([x, y]) => box(x - 3, y - 3, 34, 34, trim, 1) + box(x, y, 28, 28, '$lamplight') + line(`M${x + 14} ${y}v28M${x} ${y + 14}h28`, trim, 2.5)).join('')
  + box(26, 122, 50, 38, trim, 1) + box(30, 126, 11, 30, '$lamplight') + box(45, 126, 12, 30, '$lamplight') + box(61, 126, 11, 30, '$lamplight')
  + box(94, 122, 28, 46, '$wood-dark', 2) + box(99, 127, 18, 16, '$lamplight', 1) + dot(117, 149, 2, '$gold') + shape('M86 122h44l-6-9H92z', roof) + line('M88 122v44M128 122v44', trim, 3) + box(84, 164, 48, 6, '$walk-line', 1);
// Olive's: an old iron-front brick building.
const antiques = box(8, 22, 194, 146, '$brick', 1) + box(2, 14, 206, 14, '$linen', 1) + row(20, 6, 10.4, (x) => box(x, 28, 5, 6, '$linen')) + box(28, 6, 154, 10, '$linen', 1)
  + row(4, 22, 45, (x) => shape(`M${x - 3} 92V60a18 18 0 0 1 37 0v32z`, '$linen') + shape(`M${x} 90V61a15.5 15.5 0 0 1 31 0v29z`, '$lamplight') + line(`M${x + 15.5} 46v44M${x} 68h31`, '$slate', 2.5))
  + box(4, 100, 202, 20, '$go', 1) + words('OLIVE’S ANTIQUES', 105, 116, 16, '$linen', 'letter-spacing="1.5"')
  + box(14, 122, 72, 40, '$lamplight') + box(124, 122, 72, 40, '$lamplight') + box(90, 122, 30, 46, '$wood-dark', 1) + box(94, 127, 22, 24, '$lamplight') + dot(116, 156, 2, '$gold')
  + row(4, 12, 62.6, (x, i) => box([10, 86, 120, 196][i], 120, 5, 48, '$linen'))
  + dot(32, 148, 11, '$wood') + dot(32, 148, 8, '$linen') + line('M32 142v6l4 3', INK, 1.5) + box(50, 140, 26, 22, '$wood', 2) + line('M52 148h22M52 155h22', '$gold', 1.5)
  + shape('M140 162l4-24h12l4 24z', '$blue') + box(172, 132, 3, 30, '$wood-dark') + shape('M164 134l5-10h9l5 10z', '$crimson');
// The 1914 depot: a curvy Mission parapet over a tiled, arched porch.
const arch = (x, foot, w, h, color) => shape(`M${x} ${foot}v${-(h - w / 2)}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z`, color);
const depot = box(8, 66, 314, 74, '$stucco') + shape('M0 68l14-18h302l14 18z', '$tile') + line('M22 52l-10 15M48 52l-7 15M74 52l-5 15M256 52l5 15M282 52l7 15M308 52l10 15', '#863c22', 2)
  + shape('M84 78V46c9 0 13-5 13-13 13 0 20-4 24-13 12-1 20-7 24-14 8-4 32-4 40 0 4 7 12 13 24 14 4 9 11 13 24 13 0 8 4 13 13 13v32z', '$stucco')
  + line('M84 46c9 0 13-5 13-13 13 0 20-4 24-13 12-1 20-7 24-14 8-4 32-4 40 0 4 7 12 13 24 14 4 9 11 13 24 13 0 8 4 13 13 13', '$linen', 4)
  + box(124, 40, 82, 17, '$wood-dark', 2) + words('PETALUMA', 165, 54, 15, '$linen', 'letter-spacing="2"') + dot(165, 27, 8, '$linen') + line('M165 22v5l4 3', INK, 1.8)
  + shape('M74 82l10-16h162l10 16z', '$tile') + line('M96 68l-6 13M114 68l-4 13M132 68l-3 13M150 68l-1 13M180 68l1 13M198 68l3 13M216 68l4 13M234 68l6 13', '#863c22', 2)
  + box(80, 82, 170, 58, '$stucco') + row(5, 87, 32.5, (x, i) => arch(x, 140, 26, 48, i === 2 ? '$wood-dark' : '#6d5230') + (i === 2 ? box(x + 5, 108, 16, 14, '$lamplight', 1) : box(x + 6, 108, 14, 18, '$lamplight', 1)))
  + [20, 48, 262, 290].map((x) => arch(x, 122, 20, 36, '$linen') + arch(x + 2.5, 120, 15, 31, '$lamplight') + line(`M${x + 10} 90v30M${x + 3} 106h14`, '$go', 2)).join('')
  + box(8, 134, 72, 6, '$stucco-dark') + box(250, 134, 72, 6, '$stucco-dark');
// A low storefront with big blue letters.
const quickly = box(4, 14, 202, 102, '#a79d8f') + box(0, 8, 210, 40, '#8f8577', 1) + box(0, 6, 210, 5, '$linen') + box(150, 8, 60, 40, '$red')
  + words('Quickly', 66, 40, 33, '#ffffff', 'font-style="italic" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"') + words('Quickly', 66, 40, 33, '#4a55b8', 'font-style="italic"')
  + shape('M120 16h20l-3 27h-14z', '#ffffff') + shape('M122 24h16l-2 17h-12z', '#d9a06c') + line('M131 24l5-15', '$orange', 3) + dot(127, 38, 1.8, INK) + dot(131, 37, 1.8, INK) + dot(134, 38.5, 1.8, INK)
  + words('BOBA', 180, 34, 19, '$linen', 'letter-spacing="1"')
  + box(8, 54, 194, 62, '$glass') + box(12, 58, 40, 54, '$lamplight') + box(56, 58, 34, 54, '$lamplight') + box(122, 58, 36, 54, '$lamplight') + box(162, 58, 36, 54, '$lamplight')
  + box(94, 57, 24, 59, '$steel') + box(97, 61, 18, 48, '$glass') + line('M111 84v10', '$steel', 2)
  + box(14, 94, 36, 18, '$wood') + dot(24, 90, 5, '$orange') + dot(36, 90, 5, '$leaf') + box(126, 90, 28, 3, '$wood') + line('M140 92v20', '$wood', 3) + box(62, 64, 22, 14, '$crimson', 2) + words('OPEN', 73, 74.5, 10, '$lamplight')
  + shape('M164 116l3-16h12l3 16z', '$tile') + shape('M173 102c-12-6-12-18-8-24 6 6 8 14 8 24 0-10 2-18 8-24 4 6 4 18-8 24z', '$leaf');
// The Phoenix: pale walls, slate pilasters and a dark scalloped crown.
const flame = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${shape('M50 8c6 10 4 16 0 22-4-6-6-12 0-22zM50 32c8 6 10 14 8 22 12-6 20-20 22-36 8 22 2 46-16 58l10 14-16-8-8 12-8-12-16 8 10-14C18 64 12 40 20 18c2 16 10 30 22 36-2-8 0-16 8-22z', INK)}</g>`;
const phoenix = box(6, -28, 40, 96, '#cdd0df', 1) + flame(8.5, -26, 0.35) + box(4, 34, 232, 126, '#d8dae6')
  + box(4, 26, 232, 18, '$glass') + row(12, 4, 19.33, (x) => arch(x, 0, 19.4, 16, '#8b3040').replace('/>', ' transform="matrix(1 0 0 -1 0 42)"/>') + arch(x + 4, 0, 11.4, 11, '$glass').replace('/>', ' transform="matrix(1 0 0 -1 0 42)"/>')) + box(2, 22, 236, 6, '$slate', 1)
  + [4, 58, 172, 225].map((x) => box(x, 56, 11, 104, '$slate')).join('')
  + box(78, 66, 84, 36, '$slate', 1) + box(81, 69, 78, 30, INK) + words('PHOENIX THEATER', 120, 79, 9.500, '$linen', 'letter-spacing=".6"') + words('TONIGHT', 120, 88, 8, '$linen') + words('ALL AGES', 120, 97, 8, '$accent')
  + shape('M62 108h116v9H62z', '$slate') + line('M64 117h112', '#8b3040', 3) + row(12, 68, 9.500, (x) => dot(x, 112.5, 1.8, '$lamplight'))
  + box(80, 120, 80, 40, '$slate') + row(4, 84, 18.500, (x) => box(x, 123, 16, 37, '$lamplight', 1) + line(`M${x + 12} 138v7`, '$slate', 2))
  + [[22, '$crimson'], [40, '$blue'], [188, '$gold'], [206, '$purple']].map(([x, c]) => box(x, 116, 15, 22, '$linen') + box(x + 2, 118, 11, 13, c) + line(`M${x + 3} 134h9`, INK, 1.2)).join('');
// A striped awning: x, y, how many stripes, how wide each is, and its two colors.
const awning = (x, y, n, w, a, b) => row(n, x, w, (at, i) => shape(`M${at} ${y}h${w}v16a${w / 2} 7 0 0 1 ${-w} 0z`, i % 2 ? b : a));
const pane = (x, y, w, h) => box(x - 3, y - 3, w + 6, h + 6, '$linen', 1) + box(x, y, w, h, '$lamplight');
const doorway = (x, y, w, h, color) => box(x, y, w, h, color, 1) + box(x + 4, y + 5, w - 8, h * 0.5, '$lamplight', 1) + dot(x + w - 5, y + h * 0.7, 2, '$gold');
const cone = (x, y, k, ...scoops) => `<g transform="translate(${x} ${y}) scale(${k})">${shape('M-16 0h32L0 46z', '$wood-light') + line('M-10 4l14 30M10 4L-4 34M-14 6h28', '$wood-mid', 2) + scoops.map((c, i) => dot(0, -8 - i * 19, 17, c)).join('')}</g>`;
// Lala's: pink over white tile, with a cone on the roof.
const scoops = cone(32, 8, 0.6, '$pink', '$linen') + box(6, 42, 198, 108, '$linen', 2) + box(2, 36, 206, 10, '$pink', 2) + box(62, 14, 142, 34, '$crimson', 5) + words('LALA’S', 133, 32, 19, '$linen', 'letter-spacing="2"') + words('CREAMERY', 133, 44, 10, '$linen', 'letter-spacing="2"')
  + pane(16, 78, 66, 48) + pane(128, 78, 66, 48) + awning(6, 54, 11, 18, '$pink', '#ffffff') + doorway(90, 80, 30, 70, '$crimson') + box(6, 132, 80, 18, '$pink') + box(124, 132, 80, 18, '$pink')
  + ['$pink', '$gold', '$leaf', '$wood'].map((c, i) => dot(26 + i * 15, 118, 7, c)).join('') + box(18, 119, 62, 7, '$steel') + cone(148, 104, 0.4, '$gold') + cone(172, 104, 0.4, '$leaf', '$pink');
// The cinemas: a glass front under a big lit marquee.
const cinema = box(6, 40, 258, 126, '$tile', 1) + box(0, 34, 270, 10, '$linen', 1) + box(110, 0, 50, 100, '$blue', 4) + [12, 30, 48].map((y, i) => dot(135, y, [6, 8, 6][i], '$gold')).join('')
  + box(20, 62, 230, 38, '$linen', 3) + box(26, 68, 218, 26, INK, 2) + words('BOULEVARD CINEMAS', 135, 88, 19, '$lamplight', 'letter-spacing="1.5"') + row(19, 27, 12, (x) => dot(x, 65, 2.4, '$gold') + dot(x, 97, 2.4, '$gold'))
  + [14, 48, 196, 230].map((x, i) => box(x, 108, 26, 40, INK, 1) + box(x + 2.5, 110.5, 21, 35, ['$purple', '$go', '$red', '$blue-mid'][i]) + (i % 2 ? shape(`M${x + 5} 140l8-18 8 18z`, '$lamplight') : dot(x + 13, 126, 7, '$lamplight'))).join('')
  + box(82, 106, 106, 60, '$glass') + row(4, 86, 25, (x) => box(x, 110, 22, 56, '$lamplight', 1) + line(`M${x + 18} 136v9`, INK, 2)) + box(6, 156, 74, 10, '$slate') + box(190, 156, 74, 10, '$slate');
// Cravin's: jars in the window and candy canes at the door.
const candyshop = box(6, 30, 198, 120, '#f6dda3', 2) + shape('M6 32c0-16 40-4 50-16s88-12 98 0 50 0 50 16z', '$purple') + words('CRAVIN’S CANDY', 105, 29, 17, '$linen', 'letter-spacing="1"') + awning(6, 40, 11, 18, '$red', '#ffffff')
  + pane(16, 70, 64, 58) + pane(130, 70, 64, 58) + doorway(90, 74, 30, 76, '$purple') + box(6, 134, 198, 4, '$gold')
  + [['$red', 20], ['$leaf', 41], ['$orange', 62], ['$pink', 134], ['$blue-mid', 155], ['$gold', 176]].map(([c, x]) => box(x, 92, 15, 32, '$pane', 4) + box(x + 1.5, 100, 12, 22, c, 3) + box(x + 2, 88, 11, 5, '$wood')).join('') + box(16, 124, 64, 4, '$wood') + box(130, 124, 64, 4, '$wood')
  + line('M86 148V104c0-12-12-12-12-2M124 148V104c0-12 12-12 12-2', '#ffffff', 6) + line('M86 148V104c0-12-12-12-12-2M124 148V104c0-12 12-12 12-2', '$red', 6).replace('/>', ' stroke-dasharray="5 9"/>');
// Rivertown Feed: a plank barn front with sacks and hay on the porch.
const feed = box(8, 58, 194, 102, '$crimson', 1) + shape('M2 62L36 28h138l34 34z', '$slate') + shape('M62 60V26l43-22 43 22v34z', '$crimson') + line('M58 30L105 5l47 25', '$linen', 5) + row(12, 24, 15, (x) => line(`M${x} 64v94`, INK, 1).replace('/>', ' opacity=".2"/>'))
  + box(64, 34, 82, 30, '$linen', 2) + words('RIVERTOWN', 105, 47, 13, '$go', 'letter-spacing="1"') + words('FEED', 105, 60, 13, '$go', 'letter-spacing="4"') + box(84, 84, 42, 76, '$linen', 1) + box(88, 88, 34, 72, '$wood') + line('M88 88l34 72M122 88l-34 72', '$linen', 4) + pane(24, 82, 42, 30) + pane(144, 82, 42, 30)
  + [[16, 138], [36, 138], [26, 122]].map(([x, y]) => box(x, y, 24, 22, '$plaster', 6) + dot(x + 12, y + 11, 5, '$go')).join('') + box(138, 136, 54, 24, '$hay', 2) + line('M150 136v24M180 136v24', '$hay-dark', 3) + line('M142 144h46M142 152h46', '$hay-dark', 1.2);
// Heebee Jeebee: crooked, bright and a bit much.
const jokes = shape('M6 34L204 24v126H6z', '$gold') + shape('M0 38L210 26v-12L0 24z', '$purple') + `<g transform="rotate(-3 105 40)">${box(24, 36, 162, 28, '$purple', 8) + words('HEEBEE JEEBEE', 105, 57, 20, '$lamplight', 'letter-spacing="1"')}</g>`
  + pane(16, 80, 62, 46) + pane(132, 80, 62, 46) + doorway(90, 80, 30, 70, '$go') + row(11, 6, 18, (x, i) => shape(`M${x} 66h18l-9 15z`, ['$red', '$blue-mid', '$leaf', '$pink'][i % 4])) + box(6, 134, 198, 16, '$orange')
  + dot(35, 106, 9, '#ffffff') + dot(58, 106, 9, '#ffffff') + dot(37, 108, 4.5, INK) + dot(56, 104, 4.5, INK) + line('M34 120c8 5 18 5 26 0', INK, 3)
  + line('M163 80v16', INK, 1.5) + dot(163, 104, 8, INK) + line('M155 100l-10-6M155 106l-11 2M156 110l-8 9M171 100l10-6M171 106l11 2M170 110l8 9', INK, 2);
// Goblin Bros: dark green over brick, a big die over the door and games in the window.
const d20 = (color, n) => shape('M50 3L91 27v46L50 97 9 73V27z', color) + shape('M50 3L91 27 76 66z', '#ffffff').replace('/>', ' opacity=".14"/>') + shape('M9 73l67-7 15 7-41 24z', INK).replace('/>', ' opacity=".25"/>')
  + shape('M50 20L78 67H22z', '#ffffff').replace('/>', ' opacity=".16"/>') + line('M50 3v17M50 20L9 27M50 20l41 7M50 20L22 67M50 20l28 47M22 67h56M22 67L9 27M22 67L9 73M22 67l28 30M78 67L91 27M78 67l13 6M78 67L50 97', '#ffffff', 1.8).replace('/>', ' opacity=".55"/>') + words(n, 50, 60, 25, '#ffffff');
const goblins = box(6, 26, 148, 132, '$brick', 1) + box(0, 18, 160, 10, '$linen', 1) + [22, 104].map((x) => pane(x, 40, 34, 26) + line(`M${x + 17} 40v26`, '$slate', 2)).join('') + `<g transform="translate(62 32) scale(.36)">${d20('$purple', 20)}</g>`
  + box(4, 74, 152, 22, '$pine', 2) + words('GOBLIN BROS', 80, 91, 18, '$lamplight', 'letter-spacing="1"') + box(6, 96, 148, 62, '$go') + pane(16, 104, 44, 40) + pane(100, 104, 44, 40) + doorway(67, 102, 26, 56, '$wood-dark')
  + [['$red', 18, 12], ['$blue', 31, 15], ['$gold', 47, 11]].map(([c, x, w]) => box(x, 126, w, 18, c, 1) + box(x + 2, 130, w - 4, 4, '$linen')).join('') + `<g transform="translate(102 121) scale(.23)">${d20('$crimson', 7)}</g><g transform="translate(120 121) scale(.23)">${d20('$blue', 12)}</g><g transform="translate(112 107) scale(.2)">${d20('$leaf', 3)}</g>`;
// Poppy's: pale and sunny, with a poppy on the sign and toys in the window.
const poppys = box(6, 26, 148, 132, '#f6dda3', 1) + box(0, 18, 160, 10, '#ffffff', 1) + [22, 104].map((x) => pane(x, 38, 34, 24) + line(`M${x + 17} 38v24`, '$orange', 2)).join('') + dot(80, 48, 17, '#ffffff') + `<g transform="translate(66 38) scale(.28)">${shape('M14 26c12-14 28-14 36-6 8-8 24-8 36 6-2 22-18 36-36 36S16 48 14 26z', '#ef8420') + dot(50, 46, 8, '#c75a12')}</g>`
  + box(4, 70, 152, 24, '$blue-mid', 3) + words('POPPY’S', 80, 89, 20, '#ffffff', 'letter-spacing="3"') + awning(8, 94, 8, 18, '$orange', '#ffffff') + pane(16, 120, 42, 26) + pane(102, 120, 42, 26) + doorway(67, 114, 26, 44, '$red')
  + [['$red', 18, 134], ['$blue-mid', 31, 134], ['$gold', 24, 122]].map(([c, x, y]) => box(x, y, 12, 12, c, 1)).join('') + dot(50, 139, 7, '$leaf') + line('M44 139h12', '#ffffff', 2) + dot(113, 128, 5, '#a4703f') + dot(127, 128, 5, '#a4703f') + dot(120, 136, 10, '#a4703f') + dot(117, 134, 1.6, INK) + dot(123, 134, 1.6, INK) + box(6, 150, 58, 8, '$blue-mid') + box(96, 150, 58, 8, '$blue-mid');
// A small bird facing right: back, belly, head, and anything more.
const bird = (back, belly, head, extra = '') => line('M44 78v14M56 78v14M38 93h10M50 93h10', '$wood-dark', 3.5) + shape('M32 58L4 66l4 10 32-4z', back) + oval(50, 62, 27, 19, back) + shape('M34 72c12 14 36 10 42-14-14 2-30 6-42 14z', belly) + dot(68, 40, 16, head) + shape('M82 36l15 6-15 5z', '$wood-dark') + dot(72, 37, 3, INK) + extra;
// Two cars, nose at each end.
const car = (x, flip) => `<g transform="translate(${x} 0)${flip ? ' translate(318 0) scale(-1 1)' : ''}">${shape('M4 70c0-24 10-46 34-54h278v58H8z', '$steel') + shape('M22 28c4-6 9-10 16-12h278v12z', '$train') + shape('M4 70c0-10 2-18 5-26 10 6 18 16 20 30H8z', '$train') + shape('M12 40c4-7 9-12 15-15l12 1v20H26z', '$glass')
  + box(52, 32, 262, 19, '$glass', 3) + row(8, 58, 32, (w) => box(w, 35, 22, 13, '$lamplight', 2)) + [120, 236].map((w) => box(w, 30, 20, 42, '$train', 2) + box(w + 3, 34, 14, 16, '$glass', 1)).join('') + line('M32 62h282', '$train', 4) + dot(12, 62, 3, '$lamplight') + box(12, 74, 302, 5, INK, 2) + [44, 66, 250, 272].map((w) => dot(w, 79, 7, INK) + dot(w, 79, 3, '$steel')).join('')}</g>`;
const train = car(0, false) + car(322, true) + box(314, 30, 12, 44, INK) + words('SMART', 176, 71, 10, '$train', 'letter-spacing="1"') + words('SMART', 466, 71, 10, '$train', 'letter-spacing="1"');
const lamp = line('M30 148V36', '$glass', 5) + box(22, 142, 16, 8, '$glass', 2) + line('M16 36h28', '$glass', 4) + dot(16, 26, 8, '$linen') + dot(44, 26, 8, '$linen') + dot(30, 16, 9, '$linen');
const boats = [
  line('M70 8v92', '$wood-light', 4) + shape('M74 14v70h44C112 52 96 30 74 14z', '$linen') + shape('M66 26v58H30c4-24 18-44 36-58z', '#dcd3bd') + shape('M10 96h124c-6 18-16 26-28 26H34C22 122 14 112 10 96z', '$blue') + line('M12 98h120', '$linen', 4),
  box(48, 58, 54, 36, '$linen', 3) + box(54, 64, 18, 14, '$glass', 2) + box(78, 64, 18, 14, '$glass', 2) + box(44, 52, 62, 8, '$tile', 2) + line('M112 92V44', '$wood', 3) + shape('M6 88c12 6 26 6 40 6h90c-4 18-12 28-24 28H34C20 122 10 108 6 88z', '$go') + line('M20 104h112', '$linen', 3) + dot(40, 100, 6, '$red'),
];
const cup = (tea, top) => shape('M24 26h52l-7 68H31z', '#ffffff').replace('/>', ' opacity=".55"/>') + shape('M27 38h46l-5.500 54H32.500z', TEAS[tea][1])
  + (top === 'boba' ? [[38, 86], [48, 87], [58, 86], [43, 78], [54, 78], [63, 80], [36, 77]].map(([x, y]) => dot(x, y, 4.500, '#3a2320')).join('') : top === 'jelly' ? [[38, 84, 20], [50, 86, -15], [60, 82, 40], [46, 76, 60]].map(([x, y, d]) => `<rect x="${x - 6}" y="${y - 3}" width="12" height="6" rx="1" fill="#fbf3e4" transform="rotate(${d} ${x} ${y})"/>`).join('') : box(33.500, 74, 33, 17, '#f3cf6a', 5))
  + line('M56 32L66 2', '$orange', 7) + box(20, 22, 60, 9, '$linen', 4);

const P = { // item and furniture pictures; 100 x 100 unless a size comes first
  oyster: shape('M30 90C6 74 8 34 34 14c20-14 50-4 54 20 4 26-20 58-58 56z', '#8d8a86') + shape('M34 82C16 68 18 38 38 24c16-10 38-2 40 16 2 20-16 42-44 42z', '#e8e3dc') + oval(48, 48, 17, 13, '#c9c6d6') + line('M22 70c-4-16 2-36 14-48', '#6d6a68', 4),
  guitarpick: shape('M50 92C34 74 12 44 14 26c2-14 70-14 72 0 2 18-20 48-36 66z', '$crimson') + shape('M50 78C40 64 26 42 27 32c1-8 45-8 46 0 1 10-13 32-23 46z', '#d2606a') + `<g transform="translate(35 28) scale(.3)">${ART.star}</g>`,
  ticket: `<g transform="rotate(-12 50 50)">${box(6, 26, 88, 48, '#e8d3a0', 5) + dot(6, 50, 8, '$bank') + dot(94, 50, 8, '$bank') + line('M70 30v40', '#a8874d', 2.5) + words('PETALUMA', 40, 46, 12, '#7a3b22') + words('ONE WAY', 40, 62, 12, '#7a3b22') + words('14', 81, 56, 14, '#7a3b22')}</g>`,
  flyer: `<g transform="rotate(7 50 50)">${box(18, 6, 64, 88, '#f2e8cf', 2) + box(24, 12, 52, 44, '$purple') + dot(50, 34, 15, '$accent') + words('LIVE', 50, 40, 17, INK) + line('M28 66h44M28 75h44M34 84h32', INK, 4)}</g>`,
  riverglass: shape('M24 30L58 14l26 26-8 38-38 8-20-26z', '#5cc3a8') + shape('M34 34l22-9 8 10-24 14z', '#b5ecdd'),
  mustard: line('M50 96V40M50 70L32 52M50 62l18-18', '$leaf', 5) + shape('M50 92c-18 0-28-12-30-22 14 0 26 8 30 22z', '$leaf') + [[50, 18], [38, 28], [62, 26], [50, 34], [26, 44], [36, 52], [74, 36], [64, 46]].map(([x, y]) => dot(x, y, 8, '#efc92f') + dot(x, y, 3, '#b98d14')).join(''),
  camellia: bloom('#e0355c', '$gold', 7, 19, 15), daisy: bloom('#fff', '$gold', 9, 16, 17), sunflower: bloom('#ffb800', '$wood-dark', 12, 15, 20, 15), aster: bloom('#9a6fe0', '$gold', 12, 15, 17, 9),
poppy: line('M50 54v42', '$leaf', 5) + shape('M50 94C36 84 28 74 22 76c4 12 14 20 28 18zM50 94c14-10 22-20 28-18-4 12-14 20-28 18z', '$leaf') + shape('M14 26c12-14 28-14 36-6 8-8 24-8 36 6-2 22-18 36-36 36S16 48 14 26z', '#ef8420') + shape('M32 18c10-6 26-6 36 0 0 24-8 40-18 44-10-4-18-20-18-44z', '#f8a53a') + dot(50, 50, 6, '#c75a12'),
  pinecone: line('M50 6v14', '$wood-dark', 6) + oval(50, 56, 28, 38, '$wood') + line('M28 42l22 12 22-12M24 60l26 14 26-14M30 78l20 10 20-10M38 26l12 8 12-8', '$wood-mid', 5),
  goldfish: fish('#ff8a1f', '#ffb45c'), splittail: fish('#8fb0c9', '#5d7f9b', line('M22 40h50', '#4b6a85', 5)), mudsucker: fish('#a89567', '#7f6d42', dot(46, 42, 4, '#7f6d42') + dot(58, 52, 4, '#7f6d42') + dot(40, 60, 3, '#7f6d42') + line('M20 66l-4 10', '#7f6d42', 3)),
  koi: fish('#fbf4ea', '#f3d7c4', oval(48, 40, 13, 9, '$red') + oval(66, 55, 8, 8, '$red')), perch: fish('#e2c13c', '#e88a2a', line('M40 32v28M52 32v32M63 36v22', '#6e7a2c', 5)),
  catfish: fish('#66707f', '#4c5563', line('M14 58L2 70M18 62l-6 16M14 50L2 44', '#4c5563', 3)), flounder: shape('M96 34L78 50l18 16z', '#8a7448') + shape('M46 12c22 0 36 16 38 38-2 22-16 38-38 38S6 70 6 50s18-38 40-38z', '#c9a24e') + oval(46, 50, 33, 26, '#97804f') + [[52, 36], [64, 48], [54, 62], [36, 66]].map(([x, y]) => dot(x, y, 4, '#7a6539')).join('') + dot(24, 40, 6, '#fff') + dot(24, 56, 6, '#fff') + dot(23, 40, 3.5, INK) + dot(23, 56, 3.5, INK),
  batray: line('M50 72c4 10-6 16 2 26', '#4a4038', 4) + shape('M50 14c12 0 14 10 20 14 10 6 20 8 28 20-14 4-24 4-32 14-4 8-8 14-16 14s-12-6-16-14c-8-10-18-10-32-14 8-12 18-14 28-20 6-4 8-14 20-14z', '#6b5b4c') + oval(50, 46, 12, 22, '#7d6b59') + dot(41, 26, 3.5, '#fff') + dot(59, 26, 3.5, '#fff') + dot(41, 26, 2, INK) + dot(59, 26, 2, INK),
  stripedbass: fish('#aebcbd', '#7f9294', line('M30 40h44M28 47h48M28 54h48M32 61h40', '#46585c', 2.8)),
  steelhead: fish('#a9b8c0', '#7b8d96', line('M22 52h52', '#d98a93', 9) + [[34, 36], [46, 33], [58, 36], [68, 42], [40, 41], [54, 42]].map(([x, y]) => dot(x, y, 2.2, INK)).join('')),
  sturgeon: shape('M78 50l20-24c-2 14-6 20-8 28l6 14c-8-2-14-8-18-14z', '#5d676b') + shape('M4 58c12-10 28-20 48-20 16 0 28 6 34 14-8 10-22 16-38 16-18 0-34-4-44-10z', '#7d888c') + shape('M4 58c18 2 60 4 78-4-8 10-20 14-34 14-18 0-34-4-44-10z', '#d9dcd8') + row(6, 34, 8, (x) => shape(`M${x} ${40 - (x > 40 && x < 66 ? 3 : 0)}l4-7 4 7z`, '#4d575b')) + line('M16 62v8M21 63v8', '#5d676b', 2.5) + dot(20, 54, 3, INK),
  jelly: line('M30 52c-6 14 6 22 0 38M44 54c-4 14 6 22 2 40M58 54c4 14-6 22-2 40M71 52c6 14-6 22 0 38', '#b9c9f7', 5) + shape('M12 54C12 24 28 8 50 8s38 16 38 46c-8 6-14-2-20 2s-12-4-18 0-12-4-18 0-12 4-20-2z', '#d9e2ff') + [[36, 30], [50, 24], [64, 30]].map(([x, y]) => dot(x, y, 6, '#a7b9f2')).join(''),
  pillbug: shape('M8 70C8 36 28 24 50 24s42 12 42 46z', '#6f7787') + line('M26 34v36M42 26v44M58 26v44M74 34v36', '#4b5261', 4) + line('M20 72v10M36 72v10M52 72v10M68 72v10M84 72v10', '#4b5261', 4) + dot(16, 58, 3, '#fff'),
  whitebutterfly: wings('#fffdf4', '#eef0d8', '#5d6b82', dot(26, 32, 4, '#5d6b82') + dot(74, 32, 4, '#5d6b82')), monarch: wings('#f58220', '#ffa03c', INK, line('M50 50L16 26M50 50L84 26M50 50L26 74M50 50l24 24', INK, 4)),
  mourningcloak: wings('#6a2f3b', '#6a2f3b', INK, line('M12 24c-4 6-4 12-2 18M88 24c4 6 4 12 2 18M22 80c4 2 8 0 12-2M78 80c-4 2-8 0-12-2', '#f3dfa0', 6)), wintermoth: wings('#c2ad93', '#d8c8b2', '#7d6a54'),
  silkmoth: wings('#a4533a', '#b8674a', '#7d3626', line('M12 22c-2 8 0 14 4 20M88 22c2 8 0 14-4 20M24 80c6 0 14-6 18-14M76 80c-6 0-14-6-18-14', '#ecd9b8', 4) + oval(27, 32, 6, 3.5, '#fff') + oval(73, 32, 6, 3.5, '#fff')),
  ladybug: ART.ladybug, snail: ART.snail, apple: ART.apple, pear: ART.pear, strawberry: ART.strawberry, mushroom: ART.mushroom,
  honeybee: flier('$gold', line('M36 52h28M34 64h32M40 76h20', INK, 6), '#dcefff'), glowworm: line('M20 72c14-22 26 10 40-14 8-12 18-12 24-6', '#d77f86', 19) + line('M28 64l3 12M40 62l2 12M52 60l5 12M62 48l9 10M74 44l4 12', '#ffe08a', 4) + dot(84, 50, 10, '#a34f57') + dot(87, 47, 2.5, INK),
  dragonfly: oval(24, 34, 24, 7, '#bfe8f2') + oval(76, 34, 24, 7, '#bfe8f2') + oval(26, 50, 22, 6, '#a4dbe8') + oval(74, 50, 22, 6, '#a4dbe8') + line('M50 30v62', '#2a9d8f', 8) + dot(50, 22, 12, '#1f7a70') + dot(44, 19, 4, '#fff') + dot(56, 19, 4, '#fff'),
  cricket: oval(52, 58, 32, 13, '#6d8c3a') + dot(20, 52, 12, '#59752c') + line('M60 56l14-26 14 50M36 68l-6 16M48 70l-2 16', '#59752c', 5) + line('M16 42L4 22M22 40l-2-22', '#59752c', 2.5) + dot(16, 50, 3, INK),
  stagbeetle: line('M42 26C22 18 24 2 36 4M58 26C78 18 76 2 64 4', '#5a2d1c', 6) + line('M28 52L10 44M26 66H8M30 80L14 92M72 52l18-8M74 66h18M70 80l16 12', INK, 4) + dot(50, 32, 14, '#5a2d1c') + oval(50, 66, 25, 29, '#7a3b22') + line('M50 40v54', '#5a2d1c', 4),
  bananaslug: shape('M6 78c0-6 12-8 20-18 10-14 24-20 38-14 10 4 12 12 18 10 2-12 12-14 14-4 2 14-6 26-18 26z', '#e2bd3a') + shape('M34 58c8-10 22-12 32-4-4 10-26 14-32 4z', '#c99f28') + line('M84 48l-4-18M90 48l4-18', '#e2bd3a', 4) + dot(80, 28, 3.5, INK) + dot(94, 28, 3.5, INK) + dot(40, 70, 3, '#8a6b16') + dot(56, 68, 3, '#8a6b16') + line('M4 80h76', '#b8922a', 4),
  coin: dot(50, 50, 42, '$gold-dark') + dot(50, 50, 34, '$gold') + `<g transform="translate(24 24) scale(.52)">${shape('M50 10l12 27 30 3-22 20 6 30-26-15-26 15 6-30L8 40l30-3z', '$gold-dark')}</g>`,
  bag: line('M32 34C32 4 68 4 68 34', '$wood', 7) + shape('M14 32h72l6 52c0 6-4 10-10 10H18c-6 0-10-4-10-10z', '$wood-mid') + box(34, 48, 32, 20, '$wood', 6),
  book: box(12, 10, 76, 82, '$blue', 8) + box(22, 10, 66, 74, '$linen', 4) + box(18, 10, 62, 74, '$blue-mid', 6) + `<g transform="translate(28 26) scale(.42)">${wings('$gold', '$gold', '#fff')}</g>`,
  table: oval(50, 42, 46, 20, '$wood-mid') + oval(50, 37, 46, 20, '$wood-light') + box(44, 56, 12, 32, '$wood', 3) + oval(50, 90, 24, 7, '$wood'),
  painting: box(6, 12, 88, 70, '$wood', 5) + box(14, 20, 72, 54, '$pane') + box(14, 50, 72, 24, '$blue-mid') + `<g transform="translate(34 24) scale(.36)">${ART.boat}</g>`,
  clock: dot(50, 48, 40, '$red') + dot(50, 48, 32, '$linen') + line('M50 48V26M50 48l14 8', INK, 5),
  window: box(8, 6, 84, 80, '#fff', 8) + box(16, 14, 68, 64, '#9bd3ee') + dot(66, 32, 10, '#ffe27a') + line('M50 14v64M16 46h68', '#fff', 6) + box(4, 82, 92, 10, '#fff', 4),
  deck: ART.skateboard,
  neon: box(8, 6, 84, 88, INK, 8) + line('M32 34h36l-5 46H37zM28 34h44M54 34l6-20', '#ff8fb8', 4) + dot(44, 72, 3, '#7fe8ff') + dot(52, 74, 3, '#7fe8ff') + dot(58, 70, 3, '#7fe8ff') + line('M16 14v14M84 14v14', '#7fe8ff', 3),
  poster: box(14, 2, 72, 96, '$wood-dark', 2) + box(18, 6, 64, 88, '$dusk-low') + dot(50, 38, 15, '$lamplight') + shape('M18 60c14-14 26-6 34-10s20-10 30 0v18H18z', '$ridge-2') + `<g transform="translate(19 54) scale(.19)">${train}</g>` + box(18, 74, 64, 20, '$linen') + words('PETALUMA', 50, 89, 14, INK),
  popcorn: [[30, 34], [44, 26], [58, 27], [70, 35], [38, 40], [52, 38], [64, 42]].map(([x, y]) => dot(x, y, 11, '#fff3c4')).join('') + shape('M22 42h56l-8 52H30z', '#ffffff') + shape('M22 42h11l5 52h-8zM44 42h12l-2 52h-8zM67 42h11l-8 52h-8z', '$red'),
  soda: line('M56 30L64 4', '$red', 6) + shape('M26 30h48l-6 64H32z', '$blue-mid') + box(22, 24, 56, 9, '$linen', 4) + dot(50, 60, 13, '$linen') + shape('M44 54h12v12H44z', '$blue'),
  pretzel: line('M30 84C70 66 88 40 72 24 58 12 48 30 50 44 52 30 42 12 28 24 12 40 30 66 70 84', '$wood-mid', 13) + [[27, 34], [73, 34], [50, 62], [36, 74], [64, 74]].map(([x, y]) => dot(x, y, 3, '#ffffff')).join(''),
  hotdog: `<g transform="rotate(-20 50 50)">${box(6, 34, 88, 36, '$wood-light', 18) + box(1, 40, 98, 18, '$tile', 9) + line('M14 49c8-9 14 9 22 0s14 9 22 0 14 9 24 0', '$gold', 5)}</g>`,
  nachos: shape('M20 52L36 12l18 40zM44 52L62 8l20 44zM30 56l22-32 18 32z', '$gold') + shape('M36 34c10-6 26-6 32 0l-4 14H38z', '$orange') + shape('M8 50h84l-12 40H20z', '$red') + box(20, 62, 60, 10, '$linen'),
  slush: line('M58 26L68 2', '$gold', 6) + shape('M24 40c0-30 52-30 52 0z', '$pink') + shape('M26 40h48l-7 54H33z', '$pane') + shape('M27 44h46l-3 24H30z', '$pink') + shape('M30 68h40l-3 24H33z', '$blue-light'),
  gumdrop: shape('M16 84c0-46 14-66 34-66s34 20 34 66c0 6-68 6-68 0z', '$leaf') + [[36, 44], [56, 36], [64, 58], [42, 66], [28, 72], [54, 78], [72, 76]].map(([x, y]) => dot(x, y, 2.5, '#ffffff')).join(''),
  licorice: line('M22 90C6 60 44 60 40 40S62 8 80 14', INK, 14) + line('M22 90C6 60 44 60 40 40S62 8 80 14', '$crimson', 5),
  taffy: shape('M28 38L4 24v52l24-14zM72 38l24-14v52L72 62z', '$linen') + box(24, 30, 52, 40, '$pink', 12) + line('M38 32l-6 36M54 32l-6 36M70 32l-6 36', '#ffffff', 5),
  lollipop: line('M50 50v46', '#ffffff', 6) + dot(50, 36, 30, '$orange') + line('M50 36c4-4 10 2 6 8s-18 4-18-8 14-20 24-14 12 22 4 32', '#ffffff', 5),
  fudge: shape('M10 40l40-18 40 18-40 18z', '$wood-mid') + shape('M10 40l40 18v30L10 70z', '$wood-dark') + shape('M90 40L50 58v30l40-18z', '$wood') + dot(40, 38, 4, '$wood-light') + dot(58, 42, 4, '$wood-light') + dot(52, 31, 3, '$wood-light'),
  candybag: shape('M20 22h60l8 66c0 6-76 6-76 0z', '#f3c3d3') + shape('M20 22h14l-6 70H12zM50 22h14l4 70H52z', '$pink') + line('M18 22l8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8', '$pink', 4),
  seed: shape('M20 20c10 6 50 6 60 0 8 24 10 50 6 72H14c-4-22-2-48 6-72z', '$plaster') + line('M22 24c14 6 42 6 56 0', '$wood', 5) + dot(50, 58, 20, '$go') + `<g transform="translate(33 40) scale(.34)">${shape('M50 90C20 70 24 30 50 10c26 20 30 60 0 80z', '$gold')}</g>`,
  cushion: shape('M50 36c30 0 42 14 42 30S72 92 50 92 8 82 8 66s12-30 42-30z', '$pink') + shape('M42 40l-8-30h32l-8 30z', '$crimson') + oval(38, 58, 12, 5, '#f3c3d3'),
  spider: line('M36 46L12 28M34 56H6M36 64L12 82M42 70L32 94M64 46l24-18M66 56h28M64 64l24 18M58 70l10 24', INK, 5) + dot(50, 58, 21, '$purple') + dot(50, 34, 12, '$purple') + dot(45, 32, 4, '#ffffff') + dot(55, 32, 4, '#ffffff') + dot(45, 33, 2, INK) + dot(55, 33, 2, INK),
  teeth: shape('M10 50C10 16 90 16 90 50z', '$red') + shape('M10 54c0 30 80 30 80 0z', '$red') + row(5, 20, 12.4, (x) => box(x, 38, 11, 13, '#ffffff', 2) + box(x, 54, 11, 13, '#ffffff', 2)) + oval(32, 88, 13, 7, '$gold') + oval(68, 88, 13, 7, '$gold') + line('M90 50h8M98 42v16', '$steel', 5),
  glasses: line('M14 26c6-8 18-8 24-2M62 24c6-6 18-6 24 2', INK, 8) + dot(28, 44, 17, INK) + dot(72, 44, 17, INK) + dot(28, 44, 11, '$pane') + dot(72, 44, 11, '$pane') + line('M44 42h12', INK, 5) + shape('M50 40c16 12 18 28 0 30-18-2-16-18 0-30z', '#eeb28d') + shape('M50 72c-10-6-26 0-30 14 14-6 22 0 30-4 8 4 16-2 30 4-4-14-20-20-30-14z', INK),
  finch: bird('$wood', '$plaster', '$red', shape('M56 52c8 10 18 6 22 0l-2 12-16 2z', '$red') + line('M34 60h20M32 66h18', '$wood-dark', 3)),
  dove: bird('#b6a08a', '#d8c2ad', '#c9b19c', dot(66, 48, 2.5, INK) + dot(38, 58, 3, INK) + dot(46, 64, 3, INK) + dot(34, 66, 2.5, INK)),
  junco: bird('#8a6248', '#ffffff', '#33363d', shape('M56 50c4 12 18 12 24 0l-4-8H58z', '#33363d')),
  goldfinch: bird('#6f7b3a', '$gold', '#2b2b2e', shape('M58 52c6 6 16 4 20-2l-4-4H60z', '$gold') + line('M34 58h16M36 64h12', '#ffffff', 3.5)),
  scrubjay: bird('$blue-mid', '$linen', '$blue-mid', shape('M60 50c6 6 14 4 18-2v-2H62z', '#ffffff') + line('M60 30c6-3 12-2 16 1', '#ffffff', 2.5) + oval(44, 54, 12, 6, '#9a8f84')),
  quail: bird('#75808c', '#c9b48c', '#3a3330', line('M58 44c4 10 16 12 22 4M56 32c6-6 16-6 22-1', '#ffffff', 3) + line('M68 25c0-8 4-14 12-13', INK, 4) + dot(82, 14, 5, INK) + line('M40 72l4 4M50 72l4 4M60 68l3 4', '$wood-dark', 2.5)),
  chicken: `<g transform="rotate(16 50 50)">${shape('M44 30c-18 14-24 40-14 52 8 8 28 8 36 0 10-12 2-38-12-52z', '#f3cf6a') + line('M42 84l-4 14M56 84l4 14', '$orange', 5) + dot(49, 20, 13, '#f3cf6a') + shape('M40 10c0-10 6-8 8-3 2-8 8-6 8 1 6-3 8 3 3 8z', '$red') + shape('M60 20l14 4-14 5z', '$orange') + dot(53, 18, 3.5, INK) + line('M30 46L16 62M68 46l14 14', '#e0b64c', 7)}</g>`,
  chest: box(8, 44, 84, 46, '#a4673a', 6) + shape('M8 48C8 14 92 14 92 48z', '#8a5230') + line('M24 24v66M76 24v66M8 48h84', '$gold', 6) + box(42, 42, 16, 20, '$gold', 4) + dot(50, 52, 3.5, INK),
  // Who you meet at Goblin Bros.
  goblin: shape('M26 42L2 26l20 32zM74 42l24-16-20 32z', '$leaf') + shape('M24 92c0-18 10-26 26-26s26 8 26 26z', '$wood') + oval(50, 46, 29, 27, '$leaf') + dot(39, 42, 7, '$lamplight') + dot(61, 42, 7, '$lamplight') + dot(40, 43, 3, INK) + dot(60, 43, 3, INK) + shape('M50 44l6 13H44z', '$pine') + line('M36 62c8 6 20 6 28 0', INK, 3) + shape('M40 63l3-7 4 8z', '#ffffff'),
  slime: shape('M6 88c-2-34 14-70 44-70s46 36 44 70c-12 6-20-2-30 2s-18 4-28 0-20 4-30-2z', '#5fae5a') + shape('M22 58c2-16 10-26 20-30-6 10-10 18-12 32z', '#a5d99a') + dot(68, 70, 6, '#a5d99a') + dot(34, 76, 4, '#a5d99a') + oval(50, 60, 9, 6, INK) + words('♪', 84, 24, 26, INK),
  ghost: shape('M18 94V44C18 0 82 0 82 44v50l-12-10-10 10-10-10-10 10-10-10z', '#e6ecf5') + line('M31 38a9 9 0 1 0 .1 0M61 38a9 9 0 1 0 .1 0M40 46h12M70 44l12-4M22 44l-4-2', '$blue', 3) + dot(31, 47, 3, INK) + dot(61, 47, 3, INK) + line('M41 64h10', INK, 3) + box(56, 66, 34, 24, '$crimson', 2) + box(60, 70, 26, 4, '$gold'),
  skeleton: dot(50, 28, 22, '$linen') + box(38, 42, 24, 14, '$linen', 4) + dot(41, 28, 6, INK) + dot(59, 28, 6, INK) + shape('M50 34l4 7h-8z', INK) + line('M44 48v7M50 48v7M56 48v7', INK, 2) + line('M50 56v34M34 66h32M37 75h26M40 84h20M34 66L16 82', '$linen', 6) + line('M8 90l22-18', '$wood-mid', 4) + oval(82, 84, 16, 8, '$red') + shape('M66 84h32v12H66z', '$red') + oval(82, 84, 15, 6, '#ffffff'),
  riddledoor: shape('M16 96V46C16 0 84 0 84 46v50z', '$slate') + shape('M23 96V48c0-36 54-36 54 0v48z', '$wood') + line('M41 24v72M59 24v72', '$wood-dark', 2.5) + dot(39, 46, 7, '$linen') + dot(61, 46, 7, '$linen') + dot(41, 46, 3.5, INK) + dot(63, 46, 3.5, INK) + line('M32 35l12 2M68 35l-12 2', '$wood-dark', 4) + dot(50, 62, 5, '$gold') + '<circle cx="50" cy="72" r="9" fill="none" stroke="#f7b93b" stroke-width="4"/>',
  troll: shape('M10 96c0-30 14-42 40-42s40 12 40 42z', '#6d7f8f') + oval(50, 38, 30, 28, '#8ba0ae') + shape('M22 28C26 4 74 4 78 28 64 18 36 18 22 28z', '$pine') + dot(39, 34, 5, '#ffffff') + dot(61, 34, 5, '#ffffff') + dot(40, 35, 2.5, INK) + dot(60, 35, 2.5, INK) + oval(50, 44, 9, 7, '#6d7f8f') + line('M36 56h28', INK, 3) + shape('M40 56l3-8 4 8zM54 56l4-8 3 8z', '#ffffff') + box(56, 66, 28, 30, '$wood-mid', 2) + box(59, 71, 22, 22, '#ffffff') + line('M62 77h16M62 83h16M62 89h9', '$muted', 2),
  dragon: shape('M4 96c4-14 20-20 46-20s42 6 46 20z', '$gold') + shape('M34 52C22 20 8 22 2 34c10 0 12 8 12 14 8-4 14 2 16 10z', '#8f2430') + shape('M22 82c-4-26 8-38 24-40 2-20 16-30 30-26 10 2 18 10 22 18-2 8-10 10-22 10-6 18 8 22 6 38z', '$crimson') + shape('M58 18L52 4l14 9zM70 15l0-13 9 13z', '$gold') + dot(76, 26, 5, '$lamplight') + dot(77, 26, 2.2, INK) + dot(94, 33, 1.8, INK) + shape('M48 50c-8 8-10 20-8 32h26c0-12-10-18-6-32z', '#f0b877') + line('M43 64h15M42 73h21', '$wood-mid', 2) + dot(16, 88, 4, '$gold-dark') + dot(40, 90, 4, '$gold-dark') + dot(72, 88, 4, '$gold-dark'),
  wizard: shape('M16 96c4-34 18-44 34-44s30 10 34 44z', '$blue') + oval(50, 46, 19, 18, '#eebf97') + shape('M30 48c0 34 12 44 20 46 8-2 20-12 20-46-8 10-32 10-40 0z', '#f4f4f0') + shape('M20 36C36 28 44 14 54 0c4 14 12 28 26 36-18 6-42 6-60 0z', '$blue') + dot(48, 16, 3, '$gold') + line('M37 28a6 6 0 1 0 .1 0M59 28a6 6 0 1 0 .1 0M43 34h10', '$gold', 2.5) + line('M39 46h7M54 46h7', INK, 3) + line('M88 96V34', '$wood', 5) + dot(88, 28, 8, '$accent'),
  // Poppy's toys, facing right, with their keys.
  toyduck: line('M22 58H8M8 50v16', '$slate', 5) + oval(46, 66, 33, 24, '$gold') + dot(68, 36, 20, '$gold') + shape('M84 32l15 6-15 8z', '$orange') + dot(74, 32, 4, INK) + shape('M26 60c8 16 28 16 34 2z', '$gold-dark') + line('M36 88v8h12M56 88v8h12', '$orange', 6),
  toyrobot: line('M24 60H8M8 52v16', '$slate', 5) + box(24, 44, 52, 40, '$blue-mid', 5) + box(32, 14, 40, 28, '$linen', 5) + dot(47, 27, 5, INK) + dot(63, 27, 5, INK) + line('M52 14V4', '$red', 4) + dot(52, 4, 4, '$red') + box(34, 52, 32, 16, '$gold', 3) + line('M40 60h4M50 60h4M60 60h2', '$red', 5) + box(28, 84, 18, 14, INK, 3) + box(56, 84, 18, 14, INK, 3) + line('M78 54l12 8', '$blue-mid', 8),
  toycar: line('M12 62H3M3 54v16', '$slate', 5) + shape('M8 80V58c0-6 14-8 20-8l10-20c2-4 34-4 38 0l8 20c8 0 14 6 14 14v16z', '$red') + shape('M37 50l7-15h12v15zM61 35h11l6 15H61z', '$pane') + box(8, 66, 90, 5, '#ffffff') + dot(28, 84, 14, INK) + dot(76, 84, 14, INK) + dot(28, 84, 6, '$steel') + dot(76, 84, 6, '$steel') + dot(94, 60, 4, '$lamplight'),
  toyfrog: line('M18 60H4M4 52v16', '$slate', 5) + oval(48, 68, 34, 23, '$leaf') + dot(66, 48, 21, '$leaf') + dot(60, 28, 10, '$leaf') + dot(78, 28, 10, '$leaf') + dot(61, 27, 6, '#ffffff') + dot(79, 27, 6, '#ffffff') + dot(63, 27, 3, INK) + dot(81, 27, 3, INK) + line('M66 54c8 3 14 1 18-4', INK, 3) + line('M18 70l12 22H8M70 84l6 10h12', '$pine', 8),
  rockinghorse: line('M8 80c20 18 64 18 84 0', '$red', 8) + line('M32 60l-6 28M66 60l8 28', '$wood', 8) + shape('M20 42c18 4 28 4 40-4l8-24 8-6 2 10 16 14-6 10-14-4c-2 20-8 28-20 28H34c-10 0-14-10-14-24z', '$wood-light') + line('M22 44C8 42 8 58 10 66M66 14c-8 6-10 14-10 24', '$wood-dark', 7) + shape('M34 40h20l-3 14H37z', '$blue-mid') + dot(78, 22, 3, INK),
  kite: shape('M86 50C70 14 34 18 18 42L2 28v44l16-14c16 24 52 28 68-8z', '$orange') + shape('M60 26c10 12 10 36 0 48 14-2 22-12 26-24-4-12-12-22-26-24z', '$red') + dot(72, 44, 6, '#ffffff') + dot(73, 44, 3, INK) + line('M28 40c6 6 6 14 0 20M42 34c8 10 8 22 0 32', '$linen', 5) + line('M84 56c8 14-4 22 6 38', INK, 2),

};
const T = { // taller or wider pictures: [width, height, drawing]
  bigcone: [100, 180, shape('M16 84h68L50 176z', '$wood-light') + line('M26 88l36 58M74 88l-36 58M44 88l24 40M56 88l-24 40', '$wood-mid', 3) + dot(32, 66, 25, '$pink') + dot(68, 66, 25, '$leaf') + dot(50, 36, 26, '$linen') + dot(50, 8, 8, '$red') + box(14, 80, 72, 9, '$wood-mid', 4)],
  popper: [100, 170, box(12, 0, 76, 18, '$red', 6) + words('POP', 50, 14, 13, '$lamplight') + box(16, 18, 68, 76, '$pane') + [[28, 82], [42, 78], [56, 82], [70, 80], [36, 68], [52, 66], [66, 70], [46, 90], [62, 92], [28, 92], [76, 90]].map(([x, y]) => dot(x, y, 9, '#fff3c4')).join('') + box(38, 22, 24, 18, '$steel', 4) + box(10, 92, 80, 42, '$red', 4) + box(22, 100, 56, 24, '$gold', 3) + line('M18 134v18M82 134v18', INK, 6) + dot(26, 154, 13, INK) + dot(26, 154, 8, '$gold') + dot(74, 154, 13, INK) + dot(74, 154, 8, '$gold')],
  gumballs: [100, 160, box(32, 6, 36, 12, '$red', 5) + dot(50, 50, 38, '$pane') + [[30, 62, '$red'], [44, 68, '$gold'], [58, 66, '$leaf'], [70, 60, '$blue-mid'], [36, 48, '$orange'], [52, 52, '$pink'], [64, 46, '$red'], [48, 78, '$purple'], [62, 78, '$gold'], [34, 76, '$leaf']].map(([x, y, c]) => dot(x, y, 8.5, c)).join('') + shape('M26 82h48l8 44H18z', '$red') + dot(50, 102, 9, '$steel') + line('M50 96v12', INK, 3) + box(42, 116, 16, 9, INK, 2) + box(44, 126, 12, 22, '$steel') + box(24, 146, 52, 11, '$red', 4)],
  dragonmini: [100, 100, oval(50, 90, 40, 9, INK) + `<g transform="translate(8 0) scale(.84 .9)">${P.dragon}</g>`],
  bigrobot: [100, 160, `<g transform="translate(0 2) scale(1 1.56)">${P.toyrobot}</g>`],
  blocks: [100, 140, [[8, 96, '$red', 'A'], [52, 98, '$blue-mid', 'B'], [28, 54, '$gold', 'C'], [34, 12, '$go', 'D']].map(([x, y, c, l], i) => `<g transform="rotate(${[0, 0, -4, 7][i]} ${x + 20} ${y + 20})">${box(x, y, 42, 42, c, 4) + box(x + 5, y + 5, 32, 32, '$linen', 3) + words(l, x + 21, y + 31, 27, c)}</g>`).join('')],
  birdhouse: [100, 170, box(45, 86, 11, 78, '$wood') + oval(50, 164, 24, 6, '$wood-dark') + box(22, 40, 56, 52, '$blue-mid', 2) + shape('M10 46L50 6l40 40z', '$crimson') + dot(50, 60, 11, INK) + line('M50 78v8', '$wood-light', 5) + `<g transform="translate(58 58) scale(.34)">${P.goldfinch}</g>`],
  bed: [100, 230, box(4, 20, 92, 206, '$wood', 10) + box(10, 40, 80, 178, '$linen', 8) + box(20, 48, 60, 34, '#cfe4f7', 12) + shape('M10 100h80v110a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z', '$red') + box(10, 96, 80, 18, '#ff9a84') + dot(34, 150, 9, '$gold') + dot(66, 176, 9, '$gold')],
  chair: [100, 130, box(22, 6, 56, 74, '$wood-mid', 10) + box(32, 18, 36, 40, '#a86d33', 6) + box(16, 72, 68, 18, '$wood-light', 6) + line('M22 90v34M78 90v34', '$wood', 9)],
  lamp: [100, 180, line('M50 60v104', INK, 6) + oval(50, 168, 28, 9, INK) + shape('M30 8h40l20 58H10z', '#ffd98a')],
  bookcase: [100, 180, box(4, 4, 92, 172, '$wood', 6) + [14, 68, 122].map((y, r) => box(12, y, 76, 44, '#5d3a1c') + ['$red', '$gold', '#2f8fdc', '$go', '#f27bb0'].map((c, i) => box(15 + i * 13, y + 8 + ((i + r) % 3) * 4, 11, 36 - ((i + r) % 3) * 4, c, 2)).join('')).join('')],
  plant: [100, 140, shape('M50 92C20 84 4 50 12 26c26 8 38 34 38 66zM50 92c30-8 46-42 38-66-26 8-38 34-38 66z', '$leaf') + shape('M50 94C36 70 36 28 50 6c14 22 14 64 0 88z', '#6bbd5c') + shape('M22 90h56l-8 46H30z', '#e8875a')],
  cactus: [100, 120, line('M50 84V20M50 60H26V40M50 50h24V28', '$leaf', 18) + dot(50, 12, 8, '#f27bb0') + shape('M26 78h48l-7 38H33z', '$gold')],
  sofa: [200, 120, box(14, 10, 172, 76, '$blue-mid', 20) + box(24, 54, 152, 42, '$blue-light', 10) + box(2, 44, 34, 62, '$blue', 14) + box(164, 44, 34, 62, '$blue', 14) + line('M100 56v38', '$blue-mid', 4) + line('M30 104v12M170 104v12', INK, 8)],
  tank: [200, 140, box(10, 96, 180, 42, '$wood', 6) + box(6, 10, 188, 90, '#8ed0ea', 8) + box(6, 84, 188, 16, '#f0d79a', 4) + line('M150 86c-8-14 8-22 0-40M164 86c-6-10 6-18 0-28', '$go', 6) + `<g transform="translate(34 24) scale(.45)">${ART.fish}</g><g transform="translate(92 42) scale(.32)">${fish('#e0355c', '#f0577d')}</g>` + box(6, 6, 188, 9, INK, 4)],
  amp: [100, 110, box(8, 14, 84, 88, INK, 6) + box(14, 20, 72, 16, '$steel', 2) + [24, 36, 48, 60].map((x) => dot(x, 28, 4, '$ink')).join('') + dot(76, 28, 3, '$red') + box(14, 40, 72, 56, '$wood-mid', 2) + dot(50, 68, 24, '#8a5c33') + dot(50, 68, 9, INK) + line('M36 12c0-10 28-10 28 0', INK, 5)],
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
  else if (kind === 'redwood') out = [120, 162, redwood];
  else if (kind === 'house') out = [160, 170, house(...{ me: ['$plaster', '$crimson', '$linen'], juniper: ['#a79bbd', '#5b4a78', '$linen'], biscuit: ['#d1a574', '#8a4527', '$linen'], moss: ['#8fabb9', '$blue', '$linen'], zuzu: ['#8fa88f', '$go', '$linen'] }[a])];
  else if (kind === 'shop') out = [210, 170, antiques];
  else if (kind === 'depot') out = [330, 140, depot];
  else if (kind === 'quickly') out = [210, 118, quickly];
  else if (kind === 'phoenix') out = [240, 190, `<g transform="translate(0 30)">${phoenix}</g>`];
  else if (kind === 'scoops') out = [210, 170, `<g transform="translate(0 20)">${scoops}</g>`];
  else if (kind === 'cinema') out = [270, 166, cinema];
  else if (kind === 'candy') out = [210, 150, candyshop];
  else if (kind === 'feed') out = [210, 160, feed];
  else if (kind === 'jokes') out = [210, 150, jokes];
  else if (kind === 'goblins') out = [160, 158, goblins];
  else if (kind === 'poppys') out = [160, 158, poppys];
  else if (kind === 'd20') out = [100, 100, d20(DICE[a][1], b)];
  else if (kind === 'train') out = [640, 88, train];
  else if (kind === 'lamp-post') out = [60, 150, lamp];
  else if (kind === 'board') out = [100, 30, dot(24, 22, 7, '$linen') + dot(76, 22, 7, '$linen') + line('M5 7c4 5 8 6 14 6h62c6 0 10-1 14-6', '$red', 7)];
  else if (kind === 'boat') out = [140, 126, boats[a]];
  else if (kind === 'cup') out = [100, 100, cup(a, b)];
  else if (T[id]) out = T[id];
  else if (id === 'goblinking') out = [100, 120, `<g transform="translate(0 20)">${P.goblin}</g>` + shape('M28 46V20l11 11L50 15l11 16 11-11v26z', '$gold') + dot(50, 37, 4, '$red')];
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
let waits = [];
export function bitmap(id) {
  if (bitmaps.has(id)) return bitmaps.get(id);
  const [w, h] = picture(id);
  const canvas = document.createElement('canvas');
  canvas.width = w * 2.6;
  canvas.height = h * 2.6;
  bitmaps.set(id, canvas);
  const img = new Image();
  waits.push(new Promise((done) => {
    img.onload = () => { canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height); done(); };
    img.onerror = done;
  }));
  img.src = 'data:image/svg+xml,' + encodeURIComponent(markup(id));
  return canvas;
}
// A bitmap is empty until its picture has loaded. This waits for all those asked for so far.
export const bitmapsReady = () => Promise.all(waits);
// Lets go of them all. bitmap() makes them again when they are next needed, so don't keep one around.
export function freeBitmaps() {
  for (const canvas of bitmaps.values()) canvas.width = canvas.height = 0; // Safari frees it at once this way
  bitmaps.clear();
  waits = [];
}
