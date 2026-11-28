# `volto-silverpoint` — Technical design

> Split from `specs/spec-pack.md` (silverpoint feature-007, `repositories/`), content unchanged.

## Design decisions

- **VOL-DD-01 — The schema is generated.** `scripts/make-schema.ts` writes the block's schema
  fragments per chart from the host catalog (H-3); the block's schema enhancer picks the fragment of
  the chosen chart.
- **VOL-DD-02 — The table is stored in the block, capped.** Pasted and uploaded tables are stored
  as rows in block data up to 2,000 rows; beyond that the editor asks for a File item, which is
  referenced, not copied. Keeps content objects small and the block self-contained for small data.
- **VOL-DD-03 — React components.** As Superset's SUP-DD-04.
- **VOL-DD-04 — No backend package.** A block needs none. A backend add-on only appears if a chart
  becomes a content type, which is `collective.silverpoint`'s subject.
