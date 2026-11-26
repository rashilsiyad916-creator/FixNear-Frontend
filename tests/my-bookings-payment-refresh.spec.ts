import { test, expect } from '@playwright/test';

test('paid booking updates immediately without refresh', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'User', email:'u@t.com', role:'Customer' }));
  });
  let paid = false;
  const booking = () => ({ id: 102, providerId: 11, providerName: 'B', category: 'Electrician', serviceName: 'Wire', date: '2026-11-20', address: 'Addr', amount: 700, status: 'Completed', paymentStatus: paid ? 'Paid' : 'Pending', razorpayPaymentId: paid ? 'pay_dev' : null, createdAt: new Date().toISOString() });

  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const method = route.request().method();
    if (url.includes('/Bookings') && method === 'GET') return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([booking()]) });
    if (url.includes('/Payments/razorpay/order') || url.includes('/payments/razorpay/order')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify({ bookingId:102, orderId:'order_test', amountPaise:70000, currency:'INR', keyId:'rzp_test_replace_me', companyName:'FixNear', description:'Pay', prefillName:'User', prefillEmail:'u@t.com', prefillContact:'9999999999' }) });
    if (url.includes('/Payments/razorpay/verify') || url.includes('/payments/razorpay/verify')) { paid = true; return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify({ bookingId:102, paymentStatus:'Paid', bookingStatus:'Completed', amount:700, razorpayPaymentId:'pay_dev', paidAt:new Date().toISOString() }) }); }
    return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
  });

  await page.goto('/my-bookings', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: /Pay Now/i })).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: /Pay Now/i }).click();
  await expect(page.getByText(/Payment successful/i)).toBeVisible({ timeout: 10000 });
  await expect(page.locator('.payment-pill.paid')).toBeVisible({ timeout: 10000 });
  await expect(page.getByRole('button', { name: /Pay Now/i })).toHaveCount(0);
});
