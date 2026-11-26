import { test, expect } from '@playwright/test';
test('customer profile is at bottom of dashboard', async ({ page }) => {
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
  await expect(page.locator('.profile-card')).toBeVisible({ timeout:15000 });
  const pos = await page.evaluate(() => {
    const profile = document.querySelector('.profile-card');
    const cta = document.querySelector('.cta-banner');
    if (!profile || !cta) return null;
    return profile.getBoundingClientRect().top > cta.getBoundingClientRect().top;
  });
  expect(pos).toBe(true);
});
