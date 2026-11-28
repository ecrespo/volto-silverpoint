import { defineConfig, devices } from '@playwright/test';

// VOL-T-08: the block in a running Volto (production build, server-rendered) against a Plone backend
// with plone.volto — `make acceptance-backend-start` and `pnpm start:prod`, or the CI job.
export default defineConfig({
  testDir: '.',
  timeout: 60_000,
  use: { baseURL: process.env.VOLTO_URL ?? 'http://127.0.0.1:3000' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
