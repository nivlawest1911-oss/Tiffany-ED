import fs from 'node:fs';
import path from 'node:path';
import { test as setup, expect } from '@playwright/test';
import { generateStableTotp } from './utils/totp';

export const GUARDIAN_STORAGE_STATE_PATH = path.resolve(
  __dirname,
  '../playwright/.auth/guardian.json'
);

// Hard security control: never record traces, screenshots, or videos of credential entry
setup.use({
  trace: 'off',
  screenshot: 'off',
  video: 'off',
});

setup(
  'authenticate synthetic Better Auth guardian with AAL2 TOTP step-up',
  async ({ page }) => {
    const email = process.env.E2E_GUARDIAN_EMAIL;
    const password = process.env.E2E_GUARDIAN_PASSWORD;
    const totpSecret = process.env.E2E_GUARDIAN_TOTP_SECRET;

    if (!email || !password) {
      throw new Error(
        'MISSING_E2E_CREDENTIALS: Set E2E_GUARDIAN_EMAIL and E2E_GUARDIAN_PASSWORD for Preview authentication.'
      );
    }

    fs.mkdirSync(path.dirname(GUARDIAN_STORAGE_STATE_PATH), { recursive: true });

    // 1. Navigate to protected portal; verify unauthenticated redirect to /sign-in
    await page.goto('/parent-portal', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/sign-in/);

    // 2. Submit primary credentials via accessible form roles
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).fill(password);
    await page
      .getByRole('button', { name: /sign in|log in|continue/i })
      .click();

    // 3. Handle Better Auth AAL2 TOTP challenge if redirected to MFA step-up route
    await page.waitForURL(/\/(sign-in\/mfa|two-factor|parent-portal)/, {
      timeout: 20_000,
    });

    if (/\/(sign-in\/mfa|two-factor)/.test(page.url())) {
      if (!totpSecret) {
        throw new Error(
          'MISSING_E2E_TOTP_SECRET: Guardian account requires MFA step-up but E2E_GUARDIAN_TOTP_SECRET is unset.'
        );
      }

      const code = await generateStableTotp(totpSecret);
      const otpInput = page.getByLabel(
        /verification code|authenticator code|one-time code|code/i
      );
      await otpInput.fill(code);
      await page
        .getByRole('button', { name: /verify|confirm|continue|submit/i })
        .click();
    }

    // 4. Confirm full landing on /parent-portal and hydration of ParentIntelHub
    await expect(page).toHaveURL(/\/parent-portal/, { timeout: 20_000 });
    await expect(
      page.getByRole('heading', {
        name: /Clear Answers for K.12 & Postsecondary Families/i,
      })
    ).toBeVisible();

    // 5. Persist authenticated cookie jar for downstream desktop & mobile WCAG audits
    await page.context().storageState({ path: GUARDIAN_STORAGE_STATE_PATH });
  }
);
