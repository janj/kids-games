// Lets pictures and canvases use the colors in css/theme.css.
const css = getComputedStyle(document.documentElement);
const known = new Map();

// theme('gold') is the color; theme('gold', 0.5) is the same color, half see-through.
export function theme(name, alpha = 1) {
  const key = `${name}/${alpha}`;
  if (known.has(key)) return known.get(key);
  let color = css.getPropertyValue(`--${name}`).trim();
  if (!color) console.error(`css/theme.css has no --${name}`);
  if (alpha < 1) color = `rgba(${[1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).join()},${alpha})`;
  // Animated see-through colors would fill this up.
  if (known.size < 500) known.set(key, color);
  return color;
}
// Pictures write a color as $gold.
export const paint = (markup) => markup.replace(/\$([a-z][a-z0-9-]*)/g, (_, name) => theme(name));
