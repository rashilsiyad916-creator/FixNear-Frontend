import { test, expect } from '@playwright/test';
test('customer can see their profile on dashboard', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:42, fullName:'Jane Customer', email:'jane@test.com', role:'Customer', profileImage:null }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/Bookings')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
    if (url.includes('/Providers')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
  });
  await page.goto('/dashboard', { waitUntil:'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'My Profile' })).toBeVisible({ timeout:15000 });
  await expect(page.locator('.profile-card')).toContainText('Jane Customer');
  await expect(page.locator('.profile-card')).toContainText('jane@test.com');
  await expect(page.locator('.profile-card')).toContainText('Customer');
  await expect(page.locator('.profile-card')).toContainText('#42');
});
