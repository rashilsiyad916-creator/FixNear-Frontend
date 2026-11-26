import { test, expect } from '@playwright/test';

test('provider sees subscription ends soon warning', async ({ page }) => {
  const endsAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token: 't', userId: 10, fullName: 'Prov', email: 'p@test.com', role: 'Provider', profileImage: null }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/\/provider\/profile/i.test(url)) return json({ providerId: 1, userId: 10, fullName: 'Prov', email: 'p@test.com', phone: '9999999999', businessName: 'Prov Biz', description: 'desc', serviceArea: 'Kochi', address: 'addr', experience: 2, image: null, isVerified: true, available: true, services: [], averageRating: 0, reviewCount: 0 });
    if (/\/provider\/stats/i.test(url)) return json({ totalBookings: 0, pendingBookings: 0, completedBookings: 0, cancelledBookings: 0, totalRevenue: 0, averageRating: 0, reviewCount: 0 });
    if (/\/provider\/bookings/i.test(url)) return json([]);
    if (/\/provider\/reviews/i.test(url)) return json([]);
    if (/\/provider\/category-requests/i.test(url)) return json([]);
    if (/\/provider\/services/i.test(url)) return json([]);
    if (/\/provider\/subscriptions/i.test(url)) return json({
      hasActiveSubscription: true,
      currentSubscription: { subscriptionId: 1, planId: '1M', planName: '1 Month', durationMonths: 1, amount: 499, currency: 'INR', status: 'Active', createdAt: new Date().toISOString(), paidAt: new Date().toISOString(), startsAt: new Date().toISOString(), endsAt, isActive: true },
      history: [{ subscriptionId: 1, planId: '1M', planName: '1 Month', durationMonths: 1, amount: 499, currency: 'INR', status: 'Active', createdAt: new Date().toISOString(), paidAt: new Date().toISOString(), startsAt: new Date().toISOString(), endsAt, isActive: true }],
      plans: [
        { planId: '1M', name: '1 Month', durationMonths: 1, amount: 499, currency: 'INR', description: 'desc', recommended: false },
        { planId: '3M', name: '3 Months', durationMonths: 3, amount: 899, currency: 'INR', description: 'desc', recommended: false },
        { planId: '1Y', name: '12 Months', durationMonths: 12, amount: 2299, currency: 'INR', description: 'desc', recommended: true }
      ]
    });
    if (/\/categories/i.test(url)) return json([]);
    return json([]);
  });

  await page.goto('/provider', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Subscription/i }).first().click();
  await expect(page.getByText('Your subscription ends soon', { exact: true })).toBeVisible({ timeout: 15000 });
  await expect(page.getByText(/Renew now to keep adding services/i)).toBeVisible();
});
