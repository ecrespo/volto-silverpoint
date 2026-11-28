# `volto-silverpoint` — Tasks

> Split from `specs/spec-pack.md` (silverpoint feature-007, `repositories/`), content unchanged.

## Tasks

- [x] **VOL-T-01** Split this pack into `specs/`; `CLAUDE.md`; generate with `cookieplone frontend_addon`. Stop for review. *H-7*
- [x] **VOL-T-02** PoC, on `@silverpoint/react` 0.10 and by hand: one chart in a block, server-rendered and hydrated; the stylesheet and font loading that works in Volto 18 and 19. `specs/poc.md`. *VOL-REQ-006, VOL-REQ-008*
- [x] **VOL-T-03** `scripts/make-schema.ts` and `--check`. *VOL-REQ-002, H-3*
- [x] **VOL-T-04** Table sources: paste, upload, File item; the cap. *VOL-REQ-003, VOL-DD-02*
- [x] **VOL-T-05** Edit component, role preselection, errors. *VOL-REQ-001, VOL-REQ-004, VOL-REQ-007*
- [x] **VOL-T-06** View component, lazy charts, sizing. *VOL-REQ-005*
- [x] **VOL-T-07** i18n (en, es), keyed on the host catalog's stable ids (silverpoint OQ-H4: hosts translate); a test fails when a key of the pinned catalog has no `en` or `es` entry. *VOL-REQ-009*
- [x] **VOL-T-08** Acceptance tests: SSR and hydration, keyboard, axe; the kit. *VOL-REQ-006, VOL-REQ-010, VOL-REQ-011, H-4, H-5*
- [x] **VOL-T-09** README; release `0.1.0` with provenance. *(Done 2026-11-28.)*

## Ledger (2026-11-21)

Evidence, all in this workspace: `pnpm test` in `packages/volto-silverpoint` — 27 tests (schema
generation and `--check`, table sources and the 2,000-row cap, the binding and role preselection, the
sidebar schema in both Volto call shapes, the view's server render and hydration, i18n against the
pinned catalog); `pnpm conformance` — the kit through `vendor/embed`; `pnpm lint`; a production
`pnpm build` (client and server, one chunk per chart); `acceptance/block.spec.ts` — 3 tests against
that build served by `node build/server.js` and a Plone 6.1 backend with `plone.volto`.

### Deviations — to review

- **VOL-D1 — the binding comes from `@silverpoint/embed` vendored in `vendor/embed`.** *(Resolved
  2026-11-28: `@silverpoint/embed` is on npm and is a dependency, at 0.11.2 like every `@silverpoint/*`;
  `vendor/embed` and `scripts/vendor.mjs` are gone, and `pnpm check` runs `scripts/pins.mjs` for H-2.)*
  It was vendored with `VENDORED.json` digests, checked by `pnpm check`, while the package was not on
  npm; the chart itself was drawn by `@silverpoint/react` 0.10.1 from npm.
- **VOL-D2 — acceptance tests are Playwright, not Cypress.** The template's Cypress setup is kept but
  unused; `acceptance/` holds a Playwright config, run in CI by the `silverpoint` workflow against a
  Plone robot-server (`VOLTO_ROBOT_TESTING`) and Volto's production server.
- **VOL-D3 — Volto 18 is not exercised.** *(Resolved 2026-11-27: Volto 18.36.0 passes every gate; see
  VOL-D5.)* The template checks out Volto 19.8.1; VOL-T-02's Volto 18
  half is open (VOL-OQ-1 is answered for 19: no variant needed).
- **VOL-D4 — `blockSchema` takes `formData` or `data`.** Found by the acceptance test: Volto applies
  block defaults with `blockSchema({ data, intl })`, which crashed the server render.
- **VOL-D5 — Volto 18 is installed without the lockfile.** `make install-volto18` clones Volto 18 into
  `core/` and runs `pnpm install --no-lockfile`. `pnpm-lock.yaml` stays Volto 19's, and CI runs both lines
  as a matrix.

### Open

None.

## Ledger (2026-11-27)

Re-validated from a clean `make install`: `pnpm check`, `pnpm conformance` (76 passed), `pnpm lint`,
`pnpm build` (56 chart chunks) and the 3 acceptance tests against `plone/server-acceptance:6` all
pass. `pnpm test` now has 33 tests (was 27):

- **Fixed — a File item in the editor** (VOL-REQ-002, -003, -004, -007). The editor now reads the File
  item's table as the view does. Before, the sidebar's column selectors were empty, no role was
  preselected, the editor showed nothing while loading, and a fetch or binding error never reached
  the block. The table is still referenced, not stored (VOL-DD-02). Six `Edit.test.tsx` tests cover
  this, including the upload path, which had no test.
- `View`'s `onError` prop is removed: it had no caller.
- README written as the published page (release-it copies the root README into the package).

Not a gate, so not fixed: `tsc --noEmit` reports 18 errors, because `tsconfig.json` has no `strict`
and so discriminated unions don't narrow. Babel compiles the add-on, so the build is not affected.

## Ledger (2026-11-27, later)

- **VOL-T-02's Volto 18 half — done.** On Volto 18.36.0: `pnpm check`, `pnpm typecheck`, `pnpm conformance`,
  `pnpm test` (34), `pnpm lint`, `pnpm build` (56 chart chunks) and the 4 acceptance tests pass. Two
  differences from 19 needed fixing. Volto 18's `@plone/types` has no index signature on
  `BlocksConfigData`, so the block is declared by module augmentation. jsdom 23 has no `Blob.text()`,
  so an upload is read with `FileReader`.
- **Fixed — the edit page crashed when the block was selected** (both lines, VOL-REQ-002). Volto's
  `InlineForm` reads the schema's `default` fieldset, and the schema had none. The chart's fieldset is now
  `default` and comes first ("the chart, then one column selector per role"). The new editor acceptance
  test found it: the unit tests mock `BlockDataForm`.
- **`tsc` is a gate.** `strict` is on, `pnpm typecheck` runs in CI, and `@types/loadable__component` is a
  devDependency. 0 errors on both lines.

## Ledger (2026-11-28)

- **VOL-T-09 — done.** `volto-silverpoint@0.1.0` is on npm, published by `.github/workflows/release.yml`
  from the GitHub release `0.1.0`, with SLSA v1 provenance (Sigstore logIndex 4152738709). The
  published tarball's shasum is `bd1b9291…`, the same as the one CI built.
- Publishing now uses npm's trusted publishing (`ecrespo` / `volto-silverpoint` / `release.yml`, no
  environment). The `NPM_TOKEN` secret and its npm token are deleted. The next release is the first
  publish by OIDC.
- The GitHub Actions bumps (checkout v7, setup-node v7, setup-uv v7, pnpm/action-setup v6) are merged.
  Dependabot labels its PRs `skip changelog`, which the template's Changelog workflow skips.

## Open questions

- **VOL-OQ-1** Volto 19's design-system work: does the block need a variant for the new block
  model? Check at VOL-T-02.

## Bootstrap prompt

````text
This repository will publish `volto-silverpoint`, a Plone Volto add-on with a block that draws silverpoint charts using @silverpoint/react. Its design is in specs/spec-pack.md, written in the silverpoint repository (~/WebstormProjects/silverpoint/changes/feature-007-bi-hosts). Read the pack, that folder's README.md and repositories/README.md §3, and Plone's "Create an add-on for Volto 18 and 19".

Do VOL-T-01 only: split the pack into specs/ without changing its content, write CLAUDE.md, generate the add-on with `cookieplone frontend_addon` and make its tests pass untouched. Show me the tree and the test output, then stop.
````
