import { test, expect } from '@playwright/test';
test('main login has no admin option', async ({ page }) => {
  await page.route('**/api/**', async route => route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) }));
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.form-header h1')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.role-tab')).toHaveCount(2);
  await expect(page.getByText('Admin', { exact: true })).toHaveCount(0);
  await expect(page.getByText(/Open admin login/i)).toHaveCount(0);
  await page.screenshot({ path: 'test-results/login-no-admin.png', fullPage: false });
});
