import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const categories = [
  { categoryId: 1, name: 'Electrician', description: 'Wiring and repairs', icon: '⚡' },
  { categoryId: 2, name: 'Plumber', description: 'Pipes and leaks', icon: '🔧' },
  { categoryId: 3, name: 'Cleaning', description: 'Home cleaning', icon: '🧹' },
  { categoryId: 4, name: 'Painter', description: 'Painting services', icon: '🎨' },
];
const providers = [
  { id: 1, name: 'Provider 1', category: 'Electrician', area: 'Tirur, Kerala', experience: 5, rating: 4.8, price: 350, image: '/assets/services/electrician-wiring-pro-v2.jpg', description: 'Pro', available: true, verified: true, services: [{ id: 1, categoryId: 1, category: 'Electrician', serviceName: 'Wiring', description: '', imageUrl: '', basePrice: 350 }], categories: ['Electrician'] },
  { id: 2, name: 'Provider 2', category: 'Plumber', area: 'Kottakkal, Kerala', experience: 4, rating: 4.6, price: 300, image: '/assets/services/plumber-leak-pro.jpg', description: 'Pro', available: true, verified: true, services: [{ id: 2, categoryId: 2, category: 'Plumber', serviceName: 'Leak fix', description: '', imageUrl: '', basePrice: 300 }], categories: ['Plumber'] },
];

async function mockApis(page: Page) {
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(categories) });
    if (/\/api\/Providers\/\d+\/reviews/.test(url)) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    const m = url.match(/\/api\/Providers\/(\d+)(\?|$)/);
    if (m) { const p = providers.find(x => x.id === Number(m[1])); return route.fulfill({ status: p ? 200 : 404, contentType: 'application/json', body: JSON.stringify(p || {}) }); }
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(providers) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });
}

test('home search bar structure desktop and mobile', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-searchbar-verify';
  fs.mkdirSync(outDir, { recursive: true });
  await mockApis(page);

  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.hero-search-wrap')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.sb-body')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.search-kicker')).toBeVisible();
  await expect(page.locator('.sb-group-title').first()).toBeVisible();
  await expect(page.locator('.sb-field.sb-service')).toBeVisible();
  await expect(page.locator('.sb-field.sb-location')).toBeVisible();
  await expect(page.locator('.sb-btn')).toBeVisible();

  // structure/spacing checks
  const metrics = await page.evaluate(() => {
    const g = (sel: string) => document.querySelector(sel) as HTMLElement | null;
    const wrap = g('.hero-search-wrap');
    const body = g('.sb-body');
    const service = g('.sb-field.sb-service');
    const loc = g('.sb-field.sb-location');
    const btn = g('.sb-btn');
    const r = (el: HTMLElement | null) => el ? ({ x: el.getBoundingClientRect().x, y: el.getBoundingClientRect().y, w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height }) : null;
    const cs = (el: HTMLElement | null) => el ? getComputedStyle(el) : null;
    const ws = cs(wrap), bs = cs(body), ss = cs(service), ls = cs(loc), bts = cs(btn);
    return {
      wrapPadding: ws?.padding, wrapGap: ws?.gap,
      bodyPadding: bs?.padding, servicePadding: ss?.padding, locationPadding: ls?.padding,
      btnMinHeight: bts?.minHeight,
      wrapRect: r(wrap), serviceRect: r(service), locRect: r(loc), btnRect: r(btn),
      hasHeader: !!g('.sb-header'), hasPopular: !!g('.search-popular'),
    };
  });
  console.log('desktop-metrics', JSON.stringify(metrics));

  await page.locator('.hero-search-wrap').screenshot({ path: path.join(outDir, 'home-searchbar-desktop.png') });
  await page.screenshot({ path: path.join(outDir, 'home-desktop.png'), fullPage: false });

  // interaction: type location and see suggestions behavior doesn't crash; click popular
  await page.locator('.sb-location input').fill('Ti');
  await page.waitForTimeout(300);
  await page.locator('.hero-search-wrap').screenshot({ path: path.join(outDir, 'home-searchbar-typing.png') });

  // mobile
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.hero-search-wrap')).toBeVisible({ timeout: 15000 });
  await page.locator('.hero-search-wrap').screenshot({ path: path.join(outDir, 'home-searchbar-mobile.png') });
  await page.screenshot({ path: path.join(outDir, 'home-mobile.png'), fullPage: false });

  // compact/providers page should still look structured
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/providers', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.search-bar.compact, .search-bar').first()).toBeVisible({ timeout: 15000 });
  await page.locator('app-search-bar').first().screenshot({ path: path.join(outDir, 'providers-searchbar-compact.png') }).catch(() => {});
  await page.screenshot({ path: path.join(outDir, 'providers-desktop.png'), fullPage: false });
});
