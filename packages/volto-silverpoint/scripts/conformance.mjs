// VOL-REQ-011, H-4: the conformance kit through the module entries the add-on resolves (vendor/embed/,
// which src/components/Block/binding.ts imports), in Node.
import { readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const { conformance } = await import(new URL('vendor/embed/conformance.js', root).href);
const { renderToSVG, VERSION } = await import(new URL('vendor/embed/index.js', root).href);
const cases = JSON.parse(readFileSync(new URL('vendor/embed/conformance.json', root), 'utf8'));
const result = await conformance((spec) => renderToSVG(spec).value.svg, undefined, cases);
console.log(`conformance ${cases.version} (vendor/embed, Node): ${result.passed} passed, ${result.failed.length} failed`);
for (const f of result.failed) console.log(`  ${f.name}: expected ${f.expected}, got ${f.actual}`);
process.exit(result.failed.length === 0 && VERSION === cases.version ? 0 : 1);
