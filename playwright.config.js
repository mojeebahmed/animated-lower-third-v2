// @ts-check
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',

  // Run tests in sequence so they don't interfere with shared localStorage.
  fullyParallel: false,
  workers: 1,

  retries: 1,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'http://127.0.0.1:8937',
    headless: true,
    viewport: { width: 1280, height: 900 },
    // Collect browser console output for the Final Signoff test.
    ignoreHTTPSErrors: true,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Spin up a local HTTP server from the repo root so file:// issues don't
  // interfere with Playwright's navigation-detection logic.
  webServer: {
    command: 'python3 -m http.server 8937',
    url: 'http://127.0.0.1:8937',
    reuseExistingServer: true,
    timeout: 15000,
    // Run from the repo root so all paths resolve correctly.
    cwd: '.',
  },
});
