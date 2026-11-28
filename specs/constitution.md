# `volto-silverpoint` — Constitution

> Split from `specs/spec-pack.md` (silverpoint feature-007, `repositories/`), content unchanged.

## Constitution

H-1..H-8, and:

- **VOL-Art. 1 — A block's data is a chart spec and its table.** What the editor saves is JSON a
  later version can read: the chart's slug, the table, the role mapping, options and appearance.
  No rendered markup is stored.
- **VOL-Art. 2 — Server and client agree.** THE BLOCK SHALL render on Volto's server and hydrate
  without a mismatch warning.

Stack: Cookieplone `frontend_addon`; Volto 18 and 19; pnpm; Vitest; Cypress acceptance tests as the
template provides.

## Identity

| Field | Value |
|---|---|
| **Repository** | `github.com/ecrespo/volto-silverpoint` |
| **Published as** | npm `volto-silverpoint` |
| **Licence** | MIT (Volto's) |
| **Description** | Plone Volto add-on: a block that draws silverpoint charts. |
| **Draws with** | `@silverpoint/react` (a dependency), `@silverpoint/embed/hosts` for the binding |
| **Wave** | 0 (PoC on `@silverpoint/react` 0.10), then 1 |
| **Ids** | `VOL-REQ-nnn`, `VOL-DD-nn`, `VOL-T-nn` |
| **Status** | `APPROVED` gate-1 pack, 2026-11-20 (user decision); re-read against the released API in T-328 |
