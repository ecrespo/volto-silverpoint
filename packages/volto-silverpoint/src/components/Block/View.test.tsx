// VOL-REQ-005, VOL-REQ-006, VOL-REQ-007 (VOL-T-06, VOL-T-08): the public view, server render and hydration.
import { act, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { IntlProvider } from 'react-intl';
import { describe, expect, test, vi } from 'vitest';
import View from './View';

const data = {
  '@type': 'silverpointChart',
  chart: 'bar-chart',
  table: {
    columns: ['team', 'wins'],
    rows: [
      { team: 'A', wins: 12 },
      { team: 'B', wins: 9 },
      { team: 'C', wins: 15 },
    ],
  },
  role_x: 'team',
  role_value: 'wins',
  title: 'Wins per team',
  description: 'Season 2026',
};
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

describe('View', () => {
  test('VOL-REQ-005 · draws the chart through its @silverpoint/react component, with its accessible name', async () => {
    const { container } = render(wrap(<View data={data} id="b1" />));
    await waitFor(() =>
      expect(container.querySelector('svg.sp-chart')).not.toBeNull(),
    );
    expect(screen.getByRole('group', { name: /Wins per team/ })).toBeTruthy();
  });

  test('VOL-REQ-007 · a block that does not bind shows only its title and description', async () => {
    const { container } = render(
      wrap(<View data={{ ...data, role_value: 'draws' }} id="b2" />),
    );
    expect(container.querySelector('svg')).toBeNull();
    expect(container.textContent).toBe('Wins per teamSeason 2026');
  });

  test('VOL-REQ-006 · server HTML hydrates with no mismatch warning', async () => {
    const html = renderToString(wrap(<View data={data} id="b3" />));
    const host = document.createElement('div');
    host.innerHTML = html;
    document.body.append(host);
    const errors = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    await act(async () => {
      hydrateRoot(host, wrap(<View data={data} id="b3" />));
    });
    await waitFor(() =>
      expect(host.querySelector('svg.sp-chart')).not.toBeNull(),
    );
    expect(errors.mock.calls.map((c) => String(c[0]))).toEqual([]);
    errors.mockRestore();
  });

  test('VOL-REQ-003 · a File item is fetched when the block renders', async () => {
    const fetchMock = vi.fn(async () => new Response('team,wins\nA,3\nB,4\n'));
    vi.stubGlobal('fetch', fetchMock);
    const { container } = render(
      wrap(
        <View
          data={{
            ...data,
            table: undefined,
            file: [{ '@id': 'http://localhost:3000/data/wins.csv' }],
          }}
          id="b4"
        />,
      ),
    );
    await waitFor(() =>
      expect(container.querySelector('svg.sp-chart')).not.toBeNull(),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/data/wins.csv/@@download/file',
      expect.anything(),
    );
    vi.unstubAllGlobals();
  });
});
