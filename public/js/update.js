// Notices when a newer version has been published. A Home Screen app can stay open for days, so it looks
// every time the app is opened again, not only when a page loads. The home page updates by itself.
// A game asks first, because some of them don't save a game in progress.
import { VERSION } from './version.js';

const label = document.querySelector('#version');
if (label) label.textContent = `Version ${VERSION}`;

const home = () => document.body.classList.contains('home');

async function published() {
  try {
    const response = await fetch('/js/version.js', { cache: 'no-store' });
    return response.ok ? (await response.text()).match(/VERSION = '([^']+)'/)?.[1] : undefined;
  } catch { return undefined; } // offline
}

// Reloads by itself only once for each version, so a reload that brings back the old one can't go round forever.
function firstTry(version) {
  try {
    if (sessionStorage.getItem('updating-to') === version) return false;
    sessionStorage.setItem('updating-to', version);
    return true;
  } catch { return false; }
}

let banner;
function ask() {
  if (banner) return;
  const button = (text, className, on) => {
    const b = document.createElement('button');
    Object.assign(b, { type: 'button', textContent: text, className });
    b.addEventListener('click', on);
    return b;
  };
  const words = document.createElement('p');
  words.textContent = home() ? 'There’s a new version!' : 'New version! Finish your game first.';
  banner = document.createElement('div');
  banner.className = 'update';
  banner.setAttribute('role', 'status');
  banner.append(words, button('Update', 'btn', () => location.reload()), button('Later', 'btn plain', () => { banner.remove(); banner = null; }));
  document.body.append(banner);
}

async function check() {
  if (document.hidden) return;
  const version = await published();
  if (!version || version === VERSION) return;
  const free = home() && !document.querySelector('.sheet:not([hidden])');
  if (free && firstTry(version)) location.reload();
  else ask();
}
document.addEventListener('visibilitychange', check);
addEventListener('pageshow', (e) => { if (e.persisted) check(); });
addEventListener('online', check);
check();

// Keep this address the same for every version. When sw.js is replaced, a page that is loading can miss it for a
// moment and get old files. Telling it the version is enough to have it save a fresh copy for offline play.
if ('serviceWorker' in navigator && isSecureContext) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
  navigator.serviceWorker.ready.then((r) => r.active.postMessage({ version: VERSION }));
}
