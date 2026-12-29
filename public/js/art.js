// Every picture in the games, drawn in a 100 x 100 box. Colors are SVG
// attributes, never style="", which PageSpots' security policy blocks. $gold means --gold in css/theme.css.
import { paint } from './theme.js';

const line = (d, color, width) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

const petals = [0, 60, 120, 180, 240, 300].map((deg) =>
  `<path d="M50 48C34 34 36 8 50 4c14 4 16 30 0 44z" fill="${deg % 120 ? '#c96588' : '$pink'}" transform="rotate(${deg} 50 50)"/>`).join('');

export const ART = {
  apple: `<path d="M50 30C38 20 14 24 14 52c0 24 16 40 26 40 5 0 7-2 10-2s5 2 10 2c10 0 26-16 26-40 0-28-24-32-36-22z" fill="$red"/>`
    + line('M50 32c0-10 3-17 7-22', '$wood-dark', 5) + '<path d="M58 20c6-9 17-10 24-6-5 9-16 12-24 6z" fill="$leaf"/>'
    + line('M26 48c1-6 4-10 9-12', '#ff9c84', 5),
  pear: '<path d="M50 20c-11 0-13 11-15 21-3 11-16 15-16 31 0 14 14 21 31 21s31-7 31-21c0-16-13-20-16-31-2-10-4-21-15-21z" fill="#b5c92f"/>'
    + line('M50 22c0-6 2-10 6-14', '$wood-dark', 5) + line('M31 66c1-6 4-9 8-12', '#e2ee86', 5),
  strawberry: '<path d="M50 94C34 88 12 62 17 42c3-14 21-16 33-9 12-7 30-5 33 9 5 20-17 46-33 52z" fill="#de2f59"/>'
    + [[34, 50], [50, 47], [66, 50], [41, 64], [59, 64], [50, 78]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="4" fill="#ffd9a0"/>`).join('')
    + '<path d="M50 38L26 34l12-9-4-13 16 8 16-8-4 13 12 9z" fill="$leaf"/>',
  fish: '<path d="M66 50L95 24c-6 16-6 36 0 52z" fill="#c9631c"/><path d="M34 30C44 10 62 14 70 26l-8 10z" fill="#c9631c"/><path d="M6 52c10-20 26-28 42-28 14 0 24 10 30 26-6 16-16 26-30 26C32 76 16 70 6 52z" fill="$orange"/>'
    + line('M50 28c7 12 7 32 0 44', '$linen', 7) + line('M36 40c4 8 4 16 0 24', '#c9631c', 3) + '<circle cx="24" cy="46" r="5" fill="$ink"/><circle cx="22.5" cy="44.5" r="1.6" fill="#fff"/>',
  star: '<path d="M50 6l13 29 31 4-23 21 6 32-27-16-27 16 6-32L6 39l31-4z" fill="$gold"/>'
    + '<path d="M50 6v46L37 35zM94 39L50 52l13-17zM77 92L50 52l21 8zM23 92l27-40v24zM6 39l44 13-21 8z" fill="$gold-dark"/>',
  boat: '<path d="M53 8v54h34C82 38 70 20 53 8z" fill="$linen"/><path d="M46 20v42H18c4-18 14-32 28-42z" fill="$red"/>'
    + line('M50 8v58', '$wood-dark', 5) + '<path d="M8 66h84c-4 16-12 24-22 24H30C20 90 12 82 8 66z" fill="$blue"/>'
    + '<circle cx="36" cy="77" r="4" fill="#fff"/><circle cx="50" cy="77" r="4" fill="#fff"/><circle cx="64" cy="77" r="4" fill="#fff"/>',
  flower: petals + '<circle cx="50" cy="50" r="13" fill="$gold"/><circle cx="50" cy="50" r="6" fill="$gold-dark"/>',
  snail: '<path d="M6 88c2-7 8-10 18-10h36c8 0 10-6 10-14V48c0-12 16-12 16 0v22c0 12-8 20-20 20H8c-2 0-2-1-2-2z" fill="#c99a68"/>'
    + line('M76 40l-4-18M82 40l8-16', '#c99a68', 4) + '<circle cx="72" cy="21" r="3.5" fill="$ink"/><circle cx="90" cy="23" r="3.5" fill="$ink"/>'
    + '<circle cx="42" cy="50" r="31" fill="$purple"/>' + line('M44 52c0-8 11-7 11 2 0 12-22 13-23-3-1-18 31-22 35 0', '#b9a2e0', 5),
  mushroom: '<path d="M38 52h24l6 34c1 6-4 8-9 8H41c-5 0-10-2-9-8z" fill="$linen"/><path d="M38 54h24l2 12H36z" fill="#d9c9a8"/><path d="M4 56C6 26 26 8 50 8s44 18 46 48c-10 6-28 6-46 6S14 62 4 56z" fill="$crimson"/>'
    + '<ellipse cx="46" cy="24" rx="10" ry="7" fill="$linen"/><ellipse cx="22" cy="44" rx="7" ry="6" fill="$linen"/><ellipse cx="74" cy="40" rx="8" ry="6" fill="$linen"/><circle cx="50" cy="48" r="4" fill="$linen"/>',
  cat: '<path d="M16 6l28 22-24 26zM84 6L56 28l24 26z" fill="#3d4b61"/><path d="M22 18l13 11-11 11zM78 18L65 29l11 11z" fill="$pink"/>'
    + '<path d="M50 24c24 0 38 14 38 32 0 20-20 36-38 36S12 76 12 56c0-18 14-32 38-32z" fill="#56667f"/><path d="M50 60c12 0 20 8 20 16 0 10-10 16-20 16s-20-6-20-16c0-8 8-16 20-16z" fill="#dfe5ee"/>'
    + '<path d="M44 24h12l-6 20zM32 27l6-2 2 13zM68 27l-6-2-2 13z" fill="#3d4b61"/>'
    + '<path d="M22 54c6-9 16-7 20 2-7 5-15 5-20-2zM78 54c-6-9-16-7-20 2 7 5 15 5 20-2z" fill="$gold"/><ellipse cx="33" cy="53" rx="2.6" ry="5" fill="$ink"/><ellipse cx="67" cy="53" rx="2.6" ry="5" fill="$ink"/>'
    + '<path d="M45 64h10l-5 6z" fill="$pink"/>' + line('M50 70v6M50 76l-7 4M50 76l7 4', '$ink', 2.5),
  planet: '<circle cx="50" cy="50" r="30" fill="$purple"/><path d="M23 38c16 8 38 6 52-5a30 30 0 0 0-46-4zM22 60c18 6 38 2 57-9 0 6-2 12-5 16-16 9-34 11-47 3z" fill="#9b7fd0"/>'
    + line('M24 40C-6 62 0 76 34 67 74 56 108 30 92 24c-5-2-13 0-20 3', '$gold', 6),
  bolt: '<path d="M60 4L18 56h26L34 96l48-56H54z" fill="$gold"/><path d="M60 4L36 48h18l-10 8H18z" fill="#ffd982"/>',
  crystal: '<path d="M50 4l20 22v44L50 96 30 70V26z" fill="$blue-mid"/><path d="M50 4v92L30 70V26z" fill="$blue-light"/><path d="M50 4l20 22-20 10-20-10z" fill="#d4ecf6"/><path d="M26 44L8 58v18l20 14zM74 44l18 14v18L72 90z" fill="$blue"/>',
  controller: '<path d="M26 26h48c14 0 20 18 22 38 2 18-14 20-22 8l-6-8H32l-6 8C18 84 2 82 4 64c2-20 8-38 22-38z" fill="$ink"/>'
    + line('M30 38v16M22 46h16', '#dfe5ee', 6) + '<circle cx="70" cy="37" r="4.5" fill="$gold"/><circle cx="70" cy="55" r="4.5" fill="$red"/><circle cx="61" cy="46" r="4.5" fill="$blue-light"/><circle cx="79" cy="46" r="4.5" fill="$pink"/>',
  skateboard: '<g transform="rotate(-24 50 50)">' + line('M6 40c4 8 10 10 18 10h52c8 0 14-2 18-10', '$red', 10) + line('M22 44h56', '$gold', 3) + '<path d="M24 54h12v8H24zM64 54h12v8H64z" fill="#8a97a6"/><circle cx="30" cy="68" r="9" fill="$ink"/><circle cx="70" cy="68" r="9" fill="$ink"/><circle cx="30" cy="68" r="3.5" fill="$linen"/><circle cx="70" cy="68" r="3.5" fill="$linen"/></g>',
  ladybug: '<circle cx="50" cy="26" r="17" fill="$ink"/>' + line('M42 13l-7-8M58 13l7-8', '$ink', 4)
    + '<circle cx="50" cy="58" r="35" fill="$red"/>' + line('M50 24v68', '$ink', 5)
    + [[32, 46], [68, 46], [30, 68], [70, 68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="$ink"/>`).join('')
    + '<circle cx="43" cy="19" r="4" fill="#fff"/><circle cx="57" cy="19" r="4" fill="#fff"/>',
  rocket: '<path d="M40 78h20l-10 20z" fill="$orange"/><path d="M32 50L14 70v14l20-10zM68 50l18 20v14L66 74z" fill="$crimson"/>'
    + '<path d="M50 4c16 12 22 30 20 50l-6 26H36l-6-26C28 34 34 16 50 4z" fill="#f4f1fa"/><path d="M50 4c8 6 13 13 16 22H34C37 17 42 10 50 4z" fill="$crimson"/>'
    + '<circle cx="50" cy="46" r="11" fill="$blue"/><circle cx="46" cy="42" r="4" fill="#a9d4f5"/>',
  boot: '<path d="M30 10h34v42c4 8 26 8 26 26v8H30z" fill="#7b5a3c"/><path d="M26 82h66v10H26z" fill="#3c2c22"/><path d="M26 8h42v13H26z" fill="#a47c55"/>'
    + line('M52 36h12M52 48h12', '#f3dfbd', 4),
  basket: line('M16 42C20 0 80 0 84 42', '$wood', 7) + '<path d="M10 46h80l-9 42c-1 5-4 7-9 7H28c-5 0-8-2-9-7z" fill="$wood-mid"/>'
    + line('M32 58l4 26M50 58v26M68 58l-4 26M18 70h64', '$wood', 4) + '<rect x="4" y="38" width="92" height="14" rx="7" fill="$wood-light"/>',
  straw: line('M18 34l30 10M58 22l24 14M30 70l26-14M66 74l18-12', '$hay-dark', 6) + line('M22 54l20 4M64 48l20 2M44 80l12 4', '$linen', 4),
  rotten: line('M30 22c-6-6 4-10-2-18M50 16c-6-6 4-8-2-14M70 22c-6-6 4-10-2-18', '$leaf', 5)
    + '<path d="M50 22c16 0 30 24 30 44 0 18-13 30-30 30S20 84 20 66c0-20 14-44 30-44z" fill="#a9b86a"/><path d="M72 40c5 8 8 18 8 26 0 18-13 30-30 30-10 0-19-4-24-12 26 6 48-10 46-44z" fill="#87974c"/>'
    + '<circle cx="40" cy="50" r="6" fill="#66753a"/><circle cx="59" cy="66" r="7" fill="#66753a"/><circle cx="38" cy="76" r="5" fill="#66753a"/><circle cx="56" cy="42" r="3.5" fill="#66753a"/>',
  broken: '<path d="M8 82c0-10 12-8 18-14s14-4 24-4 20 0 26 6 18 4 18 13-20 13-44 13S8 92 8 82z" fill="#b9cf5c"/><ellipse cx="52" cy="76" rx="17" ry="10" fill="#7d8f2f"/>'
    + '<path d="M10 58c-4-20 4-38 18-46l4 14 10 4-4 14 10 8-10 14C28 72 14 70 10 58z" fill="#a9b86a"/><path d="M90 58c4-20-4-38-18-46l-6 12-8 6 6 12-10 10 10 14c8 6 22 4 26-8z" fill="#a9b86a"/>'
    + '<circle cx="22" cy="46" r="5" fill="#66753a"/><circle cx="78" cy="44" r="5" fill="#66753a"/><circle cx="74" cy="60" r="3.5" fill="#66753a"/>',
  broom: line('M86 12L52 50', '$wood', 9) + '<path d="M40 42l20 20-16 30C28 92 12 78 8 60z" fill="$gold-dark"/>' + line('M42 60L24 74M50 66L36 84', '$wood-dark', 4) + line('M40 42l20 20', '$ink', 8),
  flag: '<path d="M34 12l50 20-50 20z" fill="$red"/>' + line('M32 10v80M18 90h30', '$ink', 8),
  heart: '<path d="M50 90C20 68 8 52 8 34 8 12 38 6 50 28 62 6 92 12 92 34c0 18-12 34-42 56z" fill="$red"/>',
  pencil: '<path d="M14 86l6-24 18 18z" fill="#f7d9b0"/><path d="M14 86l3-11 8 8z" fill="$ink"/><path d="M20 62l44-44 18 18-44 44z" fill="$gold"/><path d="M64 18l6-6c5-5 23 13 18 18l-6 6z" fill="$pink"/>',
  eraser: '<path d="M8 62l36-36 32 32-26 26H30z" fill="$pink"/><path d="M44 26l12-12c4-4 8-4 12 0l20 20c4 4 4 8 0 12L76 58z" fill="$blue"/>' + line('M22 90h62', '$ink', 5),
  home: '<path d="M50 10L8 48h12v40h22V62h16v26h22V48h12z" fill="$ink" stroke="$ink" stroke-width="5" stroke-linejoin="round"/>',
  undo: line('M34 20L14 40l20 20M16 40h42c36 0 36 44 0 44H40', '$ink', 11),
  page: '<path d="M20 8h40l22 22v62H20z" fill="#fff" stroke="$ink" stroke-width="7" stroke-linejoin="round"/>' + line('M50 42v32M34 58h32', '$ink', 8),
  trophy: '<path d="M26 10h48v26c0 16-10 26-24 26S26 52 26 36zM44 60h12v14H44zM30 74h40v14H30z" fill="$ink"/>' + line('M26 20H12c0 16 6 24 18 26M74 20h14c0 16-6 24-18 26', '$ink', 7),
  pause: line('M34 20v60M66 20v60', '$ink', 15),
  left: line('M62 18L30 50l32 32', '$ink', 13),
  right: line('M38 18l32 32-32 32', '$ink', 13),
  turn: line('M80 34A36 36 0 1 0 86 56M84 12v24H60', '$ink', 11),
  drop: line('M50 12v50M26 42l24 24 24-24M20 88h60', '$ink', 11),
  again: line('M80 34A36 36 0 1 0 86 56M84 12v24H60', '#fff', 11),
  sound: '<path d="M10 36h18l24-20v68L28 64H10z" fill="$ink"/>' + line('M66 36c7 8 7 20 0 28M78 24c14 15 14 37 0 52', '$ink', 7),
  muted: '<path d="M10 36h18l24-20v68L28 64H10z" fill="$ink"/>' + line('M66 38l24 24M90 38L66 62', '$ink', 7),
};

// The pictures Match deals and Draw offers as stamps. Saved drawings refer to them by name, so don't rename one.
export const FRIENDS = ['planet', 'rocket', 'bolt', 'star', 'crystal', 'controller', 'skateboard', 'boat', 'cat', 'fish', 'ladybug', 'snail', 'mushroom', 'flower', 'apple', 'strawberry'];

export const svg = (name) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="320" height="320" aria-hidden="true">${paint(ART[name])}</svg>`;

// The same pictures as images, for drawing on a canvas.
export async function loadImages(names) {
  const images = {};
  await Promise.all(names.map((name) => new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = resolve;
    img.src = 'data:image/svg+xml,' + encodeURIComponent(svg(name));
    images[name] = img;
  })));
  return images;
}
