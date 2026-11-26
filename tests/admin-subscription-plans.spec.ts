import { test, expect } from '@playwright/test';

test('admin can edit subscription plans', async ({ page }) => {
  const plans = [
    { subscriptionPlanId: 1, planId: '1M', name: '1 Month', durationMonths: 1, amount: 499, currency: 'INR', description: '1 month plan', recommended: false, isActive: true },
    { subscriptionPlanId: 2, planId: '3M', name: '3 Months', durationMonths: 3, amount: 899, currency: 'INR', description: '3 month plan', recommended: false, isActive: true },
    { subscriptionPlanId: 3, planId: '1Y', name: '12 Months', durationMonths: 12, amount: 2299, currency: 'INR', description: '12 month plan', recommended: true, isActive: true }
  ];
  let updated = false;
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token: 't', userId: 1, fullName: 'Admin', email: 'admin@test.com', role: 'Admin', profileImage: null }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const method = route.request().method();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/\/admin\/subscription-plans\/1$/i.test(url) && method === 'PUT') {
      const body = route.request().postDataJSON();
      updated = true;
      return json({ ...plans[0], ...body, subscriptionPlanId: 1, planId: '1M' });
    }
    if (/\/admin\/subscription-plans/i.test(url)) return json(plans);
    if (/\/admin\/provider-subscriptions/i.test(url)) return json([]);
    if (/\/admin\/overview/i.test(url)) return json({ totalUsers: 10, totalCustomers: 5, totalProviders: 3, totalAdmins: 2, totalBookings: 4, pendingBookings: 1, completedBookings: 1, cancelledBookings: 1, totalServices: 5, pendingServiceRequests: 0, pendingCategoryRequests: 0, totalRevenue: 1000, weeklyRevenue: 500 });
    if (/\/admin\/bookings/i.test(url)) return json([]);
    if (/\/admin\/customers/i.test(url)) return json([]);
    if (/\/admin\/providers/i.test(url)) return json([]);
    if (/\/admin\/users/i.test(url)) return json([]);
    if (/\/admin\/service-requests/i.test(url)) return json([]);
    if (/\/admin\/categories/i.test(url)) return json([]);
    if (/\/admin\/services/i.test(url)) return json([]);
    if (/\/CategoryAdmin|\/category-requests/i.test(url)) return json([]);
    return json([]);
  });

  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /^Subscriptions$/i }).first().click();
  await expect(page.getByRole('heading', { name: 'Subscription Plans' })).toBeVisible({ timeout: 15000 });

  const row = page.locator('.plan-row').filter({ hasText: '1M' }).first();
  await expect(row).toBeVisible();
  await row.getByRole('button', { name: /^Edit$/i }).click();
  await expect(row.locator('input.plan-input').first()).toBeVisible();
  await row.locator('input.plan-input').first().fill('1 Month Starter');
  await row.locator('input[type="number"]').nth(1).fill('599');
  await row.getByRole('button', { name: /^Save$/i }).click();

  await expect.poll(() => updated).toBeTruthy();
  await expect(page.getByText(/1 Month Starter plan updated/i)).toBeVisible({ timeout: 10000 });
});
