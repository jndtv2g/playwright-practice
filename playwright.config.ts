import { defineConfig, devices } from '@playwright/test';
import { BASE_URL } from './utils/constants';

const API_TESTS = '**/api/**/*.spec.ts';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* The tests share a public site, so allow for slow responses */
  timeout: 60_000,
  expect: { timeout: 10_000 },
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* The site turns requests away when busy. Tests that pass on a retry are reported as flaky. */
  retries: 2,
  /* Keep the load on the public site low */
  workers: 2,
  reporter: process.env.CI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    /* The site marks its form fields with data-qa */
    testIdAttribute: 'data-qa',
    /* Give up on a stuck page early, so the retry starts sooner */
    actionTimeout: 30_000,
    navigationTimeout: 45_000,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },

  projects: [
    /* API tests need no browser, so they run once instead of once per browser */
    { name: 'api', testMatch: API_TESTS },

    { name: 'chromium', testIgnore: API_TESTS, use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testIgnore: API_TESTS, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testIgnore: API_TESTS, use: { ...devices['Desktop Safari'] } },

    /* Mobile viewports */
    { name: 'mobile-chrome', testIgnore: API_TESTS, use: { ...devices['Pixel 5'] } },
    { name: 'mobile-safari', testIgnore: API_TESTS, use: { ...devices['iPhone 13'] } },
  ],
});
