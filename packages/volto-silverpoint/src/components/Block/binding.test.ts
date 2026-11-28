// VOL-REQ-004, VOL-REQ-005, VOL-REQ-007 (VOL-T-05, VOL-T-06): role preselection and the binding.
import { describe, expect, test } from 'vitest';
import { bindingOf, preselect, specOf } from './binding';

const table = {
  columns: ['team', 'wins', 'losses', 'day'],
  rows: [
    { team: 'A', wins: 12, losses: 3, day: '2026-01-02' },
    { team: 'B', wins: 9, losses: 5, day: '2026-01-03' },
  ],
};

describe('preselect', () => {
  test('VOL-REQ-004 · a role whose kind and type match exactly one unassigned column is chosen', () => {
    expect(preselect('activity-grid', { table })).toEqual({ role_date: 'day' });
  });
  test('no choice when two columns match; an assigned role is kept', () => {
    expect(preselect('bar-chart', { table })).toEqual({ role_x: 'team' });
    expect(preselect('bar-chart', { table, role_value: 'wins' })).toEqual({
      role_x: 'team',
      role_secondary: 'losses',
    });
  });
});

describe('binding', () => {
  test('VOL-REQ-005 · block data → a table binding for specFromTable', () => {
    const data = {
      chart: 'bar-chart',
      table,
      role_x: 'team',
      role_value: 'wins',
      opt_orientation: 'rows',
      title: 'Wins',
      ground: 'cyanotype',
      palette: '',
    };
    expect(bindingOf(data, table, 640)).toEqual({
      chart: 'bar-chart',
      table: { rows: table.rows },
      roles: { x: 'team', value: 'wins' },
      options: { orientation: 'rows', title: 'Wins' },
      appearance: { ground: 'cyanotype' },
      size: { width: 640 },
      id: 'volto-bar-chart',
    });
    const spec = specOf(data, table, 640);
    expect(spec.ok && spec.value).toMatchObject({
      chart: 'bar-chart',
      props: { xKey: 'team', valueKey: 'wins', orientation: 'rows' },
      ground: 'cyanotype',
      width: 640,
    });
  });

  test("VOL-REQ-007 · a missing role or column is the SpecError's message", () => {
    const spec = specOf(
      { chart: 'bar-chart', role_x: 'team', role_value: 'draws' },
      table,
      640,
    );
    expect(spec.ok).toBe(false);
    expect(!spec.ok && spec.message).toMatch(/no column "draws"/);
  });
});
