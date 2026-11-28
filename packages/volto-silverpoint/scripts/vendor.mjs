// Vendors @silverpoint/embed X.Y.Z's module entries — the main, /client, /hosts and /conformance
// entries with their chunks and types, unmodified (H-1) — into vendor/embed/, until @silverpoint/embed
// is on npm and can be a dependency (VOL-D1). Each file's SHA-384 goes into vendor/embed/VENDORED.json.
//   node scripts/vendor.mjs --from PATH   a silverpoint checkout, after `pnpm build`
//   node scripts/vendor.mjs X.Y.Z         the npm tarball of @silverpoint/embed X.Y.Z
//   node scripts/vendor.mjs --check       the files against VENDORED.json and the version pins
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'vendor/embed');
const WANTED = (name) => /^(index|client|hosts|conformance)\.(js|js\.map|d\.ts)$|^chunk-[\w-]+\.js(\.map)?$|^types-[\w-]+\.d\.ts$|^(host-catalog|conformance|integrity)\.json$/.test(name);
const sha = (path) => `sha384-${createHash('sha384').update(readFileSync(path)).digest('base64')}`;

function check() {
  const problems = [];
  const lock = JSON.parse(readFileSync(join(OUT, 'VENDORED.json'), 'utf8'));
  for (const [name, digest] of Object.entries(lock.files)) if (sha(join(OUT, name)) !== digest) problems.push(`${name} changed since it was vendored`);
  const catalog = JSON.parse(readFileSync(join(OUT, 'host-catalog.json'), 'utf8'));
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  if (lock.version !== catalog.version) problems.push(`VENDORED.json ${lock.version} is not the catalog's ${catalog.version}`);
  if (pkg.silverpoint.engine !== catalog.version) problems.push(`package.json silverpoint.engine ${pkg.silverpoint.engine} is not ${catalog.version}`);
  if (pkg.dependencies['@silverpoint/react'] !== catalog.version) problems.push(`@silverpoint/react ${pkg.dependencies['@silverpoint/react']} is not ${catalog.version} (H-2: one version)`);
  return problems;
}

if (process.argv[2] === '--check') {
  const problems = check();
  for (const p of problems) console.log('✗', p);
  console.log(problems.length === 0 ? 'vendor ok' : `${problems.length} problem(s)`);
  process.exit(problems.length === 0 ? 0 : 1);
}
let dist;
const tmp = mkdtempSync(join(tmpdir(), 'sp-embed-'));
if (process.argv[2] === '--from') dist = join(process.argv[3], 'packages/embed/dist');
else if (process.argv[2]) {
  execFileSync('npm', ['pack', `@silverpoint/embed@${process.argv[2]}`, '--pack-destination', tmp], { stdio: 'inherit' });
  execFileSync('tar', ['-xzf', join(tmp, readdirSync(tmp).find((f) => f.endsWith('.tgz'))), '-C', tmp]);
  dist = join(tmp, 'package/dist');
} else throw new Error('give X.Y.Z, --from PATH or --check');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const files = {};
for (const name of readdirSync(dist).filter(WANTED).sort()) {
  copyFileSync(join(dist, name), join(OUT, name));
  files[name] = sha(join(OUT, name));
}
const { version } = JSON.parse(readFileSync(join(OUT, 'host-catalog.json'), 'utf8'));
// The entries are ES modules; this marks them so for Node in a package without "type".
writeFileSync(join(OUT, 'package.json'), '{ "type": "module" }\n');
writeFileSync(join(OUT, 'VENDORED.json'), `${JSON.stringify({ version, files }, null, 2)}\n`);
rmSync(tmp, { recursive: true, force: true });
console.log(`vendored @silverpoint/embed ${version} (${Object.keys(files).length} files); now run: npm run generate`);
