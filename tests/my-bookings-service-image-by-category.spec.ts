import { test, expect } from '@playwright/test';
test('my bookings shows service-based images', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Jane Customer', email:'jane@test.com', role:'Customer' }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/Bookings') || url.includes('/bookings')) {
      return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([
        { id:1, providerId:10, providerName:'Ravi Electric', service:'Wiring Fix', category:'Electrician', serviceImageUrl:null, date:'2026-12-01', address:'Kochi', amount:500, status:'Completed', paymentStatus:'Pending', createdAt: new Date().toISOString() },
        { id:2, providerId:11, providerName:'Aqua Plumb', service:'Leak Repair', category:'Plumber', serviceImageUrl:null, date:'2026-12-02', address:'Trivandrum', amount:700, status:'Pending', paymentStatus:'Pending', createdAt: new Date().toISOString() },
        { id:3, providerId:12, providerName:'Clean Pro', service:'Deep Clean', category:'Cleaning', serviceImageUrl:'https://example.com/clean.jpg', date:'2026-12-03', address:'Kozhikode', amount:900, status:'Accepted', paymentStatus:'Pending', createdAt: new Date().toISOString() }
      ]) });
    }
    return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
  });
  await page.goto('/my-bookings', { waitUntil:'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'My Bookings' })).toBeVisible({ timeout:15000 });
  const imgs = page.locator('.booking-service-image');
  await expect(imgs).toHaveCount(3);
  const srcs = await imgs.evaluateAll(nodes => nodes.map(n => (n as HTMLImageElement).getAttribute('src') || ''));
  expect(srcs[0]).toContain('electrician');
  expect(srcs[1]).toContain('plumber');
  expect(srcs[2]).toBe('https://example.com/clean.jpg');
  expect(srcs[0]).not.toBe(srcs[1]);
});
