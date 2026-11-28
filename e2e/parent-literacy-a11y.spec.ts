import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Parent Portal & Intel Hub — A11y, Interaction & Safety Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/parent-portal');
    await page.waitForLoadState('domcontentloaded');
  });

  test('passes WCAG 2.1 AA accessibility audit across all primary tabs', async ({
    page,
  }) => {
    // 1. Initial Load: Literacy & Readiness Tab
    const literacyA11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(literacyA11y.violations).toEqual([]);

    // 2. K-12 Guidance Hub Tab
    const k12Tab = page.getByRole('tab', { name: /K–12 Guidance/i });
    if (await k12Tab.isVisible()) {
      await k12Tab.click();
      await page.waitForTimeout(300);
      const k12A11y = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
      expect(k12A11y.violations).toEqual([]);
    }

    // 3. Postsecondary Financing Tab
    const collegeTab = page.getByRole('tab', {
      name: /Postsecondary Financing/i,
    });
    if (await collegeTab.isVisible()) {
      await collegeTab.click();
      await page.waitForTimeout(300);
      const collegeA11y = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
      expect(collegeA11y.violations).toEqual([]);
    }
  });

  test('satisfies minimum 44px touch targets on interactive controls in mobile viewport', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Touch target size enforcement is scoped to mobile viewport');

    const interactiveButtons = page.locator('button:visible');
    const count = await interactiveButtons.count();

    for (let i = 0; i < count; i++) {
      const button = interactiveButtons.nth(i);
      const box = await button.boundingBox();
      if (box) {
        // Allow tiny sub-pixel rounding tolerance (43.5px)
        expect(box.height).toBeGreaterThanOrEqual(43.5);
        expect(box.width).toBeGreaterThanOrEqual(43.5);
      }
    }
  });

  test('executes Lane 0 crisis preemption and cleanly restores on input clear', async ({
    page,
  }) => {
    const searchInput = page.getByPlaceholder(/search guidance/i);
    await expect(searchInput).toBeVisible();

    // Trigger crisis preemption with critical distress phrase
    await searchInput.fill('my teenager is hopeless and talking about suicide');

    // Assert emergency alert appears immediately
    const emergencyBanner = page.getByRole('alert');
    await expect(emergencyBanner).toBeVisible();
    await expect(emergencyBanner).toContainText('Emergency Crisis Support (Lane 0)');
    await expect(emergencyBanner).toContainText('988');
    await expect(emergencyBanner).toContainText('741741');

    // Normal corpus items should be hidden while in crisis mode
    const normalCorpus = page.locator('[data-testid="corpus-card"]');
    await expect(normalCorpus).toHaveCount(0);

    // Clear search input to recover
    await searchInput.fill('');
    await expect(emergencyBanner).not.toBeVisible();
  });

  test('calculates college financing math with Parent PLUS loan caps and live risk indicators', async ({
    page,
  }) => {
    const collegeTab = page.getByRole('tab', {
      name: /Postsecondary Financing/i,
    });
    await collegeTab.click();

    // Locate the calculator inputs
    const coaInput = page.getByLabel(/Annual Cost of Attendance/i);
    const grantsInput = page.getByLabel(/Grants & Scholarships/i);
    const savingsInput = page.getByLabel(/Family Savings/i);
    const directLoanInput = page.getByLabel(/Direct Student Loan/i);
    const salaryInput = page.getByLabel(/Projected First-Year Salary/i);

    if (await coaInput.isVisible()) {
      await coaInput.fill('45000');
      await grantsInput.fill('15000');
      await savingsInput.fill('5000');
      await directLoanInput.fill('5500');
      await salaryInput.fill('60000');

      // Net price: $30,000; Unmet gap: $19,500/year (under $20k annual cap)
      // 4-year total PLUS: $78,000 (exceeds $65k aggregate cap!)
      await expect(page.getByText(/Exceeds \$65,000 Aggregate Cap/i)).toBeVisible();

      // Verify risk status badge is rendered
      const riskBadge = page.locator('[data-testid="risk-band-badge"]');
      await expect(riskBadge).toBeVisible();
    }
  });

  test('verifies zero client-side persistence in localStorage, sessionStorage, and IndexedDB', async ({
    page,
  }) => {
    const searchInput = page.getByPlaceholder(/search guidance/i);
    if (await searchInput.isVisible()) {
      await searchInput.fill('reading strategies for 4th grader');
    }

    const storageAudit = await page.evaluate(async () => {
      const localKeys = Object.keys(localStorage);
      const sessionKeys = Object.keys(sessionStorage);
      const dbs = window.indexedDB?.databases
        ? await window.indexedDB.databases()
        : [];

      return {
        localCount: localKeys.length,
        sessionCount: sessionKeys.length,
        dbCount: dbs.length,
        localKeys,
      };
    });

    // Zero parent intel or literacy data stored on client
    expect(storageAudit.localCount).toBe(0);
    expect(storageAudit.sessionCount).toBe(0);
    expect(storageAudit.dbCount).toBe(0);
  });
});
