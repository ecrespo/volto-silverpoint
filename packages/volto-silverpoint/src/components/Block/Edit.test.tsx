// VOL-REQ-001..004, VOL-REQ-007 (VOL-T-05): the editor — table sources, preselection, errors.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { IntlProvider } from 'react-intl';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('@plone/volto/components/manage/Sidebar/SidebarPortal', () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <aside>{children}</aside>
  ),
}));
vi.mock('@plone/volto/components/manage/Form/BlockDataForm', () => ({
  default: ({
    schema,
  }: {
    schema: {
      fieldsets: { title: string }[];
      properties: { role_x?: { choices: [string, string][] } };
    };
  }) => (
    <>
      <div data-testid="form">
        {schema.fieldsets.map((f) => f.title).join('|')}
      </div>
      <div data-testid="columns">
        {(schema.properties.role_x?.choices ?? []).map(([v]) => v).join(',')}
      </div>
    </>
  ),
}));

const { default: Edit } = await import('./Edit');
// react-intl 3's typings predate React 18's explicit `children`.
const Intl = IntlProvider as unknown as React.ComponentType<{
  locale: string;
  messages: Record<string, string>;
  children: React.ReactNode;
}>;
const wrap = (node: React.ReactNode) => (
  <Intl locale="en" messages={{}}>
    {node}
  </Intl>
);

describe('Edit', () => {
  test('VOL-REQ-002 · the sidebar shows the generated schema', () => {
    render(
      wrap(
        <Edit
          data={{ chart: 'line-chart' }}
          block="b"
          onChangeBlock={() => undefined}
          selected
        />,
      ),
    );
    expect(screen.getByTestId('form').textContent).toBe(
      'Chart|Data|Columns|Chart options|Appearance|View',
    );
  });

  test('VOL-REQ-003 · VOL-REQ-004 · a pasted table is stored and its roles preselected', () => {
    const onChangeBlock = vi.fn();
    render(
      wrap(
        <Edit
          data={{ chart: 'activity-grid' }}
          block="b"
          onChangeBlock={onChangeBlock}
          selected
        />,
      ),
    );
    fireEvent.change(screen.getByLabelText('Paste a table as CSV or JSON'), {
      target: { value: 'day,count\n2026-01-01,3\n2026-01-02,5' },
    });
    expect(onChangeBlock).toHaveBeenCalledWith(
      'b',
      expect.objectContaining({
        table: {
          columns: ['day', 'count'],
          rows: [
            { day: '2026-01-01', count: 3 },
            { day: '2026-01-02', count: 5 },
          ],
        },
        role_date: 'day',
        role_count: 'count',
      }),
    );
  });

  test('VOL-REQ-003 · an uploaded CSV file is stored as the table', async () => {
    const onChangeBlock = vi.fn();
    render(
      wrap(
        <Edit
          data={{ chart: 'bar-chart' }}
          block="b"
          onChangeBlock={onChangeBlock}
          selected
        />,
      ),
    );
    const upload = new File(['team,wins\nA,3\n'], 'wins.csv', {
      type: 'text/csv',
    });
    fireEvent.change(screen.getByLabelText('or upload a CSV or JSON file'), {
      target: { files: [upload] },
    });
    await waitFor(() =>
      expect(onChangeBlock).toHaveBeenCalledWith(
        'b',
        expect.objectContaining({
          table: { columns: ['team', 'wins'], rows: [{ team: 'A', wins: 3 }] },
        }),
      ),
    );
  });

  test('VOL-DD-02 · a table over the cap is refused, asking for a File item', () => {
    const onChangeBlock = vi.fn();
    render(
      wrap(
        <Edit
          data={{ chart: 'bar-chart' }}
          block="b"
          onChangeBlock={onChangeBlock}
          selected
        />,
      ),
    );
    fireEvent.change(screen.getByLabelText('Paste a table as CSV or JSON'), {
      target: {
        value: `a\n${Array.from({ length: 2001 }, (_, i) => i).join('\n')}`,
      },
    });
    expect(onChangeBlock).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toMatch(
      /2001 rows; a block keeps up to 2000/,
    );
  });

  test("VOL-REQ-007 · the editor shows the SpecError's message in the block", () => {
    render(
      wrap(
        <Edit
          data={{
            chart: 'bar-chart',
            table: { columns: ['a'], rows: [{ a: 1 }] },
            role_x: 'a',
            role_value: 'b',
          }}
          block="b"
          onChangeBlock={() => undefined}
          selected
        />,
      ),
    );
    expect(screen.getByRole('alert').textContent).toMatch(/no column "b"/);
  });
});

describe('Edit · a File item', () => {
  const file = [{ '@id': 'http://localhost:3000/data/wins.csv' }];
  const serve = (response: () => Response | Promise<Response>) =>
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response()),
    );
  afterEach(() => vi.unstubAllGlobals());

  test('VOL-REQ-003 · the editor says the table is loading', () => {
    serve(() => new Promise<Response>(() => undefined));
    render(
      wrap(
        <Edit
          data={{ chart: 'bar-chart', file }}
          block="b"
          onChangeBlock={() => undefined}
          selected
        />,
      ),
    );
    expect(screen.getByText('Loading the table…')).toBeTruthy();
  });

  test("VOL-REQ-002 · the sidebar's column selectors are filled from the File's table", async () => {
    serve(() => new Response('team,wins\nA,3\nB,4\n'));
    render(
      wrap(
        <Edit
          data={{
            chart: 'bar-chart',
            file,
            role_x: 'team',
            role_value: 'wins',
          }}
          block="b"
          onChangeBlock={() => undefined}
          selected
        />,
      ),
    );
    await waitFor(() =>
      expect(screen.getByTestId('columns').textContent).toBe('team,wins'),
    );
  });

  test("VOL-REQ-004 · roles are preselected from the File's columns", async () => {
    serve(() => new Response('team,wins\nA,3\nB,4\n'));
    const onChangeBlock = vi.fn();
    render(
      wrap(
        <Edit
          data={{ chart: 'bar-chart', file }}
          block="b"
          onChangeBlock={onChangeBlock}
          selected
        />,
      ),
    );
    await waitFor(() =>
      expect(onChangeBlock).toHaveBeenCalledWith(
        'b',
        expect.objectContaining({ file, role_x: 'team', role_value: 'wins' }),
      ),
    );
    // VOL-DD-02: a File item is referenced, not copied into the block.
    expect(onChangeBlock.mock.calls[0]![1].table).toBeUndefined();
  });

  test('VOL-REQ-007 · a File that cannot be fetched is shown in the block', async () => {
    serve(() => new Response('', { status: 404, statusText: 'Not Found' }));
    render(
      wrap(
        <Edit
          data={{ chart: 'bar-chart', file }}
          block="b"
          onChangeBlock={() => undefined}
          selected
        />,
      ),
    );
    await waitFor(() =>
      expect(screen.getByRole('alert').textContent).toBe(
        'The table could not be read: 404 Not Found',
      ),
    );
  });

  test("VOL-REQ-007 · a File's table that does not bind shows the SpecError's message", async () => {
    serve(() => new Response('team,wins\nA,3\n'));
    render(
      wrap(
        <Edit
          data={{
            chart: 'bar-chart',
            file,
            role_x: 'team',
            role_value: 'draws',
          }}
          block="b"
          onChangeBlock={() => undefined}
          selected
        />,
      ),
    );
    await waitFor(() =>
      expect(screen.getByRole('alert').textContent).toMatch(
        /no column "draws"/,
      ),
    );
  });
});
