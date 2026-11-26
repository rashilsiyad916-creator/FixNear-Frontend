import { test, expect } from '@playwright/test';
test('admin bookings show service images for all statuses', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Admin', email:'admin@test.com', role:'Admin', profileImage:null }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/\/admin\/overview/i.test(url)) return json({ totalUsers:10,totalCustomers:5,totalProviders:3,totalAdmins:2,totalBookings:4,pendingBookings:1,completedBookings:1,cancelledBookings:1,totalServices:5,pendingServiceRequests:0,pendingCategoryRequests:0,totalRevenue:1000,weeklyRevenue:500 });
    if (/\/admin\/bookings/i.test(url)) return json([
      { bookingId:1, customerId:1, customerName:'C1', customerEmail:'c1@t.com', customerPhone:'9', providerId:1, providerName:'P1', providerArea:'Kochi', providerServiceId:1, serviceName:'Fan Repair', categoryName:'Electrician', serviceImageUrl:'https://images.pexels.com/photos/1.jpg', price:500, scheduledAt:'2026-11-24T10:00:00Z', address:'Addr', problemDescription:'x', status:'Pending', createdAt:'2026-11-23T10:00:00Z' },
      { bookingId:2, customerId:2, customerName:'C2', customerEmail:'c2@t.com', customerPhone:'9', providerId:1, providerName:'P1', providerArea:'Kochi', providerServiceId:2, serviceName:'Pipe Fix', categoryName:'Plumbing', serviceImageUrl:'https://images.pexels.com/photos/2.jpg', price:600, scheduledAt:'2026-11-24T11:00:00Z', address:'Addr', problemDescription:'x', status:'Accepted', createdAt:'2026-11-23T10:00:00Z' },
      { bookingId:3, customerId:3, customerName:'C3', customerEmail:'c3@t.com', customerPhone:'9', providerId:1, providerName:'P1', providerArea:'Kochi', providerServiceId:3, serviceName:'AC Service', categoryName:'AC Repair', serviceImageUrl:'https://images.pexels.com/photos/3.jpg', price:700, scheduledAt:'2026-11-24T12:00:00Z', address:'Addr', problemDescription:'x', status:'Completed', createdAt:'2026-11-23T10:00:00Z' },
      { bookingId:4, customerId:4, customerName:'C4', customerEmail:'c4@t.com', customerPhone:'9', providerId:1, providerName:'P1', providerArea:'Kochi', providerServiceId:4, serviceName:'Paint', categoryName:'Painting', serviceImageUrl:'https://images.pexels.com/photos/4.jpg', price:800, scheduledAt:'2026-11-24T13:00:00Z', address:'Addr', problemDescription:'x', status:'Cancelled', createdAt:'2026-11-23T10:00:00Z' }
    ]);
    if (/\/CategoryAdmin|\/category-requests/i.test(url)) return json([]);
    return json([]);
  });
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await page.locator('.nav-item, button', { hasText: 'Bookings' }).first().click({ timeout: 15000 }).catch(() => {});
  // try admin tab button
  const bookingsTab = page.getByRole('button', { name: /^Bookings$/i }).first();
  if (await bookingsTab.isVisible().catch(()=>false)) await bookingsTab.click();
  await expect(page.locator('.booking-service-thumb').first()).toBeVisible({ timeout: 15000 });
  const imgs = page.locator('.booking-service-thumb');
  await expect(imgs).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    await expect(imgs.nth(i)).toBeVisible();
    const src = await imgs.nth(i).getAttribute('src');
    expect(src).toBeTruthy();
  }
  await page.screenshot({ path: 'test-results/admin-bookings-images.png', fullPage: false });
});
