// Gives the site a new version if anything in it changed: node scripts/version.mjs
// iPads compare public/js/version.js with their own to know when to update.
import { createHash } from 'crypto';
import { readFileSync, readdirSync, writeFileSync } from 'fs';
import { join, relative } from 'path';
import { fileURLToPath } from 'url';

const site = fileURLToPath(new URL('../public', import.meta.url));
const file = join(site, 'js/version.js');

// A short code for everything the games are made of. Link previews don't count.
export function fingerprint() {
  const hash = createHash('sha256');
  const files = readdirSync(site, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && !f.name.startsWith('.'))
    .map((f) => relative(site, join(f.parentPath, f.name))).filter((f) => f !== 'js/version.js' && !f.startsWith('share/')).sort();
  for (const f of files) hash.update(f).update('\0').update(readFileSync(join(site, f))).update('\0');
  return hash.digest('hex').slice(0, 7);
}
export function current() {
  try { return readFileSync(file, 'utf8').match(/VERSION = '([^']+)'/)?.[1] ?? ''; } catch { return ''; }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const print = fingerprint();
  if (current().endsWith(`-${print}`)) console.log('Nothing changed, still', current());
  else {
    const now = new Date();
    const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    writeFileSync(file, `// Written by scripts/version.mjs. Don't edit it.\nexport const VERSION = '${day}-${print}';\n`);
    console.log('Now', current());
  }
}
