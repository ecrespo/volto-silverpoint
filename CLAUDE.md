# volto-silverpoint — context for agents

Read [`specs/constitution.md`](specs/constitution.md) before proposing or writing code. It inherits
H-1..H-8 from silverpoint (`changes/feature-007-bi-hosts/repositories/README.md` §3: one engine, a
pinned line, generated manifests, conformance, nothing lost on the way in, the host's rules, specs as
the source, shown not inferred) and adds:

- **VOL-Art. 1 — A block's data is a chart spec and its table.** What the editor saves is JSON a later version can read: the chart's slug, the table, the role mapping, options and appearance. No rendered markup is stored.
- **VOL-Art. 2 — Server and client agree.** THE BLOCK SHALL render on Volto's server and hydrate without a mismatch warning.

Draws with: `@silverpoint/react` (a dependency), `@silverpoint/embed/hosts` for the binding.

Stack: Cookieplone `frontend_addon`; Volto 18 and 19; pnpm; Vitest; Cypress acceptance tests as the template provides (in practice Playwright, VOL-D2).

Specs: `specs/prd.md` (VOL-REQ-001..VOL-REQ-011), `specs/technical-design.md`, `specs/tasks.md`.
`specs/spec-pack.md` is the pack as written in silverpoint's `changes/feature-007-bi-hosts/repositories/`;
the four files are its split, unchanged.

## Status

Every task, VOL-T-01..09, is done. `volto-silverpoint@0.1.0` is on npm with provenance (2026-11-28), on
Volto 18 (18.36.0) and 19 (19.8.1), drawing with silverpoint 0.10.1. The next version draws with 0.11.2
and takes `@silverpoint/embed` from npm instead of vendoring it (VOL-D1 resolved). The ledger and the deviations (VOL-D1..D5) are in `specs/tasks.md`.

```sh
make install
cd packages/volto-silverpoint && pnpm generate && pnpm check && pnpm typecheck && pnpm conformance && pnpm test
cd ../.. && pnpm lint && pnpm build
make acceptance-backend-start          # Plone on :55001 (Docker, plone/server-acceptance:6)
(cd core/packages/volto && RAZZLE_API_PATH=http://127.0.0.1:55001/plone PORT=3000 NODE_ENV=production node build/server.js)
npx playwright test -c acceptance/playwright.config.ts
```

Volto 18: `make install-volto18` (clones 18.36.0 into `core/` and installs with `--no-lockfile`, so
`pnpm-lock.yaml` stays Volto 19's), then the same commands. `make clean install` goes back to 19. CI runs
both (a `volto: [19, 18]` matrix).

## Releasing

`.github/workflows/release.yml` publishes to npm with provenance when a GitHub release is published. The
tag is the bare version (`0.1.0`) and must equal `packages/volto-silverpoint/package.json`. Before
tagging, run `uvx towncrier build --yes --version X.Y.Z` in the package, copy its `CHANGELOG.md` to the
root, and set both `package.json` versions. npm authenticates the workflow by trusted publishing (OIDC:
`ecrespo` / `volto-silverpoint` / `release.yml`, no environment), so there is no npm token. Renaming the
workflow file breaks publishing until the npm setting is changed to match.

## Layout

- `packages/volto-silverpoint/src/components/Block/`: `Edit` (paste, upload or File item, preselection,
  errors shown in the block), `View` (`useFileTable`, the binding, `ChartFrame`), `schema.ts`,
  `binding.ts` (`preselect`, `specOf`), `table.ts` (CSV/JSON parsing, `ROW_CAP` 2,000).
- `*.generated.ts`, `locales/*.po`, `locales/volto.pot`: written by `pnpm generate` from
  `@silverpoint/embed/host-catalog.json`. Never edit them; edit `scripts/make-schema.ts` or `locales/*.ui.json`
  / `locales/es.catalog.json` instead.
- `scripts/pins.mjs` (in `pnpm check`): every `@silverpoint/*` dependency, installed package and the
  host catalog are `silverpoint.engine` (H-2). Bump them together.
- `core/`: Volto's checkout (gitignored), made by `make install`.
- The root `README.md` is the published one: release-it copies it into the package, so the package's own
  `README.md` is gitignored.

## Pitfalls

- With `ignore-scripts=true` in `~/.npmrc`, `make install` fails at `@plone/components` (`lightningcss:
  This: not found`). Run `node postinstall.js` in `node_modules/.pnpm/lightningcss-cli@*/node_modules/lightningcss-cli`,
  then `pnpm --filter @plone/components build`. A half-built `dist/` makes `make build-deps` skip it, and
  `pnpm build` then fails on `@plone/components/dist/basic.css`.
- `pnpm typecheck` (`tsc --noEmit`, strict) is a gate, on both Volto lines. Volto 18's `@plone/types` has
  no index signature on `BlocksConfigData`, so the block is declared by module augmentation in
  `config/blocks.ts`.
- Volto's `InlineForm` needs a fieldset with id `default` in the block schema, or the whole edit page
  crashes when the block is selected. The unit tests mock `BlockDataForm`, so only the editor acceptance
  test catches this.
- jsdom 23 (Volto 18's test environment) has no `Blob.text()`. Read files with `FileReader`.
- Serve Volto on :3000 for acceptance. The acceptance backend only allows CORS from that port.
- Opening `/edit` locks a document: a test that edits uses its own page and unlocks it.
- `~/.npmrc` sets `minimum-release-age=1440`: pnpm refuses a silverpoint release for its first 24 hours,
  so a bump can be installed and verified only the day after it is published.
- Don't `pkill -f "node build/server.js"` from a shell whose own command line contains that string.

## Working rules

- Test-first; every task and test cites the VOL-REQ it implements or verifies (H-7, H-8).
- Every list of charts, roles, options and appearance values is generated from the pinned
  `host-catalog.json`, with a `--check` CI runs (H-3). Nothing in those lists is typed by hand.
- The engine is one pinned version of one silverpoint line (H-2): exact `@silverpoint/*` versions, their
  tarballs checked by `pnpm-lock.yaml`'s integrity hashes, their agreement by `scripts/pins.mjs`.
- Specs and code are written in English.
