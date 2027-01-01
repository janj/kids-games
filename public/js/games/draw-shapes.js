// What the coloring pages are drawn with. Each gives a piece of SVG in a 1000 x 1000 box. Closed shapes are filled white by the page, so they
// hide the lines behind them.
export const INK = '#1f1b2e'; // drawLines in draw.js knows this color too

export const P = (d) => `<path d="${d}"/>`;
export const C = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
export const E = (x, y, rx, ry, turn = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${turn} ${x} ${y})"/>`;
export const R = (x, y, w, h, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
// A loose line, such as a smile. It must not make a shape too small to tap.
export const L = (d, width = 9) => `<path d="${d}" fill="none" stroke-width="${width}"/>`;
export const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="none"/>`;
export const eye = (x, y, r = 14) => dot(x, y, r) + `<circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.32}" stroke="none"/>`;
export const G = (move, inside) => `<g transform="${move}">${inside}</g>`;
export const flip = (inside) => G('translate(1000 0) scale(-1 1)', inside);
export const both = (inside) => inside + flip(inside);
export const around = (n, x, y, inside, start = 0) => Array.from({ length: n }, (_, i) => G(`translate(${x} ${y}) rotate(${start + i * 360 / n})`, inside)).join('');
export const star = (x, y, r, turn = 0) => P(Array.from({ length: 10 }, (_, i) => {
  const a = (i * 36 - 90 + turn) * Math.PI / 180, far = i % 2 ? r * 0.48 : r;
  return `${i ? 'L' : 'M'}${(x + Math.cos(a) * far).toFixed(1)} ${(y + Math.sin(a) * far).toFixed(1)}`;
}).join('') + 'Z');
export const flower = (x, y, r) => around(5, x, y, E(0, -r * 0.62, r * 0.36, r * 0.46)) + C(x, y, r * 0.32);
export const cloud = (x, y, s) => G(`translate(${x} ${y}) scale(${s})`, P('M-90 40C-140 40-140-20-90-20C-85-75-10-85 10-45C50-75 95-40 80-5C130 0 125 40 85 40Z'));
export const fish = (x, y, s, turn = 0) => G(`translate(${x} ${y}) rotate(${turn}) scale(${s} ${Math.abs(s)})`,
  P('M50 0L110-48C100-15 100 15 110 48Z') + P('M-80 0C-50-60 30-60 65 0C30 60-50 60-80 0Z') + P('M-5-44C20-20 20 20-5 44C15 42 32 32 45 22C52 8 52-8 45-22C32-34 15-42-5-44Z') + eye(-42, -10, 9));

// The rest is for the detailed pages.
const n1 = (v) => Math.round(v * 10) / 10;
export const poly = (...points) => P(`M${points.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z`);
export const range = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('');
// A lock of hair, flame or blade of grass: from a root, out at an angle (0 is right, 90 is down), with a bend.
export const lock = (x, y, angle, long, wide, bend = 0.25) => G(`translate(${n1(x)} ${n1(y)}) rotate(${n1(angle)})`,
  P(`M0 ${n1(-wide / 2)}C${n1(long * 0.4)} ${n1(-wide * 0.9)} ${n1(long * 0.7)} ${n1(long * bend - wide * 0.3)} ${long} ${n1(long * bend)}C${n1(long * 0.6)} ${n1(long * bend + wide * 0.35)} ${n1(long * 0.3)} ${n1(wide * 0.9)} 0 ${n1(wide / 2)}Z`));

// A long body along a curve, for dragons and snakes: an outline, a belly with bands, and rows of scales. `wide` gives half the width from 0 (the
// first point) to 1 (the last). `side` is 1 or -1: which side the back is on.
export function tube(points, wide, { step = 42, belly = 0.45, side = 1, thin = 5 } = {}) {
  const dots = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let k = 0; k < 24; k++) {
      const t = k / 24;
      dots.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
    }
  }
  dots.push(points.at(-1));
  const far = [0];
  for (let i = 1; i < dots.length; i++) far.push(far[i - 1] + Math.hypot(dots[i][0] - dots[i - 1][0], dots[i][1] - dots[i - 1][1]));
  const all = far.at(-1);
  // The place `go` along the body and `out` across it, from -1 to 1.
  const at = (go, out) => {
    const d = Math.min(all, Math.max(0, go));
    let i = far.findIndex((f) => f >= d);
    i = Math.max(1, i);
    const t = (d - far[i - 1]) / (far[i] - far[i - 1] || 1), [x0, y0] = dots[i - 1], [x1, y1] = dots[i], long = Math.hypot(x1 - x0, y1 - y0) || 1;
    const w = wide(d / all) * out;
    return [n1(x0 + (x1 - x0) * t + (y1 - y0) / long * w), n1(y0 + (y1 - y0) * t - (x1 - x0) / long * w)];
  };
  const edge = (out) => Array.from({ length: Math.ceil(all / 10) + 1 }, (_, i) => at(i * 10, out));
  let lines = `M${edge(-belly * side).map((p) => p.join(' ')).join('L')}`;
  let odd = false;
  for (let go = step; go < all - step / 2; go += step, odd = !odd) {
    const from = -belly * side, w = wide(go / all);
    lines += `M${at(go, from).join(' ')}L${at(go, -side).join(' ')}`;
    const lanes = w < 26 ? [0, 1] : odd ? [0, 0.25, 0.75, 1] : [0, 0.5, 1];
    for (let k = 0; k < lanes.length - 1; k++) {
      const [a, b] = [lanes[k], lanes[k + 1]].map((v) => from + (side - from) * v);
      lines += `M${at(go, a).join(' ')}Q${at(go - step * 0.75, (a + b) / 2).join(' ')} ${at(go, b).join(' ')}`;
    }
  }
  return { body: P(`M${[...edge(1), ...edge(-1).reverse()].map((p) => p.join(' ')).join('L')}Z`) + L(lines, thin), at: (t, out = 0) => at(t * all, out) };
}
