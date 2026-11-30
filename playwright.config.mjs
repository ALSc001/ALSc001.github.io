import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/portfolio',
  outputDir: './.astro/test-results',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: process.env.PORTFOLIO_BROWSER_CHANNEL || undefined,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    // Serve video byte ranges so native seeking behaves like the published site.
    command: 'node node_modules/astro/astro.js preview --host 127.0.0.1 --port 4173',
    stderr: 'ignore',
    url: 'http://127.0.0.1:4173/en.html',
  },
});
