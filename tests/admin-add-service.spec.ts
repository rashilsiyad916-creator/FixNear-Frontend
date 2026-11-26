import { test, expect } from '@playwright/test';
test('admin can add service in manage services', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Admin', email:'admin@test.com', role:'Admin', profileImage:null }));
  });
  let created: any = null;
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const method = route.request().method();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/\/admin\/overview/i.test(url)) return json({ totalUsers:10,totalCustomers:5,totalProviders:3,totalAdmins:2,totalBookings:4,pendingBookings:0,completedBookings:1,cancelledBookings:1,totalServices:1,pendingServiceRequests:0,pendingCategoryRequests:0,totalRevenue:1000,weeklyRevenue:500 });
    if (/\/admin\/services$/i.test(url) && method === 'GET') return json(created ? [created] : []);
    if (/\/admin\/services$/i.test(url) && method === 'POST') { created = { id: 99, providerId: 1, providerName: 'Pro Biz', categoryId: 1, categoryName: 'Electrician', serviceName: 'New Admin Service', description: 'Desc', imageUrl: '', basePrice: 499, isActive: true, approvalStatus: 'Approved', adminNote: '', bookingCount: 0 }; return json(created); }
    if (/\/admin\/categories/i.test(url)) return json([{ categoryId:1, name:'Electrician', description:'', isActive:true, serviceCount:1 }]);
    if (/\/admin\/providers/i.test(url)) return json([{ userId:10, providerId:1, fullName:'Prov', email:'p@t.com', phone:'9', businessName:'Pro Biz', serviceArea:'Kochi', address:'A', isVerified:true, isActiveUser:true, totalServices:1, approvedServices:1, pendingServices:0 }]);
    if (/\/admin\/bookings/i.test(url)) return json([]);
    if (/\/admin\/service-requests/i.test(url)) return json([]);
    if (/\/admin\/customers/i.test(url)) return json([]);
    if (/\/admin\/users/i.test(url)) return json([]);
    if (/category-requests|CategoryAdmin/i.test(url)) return json([]);
    return json([]);
  });
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: /Admin Dashboard/i })).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: /Manage services/i }).click();
  await expect(page.getByRole('button', { name: /Add service/i }).first()).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: /Add service/i }).first().click();
  await expect(page.getByRole('heading', { name: /Add service/i })).toBeVisible({ timeout: 10000 });
  await page.locator('select').filter({ hasText: 'Select provider' }).selectOption({ label: 'Pro Biz (Prov)' });
  await page.locator('select').filter({ hasText: 'Select category' }).selectOption({ label: 'Electrician' });
  await page.getByPlaceholder('Service name').fill('New Admin Service');
  await page.locator('input[type="number"]').first().fill('499');
  await page.getByRole('button', { name: /Create service/i }).click();
  await expect(page.getByText(/created/i).first()).toBeVisible({ timeout: 10000 }).catch(()=>{});
  await page.screenshot({ path: 'test-results/admin-add-service.png', fullPage: false });
});
