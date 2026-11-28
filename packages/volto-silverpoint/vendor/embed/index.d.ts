import { a as SpecResult, C as ChartSpec } from './types-DIxV3Dgv.js';
export { E as EmbedDiagnostic, S as SpecError } from './types-DIxV3Dgv.js';
import { RenderEnvironment, RenderedChart } from '@silverpoint/grounds';
import '@silverpoint/core/palettes';

interface SVGOptions {
    /** EB Garamond 400 as a data URI, as `render_chart` does. */
    readonly embedFonts?: boolean;
}

interface HTMLOptions {
    /** `document`: `<!doctype html>` …; `fragment`: one `<div>` to place in a page. Default `document`. */
    readonly as?: 'document' | 'fragment';
    /** Adds the spec as JSON and `data-sp-embed`, so a client on the page mounts it. Default `false`. */
    readonly interactive?: boolean;
    /** With `interactive`: where the standalone file comes from. Default `none` (the page loads it). */
    readonly script?: {
        readonly src: string;
        readonly integrity?: string;
    } | {
        readonly inline: string;
    } | 'none';
    /** `inline` (default) writes the stylesheet in a `<style>`; `none` leaves styling to the page or the client. */
    readonly styles?: 'inline' | 'none';
    readonly embedFonts?: boolean;
    /** The document's `<title>`; the chart's name when absent. */
    readonly title?: string;
    /** Default `"en"`. */
    readonly lang?: string;
}

/** Ranges are a parameter so the deck can share this function after D11 (analyze A-03). */
interface Ranges {
    readonly width: {
        readonly min: number;
        readonly max: number;
    };
    readonly height: {
        readonly min: number;
        readonly max: number;
    };
}
declare function validateSpec(input: unknown, ranges?: Ranges): SpecResult<ChartSpec>;
/** The sentence for an error, naming the closest valid names (REQ-591's wording, REQ-668). */
declare function specErrorMessage(error: Extract<SpecResult<ChartSpec>, {
    ok: false;
}>['error'], chart?: string): string;

/**
 * `renderSpec` (DD-061, Art. 2): the recipe by slug, then the grounds' one pipeline, `renderChart`.
 * The props are assembled exactly as `render_chart` assembled them (REQ-660), so the bytes match.
 */

declare function renderSpec(input: ChartSpec | string, environment?: Partial<RenderEnvironment>): SpecResult<RenderedChart>;

/**
 * Slug → recipe (DD-061): the 60 recipes imported by name from the generated list, so a bundle
 * keeps the recipes and drops the rest of the core (DD-062). The third and last copy of this map:
 * the MCP is re-pointed here (T-318) and the deck moves in a later delta (D11).
 */

declare const CHART_SLUGS: readonly string[];

/** The library version this package is (REQ-651). */
declare const VERSION = "0.10.1";

/**
 * The standalone files' SHA-384 digests (REQ-651), for code that writes a `<script integrity>` —
 * the MCP's `generate_code { framework: 'html' }` (REQ-662). The build writes the values into
 * `dist` after hashing the files (`scripts/after-build.mjs`); read from the sources, before a build,
 * the record holds only its marker and every lookup is `undefined`.
 */
declare const STANDALONE_INTEGRITY: Readonly<Record<string, string>>;

/** `render_chart`'s render: the canonical SVG with the ground's stylesheet (REQ-632, REQ-660). */
declare const renderToSVG: (spec: ChartSpec | string, options?: SVGOptions) => SpecResult<{
    svg: string;
    width: number;
    height: number;
}>;
/** The chart root as a document or fragment, static or for a client to mount (REQ-633). */
declare const renderToHTML: (spec: ChartSpec | string, options?: HTMLOptions) => SpecResult<{
    html: string;
}>;

export { CHART_SLUGS, ChartSpec, type HTMLOptions, STANDALONE_INTEGRITY, type SVGOptions, SpecResult, VERSION, renderSpec, renderToHTML, renderToSVG, specErrorMessage, validateSpec };
