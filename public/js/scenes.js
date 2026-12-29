// The big pictures on the home page and behind Island's title, 400 x 220 and cropped to fit.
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

const SCENES = {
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
  match: all('$match-bg') + `<g transform="rotate(-7 200 110)">${[0, 1, 2, 3, 4, 5].flatMap((c) => [0, 1, 2, 3].map((r) => card(-24 + c * 76, -36 + r * 76, { '2,1': 'planet', '4,2': 'planet', '3,1': 'bolt' }[`${c},${r}`]))).join('')}</g>`,
  catch: all('$ridge-3') + sky('evening', [0, '$catch-sky'], [0.85, '$catch-glow']) + '<circle cx="296" cy="128" r="30" fill="$catch-sun"/>'
    + shape('M-400 160L0 150c60-34 120-30 190-6s140 16 210-14l400 0v200H-400z', '$ridge-1') + shape('M-400 190L0 176c70 8 120-20 200-8s130 24 200 6l400 0v200H-400z', '$ridge-3')
    + line('M112 6v26M102 14v12M186-10v40M176 4v18M268 4v22', '$linen', 2.5)
    + item('strawberry', 107, 62, 44, -14) + item('apple', 182, 62, 52, 12) + item('pear', 262, 54, 48, -10) + item('basket', 190, 158, 104),
  island: all('$sea') + sky('seaside', [0, '$dusk-top'], [0.5, '$dusk-mid'], [0.72, '$dusk-low']) + stars + '<circle cx="318" cy="46" r="17" fill="$lamplight"/>'
    + '<path d="M-400 150h1200v500H-400z" fill="$sea"/>' + line('M20 176h34M330 170h40M300 206h30M56 210h26M352 192h18', '$shallows', 3)
    + shape('M48 184c10-22 60-34 152-34s142 12 152 34c-40 22-264 22-304 0z', '$surf') + shape('M62 180c14-20 60-30 138-30s124 10 138 30c-40 18-236 18-276 0z', '$sand') + shape('M84 172c18-20 60-28 116-28s98 8 116 28c-40 14-192 14-232 0z', '$summer-grass')
    + stands('pine:summer', 116, 168, 0.62) + stands('pine:summer', 150, 160, 0.72) + stands('house:me:summer', 208, 168, 0.56) + stands('tree:summer:apple', 268, 172, 0.58) + stands('pine:summer', 298, 172, 0.46),
};

for (const el of document.querySelectorAll('[data-scene]')) {
  el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${paint(SCENES[el.dataset.scene])}</svg>`;
}
