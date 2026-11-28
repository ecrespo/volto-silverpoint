# volto-silverpoint

A [Plone Volto](https://6.docs.plone.org/volto/) add-on with one block, **Silverpoint chart**, that
draws [silverpoint](https://github.com/ecrespo/silverpoint) charts from a table. The table is pasted
or uploaded as CSV or JSON, or read from a File content item. The sidebar is generated from
silverpoint's pinned host catalog. The block renders on Volto's server and hydrates in the browser.

- 56 charts, grouped by family, each drawn by its `@silverpoint/react` component and loaded lazily
  (one chunk per chart).
- One column selector per role of the chosen chart. Roles are preselected when exactly one column
  fits.
- Chart options, appearance (ground, substrate, mode, palette) and the view fields (title,
  description, data table).
- Sidebar labels in English and Spanish, through Volto's i18n.
- The library's stylesheet and fonts load from the add-on's own configuration, with no change to
  your theme.

## Requirements

| | |
|---|---|
| Volto | 18 and 19 (tested on 18.36.0 and 19.8.1) |
| Plone backend | 6.x with `plone.volto` and `plone.restapi` |
| Node / pnpm | Node 22+, pnpm 10 |

No backend package is needed (VOL-DD-04).

## Install in a Volto project

```sh
pnpm add volto-silverpoint
```

Add it to your project's add-ons, for example in `volto.config.js`:

```js
module.exports = { addons: ['volto-silverpoint'] };
```

## Using the block

1. Add a **Silverpoint chart** block (group *Common*, allowed in every content type).
2. Give it a table, in one of three ways:
   - **Paste** CSV (comma-, semicolon- or tab-separated, RFC 4180 quotes) or JSON, either as
     `[{"col": value, …}]` or as `{"columns": […], "values": [[…]]}`.
   - **Upload** a `.csv` or `.json` file.
   - **Table file**: choose a File item in the sidebar. Its table is fetched each time the block
     renders and is referenced, not copied into the block. Use this for tables over the cap.
3. Choose the chart type, then map its roles to columns, and set options and appearance.

Pasted and uploaded tables are stored in the block, up to **2,000 rows** (VOL-DD-02). A larger table
is refused and the editor asks for a File item. Cells that look like numbers are stored as numbers,
and empty cells as `null`.

If the table is missing, can't be read or doesn't bind to the chart, the editor shows the reason in
the block. The public view shows only the block's title and description.

### What the block saves

The block's data is plain JSON: the chart's slug, the table, the role mapping, the options and the
appearance. No rendered markup is stored (VOL-Art. 1). `plone.restapi` returns it unchanged, so a
search index or `collective.silverpoint` can read it:

```json
{
  "@type": "silverpointChart",
  "chart": "bar-chart",
  "table": { "columns": ["team", "wins"], "rows": [{ "team": "A", "wins": 12 }] },
  "role_x": "team",
  "role_value": "wins",
  "opt_orientation": "rows",
  "ground": "cyanotype",
  "title": "Wins per team"
}
```

A File item replaces `table` with `"file": [{ "@id": "…/data/wins.csv" }]`.

## Development

This repository is Cookieplone's `frontend_addon` layout. The add-on is in
`packages/volto-silverpoint/`, and `make install` checks Volto's core out into `core/`.

```sh
make install                                   # Volto core 19.8.1, dependencies, @plone/registry and @plone/components
make start                                     # Volto in development mode, with the add-on
```

To work on Volto 18 instead, run `make install-volto18` (`VOLTO18_VERSION`, 18.36.0 by default). It
clones Volto 18 into `core/` and installs without the lockfile, because `pnpm-lock.yaml` is Volto 19's
and stays untouched. `make clean install` goes back to Volto 19.

> If your npm configuration sets `ignore-scripts=true`, the `lightningcss-cli` binary is not
> linked and `make install` fails while building `@plone/components` (`lightningcss: This: not
> found`). Run `node postinstall.js` in `node_modules/.pnpm/lightningcss-cli@*/node_modules/lightningcss-cli`,
> then `pnpm --filter @plone/components build`.

### Checks

```sh
cd packages/volto-silverpoint
pnpm generate        # schema fragments, messages, lazy chart map and catalogs, from vendor/embed/host-catalog.json
pnpm check           # the generated files are current (H-3); vendor/embed matches VENDORED.json (H-2)
pnpm typecheck       # tsc --noEmit, strict
pnpm conformance     # silverpoint's conformance kit through the module entry the add-on resolves
pnpm test            # Vitest, with Volto's configuration
cd ../..
pnpm lint            # Volto's ESLint (also: make lint for Prettier and Stylelint)
pnpm build           # a production build with the add-on (client and server)
```

### Acceptance tests (Playwright)

They test the production build, served by Volto's server, against a Plone acceptance backend: the
server's HTML, hydration with no mismatch, keyboard reading, axe, the block in `plone.restapi`, and the
editor (the block, its generated sidebar and a binding error). Serve Volto on port 3000: the acceptance
backend only allows CORS from there, and the editor calls the backend from the browser.

```sh
make acceptance-backend-start                  # Plone on :55001 (Docker, plone/server-acceptance:6)
pnpm build
(cd core/packages/volto && RAZZLE_API_PATH=http://127.0.0.1:55001/plone PORT=3000 NODE_ENV=production node build/server.js)
npx playwright install chromium                # once
npx playwright test -c acceptance/playwright.config.ts
```

CI runs all of this on Volto 19 and Volto 18 in `.github/workflows/silverpoint.yml`, alongside the
template's `main.yml`.

### The engine

The chart components come from `@silverpoint/react` 0.10.1 on npm. The binding (`specFromTable`),
the host catalog and the conformance kit come from `@silverpoint/embed` 0.10.1, vendored unmodified
in `packages/volto-silverpoint/vendor/embed/` with SHA-384 digests in `VENDORED.json` until it is on
npm (VOL-D1). To update both, run `node scripts/vendor.mjs X.Y.Z` (or `--from PATH`), bump
`@silverpoint/*` and `silverpoint.engine` in `package.json`, then run `pnpm generate`. Every list in
the sidebar is generated: none is typed by hand.

### Specs

`specs/` holds the constitution, the PRD (VOL-REQ-001..011), the technical design, the tasks ledger
and the PoC findings. Each test cites the requirement it checks.

## Licence

MIT.
