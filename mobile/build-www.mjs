// Copies the app's pages into the phone app. One source for web and phone: TaybClaud/my (set TAYBCLAUD to its folder).
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const src = process.env.TAYBCLAUD || join(here, '..', '..', 'taybclaud');
if (!existsSync(join(src, 'my', 'app.js'))) { console.error('TaybClaud not found at ' + src + '. Set TAYBCLAUD.'); process.exit(1); }
const www = join(here, 'www');
rmSync(www, { recursive: true, force: true }); mkdirSync(join(www, 'my'), { recursive: true });
for (const f of ['app.js', 'app.css', 'native.js', 'team']) cpSync(join(src, 'my', f), join(www, 'my', f), { recursive: true });   // team = the support console on made-up data, for the stores' reviewers
// no web manifest and no install hints inside the phone app
const page = readFileSync(join(src, 'my', 'index.html'), 'utf8').replace(/<script>\s*\/\/ iPhone:[\s\S]*?<\/script>\s*/, '');
writeFileSync(join(www, 'index.html'), page); writeFileSync(join(www, 'my', 'index.html'), page);   // "/my/" is served from the root index.html
const used = new Set(); for (const f of ['index.html', 'my/app.js', 'my/app.css']) for (const m of readFileSync(join(www, f), 'utf8').matchAll(/["'(](\/images\/[\w./-]+)/g)) used.add(m[1]);
for (const i of used) { mkdirSync(dirname(join(www, i)), { recursive: true }); cpSync(join(src, i), join(www, i)); }
console.log('www ready: ' + used.size + ' images');
