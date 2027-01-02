// The big pictures on the home page and behind Petaluma's title, 400 x 220 and cropped to fit.
import { ART } from './art.js';
import { picture } from './games/island-art.js';
import { paint } from './theme.js';

const line = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d, color, more = '') => `<path d="${d}" fill="${color}" ${more}/>`;
const all = (color) => `<path d="M-400-300h1200v900H-400z" fill="${color}"/>`;
const put = (body, x, y, scale, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})">${body}</g>`;
const item = (name, x, y, size, turn = 0) => put(put(ART[name], -50, -50, 1), x, y, size / 100, turn);
const stands = (id, x, foot, scale) => { const [w, h, body] = picture(id); return put(body, x - (w * scale) / 2, foot - h * scale, scale); };
const sky = (id, ...stops) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([at, c]) => `<stop offset="${at}" stop-color="${c}"/>`).join('')}</linearGradient></defs><path d="M-400 0h1200v220H-400z" fill="url(#${id})"/>`;
const box = (x, y, w, h, color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
const stars = [[30, 22], [74, 48], [118, 16], [160, 40], [214, 18], [262, 44], [308, 14], [352, 36], [386, 20], [12, 60]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.9 : 1.4}" fill="$linen"/>`).join('');

const card = (x, y, name) => `<g transform="translate(${x} ${y})"><rect width="66" height="66" rx="9" fill="${name ? '$paper-bright' : '$card-back'}"/>`
  + (name ? put(ART[name], 9, 9, 0.48) : shape('M14 46L28 20l8 14 6-7 11 19z', '$accent')) + '</g>';

const brick = (x, y, kind) => `<rect x="${x + 1}" y="${y + 1}" width="24" height="24" rx="4" fill="$piece-${kind}"/><path d="M${x + 1} ${y + 20}h24v1a4 4 0 0 1-4 4h-16a4 4 0 0 1-4-4z" fill="$ink" opacity=".25"/>`;

// A corner of a Sudoku board. The third number in each entry is 1 for a square the player filled in.
const DIGITS = [[0, 0, 5], [2, 0, 8, 1], [3, 0, 2], [6, 0, 9], [7, 0, 4, 1], [1, 1, 3], [4, 1, 7, 1], [5, 1, 1], [8, 1, 6], [0, 2, 9, 1], [2, 2, 1], [3, 2, 6], [6, 2, 3, 1], [7, 2, 5], [1, 3, 7], [4, 3, 9], [5, 3, 5, 1], [8, 3, 2], [2, 4, 6], [6, 4, 7]];
const sudokuCell = (c, r) => {
  const [, , d, mine] = DIGITS.find((n) => n[0] === c && n[1] === r) ?? [];
  const picked = c === 4 && r === 1;
  return `<rect x="${c * 50 + 1}" y="${r * 50 + 1}" width="48" height="48" fill="${picked ? '$accent' : c === 4 || r === 1 ? '$sudoku-near' : '$paper-bright'}"/>`
    + (d ? `<text x="${c * 50 + 25}" y="${r * 50 + 37}" font-size="34" text-anchor="middle" fill="${mine ? '$blue' : '$ink'}">${d}</text>` : '')
    + (c === 5 && r === 2 ? [[4, 0, 1], [8, 1, 2]].map(([n, x, y]) => `<text x="${c * 50 + 11 + x * 14}" y="${r * 50 + 15 + y * 14}" font-size="13" text-anchor="middle" fill="$ink">${n}</text>`).join('') : '');
};

// Part of an Eggsweeper board, with one egg drawn big enough to see. The numbers are counted from EGGS, so they are true.
const EGGS = ['3,1', '4,2', '5,1', '1,2', '5,4', '2,4', '7,0', '7,3'];
const FLAGS = ['5,1', '1,2'];
const yardCell = (c, r) => {
  const hay = EGGS.includes(`${c},${r}`) || c < 1 || c > 6 || r > 3 || ((c === 3 || c === 4) && (r === 1 || r === 2));
  const touching = EGGS.filter((e) => { const [x, y] = e.split(','); return Math.abs(x - c) < 2 && Math.abs(y - r) < 2; }).length;
  const x = c * 54 + 1, y = r * 54 + 1;
  if (hay) return box(x, y, 52, 52, '$hay') + box(x, y + 47, 52, 5, '$hay-dark') + item(FLAGS.includes(`${c},${r}`) ? 'flag' : 'straw', x + 26, y + 25, 44);
  return box(x, y, 52, 52, '$paper-bright') + (touching ? `<text x="${x + 26}" y="${y + 39}" font-size="38" text-anchor="middle" fill="${['$blue', '$go', '$danger', '$purple'][touching - 1]}">${touching}</text>` : '');
};

// Bloom's meadow: the hedgehog's garden, the seeds it has out, and the mole's corner.
const blossom = (x, y, color, r = 4) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + Math.cos(a / 57.3) * r).toFixed(1)}" cy="${(y + Math.sin(a / 57.3) * r).toFixed(1)}" r="${r * 0.8}" fill="${color}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="$linen"/>`;
const bed = (squares, who) => squares.map(([c, r]) => box(c * 20, r * 20, 20.5, 20.5, `$bloom-${who}-bed`) + blossom(c * 20 + 10 + ((c * 7 + r * 3) % 5) - 2, r * 20 + 10 + ((c * 3 + r * 5) % 5) - 2, `$bloom-${who}`)).join('');
const patch = (x, y, w, h) => Array.from({ length: w * h }, (_, i) => [x + (i % w), y + Math.floor(i / w)]);

const SCENES = {
  bloom: all('$bloom-grass') + Array.from({ length: 40 }, (_, i) => line(`M${(i * 73) % 410} ${(i * 47) % 225}l3-7l3 7l4-5`, '$bloom-tuft', 2)).join('')
    + bed([...patch(-4, 3, 9, 14), ...patch(5, 5, 2, 12), ...patch(7, 7, 2, 10)], 'hedgehog') + bed([...patch(16, -6, 10, 9), ...patch(18, 3, 8, 2)], 'mole')
    + [[9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [14, 7], [14, 6], [14, 5], [13, 5], [12, 5]].map(([c, r]) => `<circle cx="${c * 20 + 10}" cy="${r * 20 + 10}" r="8" fill="$bloom-hedgehog-bed"/><circle cx="${c * 20 + 10}" cy="${r * 20 + 10}" r="4" fill="$bloom-hedgehog"/>`).join('')
    + item('bulb', 232, 138, 34) + put(item('hedgehog', 0, 0, 104), 206, 82, 1).replace('scale(1)', 'scale(-1 1)') + item('mole', 342, 54, 74),
  eggsweeper: all('$ink') + `<g transform="translate(-16 -24)">${[...Array(8).keys()].flatMap((c) => [...Array(5).keys()].map((r) => yardCell(c, r))).join('')}</g>` + item('rotten', 200, 84, 150),
  sudoku: all('$ink') + `<g transform="translate(-24 -20)">${[...Array(10).keys()].flatMap((c) => [...Array(6).keys()].map((r) => sudokuCell(c, r))).join('')}${line('M150-50v400M300-50v400M450-50v400M-50 150h600', '$ink', 6)}</g>`,
  stack: all('$ink') + sky('stackdusk', [0, '$ridge-3'], [1, '$ridge-2'])
    + [...Array(16).keys()].flatMap((c) => [0, 1, 2].map((r) => brick(-8 + c * 26, 220 - (r + 1) * 26, ['jay', 'ell', 'bar', 'zed', 'block', 'tee', 'ess'][(((c + r) >> 1) * 3 + r * 2) % 7])).filter((_, r) => r < 2 || (c * 5) % 7 > 2)).join('')
    + [[0, 0], [1, 0], [2, 0], [1, 1]].map(([x, y]) => brick(174 + x * 26, 52 + y * 26, 'tee')).join('')
    + line('M187 14v26M213 6v34M239 18v22', '$paper-dim', 3),
  home: all('$ridge-3') + sky('dusk', [0, '$dusk-top'], [0.55, '$dusk-mid'], [0.95, '$dusk-low']) + stars
    + shape('M-400 150L-60 110 0 128l58-52 34 30 40-44 62 66 48-36 44 32 52-58 62 62 400 0v200H-400z', '$ridge-1')
    + shape('M-400 180L0 150l70-28 60 30 74-22 66 28 70-34 60 26 400 0v200H-400z', '$ridge-2')
    + shape('M-400 200L0 186c70-16 130 6 200 0s140-18 200-4l400 0v200H-400z', '$ridge-3'),
  draw: all('$draw-bg')
    + line('M-20 176C50 176 58 70 112 70s38 84 84 84 44-62 80-62', '$blue-light', 13)
    + line('M-20 202C70 202 82 112 122 112s40 70 84 70 48-40 78-66', '$pink', 13)
    + line('M-20 150C30 150 48 30 106 30s50 88 88 88 46-34 74-46', '$gold', 13)
    + put(ART.pencil, 262, 4, 1.02),
  match: all('$match-bg') + `<g transform="rotate(-7 200 110)">${[0, 1, 2, 3, 4, 5].flatMap((c) => [0, 1, 2, 3].map((r) => card(-24 + c * 76, -36 + r * 76, { '2,1': 'hen', '4,2': 'hen', '3,1': 'persimmon' }[`${c},${r}`]))).join('')}</g>`,
  catch: all('$ridge-3') + sky('evening', [0, '$catch-sky'], [0.85, '$catch-glow']) + '<circle cx="296" cy="128" r="30" fill="$catch-sun"/>'
    + shape('M-400 160L0 150c60-34 120-30 190-6s140 16 210-14l400 0v200H-400z', '$ridge-1') + shape('M-400 190L0 176c70 8 120-20 200-8s130 24 200 6l400 0v200H-400z', '$ridge-3')
    + line('M112 6v26M102 14v12M186-10v40M176 4v18M268 4v22', '$linen', 2.5)
    + item('strawberry', 107, 62, 44, -14) + item('apple', 182, 62, 52, 12) + item('pear', 262, 54, 48, -10) + item('basket', 190, 158, 104),
  // The depot, with the train behind it and the river in front.
  island: all('$river') + sky('evening-town', [0, '$dusk-top'], [0.5, '$dusk-mid'], [0.78, '$dusk-low']) + stars + '<circle cx="318" cy="40" r="15" fill="$lamplight"/>'
    + shape('M-400 128L-40 112C10 92 50 104 92 96s70-26 122-14 74 24 118 12 60-10 100 4l400 20v80H-400z', '$ridge-1') + shape('M-400 150L0 128c60-18 110 2 170-6s120-12 230 6l400 20v40H-400z', '$ridge-2')
    + stands('redwood', 48, 164, 0.62) + stands('redwood', 78, 164, 0.46) + stands('redwood', 372, 164, 0.6)
    + box(-400, 160, 1200, 26, '$walk') + stands('train', 120, 163, 0.62) + stands('depot', 222, 178, 0.62) + stands('lamp-post', 92, 182, 0.42) + stands('lamp-post', 350, 182, 0.42)
    + box(-400, 186, 1200, 300, '$river') + box(-400, 184, 1200, 5, '$bank') + line('M20 200h34M330 198h40M300 212h30M96 210h26M190 202h40', '$shallows', 3),
};

for (const el of document.querySelectorAll('[data-scene]')) {
  el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${paint(SCENES[el.dataset.scene])}</svg>`;
}
