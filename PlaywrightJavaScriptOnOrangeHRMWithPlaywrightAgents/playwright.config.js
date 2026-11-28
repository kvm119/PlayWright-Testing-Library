// @ts-check
const { defineConfig, devices } = require('@playwright/test');
const { config } = require('./config/environmentConfig');

/**
 * Enterprise Playwright Configuration.
 * Centralized settings for environment, timeouts, artifacts, and multi-browser execution.
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  testDir: './tests',
  /* Sequential or controlled worker execution to prevent state collisions in shared environments */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code */
  forbidOnly: !!process.env.CI,
  /* Retry only on CI or when configured via RETRIES */
  retries: config.execution.retries,
  /* Opt out of excessive parallel workers on shared demo systems */
  workers: config.execution.workers,
  /* Multi-reporters: standard HTML report and list reporter for clear terminal feedback */
  reporter: [
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['list'],
  ],
  /* Shared settings for all test executions */
  use: {
    baseURL: config.baseURL,
    headless: config.execution.headless,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: config.execution.actionTimeout,
    navigationTimeout: config.execution.navigationTimeout,
  },
  expect: {
    timeout: config.execution.expectTimeout,
  },
  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  /* Output directory for test execution artifacts */
  outputDir: 'test-results/',
});
