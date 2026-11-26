import { test, expect, Page } from '@playwright/test';

const categories = [
  { categoryId: 1, name: 'Electrician', description: 'Wiring and repairs', icon: '⚡' },
  { categoryId: 2, name: 'Plumber', description: 'Pipes and leaks', icon: '🔧' },
  { categoryId: 3, name: 'Cleaning', description: 'Home cleaning', icon: '🧹' },
  { categoryId: 4, name: 'Painter', description: 'Painting services', icon: '🎨' },
];

const providers = Array.from({ length: 12 }).map((_, i) => ({
  id: i + 1,
  name: `Provider ${i + 1}`,
  category: categories[i % categories.length].name,
  area: ['Tirur, Kerala', 'Kottakkal, Kerala', 'Malappuram, Kerala'][i % 3],
  experience: 3 + (i % 8),
  rating: 4 + ((i % 10) / 10),
  price: 300 + i * 20,
  image: '/assets/services/electrician-wiring-pro-v2.jpg',
  description: 'Reliable local professional with quality service and transparent pricing.',
  available: i % 4 !== 0,
  verified: true,
  services: [{
    id: 100 + i,
    categoryId: (i % categories.length) + 1,
    category: categories[i % categories.length].name,
    serviceName: 'General Service',
    description: 'Service description',
    imageUrl: '/assets/services/electrician-wiring-pro-v2.jpg',
    basePrice: 300 + i * 20,
  }],
  categories: [categories[i % categories.length].name],
}));

const bookings = [
  { id: 11, providerId: 1, providerName: 'Provider 1', service: 'Electrician', date: '2026-11-25', address: 'Tirur, Kerala', status: 'Pending', amount: 450, paymentStatus: 'Pending' },
  { id: 12, providerId: 2, providerName: 'Provider 2', service: 'Plumber', date: '2026-11-20', address: 'Kottakkal', status: 'Completed', amount: 400, paymentStatus: 'Paid', hasReview: true },
  { id: 13, providerId: 3, providerName: 'Provider 3', service: 'Cleaning', date: '2026-11-18', address: 'Malappuram', status: 'Accepted', amount: 500, paymentStatus: 'Paid' },
];

const adminOverview = {
  totalUsers: 42, totalCustomers: 30, totalProviders: 10, totalAdmins: 2,
  totalBookings: 120, pendingBookings: 8, completedBookings: 95, cancelledBookings: 17,
  totalServices: 55, pendingServiceRequests: 3, pendingCategoryRequests: 2,
  totalRevenue: 125000, weeklyRevenue: 18450,
};

async function mockApis(page: Page, delayMs = 120) {
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (delayMs) await new Promise(r => setTimeout(r, delayMs));
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(categories) });
    if (/\/api\/Providers\/\d+\/reviews/.test(url)) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    const m = url.match(/\/api\/Providers\/(\d+)(\?|$)/);
    if (m) {
      const p = providers.find(x => x.id === Number(m[1]));
      return route.fulfill({ status: p ? 200 : 404, contentType: 'application/json', body: JSON.stringify(p || {}) });
    }
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(providers) });
    if (url.includes('/api/Bookings')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(bookings) });
    if (url.includes('/api/Favorites')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/api/admin/overview')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(adminOverview) });
    if (url.includes('/api/admin/bookings')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/api/admin') || url.includes('/api/Admin')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/api/Provider')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({}) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });
}

async function setUser(page: Page, user: any) {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.evaluate((u) => localStorage.setItem('fixnear_user', JSON.stringify(u)), user);
}

test.describe('FixNear performance & smoothness automation', () => {
  test('home page loads and becomes interactive quickly', async ({ page }) => {
    await mockApis(page, 80);
    const start = Date.now();
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toBeVisible({ timeout: 10000 });
    const domMs = Date.now() - start;
    expect(domMs).toBeLessThan(8000);

    const metrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      const paints = performance.getEntriesByType('paint');
      const fcp = paints.find(p => p.name === 'first-contentful-paint')?.startTime || 0;
      return {
        dcl: nav ? nav.domContentLoadedEventEnd : 0,
        load: nav ? nav.loadEventEnd : 0,
        fcp,
      };
    });
    console.log('home-metrics', metrics);
    expect(metrics.dcl).toBeGreaterThan(0);
  });

  test('navigation between key pages is responsive without lag', async ({ page }) => {
    await mockApis(page, 60);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toBeVisible();

    const routes = ['/providers', '/login', '/register', '/', '/providers'];
    for (const route of routes) {
      const t0 = Date.now();
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main').first()).toBeVisible();
      const ms = Date.now() - t0;
      expect(ms).toBeLessThan(10000);
    }

    // providers content appears
    await page.goto('/providers', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1').first()).toContainText(/service providers/i, { timeout: 10000 });
    await expect(page.locator('.provider-card').first()).toBeVisible({ timeout: 10000 });
  });

  test('interactions stay smooth (filters, tabs, navigation)', async ({ page }) => {
    await mockApis(page, 50);
    await page.goto('/providers', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.provider-card').first()).toBeVisible({ timeout: 10000 });

    // toggle favorite filter / availability interactions quickly
    const fav = page.locator('.fav-filter').first();
    if (await fav.isVisible()) {
      const t0 = Date.now();
      await fav.click();
      await page.waitForTimeout(150);
      expect(Date.now() - t0).toBeLessThan(5000);
      // reset to avoid empty-state when no favorites are mocked
      if (await fav.isVisible()) {
        await fav.click();
        await page.waitForTimeout(150);
      }
    }

    await expect(page.locator('.provider-card').first()).toBeVisible({ timeout: 10000 });
    // open provider details
    const open = Date.now();
    const detailsLink = page.locator('.provider-card a[href*="/providers/"]').first();
    await expect(detailsLink).toBeVisible({ timeout: 10000 });
    await Promise.all([
      page.waitForURL(/\/providers\/\d+/, { timeout: 10000 }),
      detailsLink.click(),
    ]);
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 });
    expect(Date.now() - open).toBeLessThan(10000);

    // my bookings tabs interaction
    await setUser(page, { token: 'm', role: 'Customer', fullName: 'Demo Customer', userId: 3 });
    await page.goto('/my-bookings', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.booking-card').first()).toBeVisible({ timeout: 10000 });
    const tabs = page.locator('.status-tab');
    const count = await tabs.count();
    for (let i = 0; i < Math.min(count, 4); i++) {
      const t0 = Date.now();
      await tabs.nth(i).click();
      await page.waitForTimeout(80);
      expect(Date.now() - t0).toBeLessThan(2000);
    }

    // admin overview interaction
    await setUser(page, { token: 'm', role: 'Admin', fullName: 'Admin', userId: 2 });
    await page.goto('/admin', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Weekly Revenue').first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Total Revenue').first()).toBeVisible({ timeout: 10000 });
  });

  test('scrolling and UI remain responsive', async ({ page }) => {
    await mockApis(page, 40);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toBeVisible();

    const result = await page.evaluate(async () => {
      const start = performance.now();
      let frames = 0;
      for (let y = 0; y < 3000; y += 300) {
        window.scrollTo(0, y);
        await new Promise(r => requestAnimationFrame(() => r(null)));
        frames++;
      }
      window.scrollTo(0, 0);
      await new Promise(r => requestAnimationFrame(() => r(null)));
      return { ms: performance.now() - start, frames };
    });
    console.log('scroll-check', result);
    expect(result.frames).toBeGreaterThan(5);
    expect(result.ms).toBeLessThan(15000);
  });

  test('performance hints and loading optimizations are present', async ({ page }) => {
    await mockApis(page, 60);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toBeVisible();

    const hints = await page.evaluate(() => {
      const preconnects = Array.from(document.querySelectorAll('link[rel="preconnect"]')).map(l => l.getAttribute('href') || '');
      const fontLink = !!document.querySelector('link[rel="stylesheet"][href*="fonts.googleapis.com/css2"]');
      const hero = document.querySelector('.visual-main img') as HTMLImageElement | null;
      return {
        preconnects,
        fontLink,
        heroFetchPriority: hero?.getAttribute('fetchpriority') || '',
        heroLoading: hero?.getAttribute('loading') || '',
        heroDecoding: hero?.getAttribute('decoding') || '',
      };
    });
    console.log('perf-hints', hints);
    expect(hints.preconnects.some(h => h.includes('fonts.googleapis.com'))).toBeTruthy();
    expect(hints.preconnects.some(h => h.includes('fonts.gstatic.com'))).toBeTruthy();
    expect(hints.preconnects.some(h => h.includes('images.pexels.com'))).toBeTruthy();
    expect(hints.fontLink).toBeTruthy();
    expect(hints.heroFetchPriority).toBe('high');
    expect(hints.heroLoading).toBe('eager');
  });
});

