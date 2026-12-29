// The offline list in sw.js names every file of the site, and every path in the code leads to a file.
import { existsSync, readFileSync, readdirSync } from 'fs';
import { dirname, join, relative } from 'path';
import { fileURLToPath } from 'url';
import { ok } from './check.mjs';
import { current, fingerprint } from '../scripts/version.mjs';
const site = fileURLToPath(new URL('../public', import.meta.url));
const files = readdirSync(site, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && !f.name.startsWith('.'))
  .map((f) => '/' + relative(site, join(f.parentPath, f.name)));
const list = [...readFileSync(site + '/sw.js', 'utf8').match(/const FILES = \[([^]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1].replace(/\/$/, '/index.html'));

const missing = files.filter((f) => !f.startsWith('/share/') && f !== '/sw.js' && !list.includes(f));
ok('every file is in the offline list', !missing.length, missing.join(' '));
const gone = list.filter((f) => !files.includes(f));
ok('every file in the offline list exists', !gone.length, gone.join(' '));
ok('nothing is listed twice', new Set(list).size === list.length);

const broken = [];
for (const file of files.filter((f) => /\.(js|html)$/.test(f))) {
  const text = readFileSync(site + file, 'utf8');
  const paths = file.endsWith('.js') ? [...text.matchAll(/^(?:import|export) [^;]*?from '([^']+)'/gm)].map((m) => join(dirname(file), m[1]))
    : [...text.matchAll(/(?:src|href)="(\/[^"]*)"/g)].map((m) => m[1].replace(/\/$/, '/index.html'));
  for (const path of paths) if (!existsSync(site + path)) broken.push(`${file} -> ${path}`);
}
ok('every import and link leads to a file', !broken.length, broken.join(', '));

ok('the version matches the files', current().endsWith(`-${fingerprint()}`), 'if not, run node scripts/version.mjs');
