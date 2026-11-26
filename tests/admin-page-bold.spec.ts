import { test, expect } from '@playwright/test';
test('admin page is bold beautiful and interactive', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Admin', email:'admin@test.com', role:'Admin', profileImage:null }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/\/admin\/overview/i.test(url)) return json({ totalUsers:10,totalCustomers:5,totalProviders:3,totalAdmins:2,totalBookings:4,pendingBookings:1,completedBookings:1,cancelledBookings:1,totalServices:5,pendingServiceRequests:1,pendingCategoryRequests:1,totalRevenue:1000,weeklyRevenue:500 });
    if (/\/admin\/bookings/i.test(url)) return json([
      { bookingId:1, customerId:1, customerName:'C1', customerEmail:'c1@t.com', customerPhone:'9', providerId:1, providerName:'P1', providerArea:'Kochi', providerServiceId:1, serviceName:'Fan Repair', categoryName:'Electrician', serviceImageUrl:'https://images.pexels.com/photos/1.jpg', price:500, scheduledAt:'2026-11-24T10:00:00Z', address:'Addr', problemDescription:'x', status:'Pending', createdAt:'2026-11-23T10:00:00Z' }
    ]);
    if (/\/admin\/service-requests/i.test(url)) return json([]);
    if (/\/admin\/customers/i.test(url)) return json([]);
    if (/\/admin\/providers/i.test(url)) return json([]);
    if (/\/admin\/users/i.test(url)) return json([]);
    if (/\/admin\/categories/i.test(url)) return json([]);
    if (/\/admin\/services/i.test(url)) return json([]);
    if (/category-requests|CategoryAdmin/i.test(url)) return json([]);
    return json([]);
  });
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: /Admin Dashboard/i })).toBeVisible({ timeout: 15000 });
  const heroWeight = await page.locator('.admin-hero h1').evaluate(el => parseInt(getComputedStyle(el).fontWeight,10)||400);
  expect(heroWeight).toBeGreaterThanOrEqual(800);
  await page.screenshot({ path: 'test-results/admin-overview-bold.png', fullPage: false });

  await page.getByRole('button', { name: /^Bookings$/i }).first().click();
  await expect(page.locator('.booking-service-thumb').first()).toBeVisible({ timeout: 15000 });
  await page.screenshot({ path: 'test-results/admin-bookings-bold.png', fullPage: false });
});
