import { test, expect } from '@playwright/test';
test('login page structured beautiful bold', async ({ page }) => {
  await page.route('**/api/**', async route => route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) }));
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.form-header h1').first()).toBeVisible({ timeout: 15000 });
  const h1Weight = await page.locator('.form-header h1').evaluate(el => parseInt(getComputedStyle(el).fontWeight,10)||400);
  expect(h1Weight).toBeGreaterThanOrEqual(800);
  await expect(page.locator('.role-switch')).toBeVisible();
  await expect(page.locator('.submit-btn')).toBeVisible();
  await page.screenshot({ path: 'test-results/login-redesign.png', fullPage: false });
});
