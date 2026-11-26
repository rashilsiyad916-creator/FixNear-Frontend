import { test, expect } from '@playwright/test';
test('admin can access my bookings', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Admin', email:'a@t.com', role:'Admin' }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/Admin/overview') || url.includes('/admin/overview')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify({ totalUsers:0,totalCustomers:0,totalProviders:0,totalAdmins:1,totalBookings:0,pendingBookings:0,completedBookings:0,cancelledBookings:0,totalServices:0,pendingServiceRequests:0,pendingCategoryRequests:0,totalRevenue:0,weeklyRevenue:0 }) });
    if (url.includes('/Bookings') && route.request().method()==='GET') return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
  });
  await page.goto('/admin', { waitUntil:'domcontentloaded' });
  await expect(page.getByRole('link', { name: 'My Bookings' }).first()).toBeVisible({ timeout:15000 });
  await page.getByRole('link', { name: 'My Bookings' }).first().click();
  await expect(page).toHaveURL(/my-bookings/);
});
