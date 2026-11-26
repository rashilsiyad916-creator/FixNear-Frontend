import { test, expect } from '@playwright/test';
test('admin category approval page beauty and structure', async ({ page }) => {
  test.setTimeout(60000);
  await page.addInitScript(() => localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Admin', email:'admin@test.com', role:'Admin', profileImage:null })));
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body:any) => route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify(body) });
    if (/admin\/overview/i.test(url)) return json({ totalUsers:10,totalCustomers:5,totalProviders:3,totalAdmins:2,totalBookings:4,pendingBookings:1,completedBookings:1,cancelledBookings:1,totalServices:5,pendingServiceRequests:0,pendingCategoryRequests:1,totalRevenue:1000,weeklyRevenue:500 });
    if (/CategoryAdmin|category-requests/i.test(url)) return json([{ id:11, name:'Pool Cleaning', description:'Pool and spa cleaning services', providerName:'Pro Studio', status:'Pending', createdAt:'2026-11-20', adminNote:'' }]);
    if (/\/admin\//i.test(url)) return json([]);
    if (/Categories/i.test(url)) return json([{id:1,name:'Electrician',icon:'⚡',description:'Electrical'}]);
    return json([]);
  });
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await page.addStyleTag({ content: '#webpack-dev-server-client-overlay{display:none!important;pointer-events:none!important}' }).catch(()=>{});
  await page.getByRole('button', { name: /Category requests/i }).click({ force: true });
  await expect(page.locator('.category-approval-panel')).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('Provider category requests')).toBeVisible();
  await expect(page.getByText('Pool Cleaning')).toBeVisible();
  const bg = await page.locator('.category-approval-panel').evaluate(el => getComputedStyle(el).backgroundImage);
  expect(bg).toContain('gradient');
  const titleWeight = await page.locator('.category-approval-panel .section-head-card h2').evaluate(el => parseInt(getComputedStyle(el).fontWeight,10)||400);
  expect(titleWeight).toBeGreaterThanOrEqual(900);
  await page.screenshot({ path: 'test-results/admin-category-approval-beauty.png', fullPage: false });
});
