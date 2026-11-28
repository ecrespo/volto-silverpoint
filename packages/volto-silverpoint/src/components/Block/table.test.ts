// VOL-REQ-003, VOL-DD-02 (VOL-T-04): pasted or uploaded CSV and JSON as a table, capped.
import { describe, expect, test } from 'vitest';
import { parseTable, ROW_CAP } from './table';

describe('parseTable', () => {
  test('CSV with a header, quotes and numbers', () => {
    expect(
      parseTable('team,wins,note\nA,12,"x, y"\nB,9.5,"say ""hi"""\n'),
    ).toEqual({
      ok: true,
      table: {
        columns: ['team', 'wins', 'note'],
        rows: [
          { team: 'A', wins: 12, note: 'x, y' },
          { team: 'B', wins: 9.5, note: 'say "hi"' },
        ],
      },
    });
  });

  test('semicolon and tab separated, empty cells as null', () => {
    expect(parseTable('a;b\n1;\n')).toEqual({
      ok: true,
      table: { columns: ['a', 'b'], rows: [{ a: 1, b: null }] },
    });
    expect(parseTable('a\tb\nx\t2')).toEqual({
      ok: true,
      table: { columns: ['a', 'b'], rows: [{ a: 'x', b: 2 }] },
    });
  });

  test('JSON rows and JSON columns-and-values', () => {
    expect(parseTable('[{"a":1,"b":"x"},{"a":2,"c":true}]')).toEqual({
      ok: true,
      table: {
        columns: ['a', 'b', 'c'],
        rows: [
          { a: 1, b: 'x' },
          { a: 2, c: true },
        ],
      },
    });
    expect(parseTable('{"columns":["a"],"values":[[1],[2]]}')).toEqual({
      ok: true,
      table: { columns: ['a'], rows: [{ a: 1 }, { a: 2 }] },
    });
  });

  test('unreadable input says why', () => {
    expect(parseTable('')).toMatchObject({ ok: false, reason: 'empty' });
    expect(parseTable('{"a":1}')).toMatchObject({ ok: false, reason: 'shape' });
    expect(parseTable('[1,2]')).toMatchObject({ ok: false, reason: 'shape' });
  });

  test('VOL-DD-02 · more than 2,000 rows are refused with the count', () => {
    const csv = `a\n${Array.from({ length: ROW_CAP + 1 }, (_, i) => i).join('\n')}`;
    expect(ROW_CAP).toBe(2000);
    expect(parseTable(csv)).toEqual({
      ok: false,
      reason: 'tooMany',
      count: ROW_CAP + 1,
    });
    expect(parseTable(csv, { cap: false })).toMatchObject({ ok: true });
  });
});
