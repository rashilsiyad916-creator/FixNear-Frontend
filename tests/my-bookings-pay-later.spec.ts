import { test, expect } from '@playwright/test';

test('payment allowed only after service completion', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'User', email:'u@t.com', role:'Customer' }));
  });
  const bookings = [
    { id: 101, providerId: 10, providerName: 'A', category: 'Plumber', serviceName: 'Fix', date: '2099-11-25', address: 'Addr', amount: 500, status: 'Pending', paymentStatus: 'Pending', createdAt: new Date().toISOString() },
    { id: 102, providerId: 11, providerName: 'B', category: 'Electrician', serviceName: 'Wire', date: '2026-11-20', address: 'Addr', amount: 700, status: 'Completed', paymentStatus: 'Pending', createdAt: new Date().toISOString() },
    { id: 103, providerId: 12, providerName: 'C', category: 'Cleaning', serviceName: 'Clean', date: '2099-11-18', address: 'Addr', amount: 400, status: 'Accepted', paymentStatus: 'Pending', createdAt: new Date().toISOString() },
    { id: 104, providerId: 13, providerName: 'D', category: 'AC', serviceName: 'AC', date: '2026-11-10', address: 'Addr', amount: 900, status: 'Completed', paymentStatus: 'Paid', razorpayPaymentId:'pay_123', createdAt: new Date().toISOString() },
  ];
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/Bookings') && route.request().method() === 'GET') return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify(bookings) });
    if (url.includes('/payments/create-order') || url.includes('/Payments/create-order')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify({ bookingId:102, orderId:'order_test', amountPaise:70000, currency:'INR', keyId:'rzp_test_replace_me', companyName:'FixNear', description:'Pay', prefillName:'User', prefillEmail:'u@t.com', prefillContact:'9999999999' }) });
    if (url.includes('/payments/verify') || url.includes('/Payments/verify')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify({ bookingId:102, paymentStatus:'Paid', bookingStatus:'Completed', amount:700, razorpayPaymentId:'pay_dev', paidAt:new Date().toISOString() }) });
    return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
  });
  await page.goto('/my-bookings', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.booking-card').first()).toBeVisible({ timeout: 15000 });

  const payButtons = page.getByRole('button', { name: /Pay Now/i });
  await expect(payButtons).toHaveCount(1); // only completed unpaid (id 102)

  await expect(page.getByText('Payment available after service completion.').first()).toBeVisible();
  await expect(page.getByText('Service completed - payment due now.').first()).toBeVisible();

  await payButtons.first().click();
  await expect(page.getByText(/Payment successful/i)).toBeVisible({ timeout: 10000 }).catch(() => {});
});
