// H-2: one pinned version of one silverpoint line. Every @silverpoint/* dependency, silverpoint.engine
// and the installed packages (the host catalog the schema is generated from included) are that version.
//   node scripts/pins.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const { line, engine } = pkg.silverpoint;
const problems = [];
if (!engine.startsWith(`${line}.`)) problems.push(`silverpoint.engine ${engine} is not on line ${line}`);
const deps = Object.entries(pkg.dependencies).filter(([name]) => name.startsWith('@silverpoint/'));
if (!deps.some(([name]) => name === '@silverpoint/embed')) problems.push('@silverpoint/embed is not a dependency');
for (const [name, range] of deps) {
  if (range !== engine) problems.push(`${name} ${range} is not ${engine}`);
  const installed = require(`${name}/package.json`).version;
  if (installed !== engine) problems.push(`${name} installed is ${installed}, not ${engine}`);
}
const catalog = require('@silverpoint/embed/host-catalog.json');
if (catalog.version !== engine) problems.push(`the host catalog is ${catalog.version}, not ${engine}`);
for (const p of problems) console.log('✗', p);
console.log(problems.length === 0 ? `pins ok (silverpoint ${engine})` : `${problems.length} problem(s)`);
process.exit(problems.length === 0 ? 0 : 1);
