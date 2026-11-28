import { test, expect } from '@playwright/test';

// Force zero cookies/storage regardless of project defaults
test.use({
  storageState: { cookies: [], origins: [] },
});

const LEAKAGE_SENTINELS = [
  'Home Literacy Guide',
  'Liam',
  'Sophia',
  'Punctuation Stoplights',
  'Word-Part Detective',
  'guardian_demo_001',
  'SIS-10492',
];

test.describe('Parent Portal — Unauthenticated & Forged-Session Fail-Closed Boundary', () => {
  test('raw HTTP GET /parent-portal redirects server-side without caching or leaking student data', async ({
    request,
  }) => {
    const response = await request.get('/parent-portal', {
      maxRedirects: 0,
    });

    // Next.js Server Component redirect() returns 307 Temporary Redirect
    expect([302, 303, 307, 308]).toContain(response.status());

    const location = response.headers()['location'] ?? '';
    expect(location).toMatch(/\/sign-in\?callbackUrl=%2Fparent-portal/);

    // Verify response is never publicly cacheable on the Global Edge Network
    const cacheControl = (response.headers()['cache-control'] ?? '').toLowerCase();
    expect(cacheControl).not.toContain('public');

    const rawBody = await response.text();
    for (const sentinel of LEAKAGE_SENTINELS) {
      expect(
        rawBody,
        `Unauthenticated HTTP body leaked sentinel "${sentinel}"`
      ).not.toContain(sentinel);
    }
  });

  test('raw Next.js RSC Flight request fails closed without returning serialized student DTOs', async ({
    request,
  }) => {
    const response = await request.get('/parent-portal', {
      maxRedirects: 0,
      headers: {
        RSC: '1',
      },
    });

    expect([302, 303, 307, 308, 401, 403]).toContain(response.status());

    const flightPayload = await response.text();
    for (const sentinel of LEAKAGE_SENTINELS) {
      expect(
        flightPayload,
        `Unauthenticated RSC Flight payload leaked sentinel "${sentinel}"`
      ).not.toContain(sentinel);
    }
  });

  test('browser navigation with zero cookies redirects cleanly to /sign-in', async ({
    page,
  }) => {
    await page.goto('/parent-portal', { waitUntil: 'domcontentloaded' });

    await expect(page).toHaveURL(/\/sign-in\?callbackUrl=%2Fparent-portal/);
    await expect(
      page.getByRole('region', { name: 'Parent Literacy Guide' })
    ).toHaveCount(0);
    await expect(
      page.getByRole('heading', {
        name: /Clear Answers for K.12 & Postsecondary Families/i,
      })
    ).toHaveCount(0);
  });

  test('forged or tampered Better Auth session cookies fail closed to /sign-in', async ({
    browser,
    baseURL,
  }) => {
    const targetUrl = new URL(baseURL ?? 'http://127.0.0.1:3000');
    const context = await browser.newContext({
      storageState: { cookies: [], origins: [] },
    });

    try {
      await context.addCookies([
        {
          name: 'better-auth.session_token',
          value: 'forged_token_invalid_signature_000000',
          domain: targetUrl.hostname,
          path: '/',
          httpOnly: true,
          secure: targetUrl.protocol === 'https:',
        },
        {
          name: '__Secure-better-auth.session_token',
          value: 'forged_secure_token_invalid_signature_000000',
          domain: targetUrl.hostname,
          path: '/',
          httpOnly: true,
          secure: true,
        },
      ]);

      const page = await context.newPage();
      await page.goto('/parent-portal', { waitUntil: 'domcontentloaded' });

      await expect(page).toHaveURL(/\/sign-in/);
      await expect(
        page.getByRole('region', { name: 'Parent Literacy Guide' })
      ).toHaveCount(0);
    } finally {
      await context.close();
    }
  });
});
