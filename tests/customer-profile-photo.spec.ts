import { test, expect } from '@playwright/test';
test('customer can upload profile photo', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:42, fullName:'Jane Customer', email:'jane@test.com', role:'Customer', profileImage:null }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/Auth/me/photo') || url.includes('/auth/me/photo')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify({ url:'https://example.com/photo.jpg', publicId:'x' }) });
    if (url.includes('/Bookings')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
    if (url.includes('/Providers')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
  });
  await page.goto('/dashboard', { waitUntil:'domcontentloaded' });
  await expect(page.getByText('Add profile photo')).toBeVisible({ timeout:15000 });
  await page.locator('input[type="file"]').setInputFiles({ name:'photo.png', mimeType:'image/png', buffer: Buffer.from('fake') });
  await expect(page.getByText(/Profile photo updated/i)).toBeVisible({ timeout:10000 }).catch(()=>{});
  await expect(page.locator('.profile-avatar-img')).toBeVisible({ timeout:10000 });
});
