// VOL-REQ-006, VOL-REQ-010, VOL-REQ-011, H-5 (VOL-T-08): a page with a Silverpoint chart block — the
// server's HTML, hydration with no mismatch, keyboard reading, axe, and the block in plone.restapi.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const API = process.env.PLONE_API ?? 'http://127.0.0.1:55001/plone';
const auth = { Authorization: `Basic ${Buffer.from('admin:secret').toString('base64')}`, Accept: 'application/json', 'Content-Type': 'application/json' };
const block = {
  '@type': 'silverpointChart',
  chart: 'bar-chart',
  table: { columns: ['team', 'wins'], rows: [{ team: 'A', wins: 12 }, { team: 'B', wins: 9 }, { team: 'C', wins: 15 }] },
  role_x: 'team',
  role_value: 'wins',
  title: 'Wins per team',
};

test.beforeAll(async ({ request }) => {
  await request.delete(`${API}/charts-page`, { headers: auth });
  const created = await request.post(API, {
    headers: auth,
    data: { '@type': 'Document', id: 'charts-page', title: 'Charts page', blocks: { b1: block }, blocks_layout: { items: ['b1'] } },
  });
  expect(created.status()).toBe(201);
  const published = await request.post(`${API}/charts-page/@workflow/publish`, { headers: auth });
  expect(published.ok()).toBe(true);
});

test('VOL-REQ-010 · plone.restapi lists the block as it was saved', async ({ request }) => {
  const page = await (await request.get(`${API}/charts-page`, { headers: auth })).json();
  expect(page.blocks.b1).toEqual(block);
});

test('VOL-REQ-006 · the server renders the chart, and the browser hydrates it with no mismatch', async ({ page, request }) => {
  const html = await (await request.get('/charts-page')).text();
  expect(html).toContain('class="block silverpoint-chart"');
  expect(html).toMatch(/<svg[^>]*class="sp-chart/);
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || /did not match|hydrat/i.test(m.text())) problems.push(m.text());
  });
  page.on('pageerror', (e) => problems.push(String(e)));
  await page.goto('/charts-page');
  await expect(page.locator('.silverpoint-chart svg.sp-chart')).toHaveCount(1);
  await page.waitForLoadState('networkidle');
  expect(problems.filter((p) => !/favicon|manifest/.test(p))).toEqual([]);
});

test('H-5 · VOL-REQ-011 · keyboard reading and axe on the block', async ({ page }) => {
  await page.goto('/charts-page');
  const root = page.locator('.silverpoint-chart .sp-root');
  await root.focus();
  const live = page.locator('.silverpoint-chart .sp-live');
  await expect(live).not.toHaveText('');
  const first = await live.textContent();
  await page.keyboard.press('ArrowRight');
  await expect(live).not.toHaveText(first ?? '');
  expect((await new AxeBuilder({ page } as never).include('.silverpoint-chart').analyze()).violations).toEqual([]);
});

test('VOL-REQ-002 · VOL-REQ-007 · the editor, in Volto itself: the block, its generated sidebar, and a binding error', async ({ page, request, baseURL }) => {
  // Its own page: opening the editor locks a document, so the shared one would not be deletable next run.
  // Only the chart block, so it is the block selected on load and its sidebar is rendered by Volto's InlineForm.
  const id = `charts-edit-${Date.now()}`;
  expect((await request.post(API, { headers: auth, data: { '@type': 'Document', id, title: 'Charts edit', blocks: { b1: block }, blocks_layout: { items: ['b1'] } } })).status()).toBe(201);
  const { token } = await (await request.post(`${API}/@login`, { headers: auth, data: { login: 'admin', password: 'secret' } })).json();
  await page.context().addCookies([{ name: 'auth_token', value: token, url: baseURL! }]);
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(String(e)));
  await page.goto(`/${id}/edit`);
  const edit = page.locator('.silverpoint-chart-edit');
  await expect(edit.locator('svg.sp-chart')).toHaveCount(1);
  const sidebar = page.locator('#sidebar');
  for (const label of ['Chart type', 'Column for X', 'Column for Value', 'Ground']) await expect(sidebar.getByText(label, { exact: true }).first()).toBeVisible();
  await edit.getByLabel('Paste a table as CSV or JSON').fill('team,draws\nA,1\n');
  await expect(edit.getByRole('alert')).toContainText('no column "wins"');
  expect(problems).toEqual([]);
  await request.delete(`${API}/${id}/@lock`, { headers: auth, data: { force: true } });
  await request.delete(`${API}/${id}`, { headers: auth });
});
