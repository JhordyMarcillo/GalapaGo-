import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: 'http://localhost:4200',
    headless: false,
    viewport: { width: 1280, height:1280 },
    ignoreHTTPSErrors: true,
    launchOptions: {slowMo: 800},
  },
  reporter: [['list']],
});
