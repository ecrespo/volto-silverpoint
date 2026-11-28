import { renderSpec, GROUND_CSS } from './chunk-HWM2EKXA.js';
export { CHART_SLUGS, STANDALONE_INTEGRITY, VERSION, renderSpec, renderToHTML, renderToSVG } from './chunk-HWM2EKXA.js';
import { specErrorMessage, errorDiagnostic, validateSpec } from './chunk-LN5NAHZI.js';
export { specErrorMessage, validateSpec } from './chunk-LN5NAHZI.js';
import { FORCED_PRECISION_QUERY, sameActive, readout, reduceInteraction } from '@silverpoint/core';
import { listGrounds, toSVGString } from '@silverpoint/grounds';

// src/client/dom.ts
var SVG = "http://www.w3.org/2000/svg";
function element(document2, ns, name, attrs, text) {
  const node = ns ? document2.createElementNS(ns, name) : document2.createElement(name);
  for (const [k, v] of attrs) if (v !== null && v !== void 0) node.setAttribute(k, v);
  if (text !== void 0) node.textContent = text;
  return node;
}
function declare(node, declarations) {
  const style = node.style;
  for (const part of declarations.split(";")) {
    const at = part.indexOf(":");
    if (at > 0) style.setProperty(part.slice(0, at).trim(), part.slice(at + 1).trim());
  }
}
var pathNode = (document2, p) => element(document2, SVG, "path", [["d", p.d], ["part", p.part], ["data-role", p.role], ["data-paint", p.paint], ["data-dash", p.dash], ["data-weight", p.weight], ["fill", p.fill]]);
function svgNode(document2, rendered) {
  const { view } = rendered;
  const s = view.svg;
  const svg = element(document2, SVG, "svg", [["xmlns", SVG], ["viewBox", s.viewBox], ["width", s.width], ["height", s.height], ["class", s.class], ["data-substrate", s.substrate], ["data-mode", s.mode], ["role", s.role], ["aria-labelledby", s.labelledby]]);
  if (rendered.style) declare(svg, rendered.style);
  svg.append(element(document2, SVG, "title", [["id", view.title.id]], view.title.text), element(document2, SVG, "desc", [["id", view.desc.id]], view.desc.text));
  if (view.patterns.length > 0) {
    const defs = element(document2, SVG, "defs", []);
    for (const p of view.patterns) {
      const pattern = element(document2, SVG, "pattern", [["id", p.id], ["width", p.width], ["height", p.height], ["patternUnits", "userSpaceOnUse"], ["patternTransform", p.transform]]);
      pattern.append(...p.paths.map((path) => pathNode(document2, path)));
      defs.append(pattern);
    }
    svg.append(defs);
  }
  svg.append(...view.paths.map((path) => pathNode(document2, path)));
  for (const t of view.texts) svg.append(element(document2, SVG, "text", [["x", t.x], ["y", t.y], ["part", t.part], ["data-kind", t.kind], ["text-anchor", t.anchor]], t.text));
  return svg;
}
function tableNode(document2, rendered) {
  if (rendered.dataTable === "none") return null;
  const t = rendered.table;
  const box = element(document2, null, "div", [["class", "sp-table-box"], ["data-visibility", rendered.dataTable]]);
  const table = element(document2, null, "table", [["class", "sp-table"], ["id", rendered.ids.table], ["data-visibility", rendered.dataTable]]);
  const head = element(document2, null, "tr", []);
  head.append(...t.columns.map((c) => element(document2, null, "th", [["scope", "col"]], String(c))));
  const thead = element(document2, null, "thead", []);
  thead.append(head);
  const tbody = element(document2, null, "tbody", []);
  for (const row of t.rows) {
    const tr = element(document2, null, "tr", []);
    tr.append(...row.map((cell, i) => i === 0 ? element(document2, null, "th", [["scope", "row"]], String(cell)) : element(document2, null, "td", [], String(cell))));
    tbody.append(tr);
  }
  table.append(element(document2, null, "caption", [], t.caption), thead, tbody);
  box.append(table);
  return box;
}
function applyRoot(root, rendered) {
  root.setAttribute("class", `sp-root sp-ground-${rendered.ground}`);
  root.setAttribute("data-substrate", rendered.substrate);
  root.setAttribute("data-chrome", rendered.chrome);
  root.setAttribute("data-status", rendered.status);
  root.removeAttribute("style");
  if (rendered.style) declare(root, rendered.style);
  root.setAttribute("tabindex", "0");
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", rendered.name);
}
function overlayNodes(document2, rendered, current) {
  const marker = element(document2, SVG, "svg", [["class", "sp-marker"], ["viewBox", rendered.view.svg.viewBox], ["aria-hidden", "true"], ["focusable", "false"]]);
  marker.append(element(document2, SVG, "path", [["d", current.marker.d]]));
  const box = element(document2, null, "div", [["class", "sp-readout"], ["aria-hidden", "true"]]);
  box.style.setProperty("left", current.left);
  box.style.setProperty("top", current.top);
  box.append(element(document2, null, "span", [["class", "sp-readout-heading"]], current.heading), document2.createTextNode(current.text));
  return [marker, box];
}
function errorFigure(document2, message) {
  const figure = element(document2, null, "figure", [["class", "sp-embed-error"], ["role", "alert"], ["part", "sp-embed-error"]]);
  figure.append(element(document2, null, "figcaption", [], message));
  return figure;
}
function sameTree(a, b) {
  if (a.nodeType !== b.nodeType) return false;
  if (a.nodeType === 3) return a.textContent === b.textContent;
  if (a.nodeType !== 1) return true;
  const x = a;
  const y = b;
  if (x.localName !== y.localName) return false;
  const attrs = (e) => [...e.attributes].filter((attr) => attr.name !== "xmlns").map((attr) => `${attr.name}=${attr.name === "style" ? styleKey(attr.value) : attr.value}`).sort().join("\0");
  if (attrs(x) !== attrs(y)) return false;
  const kids = (e) => [...e.childNodes].filter((n) => n.nodeType === 1 || n.nodeType === 3 && n.textContent !== "");
  const xs = kids(x);
  const ys = kids(y);
  return xs.length === ys.length && xs.every((n, i) => sameTree(n, ys[i]));
}
var styleKey = (value) => value.split(";").map((d) => d.trim().replace(/\s*:\s*/, ":")).filter(Boolean).sort().join(";");

// src/client/fonts.ts
var embedded;
function fontsFor(option) {
  const wanted = option ?? ("none");
  return wanted === "embedded" && embedded ? embedded : "";
}

// src/client/styles.ts
var adopted = /* @__PURE__ */ new WeakMap();
function adoptStyles(node, fonts) {
  const found = node.getRootNode();
  if (found.nodeType !== 9 && !(found.nodeType === 11 && "host" in found)) return;
  const root = found;
  const done = adopted.get(root) ?? /* @__PURE__ */ new Set();
  adopted.set(root, done);
  const parts = [...[], ...!done.has("ground") ? [["ground", GROUND_CSS]] : []];
  if (parts.length === 0) return;
  const text = parts.map(([, css]) => css).join("");
  for (const [name] of parts) done.add(name);
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(text);
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  } catch {
    const isDocument = root.nodeType === 9;
    const owner = isDocument ? root : root.ownerDocument;
    const style = owner.createElement("style");
    style.setAttribute("data-sp-embed", "");
    style.textContent = text;
    (isDocument ? root.head : root).append(style);
  }
}

// src/client/mount.ts
var mounts = 0;
var MOUNTED = /* @__PURE__ */ new WeakMap();
var SERVER_ROOT = ":scope > .sp-root";
function withAppearance(spec, appearance) {
  if (!appearance || typeof spec === "string") return spec;
  return { ...appearance, ...spec };
}
function resolve(spec, appearance) {
  if (typeof spec !== "string" || !appearance) return withAppearance(spec, appearance);
  const valid = validateSpec(spec);
  return valid.ok ? withAppearance(valid.value, appearance) : spec;
}
function mount(target, spec, options = {}) {
  const document2 = target.ownerDocument;
  const container = options.into ?? target;
  let appearance = options.appearance;
  let current = spec;
  let active = null;
  let rendered = null;
  let measured;
  let figure = null;
  const server = container instanceof Element ? container.querySelector(SERVER_ROOT) : container.querySelector(":scope > .sp-root");
  const serverId = server?.querySelector("svg.sp-chart > title")?.id.replace(/-title$/, "");
  const id = serverId || `sp-embed-${++mounts}`;
  const root = server ?? document2.createElement("div");
  let adoptedServer = server !== null;
  const live = () => {
    let node = root.querySelector(":scope > .sp-live");
    if (!node) {
      node = document2.createElement("div");
      node.setAttribute("class", "sp-live");
      node.setAttribute("aria-live", "polite");
    }
    return node;
  };
  if (options.styles !== "none") adoptStyles(container instanceof Element ? container : container.host, fontsFor(options.fonts));
  if (container instanceof ShadowRoot && options.styles !== "none") adoptStyles(container.firstChild ?? container.appendChild(document2.createComment("silverpoint")), fontsFor(options.fonts));
  const report = (diagnostic) => {
    if (options.onDiagnostic) options.onDiagnostic(diagnostic);
    else if (process.env.NODE_ENV !== "production") (diagnostic.severity === "error" ? console.error : console.warn)(diagnostic.message);
    target.dispatchEvent(new CustomEvent("sp-diagnostic", { bubbles: true, composed: true, detail: diagnostic }));
  };
  const forced = typeof matchMedia === "function" ? matchMedia(FORCED_PRECISION_QUERY) : null;
  const paint = () => {
    if (!rendered) return;
    for (const old of root.querySelectorAll(":scope > svg.sp-marker, :scope > .sp-readout")) old.remove();
    const region = live();
    const now = active ? readout(rendered, active) : null;
    region.textContent = now ? now.announcement : "";
    if (now) for (const node of overlayNodes(document2, rendered, now)) root.insertBefore(node, region);
    syncEscape();
  };
  const draw = () => {
    const result = renderSpec(resolve(current, appearance), {
      id,
      ...measured === void 0 ? {} : { width: measured },
      forcedPrecision: forced?.matches ?? false,
      ...options.locale === void 0 ? {} : { locale: options.locale }
    });
    for (const diagnostic of result.diagnostics) report(diagnostic);
    if (!result.ok) {
      const parsed = typeof current === "string" ? void 0 : current.chart;
      const message = specErrorMessage(result.error, parsed);
      rendered = null;
      active = null;
      root.remove();
      figure?.remove();
      figure = errorFigure(document2, message);
      container.append(figure);
      target.setAttribute("data-sp-embed-state", "error");
      report(errorDiagnostic("SP031", parsed ?? "spec", "spec", message));
      syncEscape();
      return;
    }
    figure?.remove();
    figure = null;
    const previous = active;
    rendered = result.value;
    if (adoptedServer) {
      const probe = document2.createElement("div");
      applyRoot(probe, rendered);
      probe.append(svgNode(document2, rendered));
      probe.append(live());
      const table = tableNode(document2, rendered);
      if (table) probe.append(table);
      if (!sameTree(probe, root)) {
        adoptedServer = false;
        for (const attr of [...root.attributes]) root.removeAttribute(attr.name);
        root.replaceChildren();
      }
    }
    if (!adoptedServer) {
      applyRoot(root, rendered);
      const region = live();
      const table = tableNode(document2, rendered);
      root.replaceChildren(svgNode(document2, rendered), region, ...table ? [table] : []);
    }
    adoptedServer = false;
    const kept = previous ? rendered.geometry.hitAreas.find((hit) => sameActive({ ...previous, seriesKey: hit.seriesKey, index: hit.index }, previous)) : void 0;
    active = kept ? { seriesKey: kept.seriesKey, index: kept.index, datum: kept.datum, value: kept.value, point: { x: kept.x, y: kept.y } } : null;
    if (!root.isConnected || root.parentNode !== container) container.append(root);
    target.setAttribute("data-sp-embed", "");
    target.setAttribute("data-sp-embed-state", "mounted");
    paint();
  };
  const dispatch = (event) => {
    if (!rendered) return false;
    const result = reduceInteraction(rendered.geometry, active, event);
    if (result.changed) {
      active = result.active;
      paint();
      options.onActiveChange?.(active);
      target.dispatchEvent(new CustomEvent("sp-activechange", { bubbles: true, composed: true, detail: active }));
    }
    if (result.selected) {
      options.onSelect?.(result.selected);
      target.dispatchEvent(new CustomEvent("sp-select", { bubbles: true, composed: true, detail: result.selected }));
    }
    return result.handled;
  };
  const onDocumentKey = (event) => {
    if (event.key === "Escape" && !root.contains(event.target)) dispatch({ type: "key", key: "Escape" });
  };
  let escapeBound = false;
  function syncEscape() {
    const showing = active !== null;
    if (showing && !escapeBound) document2.addEventListener("keydown", onDocumentKey);
    if (!showing && escapeBound) document2.removeEventListener("keydown", onDocumentKey);
    escapeBound = showing;
  }
  const pointer = (type) => (event) => {
    const svg = root.querySelector("svg.sp-chart");
    if (!svg) return;
    const box = svg.getBoundingClientRect();
    const e = event;
    dispatch({ type, client: { x: e.clientX, y: e.clientY }, box: { left: box.left, top: box.top, width: box.width, height: box.height }, kind: e.pointerType || "mouse" });
  };
  const listeners = [
    ["pointermove", pointer("pointer")],
    ["pointerdown", pointer("pointer")],
    ["click", pointer("click")],
    ["pointerleave", () => void dispatch({ type: "leave" })],
    ["focus", () => void dispatch({ type: "focus" })],
    ["blur", () => void dispatch({ type: "blur" })],
    ["keydown", ((event) => {
      if (dispatch({ type: "key", key: event.key })) event.preventDefault();
    })]
  ];
  for (const [name, listener] of listeners) root.addEventListener(name, listener);
  const fixedWidth = () => {
    const resolved = resolve(current, appearance);
    return typeof resolved !== "string" && resolved.width !== void 0;
  };
  const measure = () => {
    const width = target instanceof HTMLElement ? target.clientWidth : 0;
    measured = width > 0 ? width : void 0;
  };
  if (!fixedWidth()) measure();
  const resize = typeof ResizeObserver === "function" && !fixedWidth() ? new ResizeObserver((entries) => {
    const entry = entries[0];
    if (!entry || fixedWidth()) return;
    if (entry.contentRect.width > 0 || root.getClientRects().length > 0) {
      if (entry.contentRect.width !== measured && entry.contentRect.width > 0) {
        measured = entry.contentRect.width;
        draw();
      }
    }
  }) : null;
  const onForced = () => draw();
  forced?.addEventListener?.("change", onForced);
  draw();
  resize?.observe(root);
  const handle = {
    get element() {
      return figure ?? root;
    },
    update(next, more) {
      current = next;
      if (more?.appearance) appearance = more.appearance;
      draw();
    },
    getGeometry: () => rendered?.geometry ?? null,
    toSVGString(more) {
      if (!rendered) return "";
      const markup = toSVGString(rendered);
      if (!more?.standalone) return markup;
      const open = markup.indexOf(">") + 1;
      return `${markup.slice(0, open)}<style>${GROUND_CSS}</style>${markup.slice(open)}`;
    },
    destroy() {
      for (const [name, listener] of listeners) root.removeEventListener(name, listener);
      if (escapeBound) document2.removeEventListener("keydown", onDocumentKey);
      escapeBound = false;
      resize?.disconnect();
      forced?.removeEventListener?.("change", onForced);
      root.remove();
      figure?.remove();
      target.removeAttribute("data-sp-embed-state");
      MOUNTED.delete(target);
    }
  };
  MOUNTED.set(target, handle);
  return handle;
}

// src/client/mount-all.ts
function jsonChild(host) {
  const script = host.querySelector(':scope > script[type="application/json"]');
  return script?.textContent ? script.textContent : void 0;
}
function mountAll(root = document, options = {}) {
  const handles = [];
  for (const host of root.querySelectorAll("[data-sp-embed]")) {
    if (MOUNTED.has(host)) continue;
    const text = jsonChild(host);
    if (text === void 0) continue;
    handles.push(mount(host, text, options));
  }
  return handles;
}

// src/client/element.ts
var ELEMENT_NAME = "silverpoint-chart";
var FIELDS = ["chart", "ground", "substrate", "mode", "palette", "width", "height"];
var OBSERVED = [...FIELDS, "styles", "fonts"];
function overrides(element2) {
  const out = {};
  for (const name of FIELDS) {
    const value = element2.getAttribute(name);
    if (value === null) continue;
    out[name] = name === "width" || name === "height" ? Number(value) : value;
  }
  return out;
}
function elementClass() {
  return class SilverpointChart extends HTMLElement {
    static get observedAttributes() {
      return OBSERVED;
    }
    handle = null;
    own;
    waiting = null;
    late;
    get spec() {
      return this.own;
    }
    set spec(value) {
      this.own = value;
      if (this.isConnected) this.render();
    }
    get mounted() {
      return this.handle;
    }
    connectedCallback() {
      if (this.handle) return;
      if (!this.render()) this.wait();
    }
    disconnectedCallback() {
      this.waiting?.disconnect();
      this.waiting = null;
      clearTimeout(this.late);
      this.handle?.destroy();
      this.handle = null;
    }
    attributeChangedCallback() {
      if (this.handle) this.render();
    }
    /** The spec with the attributes over it, or `undefined` while it has not arrived. */
    resolved() {
      const source = this.own ?? jsonChild(this);
      if (source === void 0) return void 0;
      const parsed = typeof source === "string" ? validateSpec(source) : void 0;
      if (typeof source === "string" && parsed && !parsed.ok && parsed.error.kind === "json") return source;
      const value = typeof source === "string" ? parsed.ok ? parsed.value : JSON.parse(source) : source;
      return { ...value, ...overrides(this) };
    }
    /** Draws or redraws; false when there is nothing complete to draw yet. */
    render() {
      const spec = this.resolved();
      if (spec === void 0) return false;
      if (typeof spec === "string" && this.own === void 0 && document.readyState === "loading") return false;
      const options = {
        ...this.getAttribute("styles") === "none" ? { styles: "none" } : {},
        ...this.getAttribute("fonts") === "none" || this.getAttribute("fonts") === "embedded" ? { fonts: this.getAttribute("fonts") } : {}
      };
      if (this.handle) this.handle.update(spec);
      else {
        const into = this.hasAttribute("shadow") ? this.shadowRoot ?? this.attachShadow({ mode: "open" }) : void 0;
        this.handle = mount(this, spec, { ...options, ...into ? { into } : {} });
      }
      this.waiting?.disconnect();
      this.waiting = null;
      return true;
    }
    /** Waits for a JSON child that parses (F-P1); after parsing ends, a broken one is shown as an error. */
    wait() {
      this.waiting?.disconnect();
      this.waiting = new MutationObserver(() => {
        const spec = this.resolved();
        if (spec === void 0) return;
        if (typeof spec !== "string") return void this.render();
        clearTimeout(this.late);
        if (document.readyState !== "loading") this.late = setTimeout(() => this.isConnected && !this.handle && typeof this.resolved() === "string" && this.renderBroken(), 0);
      });
      this.waiting.observe(this, { childList: true, subtree: true, characterData: true });
    }
    renderBroken() {
      const spec = this.resolved();
      if (spec === void 0) return;
      this.handle = mount(this, spec);
      this.waiting?.disconnect();
      this.waiting = null;
    }
  };
}
function defineElement(name = ELEMENT_NAME) {
  if (typeof customElements === "undefined" || customElements.get(name)) return;
  customElements.define(name, elementClass());
}
var DEFAULT = { ground: "silverpoint", substrate: "cream" };
function channels(colour) {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(colour.trim());
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  const rgb = /^rgba?\(\s*(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)/i.exec(colour.trim());
  return rgb ? [rgb[1], rgb[2], rgb[3]].map(Number) : void 0;
}
function luminance([r, g, b]) {
  const linear = (c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}
function hostAppearance(host) {
  const mode = host.highContrast ? "precision" : "ink";
  const background = channels(host.background);
  if (!background) return { ...DEFAULT, mode };
  const target = luminance(background);
  let best;
  for (const ground of listGrounds()) {
    for (const [substrate, colour] of Object.entries(ground.substrates)) {
      const c = channels(colour);
      if (!c) continue;
      const distance = Math.abs(luminance(c) - target);
      if (!best || distance < best.distance) best = { ground: ground.name, substrate, distance };
    }
  }
  return best ? { ground: best.ground, substrate: best.substrate, mode } : { ...DEFAULT, mode };
}

export { ELEMENT_NAME, defineElement, hostAppearance, mount, mountAll };
//# sourceMappingURL=client.js.map
//# sourceMappingURL=client.js.map