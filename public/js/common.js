import './errors.js';
import { svg } from './art.js';
import './update.js';

// Saved on this device only. Private browsing may refuse; the games still work.
export function load(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* full or blocked */ }
}

export function paintArt(root = document) {
  for (const el of root.querySelectorAll('[data-art]')) el.innerHTML = svg(el.dataset.art);
}

// Sounds are made in code: PageSpots doesn't host audio files.
let audio;
let muted = load('muted', false);
export const isMuted = () => muted;
function wake() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audio ??= new Ctx();
  if (audio.state !== 'running') audio.resume().catch(() => {});
}
// Safari only allows sound after a tap, and suspends it when the app is left.
for (const type of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(type, wake, { capture: true, passive: true });

function note(from, to, start, length, type = 'sine', volume = 0.2) {
  if (muted || !audio || audio.state !== 'running') return;
  const at = audio.currentTime + start;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + length + 0.02);
}
export const sounds = {
  tone: (hz, type = 'triangle') => note(hz, hz, 0, 0.26, type, 0.16),
  drum: () => note(150, 45, 0, 0.16, 'sine', 0.45),
  horn: () => { note(311, 311, 0, 0.7, 'triangle', 0.09); note(370, 370, 0, 0.7, 'triangle', 0.09); note(466, 466, 0, 0.7, 'triangle', 0.09); },
  tap: () => note(420, 620, 0, 0.09),
  pop: () => note(500, 1100, 0, 0.11),
  match: () => { note(660, 660, 0, 0.14, 'triangle'); note(990, 990, 0.1, 0.22, 'triangle'); },
  oops: () => note(230, 110, 0, 0.28, 'triangle', 0.3),
  win: () => [523, 659, 784, 1047].forEach((f, i) => note(f, f, i * 0.12, 0.3, 'triangle')),
};

paintArt();

const soundButton = document.querySelector('#sound');
if (soundButton) {
  const show = () => {
    soundButton.innerHTML = svg(muted ? 'muted' : 'sound');
    soundButton.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
  };
  soundButton.addEventListener('click', () => { muted = !muted; save('muted', muted); show(); sounds.tap(); });
  show();
}

// No pinch zoom or long-press menus in the middle of a game.
document.addEventListener('gesturestart', (e) => e.preventDefault());
// Nor double-tap zoom. The touch-action styles should be enough, but Safari has let some through. Stopping a touch
// also stops its click, so buttons are left alone, except Stack's, which act as soon as they are touched.
let lifted = -Infinity;
document.addEventListener('touchend', (e) => {
  const quick = e.timeStamp - lifted < 400;
  lifted = e.timeStamp;
  if (quick && e.cancelable && (e.target.closest('[data-act]') || !e.target.closest('button, a, input, textarea, label'))) e.preventDefault();
}, { passive: false });
document.addEventListener('contextmenu', (e) => { if (!e.target.closest('input, textarea')) e.preventDefault(); });
