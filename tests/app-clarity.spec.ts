import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const categories = [
  { categoryId: 1, name: 'Electrician', description: 'Wiring and repairs', icon: '⚡' },
  { categoryId: 2, name: 'Plumber', description: 'Pipes and leaks', icon: '🔧' },
];
const providers = [
  { id: 1, name: 'Provider 1', category: 'Electrician', area: 'Tirur, Kerala', experience: 5, rating: 4.8, price: 350, image: '/assets/services/electrician-wiring-pro-v2.jpg', description: 'Reliable pro', available: true, verified: true, services: [{ id: 1, categoryId: 1, category: 'Electrician', serviceName: 'Wiring', description: '', imageUrl: '', basePrice: 350 }], categories: ['Electrician'] },
];
const bookings = [
  { id: 11, providerId: 1, providerName: 'Provider 1', service: 'Electrician', date: '2026-11-25', address: 'Tirur, Kerala', status: 'Pending', amount: 450, paymentStatus: 'Pending' },
];
const adminOverview = { totalUsers: 42, totalCustomers: 30, totalProviders: 10, totalAdmins: 2, totalBookings: 120, pendingBookings: 8, completedBookings: 95, cancelledBookings: 17, totalServices: 55, pendingServiceRequests: 3, pendingCategoryRequests: 2, totalRevenue: 125000, weeklyRevenue: 18450 };

async function mockApis(page: Page) {
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(categories) });
    if (/\/api\/Providers\/\d+\/reviews/.test(url)) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    const m = url.match(/\/api\/Providers\/(\d+)(\?|$)/);
    if (m) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(providers[0]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(providers) });
    if (url.includes('/api/Bookings')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(bookings) });
    if (url.includes('/api/Favorites')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/api/admin/overview')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(adminOverview) });
    if (url.includes('/api/admin/') || url.includes('/api/Admin')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });
}

async function setUser(page: Page, user: any) {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.evaluate((u) => localStorage.setItem('fixnear_user', JSON.stringify(u)), user);
}

test('app-wide clarity and boldness check', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-clarity-verify';
  fs.mkdirSync(outDir, { recursive: true });
  await mockApis(page);

  const checks: any[] = [];
  async function snap(name: string, url: string, locatorStr = 'body') {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    const metrics = await page.evaluate(() => {
      const body = getComputedStyle(document.body);
      const h = document.querySelector('h1, h2, h3') as HTMLElement | null;
      const p = document.querySelector('p, li, td, .description, .page-sub') as HTMLElement | null;
      const btn = document.querySelector('button, .btn, a.btn') as HTMLElement | null;
      const hs = h ? getComputedStyle(h) : null;
      const ps = p ? getComputedStyle(p) : null;
      const bs = btn ? getComputedStyle(btn) : null;
      return {
        bodyColor: body.color, bodyWeight: body.fontWeight, fontSmoothing: (body as any).webkitFontSmoothing || '',
        h: h ? { tag: h.tagName, weight: hs?.fontWeight, color: hs?.color } : null,
        p: p ? { weight: ps?.fontWeight, color: ps?.color } : null,
        btn: btn ? { weight: bs?.fontWeight } : null,
      };
    });
    checks.push({ name, ...metrics });
    await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: false });
  }

  await page.setViewportSize({ width: 1400, height: 900 });
  await snap('home', '/');
  await snap('providers', '/providers');
  await snap('provider-details', '/providers/1');
  await snap('login', '/login');
  await snap('register', '/register');

  await setUser(page, { token: 'm', role: 'Customer', fullName: 'Demo', userId: 3 });
  await snap('my-bookings', '/my-bookings');

  await setUser(page, { token: 'm', role: 'Admin', fullName: 'Admin', userId: 2 });
  await snap('admin', '/admin');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, 'home-mobile.png'), fullPage: false });

  console.log('clarity-checks', JSON.stringify(checks));
  for (const c of checks) {
    expect(Number(c.bodyWeight) >= 400).toBeTruthy();
  }
});
