// Remembers the last few things that went wrong, on this device only, so a game that froze leaves a clue.
// Tapping the version on the home page shows them (js/problems.js).
import { VERSION } from './version.js';

const KEY = 'errors';
const KEPT = 5;

export function problems() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.filter((p) => p && typeof p.what === 'string') : [];
  } catch { return []; }
}
export function forget() {
  try { localStorage.removeItem(KEY); } catch { /* blocked */ }
}
const written = new Map(); // when each was last saved, so one that happens every frame isn't saved every frame
export function remember(error) {
  try {
    const what = String(error?.message ? `${error.name}: ${error.message}` : error).slice(0, 200);
    const at = (String(error?.stack ?? '').match(/[\w-]+\.js:\d+/g) ?? []).slice(0, 3).join(' < ');
    const id = `${location.pathname} ${what} ${at}`;
    if (Date.now() - (written.get(id) ?? -Infinity) < 5000) return;
    written.set(id, Date.now());
    const entry = { t: Date.now(), page: location.pathname, version: VERSION, what, at };
    localStorage.setItem(KEY, JSON.stringify([entry, ...problems()].slice(0, KEPT)));
  } catch { /* full or blocked: never make things worse */ }
}
addEventListener('error', (e) => remember(e.error ?? e.message));
addEventListener('unhandledrejection', (e) => remember(e.reason));
