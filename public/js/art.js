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
  // Petaluma and the rest of Sonoma County, for Match.
  hen: line('M42 80v13M56 80v13M34 94h11M49 94h11', '$orange', 4)
    + '<path d="M8 28c12-4 22 6 28 14 8 6 16 2 20-8 2-12 8-18 17-18 12 0 18 10 16 22-1 8-2 14-2 20 0 18-16 28-36 28C28 86 10 70 8 28z" fill="#a9572e"/>'
    + '<path d="M26 54c12-6 28-4 36 4-4 14-22 20-32 10-4-4-5-9-4-14z" fill="#7f3d20"/>' + line('M34 60c6 2 12 2 18 0M36 67c5 1 9 1 13-1', '#c97a4a', 3)
    + '<path d="M64 18c-3-8 4-12 7-6 2-7 10-6 9 1 6-2 8 5 3 9z" fill="$red"/><path d="M88 30l11 6-11 5z" fill="$gold"/><path d="M84 41c6 2 6 13 0 14-6-1-6-11 0-14z" fill="$red"/><circle cx="78" cy="30" r="3.6" fill="$ink"/>',
  rooster: line('M44 78v15M58 78v15M36 94h11M51 94h11', '$orange', 4)
    + line('M32 62C10 60 4 40 10 24', '$go', 9) + line('M34 58C20 52 16 32 24 14', '$blue', 9) + line('M38 56C30 46 30 30 38 20', '#2c5a45', 8)
    + '<path d="M28 58c10 0 20-4 26-18l32 6c2 24-12 38-34 38-14 0-24-10-24-26z" fill="$ink"/>'
    + '<path d="M54 24c2-10 10-14 17-14 10 0 16 8 15 20-1 8 2 16 4 24-10 8-30 6-42-2 4-8 5-18 6-28z" fill="$gold"/>' + line('M60 40l-3 12M70 42v14M79 40l3 13', '$gold-dark', 3)
    + '<path d="M58 16c-6-10 2-15 6-8 0-9 10-9 10-1 5-7 13-2 9 5l-3 7z" fill="$red"/><path d="M86 24l12 6-12 5z" fill="$orange"/><path d="M82 35c8 3 8 18 0 19-7-1-7-16 0-19z" fill="$red"/><circle cx="76" cy="24" r="3.6" fill="$ink"/>',
  chick: line('M42 84v9M58 84v9M34 94h12M54 94h12', '$orange', 4) + line('M50 14c-4-4-4-8 0-10M52 14c2-4 5-6 9-6', '$gold-dark', 4)
    + '<circle cx="50" cy="60" r="29" fill="#ffd54f"/><circle cx="50" cy="34" r="22" fill="#ffd54f"/><path d="M22 52c-12 4-14 16-8 22 8 0 14-6 14-14zM78 52c12 4 14 16 8 22-8 0-14-6-14-14z" fill="$gold"/>'
    + '<circle cx="41" cy="31" r="4" fill="$ink"/><circle cx="59" cy="31" r="4" fill="$ink"/><path d="M42 39h16l-8 10z" fill="$orange"/>',
  eggs: '<ellipse cx="24" cy="46" rx="13" ry="18" fill="#c98d5e"/><ellipse cx="50" cy="44" rx="13" ry="18" fill="#a5cfc6"/><ellipse cx="76" cy="46" rx="13" ry="18" fill="#ecd2ad"/>'
    + line('M18 38c1-3 2-5 5-6M44 36c1-3 2-5 5-6M70 38c1-3 2-5 5-6', '#ffffff', 3)
    + '<path d="M4 50l8 6 12-6 13 6 13-6 13 6 13-6 12 6 8-6-6 34c-1 3-3 4-6 4H16c-3 0-5-1-6-4z" fill="#7d8b99"/>' + line('M37 58v28M63 58v28', '#5f6c79', 4),
  persimmon: '<path d="M50 30c26-6 44 8 44 30 0 20-20 32-44 32S6 80 6 60c0-22 18-36 44-30z" fill="$orange"/><path d="M90 46c8 26-10 46-40 46-20 0-36-8-42-22 34 14 72 4 82-24z" fill="#d96f22"/>' + line('M18 58c1-7 5-12 11-14', '#ffc48a', 5)
    + '<path d="M50 36L24 44l6-16-14-8 22-2 12-10 12 10 22 2-14 8 6 16z" fill="$leaf"/><path d="M50 32l-10-4 4-8h12l4 8z" fill="#2c5a45"/>' + line('M50 22V8', '$wood-dark', 6),
  gravenstein: '<path d="M50 32C36 20 10 26 10 54c0 24 18 40 30 40 5 0 7-2 10-2s5 2 10 2c12 0 30-16 30-40 0-28-26-34-40-22z" fill="#d3cf58"/><path d="M50 32c14-12 40-6 40 22 0 24-18 40-30 40-3 0-5-1-7-1 13-18 13-42-3-61z" fill="$red"/>'
    + line('M42 38c-3 10-3 20 0 32M32 34c-5 9-6 20-4 30M21 42c-3 6-3 12-2 18M48 46c2 12 1 24-2 36M35 74l3 10', '$red', 3.5) + line('M66 38c5 10 6 22 3 34M78 42c3 8 3 16 1 24', '#ee8a5c', 3.5)
    + line('M50 34c0-10-2-16-6-22', '$wood-dark', 5) + '<path d="M50 24c6-12 20-16 32-10-6 12-20 16-32 10z" fill="$leaf"/>',
  cow: '<path d="M22 32C4 20 2 34 8 42c4 5 12 4 18 0zM78 32c18-12 20 2 14 10-4 5-12 4-18 0z" fill="$ink"/>' + line('M32 20c-6-2-8-8-6-14M68 20c6-2 8-8 6-14', '#c9b48c', 7)
    + '<path d="M50 14c20 0 28 12 28 28 0 12-4 22-6 32H28c-2-10-6-20-6-32 0-16 8-28 28-28z" fill="#ffffff" stroke="$paper-dim" stroke-width="3"/><path d="M46 15c-18 1-24 13-24 27 0 7 2 13 3 19 14 0 20-14 18-26-1-8 5-12 3-20z" fill="$ink"/>'
    + '<ellipse cx="50" cy="76" rx="28" ry="18" fill="#efa9a9"/><ellipse cx="40" cy="74" rx="4" ry="5" fill="#a85c64"/><ellipse cx="60" cy="74" rx="4" ry="5" fill="#a85c64"/>' + line('M42 86c5 3 11 3 16 0', '#a85c64', 3)
    + '<circle cx="36" cy="44" r="6" fill="#ffffff"/><circle cx="37" cy="45" r="3.5" fill="$ink"/><circle cx="63" cy="45" r="4" fill="$ink"/>',
  milk: '<path d="M36 10h28v18c0 8 12 12 12 26v34c0 5-3 8-8 8H32c-5 0-8-3-8-8V54c0-14 12-18 12-26z" fill="$blue-light"/><path d="M41 34h18c1 8 11 12 11 22v30c0 3-1 4-4 4H34c-3 0-4-1-4-4V56c0-10 10-14 11-22z" fill="#ffffff"/>'
    + '<rect x="32" y="4" width="36" height="12" rx="5" fill="$red"/><circle cx="50" cy="68" r="12" fill="$blue"/><path d="M50 58c5 6 7 9 7 13a7 7 0 0 1-14 0c0-4 2-7 7-13z" fill="#ffffff"/>',
  cheese: '<path d="M4 50L70 18c14 4 24 16 26 32z" fill="#ffdc7a"/><path d="M4 50h92v34c0 3-2 4-4 4H8c-3 0-4-2-4-4z" fill="$gold"/><circle cx="26" cy="68" r="9" fill="$gold-dark"/><circle cx="56" cy="62" r="6" fill="$gold-dark"/><circle cx="76" cy="75" r="8" fill="$gold-dark"/><circle cx="48" cy="80" r="4" fill="$gold-dark"/><ellipse cx="66" cy="36" rx="9" ry="5" fill="$gold"/>',
  butter: '<ellipse cx="50" cy="78" rx="47" ry="13" fill="$blue"/><ellipse cx="50" cy="74" rx="47" ry="12" fill="$blue-light"/><path d="M16 46l16-14h54L72 46z" fill="#fff3b0"/><path d="M16 46h56v30H16z" fill="#fbe07a"/><path d="M72 46l14-14v28L72 76z" fill="#e5bd48"/>'
    + '<path d="M4 50h9v26H4z" fill="#fbe07a"/><path d="M4 50l14-13h5L13 50z" fill="#fff3b0"/>' + line('M30 46v9M44 46v9M58 46v9', '#e5bd48', 3),
  redwood: '<path d="M43 30h14l6 58 9 8H28l9-8z" fill="#a4512f"/>' + line('M46 56l-3 36M52 50v44M57 62l3 30', '#70331f', 3)
    + '<path d="M50 2l9 16-4-1 11 15-7-1 13 16-10-1 12 15c-14 5-19-3-24-3s-10 8-24 3l12-15-10 1 13-16-7 1 11-15-4 1z" fill="#2c5a45"/><path d="M50 2l9 16-4-1 11 15-7-1 13 16-10-1 12 15c-14 5-19-3-24-3z" fill="$leaf"/>',
  crab: line('M22 62L6 58M22 70L6 74M28 78L14 90M78 62l16-4M78 70l16 4M72 78l14 12', '#a83a22', 6) + line('M26 54C14 48 12 40 16 32M74 54c12-6 14-14 10-22', '#a83a22', 7)
    + '<path d="M18 36C4 32 4 14 16 8l2 12 10-8c6 12 2 24-10 24zM82 36c14-4 14-22 2-28l-2 12-10-8c-6 12-2 24 10 24z" fill="$red"/>' + line('M42 48V36M58 48V36', '#a83a22', 4)
    + '<path d="M50 44c24 0 34 12 34 22 0 12-16 20-34 20s-34-8-34-20c0-10 10-22 34-22z" fill="$red"/><circle cx="42" cy="34" r="5" fill="$ink"/><circle cx="58" cy="34" r="5" fill="$ink"/>' + line('M42 70c5 4 11 4 16 0', '#7d2817', 4) + line('M28 60c3-4 6-6 10-7', '#f08a6a', 4),
  egret: '<path d="M0 84h100v12H0z" fill="$river"/>' + line('M44 66v24M56 66v24', '$ink', 4)
    + line('M58 56C82 48 44 34 58 18', '#a9bcc6', 13) + '<path d="M10 72C16 48 38 40 62 46c8 4 8 14 0 20-12 8-32 0-52 6z" fill="#ffffff" stroke="#a9bcc6" stroke-width="3" stroke-linejoin="round"/>'
    + line('M58 56C82 48 44 34 58 18', '#ffffff', 8) + '<path d="M62 12l32 8-32 5z" fill="$gold"/><circle cx="60" cy="17" r="8" fill="#ffffff"/><circle cx="62" cy="16" r="2.6" fill="$ink"/>' + line('M22 66c10-8 20-11 32-11', '#a9bcc6', 3),
  poppy: line('M52 56c2 16 0 28-4 40', '$leaf', 6) + line('M48 92C36 92 26 88 20 78M50 90c12 0 22-6 28-14M30 88l-12 2M70 84l12 2', '$leaf', 4)
    + '<path d="M50 40C30 44 8 34 12 18 18 4 44 4 50 40zM50 40c20 4 42-6 38-22C82 4 56 4 50 40z" fill="#e0742a"/><path d="M50 38C30 32 12 42 18 58c8 14 30 10 32-20zM50 38c20-6 38 4 32 20-8 14-30 10-32-20z" fill="$orange"/>'
    + '<circle cx="50" cy="38" r="12" fill="$gold"/>' + line('M50 38v-8M50 38l7-4M50 38l7 5M50 38v9M50 38l-7 5M50 38l-7-4', '$gold-dark', 3),
  sheep: line('M36 74v18M64 74v18', '$ink', 8) + [[28, 42], [44, 30], [62, 30], [76, 44], [74, 62], [56, 70], [36, 68], [24, 57]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#cfc3aa"/>`).join('')
    + [[28, 42], [44, 30], [62, 30], [76, 44], [74, 62], [56, 70], [36, 68], [24, 57], [50, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="$linen"/>`).join('')
    + '<path d="M30 42c-10-4-16 0-16 6 6 4 12 3 16 0zM70 42c10-4 16 0 16 6-6 4-12 3-16 0z" fill="$ink"/><path d="M50 32c14 0 20 8 20 18 0 14-10 24-20 24S30 64 30 50c0-10 6-18 20-18z" fill="$ink"/><circle cx="42" cy="49" r="4.5" fill="#ffffff"/><circle cx="58" cy="49" r="4.5" fill="#ffffff"/><circle cx="42" cy="50" r="2" fill="$ink"/><circle cx="58" cy="50" r="2" fill="$ink"/><circle cx="50" cy="32" r="9" fill="$linen"/>',
  tractor: line('M72 40V18', '$ink', 5) + '<path d="M22 12h36v6H22z" fill="$go"/>' + line('M28 16v28M52 16v28', '$go', 5) + '<path d="M22 42h64c6 0 8 4 8 8v22H22z" fill="$go"/><path d="M62 50h26v5H62zM62 59h26v5H62z" fill="#0f4a3e"/>'
    + '<circle cx="30" cy="68" r="26" fill="$ink"/><circle cx="30" cy="68" r="14" fill="$gold"/><circle cx="30" cy="68" r="5" fill="$ink"/><circle cx="79" cy="78" r="16" fill="$ink"/><circle cx="79" cy="78" r="8" fill="$gold"/><circle cx="79" cy="78" r="3" fill="$ink"/>',
  // For the other games, and the buttons.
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
  // Bloom's gardeners, all facing right, and the bulb they dig for.
  hedgehog: '<path d="M8 74L14 58 6 50l13-7-3-13 15 1 3-14 13 8 10-11 8 13 12-3-1 14 8 8-6 28z" fill="$wood-dark"/><path d="M20 76c-2-24 14-40 34-38 12 2 18 10 20 20l20 10c2 4-2 9-8 9z" fill="$wood-light"/>'
    + line('M26 54l8 5M36 42l6 8M30 66l9 1', '$wood-dark', 4) + '<circle cx="72" cy="60" r="4.5" fill="$ink"/><circle cx="94" cy="69" r="5" fill="$ink"/><path d="M28 76h14v10H28zM60 76h14v10H60z" fill="$wood"/>',
  mole: '<path d="M10 82c-4-34 12-56 38-56 22 0 34 14 36 32l10 8c2 8-8 16-20 16z" fill="$trousers"/><path d="M58 82c0-12 8-20 22-20l14 4c2 8-8 16-20 16z" fill="#58708a"/><circle cx="93" cy="66" r="6" fill="$pink"/><circle cx="68" cy="50" r="3.5" fill="#fff"/>'
    + '<path d="M18 80h22c4 0 6 12 0 12H16c-5 0-4-12 2-12zM56 80h22c5 0 7 12 0 12H54c-5 0-4-12 2-12z" fill="$pink"/>' + line('M24 86v6M32 86v6M62 86v6M70 86v6', '#b85f7e', 2.5),
  toad: '<path d="M8 84c0-26 14-44 36-46 2-16 26-18 28-2 14 4 22 14 22 24s-10 14-20 14l6 10z" fill="$leaf"/><path d="M52 84c0-10 10-12 22-10l6 10z" fill="#a8c98a"/><circle cx="59" cy="34" r="10" fill="$gold"/><path d="M52 32h14v5H52z" fill="$ink"/>'
    + line('M66 62c8 3 18 2 25-4', '$ink', 3.5) + '<circle cx="28" cy="62" r="5" fill="#2f6840"/><circle cx="42" cy="54" r="4" fill="#2f6840"/><circle cx="40" cy="70" r="4.5" fill="#2f6840"/><path d="M12 82h26v8H8z" fill="#2f6840"/>',
  magpie: '<path d="M2 72l34-20 10 16-36 14z" fill="$blue"/><path d="M26 62c2-22 20-38 40-38 14 0 20 10 18 22-4 24-18 36-34 36-14 0-24-8-24-20z" fill="$ink"/><path d="M46 78c16 2 30-8 34-26-12-2-30 6-34 26z" fill="$linen"/><path d="M30 60c8-14 22-16 30-10-4 14-16 20-30 10z" fill="$blue-mid"/><path d="M82 32l16 8-15 6z" fill="$gold-dark"/><circle cx="72" cy="36" r="4" fill="#fff"/>'
    + line('M48 82v10M60 80v12', '$wood-dark', 4),
  rabbit: '<path d="M62 44C50 30 46 10 54 6c8-2 14 18 16 34zM70 42c-4-18 2-36 10-36s6 22 2 38z" fill="$linen"/><path d="M58 32c-4-8-6-16-3-20 4 2 8 12 9 20z" fill="$pink"/><path d="M10 84c-4-26 12-44 34-42 8-6 24-8 36 0 10 6 14 14 12 20s-10 8-18 8l4 16H18c-4 0-8 0-8-2z" fill="$linen"/><circle cx="14" cy="70" r="9" fill="#fff"/><circle cx="78" cy="52" r="4.5" fill="$ink"/><circle cx="93" cy="59" r="4" fill="$pink"/>'
    + line('M30 86c0-14 10-20 22-18', '$plaster', 4),
  pod: '<path d="M50 10c26 10 38 34 30 56-6 16-18 24-30 24s-24-8-30-24C12 44 24 20 50 10z" fill="$purple"/><path d="M50 10c10 24 10 56 0 80-10-24-10-56 0-80z" fill="#a98bdc"/><path d="M50 14c-8-2-16 0-22 6 8 6 18 4 22-6zM50 14c8-2 16 0 22 6-8 6-18 4-22-6z" fill="$leaf"/>'
    + '<path d="M50 40l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="$gold"/>',
  bulb: '<path d="M50 30c6 16 32 22 32 40 0 14-14 22-32 22s-32-8-32-22c0-18 26-24 32-40z" fill="$gold"/>' + line('M50 44c-4 16-12 24-10 42M50 44c4 16 12 24 10 42', '$gold-dark', 4)
    + line('M50 34c0-10-4-18-12-24M50 34c0-12 6-18 14-20', '$leaf', 7),
  pencil: '<path d="M14 86l6-24 18 18z" fill="#f7d9b0"/><path d="M14 86l3-11 8 8z" fill="$ink"/><path d="M20 62l44-44 18 18-44 44z" fill="$gold"/><path d="M64 18l6-6c5-5 23 13 18 18l-6 6z" fill="$pink"/>',
  eraser: '<path d="M8 62l36-36 32 32-26 26H30z" fill="$pink"/><path d="M44 26l12-12c4-4 8-4 12 0l20 20c4 4 4 8 0 12L76 58z" fill="$blue"/>' + line('M22 90h62', '$ink', 5),
  home: '<path d="M50 10L8 48h12v40h22V62h16v26h22V48h12z" fill="$ink" stroke="$ink" stroke-width="5" stroke-linejoin="round"/>',
  undo: line('M34 20L14 40l20 20M16 40h42c36 0 36 44 0 44H40', '$ink', 11),
  closer: line('M42 12a30 30 0 1 0 .1 0M64 64l24 24M42 28v28M28 42h28', '$ink', 9),
  farther: line('M42 12a30 30 0 1 0 .1 0M64 64l24 24M28 42h28', '$ink', 9),
  move: line('M50 10v80M10 50h80M38 22l12-12 12 12M38 78l12 12 12-12M22 38L10 50l12 12M78 38l12 12-12 12', '$ink', 8),
  whole: line('M12 34V12h22M66 12h22v22M88 66v22H66M34 88H12V66', '$ink', 9) + '<path d="M34 34h32v32H34z" fill="$ink"/>',
  page: '<path d="M20 8h40l22 22v62H20z" fill="#fff" stroke="$ink" stroke-width="7" stroke-linejoin="round"/>' + line('M50 42v32M34 58h32', '$ink', 8),
  trophy: '<path d="M26 10h48v26c0 16-10 26-24 26S26 52 26 36zM44 60h12v14H44zM30 74h40v14H30z" fill="$ink"/>' + line('M26 20H12c0 16 6 24 18 26M74 20h14c0 16-6 24-18 26', '$ink', 7),
  pause: line('M34 20v60M66 20v60', '$ink', 15),
  left: line('M62 18L30 50l32 32', '$ink', 13),
  right: line('M38 18l32 32-32 32', '$ink', 13),
  turn: line('M80 34A36 36 0 1 0 86 56M84 12v24H60', '$ink', 11),
  drop: line('M50 12v50M26 42l24 24 24-24M20 88h60', '$ink', 11),
  bucket: '<path d="M46 14l38 38-34 34c-4 4-8 4-12 0L12 60c-4-4-4-8 0-12z" fill="#fff" stroke="$ink" stroke-width="7" stroke-linejoin="round"/><path d="M12 54h70L50 86c-4 4-8 4-12 0L12 60z" fill="$blue-mid"/>'
    + line('M30 8l22 24', '$ink', 7) + '<path d="M88 62c6 10 9 15 9 20a9 9 0 0 1-18 0c0-5 3-10 9-20z" fill="$blue-mid"/>',
  coloring: '<path d="M8 14h84v72H8z" fill="#fff" stroke="$ink" stroke-width="7" stroke-linejoin="round"/><path d="M12 82l24-34 18 22 12-14 22 26z" fill="$leaf" stroke="$ink" stroke-width="5" stroke-linejoin="round"/><circle cx="66" cy="34" r="10" fill="#fff" stroke="$ink" stroke-width="5"/>',
  ask: line('M32 34c0-28 40-28 40-2 0 18-22 18-22 34', '$ink', 11) + '<circle cx="50" cy="86" r="7" fill="$ink"/>',
  again: line('M80 34A36 36 0 1 0 86 56M84 12v24H60', '#fff', 11),
  sound: '<path d="M10 36h18l24-20v68L28 64H10z" fill="$ink"/>' + line('M66 36c7 8 7 20 0 28M78 24c14 15 14 37 0 52', '$ink', 7),
  muted: '<path d="M10 36h18l24-20v68L28 64H10z" fill="$ink"/>' + line('M66 38l24 24M90 38L66 62', '$ink', 7),
};

// The pictures Draw offers as stamps. Saved drawings refer to them by name, so don't rename one.
export const FRIENDS = ['planet', 'rocket', 'bolt', 'star', 'crystal', 'controller', 'skateboard', 'boat', 'cat', 'fish', 'ladybug', 'snail', 'mushroom', 'flower', 'apple', 'strawberry'];

// The pictures Match deals: things from around Petaluma and Sonoma County.
export const LOCALS = ['hen', 'rooster', 'chick', 'eggs', 'persimmon', 'gravenstein', 'cow', 'milk', 'cheese', 'butter', 'redwood', 'crab', 'egret', 'poppy', 'sheep', 'tractor'];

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
