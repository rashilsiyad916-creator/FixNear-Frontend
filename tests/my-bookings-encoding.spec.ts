import { test, expect } from '@playwright/test';
test('my bookings page has no garbled text', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Jane Customer', email:'jane@test.com', role:'Customer' }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/Bookings') || url.includes('/bookings')) {
      return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([
        { id:1, providerId:10, providerName:'Ravi Electric', category:'Electrician', serviceName:'Fan Repair', service:'Electrician', date:'2026-12-01', address:'Kochi, Kerala', amount:500, status:'Completed', paymentStatus:'Pending', createdAt: new Date().toISOString() },
        { id:2, providerId:11, providerName:'Aqua Plumb', category:'Plumber', serviceName:'Pipe Fix', service:'Plumber', date:'2026-12-02', address:'Trivandrum, Kerala', amount:700, status:'Pending', paymentStatus:'Pending', createdAt: new Date().toISOString() }
      ]) });
    }
    return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
  });
  await page.goto('/my-bookings', { waitUntil:'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'My Bookings' })).toBeVisible({ timeout:15000 });
  await expect(page.getByText('Ravi Electric')).toBeVisible();
  const bodyText = await page.locator('body').innerText();
  expect(bodyText).not.toContain('�');
  expect(bodyText).not.toMatch(/Ã.|â€|ðŸ/);
  const lower = bodyText.toLowerCase();
  for (const t of ['my bookings','your activity','new booking','payment pending','service completed - payment due now.','pay now']) {
    expect(lower).toContain(t);
  }
  await page.screenshot({ path: 'test-results/my-bookings-encoding-check.png', fullPage: true });
});
