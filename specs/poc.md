# VOL-T-02 — findings

| Question | Finding (2026-11-21) |
|---|---|
| Volto version | Cookieplone's template checks out Volto **19.8.1**; the add-on builds and runs there. Volto 18 is not exercised here. |
| Stylesheet and fonts (VOL-REQ-008) | `import '@silverpoint/grounds/styles.css'` and `'@silverpoint/fonts/fonts.css'` from the add-on's `config/blocks.ts`; Volto's webpack handles them — the production build compiles (client and server). |
| Lazy charts with SSR | `@loadable/component` per chart: Volto's babel plugin and chunk extractor give one chunk per chart (`silverpoint-react-<slug>` in `loadable-stats.json`) and render it on the server. |
| Hydration (VOL-REQ-006) | the first render has no measured width on either side, so server and client agree; the width arrives after hydration. Checked in a unit test (renderToString → hydrateRoot) and in the acceptance test against a running Volto. |
| VOL-OQ-1 | Volto 19's blocks still take `view`/`edit`/`blockSchema`; no variant was needed. |
| Found by the acceptance test | Volto applies block defaults by calling `blockSchema({ data, intl })` — `data`, not `formData`; the schema takes both. |
