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
    command: 'python -m http.server 4173 --bind 127.0.0.1 --directory dist',
    stderr: 'ignore',
    url: 'http://127.0.0.1:4173/en.html',
  },
});
