import { C as ChartSpec } from './types-DIxV3Dgv.js';
import '@silverpoint/core/palettes';

/** The conformance kit's shapes (Data Model §2.44, API delta §15.4). */

interface ConformanceCase {
    readonly name: string;
    readonly spec: ChartSpec;
    /** SHA-256, hex, of the UTF-8 bytes of `renderToSVG(spec).svg` with default options. */
    readonly sha256: string;
}
interface Conformance {
    readonly version: string;
    readonly cases: readonly ConformanceCase[];
}

declare const CONFORMANCE: Conformance;
declare function conformance(render: (spec: ChartSpec) => string | Promise<string>, hash?: (text: string) => string | Promise<string>, cases?: Conformance): Promise<{
    readonly passed: number;
    readonly failed: readonly {
        name: string;
        expected: string;
        actual: string;
    }[];
}>;

export { CONFORMANCE, type Conformance, type ConformanceCase, conformance };
