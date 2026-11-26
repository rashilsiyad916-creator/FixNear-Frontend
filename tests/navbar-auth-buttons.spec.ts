import { test, expect } from '@playwright/test';
test('navbar login and get started buttons structured beautiful', async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('fixnear_user'));
  await page.route('**/api/**', async route => route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const login = page.locator('.nav-login-btn');
  const cta = page.locator('.nav-cta-btn');
  await expect(login).toBeVisible({ timeout: 15000 });
  await expect(cta).toBeVisible();
  await expect(cta).toContainText('Get started');
  const loginRadius = await login.evaluate(el => getComputedStyle(el).borderRadius);
  expect(parseInt(loginRadius,10)).toBeGreaterThanOrEqual(20);
  await page.screenshot({ path: 'test-results/navbar-auth-buttons.png', fullPage: false });
});
