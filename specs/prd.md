# `volto-silverpoint` — Prd

> Split from `specs/spec-pack.md` (silverpoint feature-007, `repositories/`), content unchanged.

## Scope

**In:** a *Silverpoint chart* block with a table pasted or uploaded as CSV or JSON, or read from a
File content item. **Out:** live queries to external data; the dashboard and UI components as blocks
(later blocks, later specs); Classic UI (that is `collective.silverpoint`).

## Requirements

| ID | Requirement | Priority |
|---|---|---|
| VOL-REQ-001 | THE ADD-ON SHALL register a block `silverpointChart`, titled *Silverpoint chart*, in the *Common* group, restricted to no content type. | MUST |
| VOL-REQ-002 | THE BLOCK'S sidebar SHALL offer the chart (grouped by family), then one column selector per role of the chosen chart filled from the table's columns, the chart's options, the appearance and the common view options (title, description, data table), all generated from the pinned host catalog. | MUST |
| VOL-REQ-003 | THE BLOCK SHALL take its table from text pasted as CSV or JSON, from an uploaded file, or from a File content item chosen with Volto's object browser and fetched when the block renders. | MUST |
| VOL-REQ-004 | WHEN a table is given, THE EDITOR SHALL preselect roles whose `kind` and `dataType` match exactly one unassigned column. | SHOULD |
| VOL-REQ-005 | THE VIEW SHALL bind with `specFromTable` and render the chart's `@silverpoint/react` component, loaded lazily by slug, inside the block's width. | MUST |
| VOL-REQ-006 | THE BLOCK SHALL render on the server and hydrate with no mismatch, verified in an acceptance test that reads the server's HTML and the browser's console. | MUST |
| VOL-REQ-007 | IF the table is missing, unreadable or does not bind, THEN the editor SHALL show the `SpecError`'s message in the block, and the public view SHALL show nothing but the block's title and description. | MUST |
| VOL-REQ-008 | THE ADD-ON SHALL load the library's stylesheet and fonts from its own configuration, with no change to the project's theme. | MUST |
| VOL-REQ-009 | THE SIDEBAR'S labels SHALL be translatable through Volto's i18n, with English and Spanish shipped. | MUST |
| VOL-REQ-010 | THE BLOCK SHALL be listed by `plone.restapi`'s block serialisation unchanged, so that a search index or `collective.silverpoint` can read its spec. | MUST |
| VOL-REQ-011 | CI SHALL run the conformance kit through the module entry the add-on resolves, and an axe pass over a page with the block. | MUST |
