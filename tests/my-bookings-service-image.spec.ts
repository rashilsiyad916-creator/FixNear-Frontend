import { test, expect } from '@playwright/test';
test('my bookings shows service image', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Jane Customer', email:'jane@test.com', role:'Customer' }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/Bookings') || url.includes('/bookings')) {
      return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([
        { id:1, providerId:10, providerName:'Ravi Electric', service:'Electrician', serviceImageUrl:'https://example.com/electric.jpg', date:'2026-12-01', address:'Kochi, Kerala', amount:500, status:'Completed', paymentStatus:'Pending', createdAt: new Date().toISOString() },
        { id:2, providerId:11, providerName:'Aqua Plumb', service:'Plumber', serviceImageUrl:null, date:'2026-12-02', address:'Trivandrum, Kerala', amount:700, status:'Pending', paymentStatus:'Pending', createdAt: new Date().toISOString() }
      ]) });
    }
    return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
  });
  await page.goto('/my-bookings', { waitUntil:'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'My Bookings' })).toBeVisible({ timeout:15000 });
  const imgs = page.locator('.booking-service-image');
  await expect(imgs).toHaveCount(2);
  await expect(imgs.first()).toHaveAttribute('src', 'https://example.com/electric.jpg');
  await expect(page.locator('.booking-media')).toHaveCount(2);
});
