import { expect, test } from '@playwright/test';

test('subscription plans still render when subscription API fails', async ({ page }) => {
  const providerUser = { userId: 10, fullName: 'Test Provider', email: 'provider@test.com', role: 'Provider', profileImage: null };
  const profile = {
    id: 1, userId: 10, businessName: 'Test Plumbing', description: 'desc', serviceArea: 'Kochi', address: 'addr',
    image: '', email: 'provider@test.com', phone: '9999999999', experience: 3, verified: true, available: true,
    rating: 4.5, reviewCount: 2, activeServices: 1
  };
  const stats = { totalBookings: 1, pendingBookings: 0, acceptedBookings: 0, completedBookings: 1, cancelledBookings: 0, todayBookings: 0, totalEarnings: 500, activeServices: 1, totalServices: 1, averageRating: 4.5, reviewCount: 2 };

  await page.addInitScript((user) => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token: 'test-token', expiresAt: new Date(Date.now() + 3600000).toISOString(), ...user }));
  }, providerUser);

  await page.route('**/api/provider/me', r => r.fulfill({ json: profile }));
  await page.route('**/api/provider/stats', r => r.fulfill({ json: stats }));
  await page.route('**/api/provider/services', r => r.fulfill({ json: [] }));
  await page.route('**/api/provider/bookings', r => r.fulfill({ json: [] }));
  await page.route('**/api/provider/reviews', r => r.fulfill({ json: [] }));
  await page.route('**/api/provider/category-requests', r => r.fulfill({ json: [] }));
  await page.route('**/api/Categories**', r => r.fulfill({ json: [] }));
  // Simulate the broken backend (500) the user hit before migration was applied
  await page.route('**/api/provider/subscriptions', r => r.fulfill({ status: 500, json: { message: 'Internal Server Error' } }));

  await page.goto('/provider');
  await page.getByRole('button', { name: /Subscription/i }).click();

  // Fallback plans must still be visible instead of a blank section
  await expect(page.getByRole('heading', { name: 'Provider Subscription' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '1 Month', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: '3 Months', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: '12 Months', exact: true })).toBeVisible();
  await expect(page.getByText('₹499', { exact: true })).toBeVisible();
  await expect(page.getByText('₹899', { exact: true })).toBeVisible();
  await expect(page.getByText('₹2,299', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Pay online & Subscribe/i })).toHaveCount(3);
  await expect(page.getByText(/couldn't load your subscription status/i)).toBeVisible();

  // Service gating must stay closed while status is unknown
  await page.getByRole('button', { name: /My Services/i }).click();
  await expect(page.getByText('Subscription required to add services')).toBeVisible();
});
