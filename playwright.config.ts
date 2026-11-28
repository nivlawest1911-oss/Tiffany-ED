import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000';
const vercelBypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
const guardianStorageState = path.resolve(
  __dirname,
  'playwright/.auth/guardian.json'
);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    extraHTTPHeaders: vercelBypassSecret
      ? {
          'x-vercel-protection-bypass': vercelBypassSecret,
          'x-vercel-set-bypass-cookie': 'true',
        }
      : undefined,
  },

  projects: [
    // 1. Fail-closed zero-cookie security boundary verification (no auth dependency)
    {
      name: 'unauthenticated-security',
      testMatch: /parent-portal-auth-boundary\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        storageState: { cookies: [], origins: [] },
      },
    },

    // 2. Single-pass Better Auth + AAL2 TOTP setup (tracing disabled inside file)
    {
      name: 'auth-setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },

    // 3. Authenticated Desktop WCAG 2.1 AA, 44px, Crisis & Privacy Audits
    {
      name: 'desktop-chromium',
      testMatch: /parent-literacy-a11y\.spec\.ts/,
      dependencies: ['auth-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: guardianStorageState,
      },
    },

    // 4. Authenticated Mobile Touch (Pixel 7) WCAG 2.1 AA & 44px Ergonomic Audits
    {
      name: 'mobile-chromium',
      testMatch: /parent-literacy-a11y\.spec\.ts/,
      dependencies: ['auth-setup'],
      use: {
        ...devices['Pixel 7'],
        hasTouch: true,
        storageState: guardianStorageState,
      },
    },
  ],

  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: 'npm run start',
        url: 'http://127.0.0.1:3000/sign-in',
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
