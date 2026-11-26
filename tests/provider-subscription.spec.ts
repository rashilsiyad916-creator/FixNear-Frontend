import { expect, test } from '@playwright/test';

test('provider can view and purchase subscription plan', async ({ page }) => {
  const providerUser = {
    userId: 10, fullName: 'Test Provider', email: 'provider@test.com', role: 'Provider', profileImage: null
  };
  const profile = {
    id: 1, userId: 10, businessName: 'Test Plumbing', description: 'desc', serviceArea: 'Kochi', address: 'addr',
    image: '', email: 'provider@test.com', phone: '9999999999', experience: 3, verified: true, available: true,
    rating: 4.5, reviewCount: 2, activeServices: 1
  };
  const stats = { totalBookings: 1, pendingBookings: 0, acceptedBookings: 0, completedBookings: 1, cancelledBookings: 0, todayBookings: 0, totalEarnings: 500, activeServices: 1, totalServices: 1, averageRating: 4.5, reviewCount: 2 };
  let subscribed = false;
  const plans = [
    { planId: '1M', name: '1 Month', durationMonths: 1, amount: 499, currency: 'INR', description: '1 month plan', recommended: false },
    { planId: '3M', name: '3 Months', durationMonths: 3, amount: 899, currency: 'INR', description: '3 month plan', recommended: false },
    { planId: '1Y', name: '12 Months', durationMonths: 12, amount: 2299, currency: 'INR', description: '12 month plan', recommended: true }
  ];
  const amountOf = (planId: string) => (planId === '1M' ? 499 : planId === '3M' ? 899 : 2299);
  const statusPayload = () => ({
    hasActiveSubscription: subscribed,
    currentSubscription: subscribed
      ? { subscriptionId: 1, planId: '1M', planName: '1 Month', durationMonths: 1, amount: 499, currency: 'INR', status: 'Active', paidAt: new Date().toISOString(), startsAt: new Date().toISOString(), endsAt: new Date(Date.now() + 30 * 86400000).toISOString(), isActive: true }
      : null,
    history: subscribed
      ? [{ subscriptionId: 1, planId: '1M', planName: '1 Month', durationMonths: 1, amount: 499, currency: 'INR', status: 'Active', paidAt: new Date().toISOString(), startsAt: new Date().toISOString(), endsAt: new Date(Date.now() + 30 * 86400000).toISOString(), isActive: true }]
      : [],
    plans
  });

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
  await page.route('**/api/provider/subscriptions/razorpay/order', async r => {
    const body = r.request().postDataJSON();
    const amount = amountOf(body.planId);
    const planName = body.planId === '1M' ? '1 Month' : body.planId === '3M' ? '3 Months' : '12 Months';
    await r.fulfill({
      json: {
        subscriptionId: 1, planId: body.planId, planName, orderId: `order_test_sub_${body.planId}`,
        amount, amountPaise: amount * 100, currency: 'INR', keyId: 'rzp_test_replace_me',
        companyName: 'FixNear', description: 'FixNear Provider Subscription',
        prefillName: 'Test', prefillEmail: 'p@test.com', prefillContact: '9999999999'
      }
    });
  });
  await page.route('**/api/provider/subscriptions/razorpay/verify', async r => {
    subscribed = true;
    await r.fulfill({ json: statusPayload().currentSubscription });
  });
  await page.route('**/api/provider/subscriptions', r => r.fulfill({ json: statusPayload() }));

  await page.goto('/provider');

  // Gating: without subscription, provider cannot add services
  await page.getByRole('button', { name: /My Services/i }).click();
  await expect(page.getByText('Subscription required to add services')).toBeVisible();
  await expect(page.getByRole('button', { name: '+ Add Service' })).toBeDisabled();

  // All three plans with correct pricing
  await page.getByRole('button', { name: /Subscription/i }).click();
  await expect(page.getByRole('heading', { name: 'Provider Subscription' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '1 Month', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: '3 Months', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: '12 Months', exact: true })).toBeVisible();
  await expect(page.getByText('₹499', { exact: true })).toBeVisible();
  await expect(page.getByText('₹899', { exact: true })).toBeVisible();
  await expect(page.getByText('₹2,299', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Pay online & Subscribe/i })).toHaveCount(3);

  // Buy the 1 Month plan via Razorpay test flow
  await page.getByRole('button', { name: /Pay online & Subscribe/i }).first().click();
  await expect(page.getByText(/subscription activated/i)).toBeVisible({ timeout: 10000 });
  await expect(page.getByText('Active until')).toBeVisible();

  // After subscription, adding services is enabled
  await page.getByRole('button', { name: /My Services/i }).click();
  await expect(page.getByRole('button', { name: '+ Add Service' })).toBeEnabled();
  await expect(page.getByText('Subscription required to add services')).toHaveCount(0);
});
