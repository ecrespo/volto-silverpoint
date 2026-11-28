// VOL-REQ-011, H-4: the conformance kit through the module entries the add-on resolves
// (@silverpoint/embed, which src/components/Block/binding.ts imports), in Node.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { conformance } = await import('@silverpoint/embed/conformance');
const { renderToSVG, VERSION } = await import('@silverpoint/embed');
const cases = require('@silverpoint/embed/conformance.json');
const result = await conformance((spec) => renderToSVG(spec).value.svg, undefined, cases);
console.log(`conformance ${cases.version} (@silverpoint/embed, Node): ${result.passed} passed, ${result.failed.length} failed`);
for (const f of result.failed) console.log(`  ${f.name}: expected ${f.expected}, got ${f.actual}`);
process.exit(result.failed.length === 0 && VERSION === cases.version ? 0 : 1);
