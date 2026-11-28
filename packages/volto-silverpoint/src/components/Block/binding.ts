// VOL-REQ-004, -005, -007: the block's data as the binding specFromTable takes, the spec it gives,
// and the roles a fresh table can fill on its own.
import { specErrorMessage } from '../../../vendor/embed/index.js';
import { specFromTable } from '../../../vendor/embed/hosts.js';
import { FRAGMENTS } from '../../schema.generated';
import type { BlockData, Row, Table } from '../../types';

const APPEARANCE_FIELDS = ['ground', 'substrate', 'mode', 'palette'] as const;
const DATE = /^\d{4}-\d{2}-\d{2}(?:[T ][\d:.]+(?:Z|[+-]\d{2}:?\d{2})?)?$/;

/** A column's type, read from its non-empty cells. */
function columnType(
  rows: readonly Row[],
  column: string,
): 'number' | 'date' | 'string' {
  const cells = rows
    .map((r) => r[column])
    .filter((v) => v !== null && v !== undefined && v !== '');
  if (cells.length > 0 && cells.every((v) => typeof v === 'number'))
    return 'number';
  if (
    cells.length > 0 &&
    cells.every((v) => typeof v === 'string' && DATE.test(v))
  )
    return 'date';
  return 'string';
}

/** VOL-REQ-004: roles whose kind and data type match exactly one unassigned column. */
export function preselect(
  chart: string,
  data: BlockData,
): Record<string, string> {
  const fragment = FRAGMENTS[chart];
  const table = data.table;
  if (!fragment || !table) return {};
  const taken = new Set(
    fragment.roles.flatMap((r) =>
      [data[r.field]]
        .flat()
        .filter((v): v is string => typeof v === 'string' && v !== ''),
    ),
  );
  const types = Object.fromEntries(
    table.columns.map((c) => [c, columnType(table.rows, c)]),
  );
  const out: Record<string, string> = {};
  for (const role of fragment.roles) {
    if (
      role.multiple ||
      (data[role.field] !== undefined && data[role.field] !== '')
    )
      continue;
    const want =
      role.dataType === 'number'
        ? 'number'
        : role.dataType === 'date' || role.kind === 'temporal'
          ? 'date'
          : 'string';
    const free = table.columns.filter(
      (c) => !taken.has(c) && types[c] === want,
    );
    if (free.length === 1) {
      out[role.field] = free[0]!;
      taken.add(free[0]!);
    }
  }
  return out;
}

export function bindingOf(
  data: BlockData,
  table: Table,
  width: number | undefined,
) {
  const chart = data.chart ?? '';
  const fragment = FRAGMENTS[chart];
  const roles: Record<string, string | string[]> = {};
  const options: Record<string, unknown> = {};
  for (const role of fragment?.roles ?? []) {
    const v = data[role.field];
    const columns = [v]
      .flat()
      .filter((c): c is string => typeof c === 'string' && c !== '');
    if (columns.length) roles[role.id] = role.multiple ? columns : columns[0]!;
  }
  for (const field of [...(fragment?.options ?? []), 'opt_dataTable']) {
    const v = data[field];
    if (v !== undefined && v !== null && v !== '') options[field.slice(4)] = v;
  }
  for (const field of ['title', 'description'] as const)
    if (data[field]) options[field] = data[field];
  const appearance: Record<string, string> = {};
  for (const field of APPEARANCE_FIELDS)
    if (typeof data[field] === 'string' && data[field] !== '')
      appearance[field] = data[field] as string;
  return {
    chart,
    table: { rows: table.rows },
    roles,
    options,
    appearance,
    size: width ? { width: Math.floor(width) } : {},
    id: `volto-${chart}`,
  };
}

export type SpecOutcome =
  | {
      readonly ok: true;
      readonly value: Record<string, unknown> & { chart: string };
    }
  | { readonly ok: false; readonly message: string };

export function specOf(
  data: BlockData,
  table: Table,
  width: number | undefined,
): SpecOutcome {
  const result = specFromTable(bindingOf(data, table, width) as never);
  return result.ok
    ? { ok: true, value: result.value as never }
    : { ok: false, message: specErrorMessage(result.error) };
}
