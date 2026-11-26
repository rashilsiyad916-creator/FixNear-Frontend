import { test, expect } from '@playwright/test';

test('provider can browse and book services', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({
      token: 'mock-provider-token', userId: 10, fullName: 'Provider User', email: 'p@test.com', role: 'Provider', profileImage: null
    }));
  });

  const providers = [{ id: 1, name: 'Svc Pro', category: 'Plumber', area: 'Tirur, Kerala', experience: 5, rating: 4.8, price: 500, image: '', description: 'Good', available: true, verified: true, services: [{id:101, categoryId:1, category:'Plumber', serviceName:'Fix leak', description:'', imageUrl:'', basePrice:500}], categories:['Plumber'] }];
  const categories = [{ categoryId: 1, name: 'Plumber', description: '', icon: '' }];

  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const method = route.request().method();
    if (url.includes('/Providers/me')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 99, name: 'Provider User', category: 'Plumber', area: 'Tirur', experience: 2, rating: 4.5, price: 400, image: '', description: '', available: true, verified: true, services: [], categories: ['Plumber'] }) });
    if (url.includes('/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(providers) });
    if (url.includes('/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(categories) });
    if (url.includes('/Bookings') && method === 'GET') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/Bookings') && method === 'POST') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 201, providerId: 1, providerName: 'Svc Pro', category: 'Plumber', serviceName: 'Fix leak', date: '2099-12-01', address: 'Addr', amount: 500, status: 'Pending', paymentStatus: 'Pending', createdAt: new Date().toISOString() }) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });

  await page.goto('/provider', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('link', { name: /Book a service/i })).toBeVisible({ timeout: 15000 });
  await expect(page.getByRole('link', { name: 'My Bookings' }).first()).toBeVisible();

  await page.goto('/my-bookings', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: /My Bookings/i })).toBeVisible({ timeout: 15000 });
});
