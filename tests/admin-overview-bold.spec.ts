import { test, expect } from '@playwright/test';
test('admin overview dashboard bold and stylish', async ({ page }) => {
  test.setTimeout(60000);
  await page.addInitScript(() => localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Admin', email:'admin@test.com', role:'Admin', profileImage:null })));
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body:any) => route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify(body) });
    if (/admin\/overview/i.test(url)) return json({ totalUsers:10,totalCustomers:5,totalProviders:3,totalAdmins:2,totalBookings:4,pendingBookings:1,completedBookings:1,cancelledBookings:1,totalServices:5,pendingServiceRequests:0,pendingCategoryRequests:1,totalRevenue:1000,weeklyRevenue:500 });
    if (/\/admin\//i.test(url)) return json([]);
    if (/Categories/i.test(url)) return json([]);
    return json([]);
  });
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await page.addStyleTag({ content: '#webpack-dev-server-client-overlay{display:none!important;pointer-events:none!important}' }).catch(()=>{});
  await expect(page.locator('.overview-panel')).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('Platform at a glance')).toBeVisible();
  const bg = await page.locator('.overview-panel').evaluate(el => getComputedStyle(el).backgroundImage);
  expect(bg).toContain('gradient');
  const valWeight = await page.locator('.overview-panel .stat-card strong').first().evaluate(el => parseInt(getComputedStyle(el).fontWeight,10)||400);
  expect(valWeight).toBeGreaterThanOrEqual(900);
  await page.screenshot({ path: 'test-results/admin-overview-bold.png', fullPage: false });
});
