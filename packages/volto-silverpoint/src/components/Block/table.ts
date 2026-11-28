// VOL-REQ-003, VOL-DD-02: a pasted or uploaded table (CSV or JSON) as columns and rows, stored in the
// block up to ROW_CAP rows. Numbers are typed; empty cells are null. No aggregation, no sorting.
import type { Row, Table } from '../../types';

export const ROW_CAP = 2000;
export type ParseResult =
  | { readonly ok: true; readonly table: Table }
  | {
      readonly ok: false;
      readonly reason: 'empty' | 'shape' | 'json' | 'tooMany';
      readonly count?: number;
      readonly detail?: string;
    };

const NUMBER = /^-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/;
const typed = (cell: string): unknown =>
  cell === '' ? null : NUMBER.test(cell.trim()) ? Number(cell.trim()) : cell;

/** RFC 4180 fields: quotes, doubled quotes, separators and newlines inside quotes. */
function records(text: string, separator: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"' && field === '') quoted = true;
    else if (c === separator) {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      out.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    out.push(row);
  }
  return out.filter((r) => !(r.length === 1 && r[0] === ''));
}

function fromRows(rows: readonly Row[]): Table {
  const columns: string[] = [];
  for (const r of rows)
    for (const k of Object.keys(r)) if (!columns.includes(k)) columns.push(k);
  return { columns, rows: rows.map((r) => ({ ...r })) };
}

function capped(table: Table, cap: boolean): ParseResult {
  return cap && table.rows.length > ROW_CAP
    ? { ok: false, reason: 'tooMany', count: table.rows.length }
    : { ok: true, table };
}

export function parseTable(
  text: string,
  options: { readonly cap?: boolean } = {},
): ParseResult {
  const cap = options.cap !== false;
  const source = text.replace(/^﻿/, '').trim();
  if (source === '') return { ok: false, reason: 'empty' };
  if (source.startsWith('[') || source.startsWith('{')) {
    let value: unknown;
    try {
      value = JSON.parse(source);
    } catch (error) {
      return { ok: false, reason: 'json', detail: (error as Error).message };
    }
    if (
      Array.isArray(value) &&
      value.every(
        (r) => typeof r === 'object' && r !== null && !Array.isArray(r),
      )
    )
      return capped(fromRows(value as Row[]), cap);
    const v = value as { columns?: unknown; values?: unknown };
    if (Array.isArray(v?.columns) && Array.isArray(v?.values)) {
      const columns = (v.columns as unknown[]).map(String);
      return capped(
        {
          columns,
          rows: (v.values as unknown[][]).map((r) =>
            Object.fromEntries(columns.map((c, i) => [c, r[i] ?? null])),
          ),
        },
        cap,
      );
    }
    return { ok: false, reason: 'shape' };
  }
  const head = source.split(/\r?\n/, 1)[0]!;
  const separator = [',', ';', '\t'].reduce(
    (best, s) => (head.split(s).length > head.split(best).length ? s : best),
    ',',
  );
  const [header, ...body] = records(source, separator);
  if (!header || header.length === 0) return { ok: false, reason: 'shape' };
  const columns = header.map((h) => h.trim());
  return capped(
    {
      columns,
      rows: body.map((r) =>
        Object.fromEntries(columns.map((c, i) => [c, typed(r[i] ?? '')])),
      ),
    },
    cap,
  );
}
