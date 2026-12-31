import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  timeout: 15_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4330', locale: 'en-US' },
  webServer: {
    command: 'node tests/sites.mjs', // made-up cards, so the tests don't need the internet
    url: 'http://localhost:4330',
    reuseExistingServer: false,
  },
});
