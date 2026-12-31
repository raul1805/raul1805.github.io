import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  timeout: 15_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4321', locale: 'en-US' },
  webServer: {
    command: 'npx astro build && npm run preview', // without the real cards, so the tests don't need the internet,
    url: 'http://localhost:4321',
    reuseExistingServer: false,
  },
});
