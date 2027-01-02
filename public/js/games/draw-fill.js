// Tap to fill: finds the closed shapes between a coloring page's lines.
export const SIZE = 1000; // a page is this many dots across
const NEAR = 24; // a tap on a line, or on something too small, goes to a shape this close

// Takes the page's pixels. Gives a map with the number of the shape each dot belongs to, and a box around each shape. Shapes count from 1.
export function findShapes(pixels, size = SIZE) {
  const map = new Uint16Array(size * size);
  const isLine = new Uint8Array(size * size);
  for (let i = 0; i < isLine.length; i++) isLine[i] = pixels[i * 4] + pixels[i * 4 + 1] + pixels[i * 4 + 2] < 384 ? 1 : 0;
  const queue = new Int32Array(size * size);
  const shapes = [null];
  // Spreads from dot to dot, up, down, left and right, until everything from `start` on has been to all its neighbors.
  const spread = (start, end, may) => {
    while (start < end) {
      const i = queue[start++], x = i % size;
      for (const j of [x ? i - 1 : -1, x < size - 1 ? i + 1 : -1, i - size, i + size]) {
        if (j >= 0 && j < map.length && !map[j] && may(j)) { map[j] = map[i]; queue[end++] = j; }
      }
    }
    return end;
  };
  let end = 0;
  for (let i = 0; i < map.length; i++) {
    if (map[i] || isLine[i]) continue;
    const start = end;
    map[i] = shapes.length;
    queue[end++] = i;
    end = spread(start, end, (j) => !isLine[j]);
    shapes.push({ dots: end - start });
  }
  // Then every shape grows under the lines around it until they meet, so no white shows beside a line.
  spread(0, end, () => true);
  for (const shape of shapes) if (shape) Object.assign(shape, { x: size, y: size, right: 0, bottom: 0 });
  for (let i = 0; i < map.length; i++) {
    const shape = shapes[map[i]], x = i % size, y = (i - x) / size;
    if (!shape) continue;
    if (x < shape.x) shape.x = x;
    if (y < shape.y) shape.y = y;
    if (x > shape.right) shape.right = x;
    if (y > shape.bottom) shape.bottom = y;
  }
  for (const shape of shapes) if (shape) Object.assign(shape, { w: shape.right - shape.x + 1, h: shape.bottom - shape.y + 1 });
  return { map, shapes, isLine, size };
}

// The shape at a place, or 0 if there is none. Slivers can't be meant, so those give their nearest neighbor.
// Zoomed in, much smaller shapes can be meant, so `least` says how many dots one needs.
const SLIVER = 60;
export const SPECK = 12;
export function shapeAt({ map, shapes, isLine, size }, x, y, least = SLIVER) {
  x = Math.round(x);
  y = Math.round(y);
  let best = 0, nearest = NEAR + 1;
  for (let dy = -NEAR; dy <= NEAR; dy++) {
    for (let dx = -NEAR; dx <= NEAR; dx++) {
      const far = Math.hypot(dx, dy), px = x + dx, py = y + dy;
      if (far >= nearest || px < 0 || py < 0 || px >= size || py >= size) continue;
      const i = py * size + px;
      if (isLine[i] || shapes[map[i]].dots < least) continue;
      best = map[i];
      nearest = far;
    }
  }
  return best;
}
