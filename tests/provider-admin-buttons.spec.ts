import { test, expect } from '@playwright/test';
test('provider and admin buttons styled', async ({ page }) => {
  test.setTimeout(60000);
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/\/provider\/me|\/ProviderPortal\/profile/i.test(url)) return json({ id:1,userId:10,businessName:'Pro Studio',description:'desc',serviceArea:'Kochi',address:'Addr',image:'',email:'pro@test.com',phone:'9999999999',experience:5,verified:true,available:true,rating:4.7,reviewCount:12,activeServices:2 });
    if (/\/provider\/stats|\/ProviderPortal\/stats/i.test(url)) return json({ totalBookings:10,pendingBookings:1,acceptedBookings:2,completedBookings:7,cancelledBookings:0,todayBookings:1,totalEarnings:5000,activeServices:2,totalServices:2,averageRating:4.7,reviewCount:12 });
    if (/\/provider\/services|\/ProviderPortal\/services/i.test(url)) return json([]);
    if (/\/provider\/bookings|\/ProviderPortal\/bookings/i.test(url)) return json([]);
    if (/\/provider\/reviews|\/ProviderPortal\/reviews/i.test(url)) return json([]);
    if (/\/provider\/category-requests/i.test(url)) return json([]);
    if (/\/admin\/overview/i.test(url)) return json({ totalUsers:10,totalCustomers:5,totalProviders:3,totalAdmins:2,totalBookings:4,pendingBookings:1,completedBookings:1,cancelledBookings:1,totalServices:5,pendingServiceRequests:0,pendingCategoryRequests:0,totalRevenue:1000,weeklyRevenue:500 });
    if (/\/admin\//i.test(url)) return json([]);
    if (/\/Categories/i.test(url)) return json([]);
    if (/category-requests|CategoryAdmin/i.test(url)) return json([]);
    return json([]);
  });

  // Provider
  await page.addInitScript(() => localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:10, fullName:'Pro User', email:'pro@test.com', role:'Provider', profileImage:null })));
  await page.goto('/provider', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.btn').first()).toBeVisible({ timeout: 15000 });
  const pBtn = await page.locator('.btn').first().evaluate(el => { const c=getComputedStyle(el); return {radius:c.borderRadius, fw:c.fontWeight, h:c.minHeight}; });
  console.log('provider', JSON.stringify(pBtn));
  expect(parseInt(pBtn.radius,10)).toBeGreaterThanOrEqual(10);
  expect(parseInt(pBtn.fw,10)).toBeGreaterThanOrEqual(700);
  await page.screenshot({ path: 'test-results/provider-buttons.png', fullPage: false });

  // Admin
  await page.addInitScript(() => localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Admin', email:'admin@test.com', role:'Admin', profileImage:null })));
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.btn').first()).toBeVisible({ timeout: 15000 });
  const aBtn = await page.locator('.btn').first().evaluate(el => { const c=getComputedStyle(el); return {radius:c.borderRadius, fw:c.fontWeight, h:c.minHeight}; });
  console.log('admin', JSON.stringify(aBtn));
  expect(parseInt(aBtn.radius,10)).toBeGreaterThanOrEqual(10);
  expect(parseInt(aBtn.fw,10)).toBeGreaterThanOrEqual(700);
  await page.screenshot({ path: 'test-results/admin-buttons.png', fullPage: false });
});
