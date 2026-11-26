import { test, expect } from '@playwright/test';

test('admin can view subscribed providers and plans', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token: 't', userId: 1, fullName: 'Admin', email: 'admin@test.com', role: 'Admin', profileImage: null }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/\/admin\/overview/i.test(url)) return json({ totalUsers: 10, totalCustomers: 5, totalProviders: 3, totalAdmins: 2, totalBookings: 4, pendingBookings: 1, completedBookings: 1, cancelledBookings: 1, totalServices: 5, pendingServiceRequests: 0, pendingCategoryRequests: 0, totalRevenue: 1000, weeklyRevenue: 500 });
    if (/\/admin\/provider-subscriptions/i.test(url)) return json([
      { subscriptionId: 1, providerId: 11, providerName: 'Ravi Kumar', providerEmail: 'ravi@test.com', providerPhone: '9999999999', businessName: 'Ravi Electric', planId: '1M', planName: '1 Month', durationMonths: 1, amount: 499, currency: 'INR', status: 'Active', createdAt: '2026-11-20T10:00:00Z', paidAt: '2026-11-20T10:00:00Z', startsAt: '2026-11-20T10:00:00Z', endsAt: '2026-12-20T10:00:00Z', isActive: true },
      { subscriptionId: 2, providerId: 12, providerName: 'Anu Jose', providerEmail: 'anu@test.com', providerPhone: '8888888888', businessName: 'Anu Plumbing', planId: '1Y', planName: '12 Months', durationMonths: 12, amount: 2299, currency: 'INR', status: 'Expired', createdAt: '2025-11-20T10:00:00Z', paidAt: '2025-11-20T10:00:00Z', startsAt: '2025-11-20T10:00:00Z', endsAt: '2026-11-20T10:00:00Z', isActive: false }
    ]);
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
  const subsTab = page.getByRole('button', { name: /^Subscriptions$/i }).first();
  await expect(subsTab).toBeVisible({ timeout: 15000 });
  await subsTab.click();

  await expect(page.getByRole('heading', { name: 'Provider Subscriptions' })).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('Ravi Electric')).toBeVisible();
  await expect(page.getByText('Anu Plumbing')).toBeVisible();
  await expect(page.getByText('1 Month', { exact: true })).toBeVisible();
  await expect(page.getByText('12 Months', { exact: true })).toBeVisible();
  await expect(page.getByText('₹499')).toBeVisible();
  await expect(page.getByText('₹2,299')).toBeVisible();
  await expect(page.locator('.status-pill', { hasText: 'Active' }).first()).toBeVisible();
  await expect(page.locator('.status-pill', { hasText: 'Expired' }).first()).toBeVisible();
});
