// VOL-REQ-002, H-3 (VOL-T-03): the sidebar's schema — generated fragments picked by the chosen chart.
import { execFileSync } from 'node:child_process';
import { createIntl } from 'react-intl';
import { describe, expect, test } from 'vitest';
import { blockSchema } from './schema';

const intl = createIntl({ locale: 'en', messages: {} });

describe('schema', () => {
  test("VOL-REQ-002 · Volto's InlineForm needs a 'default' fieldset: the chart, first", () => {
    const schema = blockSchema({ intl, formData: {} });
    expect(schema.fieldsets[0]).toMatchObject({
      id: 'default',
      fields: ['chart'],
    });
  });

  test('fieldsets: Chart, Data, Columns, Chart options, Appearance, View', () => {
    const schema = blockSchema({ intl, formData: { chart: 'line-chart' } });
    expect(schema.fieldsets.map((f: { title: string }) => f.title)).toEqual([
      'Chart',
      'Data',
      'Columns',
      'Chart options',
      'Appearance',
      'View',
    ]);
  });

  test('the Chart field lists every bindable chart, grouped by family', () => {
    const choices = blockSchema({ intl, formData: {} }).properties.chart
      .choices as [string, string][];
    expect(choices).toHaveLength(56);
    expect(choices[0]![1]).toMatch(/^Bars · /);
    expect(choices.find(([slug]) => slug === 'line-chart')![1]).toBe(
      'Lines · Line chart',
    );
  });

  test('one column selector per role of the chosen chart, filled from the table, required ones marked', () => {
    const schema = blockSchema({
      intl,
      formData: {
        chart: 'line-chart',
        table: { columns: ['h', 'v'], rows: [] },
      },
    });
    const roles = schema.fieldsets.find(
      (f: { id: string }) => f.id === 'roles',
    )!.fields;
    expect(roles).toEqual(['role_x', 'role_value', 'role_secondary']);
    expect(schema.properties.role_x).toMatchObject({
      title: 'Column for X',
      choices: [
        ['h', 'h'],
        ['v', 'v'],
      ],
    });
    expect(schema.required).toEqual(
      expect.arrayContaining(['role_x', 'role_value']),
    );
    expect(schema.required).not.toContain('role_secondary');
  });

  test('a multiple role takes several columns; options and appearance from the catalog', () => {
    const schema = blockSchema({
      intl,
      formData: {
        chart: 'parallel-coordinates-chart',
        table: { columns: ['m', 'a', 'b'], rows: [] },
      },
    });
    expect(schema.properties.role_dimensions).toMatchObject({
      title: 'Columns for Dimensions',
      isMulti: true,
    });
    const line = blockSchema({ intl, formData: { chart: 'line-chart' } });
    expect(line.properties.opt_curve).toMatchObject({
      title: 'Curve',
      choices: [
        ['monotone', 'Monotone'],
        ['linear', 'Linear'],
        ['natural', 'Natural'],
        ['step', 'Step'],
      ],
    });
    expect(line.properties.ground!.choices![0]).toEqual([
      'silverpoint',
      'Silverpoint',
    ]);
    expect(
      line.fieldsets.find((f: { id: string }) => f.id === 'view')!.fields,
    ).toEqual(['title', 'description', 'opt_dataTable']);
  });

  test("Spanish labels through Volto's i18n", () => {
    const es = createIntl({
      locale: 'es',
      messages: {
        'option.curve': 'Curva',
        'ui.role.column': 'Columna para {role}',
        'role.x': 'X',
      },
    });
    const schema = blockSchema({ intl: es, formData: { chart: 'line-chart' } });
    expect(schema.properties.opt_curve.title).toBe('Curva');
    expect(schema.properties.role_x.title).toBe('Columna para X');
  });

  test('Volto applying block defaults calls the schema with data, not formData', () => {
    const schema = blockSchema({
      intl,
      data: { chart: 'line-chart' },
    } as never);
    expect(
      schema.fieldsets.find((f: { id: string }) => f.id === 'roles')!.fields,
    ).toEqual(['role_x', 'role_value', 'role_secondary']);
    expect(() => blockSchema({ intl } as never)).not.toThrow();
  });

  test('H-3 · the generated files are current', () => {
    expect(() =>
      execFileSync(
        'node',
        [
          '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',
          'scripts/make-schema.ts',
          '--check',
        ],
        { stdio: 'pipe' },
      ),
    ).not.toThrow();
  });
});
