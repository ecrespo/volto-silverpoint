import { PALETTE_NAMES } from '@silverpoint/core/palettes';

// src/spec/validate.ts

// src/util/closest.ts
function distance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[b.length];
}
function closest(word, candidates, limit2 = 3) {
  const max = Math.max(2, Math.floor(word.length / 3));
  return candidates.map((candidate, order) => ({ candidate, order, d: distance(word.toLowerCase(), candidate.toLowerCase()) })).filter((c) => c.d <= max).sort((x, y) => x.d - y.d || x.order - y.order).slice(0, limit2).map((c) => c.candidate);
}
function didYouMean(word, candidates) {
  const near = closest(word, candidates);
  if (near.length === 0) return "";
  return ` Did you mean ${near.map((n) => `"${n}"`).join(" or ")}?`;
}

// src/spec/charts.generated.ts
var CHART_PROPS = {
  "line-chart": ["xKey", "valueKey", "secondaryKey", "curve", "series", "connectNulls"],
  "bullet-chart": ["titleKey", "actualKey", "targetKey"],
  "pyramid-chart": ["labelKey", "widthKey", "toneKey"],
  "heatmap-chart": ["labelKey", "valuesKey", "scaleMax", "columnLabels"],
  "treemap-chart": ["labelKey", "shareKey", "columns", "rows"],
  "sankey-chart": ["sourceKey", "targetKey", "valueKey"],
  "activity-grid": ["dateKey", "countKey", "levelKey", "weeks"],
  "step-chart": ["xKey", "valueKey", "step"],
  "sparkline-rows": ["rows", "nameKey", "readoutKey", "seriesKey", "pointKey"],
  "kpi-card": ["valueKey", "metric", "delta", "deltaTone"],
  "bar-chart": ["xKey", "valueKey", "secondaryKey", "orientation"],
  "stacked-bar-chart": ["xKey", "keys", "names"],
  "composed-chart": ["xKey", "barKey", "lineKey", "showLine"],
  "waterfall-chart": ["stepKey", "baseKey", "deltaKey"],
  "funnel-chart": ["stageKey", "valueKey"],
  "candlestick-chart": ["timeKey", "openKey", "highKey", "lowKey", "closeKey", "bounds"],
  "area-chart": ["xKey", "valueKey", "curve"],
  "range-band-chart": ["xKey", "lowKey", "highKey"],
  "stream-chart": ["xKey", "keys", "stacked"],
  "scatter-chart": ["xKey", "yKey", "sizeKey", "sizeRange"],
  "bubble-chart": ["xKey", "yKey", "sizeKey", "sizeRange"],
  "donut-chart": ["nameKey", "valueKey", "centerValue", "centerLabel", "legend"],
  "radar-chart": ["subjectKey", "valueKey", "domain"],
  "polar-bar-chart": ["nameKey", "valueKey"],
  "radial-arc-group": ["nameKey", "valueKey"],
  "radial-rings": ["nameKey", "valueKey"],
  "gauge-arc": ["percent", "caption", "readout"],
  "meter-chart": ["percent", "caption", "readout"],
  "coxcomb-chart": ["nameKey", "valueKey", "startAngle"],
  "wind-rose": ["bearingKey", "valueKey", "sectors", "bins"],
  "volvelle-chart": ["rings", "indexRing", "indexValue"],
  "chord-ring": ["sourceKey", "targetKey", "valueKey", "maxCategories"],
  "orbit-chart": ["orbits", "markerKey", "periodKey"],
  "histogram-chart": ["valueKey", "bins", "cumulative", "orientation"],
  "ecdf-chart": ["valueKey", "groupKey", "markers"],
  "box-plot-chart": ["valueKey", "groupKey", "whisker", "outliers", "orientation"],
  "violin-chart": ["valueKey", "groupKey", "bandwidth", "quartiles", "orientation"],
  "ridgeline-chart": ["valueKey", "groupKey", "bandwidth", "overlap"],
  "beeswarm-chart": ["valueKey", "groupKey", "labelKey", "radius"],
  "lollipop-chart": ["xKey", "valueKey", "orientation", "sort"],
  "dumbbell-chart": ["labelKey", "startKey", "endKey", "names", "endMarker", "orientation"],
  "slope-chart": ["labelKey", "startKey", "endKey", "names"],
  "bump-chart": ["xKey", "seriesKey", "valueKey", "order", "series"],
  "error-bar-chart": ["labelKey", "estimateKey", "lowKey", "highKey", "reference", "orientation"],
  "interval-chart": ["laneKey", "startKey", "endKey", "labelKey", "axis"],
  "diverging-bar-chart": ["labelKey", "levels", "neutral", "percent"],
  "connected-scatter-chart": ["xKey", "yKey", "labelKey", "arrows"],
  "waffle-chart": ["nameKey", "valueKey", "cells", "columns"],
  "marimekko-chart": ["columnKey", "segmentKey", "valueKey"],
  "squarified-treemap": ["idKey", "parentKey", "labelKey", "valueKey", "depth", "rootId"],
  "sunburst-chart": ["idKey", "parentKey", "labelKey", "valueKey", "depth", "rootId"],
  "tree-chart": ["idKey", "parentKey", "labelKey", "valueKey", "orientation"],
  "parallel-coordinates-chart": ["labelKey", "dimensions", "domains"],
  "polar-line-chart": ["angleKey", "valueKey", "period", "startAngle"],
  "polar-scatter-chart": ["angleKey", "radiusKey", "sizeKey", "period"],
  "density-bin-chart": ["xKey", "yKey", "binShape", "binSize"],
  "contour-chart": ["source", "xKey", "yKey", "valueKey", "levels", "filled"],
  "delaunay-chart": ["xKey", "yKey", "labelKey", "mesh"],
  "vector-field-chart": ["xKey", "yKey", "uKey", "vKey", "scale"],
  "network-chart": ["sourceKey", "targetKey", "valueKey", "nodes", "iterations"]
};
var COMMON_PROPS = ["data", "ground", "substrate", "mode", "palette", "seed", "id", "height", "width", "chrome", "hatchFill", "title", "badge", "value", "unit", "footerLeft", "footerRight", "label", "description", "dataTable", "locale", "numberFormat", "className"];

// src/spec/codes.ts
var EMBED_ERRORS = {
  SP030: {
    req: "REQ-635",
    what: "a spec exceeds 2 MB serialised, or its path data exceeds the path byte budget; it is refused",
    todo: "Send fewer rows, aggregate before charting, or use `hatchFill: 'tile'`"
  },
  SP031: {
    req: "REQ-668",
    what: "the embed client was given a spec that does not validate; the error figure is shown",
    todo: "Read the message: it names the field, the unknown chart with suggestions, or the undeclared props"
  }
};
function errorDiagnostic(code, chart, property, message) {
  const t = EMBED_ERRORS[code];
  return { code, severity: "error", message: `[${code}] ${chart}: ${t.what} (\`${property}\`). ${message} ${t.todo}. (${t.req})` };
}

// src/spec/limits.ts
var SPEC_BYTES = 2 * 1024 * 1024;
var WIDTH = { min: 160, max: 1600 };
var HEIGHT = { min: 90, max: 1200 };
var DEFAULT_WIDTH = 480;

// src/spec/validate.ts
var SPEC_KEYS = ["chart", "data", "props", "width", "height", "id", "ground", "substrate", "mode", "palette"];
var SPEC_OWN = ["data", "width", "height", "id", "ground", "substrate", "mode", "palette"];
var SPEC_ID = /^[A-Za-z0-9_.:-]+$/;
var MODES = ["ink", "precision"];
var own = (o, key) => Object.prototype.hasOwnProperty.call(o, key);
var isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var fail = (error) => ({ ok: false, error, diagnostics: [] });
var shape = (message) => fail({ kind: "shape", message });
function validateSpec(input, ranges = { width: WIDTH, height: HEIGHT }) {
  let value = input;
  let size;
  if (typeof input === "string") {
    size = input.length;
    if (size > SPEC_BYTES) return limit(size);
    try {
      value = JSON.parse(input);
    } catch (e) {
      return fail({ kind: "json", message: `The spec is not JSON: ${e.message}` });
    }
  } else {
    try {
      size = JSON.stringify(input)?.length ?? 0;
    } catch (e) {
      return fail({ kind: "json", message: `The spec cannot be written as JSON: ${e.message}` });
    }
    if (size > SPEC_BYTES) return limit(size);
  }
  if (!isObject(value)) return shape("The spec must be one JSON object.");
  value = Object.fromEntries(Object.entries(value).filter(([, field]) => field !== void 0));
  if (!isObject(value)) return shape("The spec must be one JSON object.");
  for (const key of Object.keys(value)) {
    if (!SPEC_KEYS.includes(key)) return shape(`\`${key}\` is not a field of a spec; use ${SPEC_KEYS.map((k) => `\`${k}\``).join(", ")}.`);
  }
  const v = value;
  if (typeof v.chart !== "string") return shape('`chart` must name a chart, such as "bar-chart".');
  if (own(v, "props") && !isObject(v.props)) return shape("`props` must be an object.");
  for (const key of ["width", "height"]) {
    if (own(v, key) && (typeof v[key] !== "number" || !Number.isFinite(v[key]))) return shape(`\`${key}\` must be a number.`);
  }
  if (own(v, "id") && (typeof v.id !== "string" || !SPEC_ID.test(v.id))) return shape("`id` must use letters, digits, '_', '.', ':' or '-'.");
  for (const key of ["ground", "substrate"]) {
    if (own(v, key) && typeof v[key] !== "string") return shape(`\`${key}\` must be a name.`);
  }
  if (own(v, "mode") && !MODES.includes(v.mode)) return shape(`\`mode\` must be ${MODES.map((m) => `"${m}"`).join(" or ")}.`);
  if (own(v, "palette") && typeof v.palette !== "string" && !isObject(v.palette)) return shape("`palette` must be a preset name or a palette object.");
  if (typeof v.palette === "string" && !PALETTE_NAMES.includes(v.palette)) return shape(`\`palette\` "${v.palette}" is not a preset.${didYouMean(v.palette, PALETTE_NAMES)}`);
  const props = v.props ?? {};
  for (const key of SPEC_OWN) if (own(props, key)) return shape(`Give \`${key}\` as a field of the spec, not in \`props\`.`);
  const declared = own(CHART_PROPS, v.chart) ? CHART_PROPS[v.chart] : void 0;
  if (!declared) return fail({ kind: "chart", chart: v.chart, suggestions: closest(v.chart, Object.keys(CHART_PROPS)) });
  const undeclared = Object.keys(props).filter((k) => !declared.includes(k) && !COMMON_PROPS.includes(k));
  if (undeclared.length > 0) return fail({ kind: "prop", props: undeclared });
  const width = v.width;
  const height = v.height;
  const badWidth = width !== void 0 && (width < ranges.width.min || width > ranges.width.max);
  const badHeight = height !== void 0 && (height < ranges.height.min || height > ranges.height.max);
  if (badWidth || badHeight) return fail({ kind: "size", ...badWidth ? { width } : {}, ...badHeight ? { height } : {} });
  return { ok: true, value: v, diagnostics: [] };
}
function limit(size) {
  const message = `The spec is ${size} characters serialised; the limit is ${SPEC_BYTES}.`;
  return { ok: false, error: { kind: "limit", message }, diagnostics: [errorDiagnostic("SP030", "spec", "data", message)] };
}
function specErrorMessage(error, chart) {
  switch (error.kind) {
    case "json":
    case "shape":
    case "limit":
    case "diagnostic":
      return error.message;
    case "chart":
      return `unknown chart "${error.chart}".${didYouMean(error.chart, Object.keys(CHART_PROPS))}`;
    case "prop": {
      const names = [...CHART_PROPS[chart ?? ""] ?? [], ...COMMON_PROPS];
      const near = error.props.map((p) => closest(p, names)[0]).filter((n) => n !== void 0);
      const hint = near.length === 0 ? "" : ` Did you mean ${near.map((n) => `"${n}"`).join(" or ")}?`;
      return `${chart ?? "the chart"} does not declare ${error.props.map((p) => `"${p}"`).join(", ")}.${hint}`;
    }
    case "size": {
      const parts = [
        ...error.width === void 0 ? [] : [`width ${error.width} is outside ${WIDTH.min}..${WIDTH.max}`],
        ...error.height === void 0 ? [] : [`height ${error.height} is outside ${HEIGHT.min}..${HEIGHT.max}`]
      ];
      return `${parts.join("; ")}.`;
    }
    case "role":
      return [
        ...error.missing.length === 0 ? [] : [`no column for the required role${error.missing.length > 1 ? "s" : ""} ${error.missing.map((r) => `"${r}"`).join(", ")}`],
        ...error.unknownColumns.length === 0 ? [] : [`the table has no column ${error.unknownColumns.map((c) => `"${c}"`).join(", ")}`]
      ].join("; ") + ".";
  }
}

export { DEFAULT_WIDTH, closest, errorDiagnostic, specErrorMessage, validateSpec };
//# sourceMappingURL=chunk-LN5NAHZI.js.map
//# sourceMappingURL=chunk-LN5NAHZI.js.map