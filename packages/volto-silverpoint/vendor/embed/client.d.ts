export { CHART_SLUGS, HTMLOptions, STANDALONE_INTEGRITY, SVGOptions, VERSION, renderSpec, renderToHTML, renderToSVG, specErrorMessage, validateSpec } from './index.js';
import { ActiveItem, Geometry } from '@silverpoint/core';
import { PaletteName, Palette } from '@silverpoint/core/palettes';
import { C as ChartSpec, E as EmbedDiagnostic } from './types-DIxV3Dgv.js';
export { S as SpecError, a as SpecResult } from './types-DIxV3Dgv.js';
import '@silverpoint/grounds';

/**
 * `mount` (REQ-636, REQ-638..REQ-643, REQ-668; DD-064): a chart root under a target, drawn by the
 * one pipeline and bound to the core's interaction reducer, as the adapters' client chart is —
 * `create-chart.tsx` without React. Ids count mounts in document order (`sp-embed-<n>`).
 */

interface AppearanceDefaults {
    readonly ground?: string;
    readonly substrate?: string;
    readonly mode?: 'ink' | 'precision';
    readonly palette?: PaletteName | Palette;
}
interface MountOptions {
    readonly onActiveChange?: (item: ActiveItem | null) => void;
    readonly onSelect?: (item: ActiveItem) => void;
    /** `console.warn` / `console.error` when absent, outside production. */
    readonly onDiagnostic?: (diagnostic: EmbedDiagnostic) => void;
    /** Defaults under the spec's own fields (the host's theme). */
    readonly appearance?: AppearanceDefaults;
    /** Default `'adopt'` (REQ-643). */
    readonly styles?: 'adopt' | 'none';
    /** Default `'embedded'` in a `full` file, `'none'` otherwise (REQ-647). */
    readonly fonts?: 'embedded' | 'none';
    readonly locale?: string;
}
interface ChartMount {
    /** The chart root, or the error figure while the spec is invalid. */
    readonly element: HTMLElement;
    update(spec: ChartSpec | string, options?: Pick<MountOptions, 'appearance'>): void;
    /** `null` while showing the error figure. */
    getGeometry(): Geometry | null;
    /** Canonical markup; with `standalone`, the ground's stylesheet inside it. */
    toSVGString(options?: {
        readonly standalone?: boolean;
    }): string;
    destroy(): void;
}
/** Where the root goes when it is not the target itself (the element's shadow root, DD-070). */
interface MountPlacement {
    readonly into?: Element | ShadowRoot;
}
declare function mount(target: Element, spec: ChartSpec | string, options?: MountOptions & MountPlacement): ChartMount;

/** `mountAll` (REQ-646): every `[data-sp-embed]` holding a JSON spec, not mounted yet. Idempotent. */

declare function mountAll(root?: ParentNode, options?: MountOptions): ChartMount[];

/**
 * `<silverpoint-chart>` (REQ-645, DD-070): the spec from a JSON child or the `spec` property,
 * attributes over its fields, light DOM by default. Upgraded at its start tag the element is still
 * empty (PoC F-P1), so it waits for its JSON child and reads it once it parses.
 */

declare const ELEMENT_NAME = "silverpoint-chart";
/** Defines the element; idempotent, and a no-op without `customElements`. */
declare function defineElement(name?: string): void;

interface HostTheme {
    readonly background: string;
    readonly foreground?: string;
    readonly highContrast?: boolean;
}
interface Appearance {
    readonly ground: string;
    readonly substrate: string;
    readonly mode: 'ink' | 'precision';
}
declare function hostAppearance(host: HostTheme): Appearance;

export { type Appearance, type AppearanceDefaults, type ChartMount, ChartSpec, ELEMENT_NAME, EmbedDiagnostic, type HostTheme, type MountOptions, defineElement, hostAppearance, mount, mountAll };
