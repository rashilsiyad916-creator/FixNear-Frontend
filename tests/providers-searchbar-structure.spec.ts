import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const categories = [
  { categoryId: 1, name: 'Electrician', description: 'Wiring', icon: '⚡' },
  { categoryId: 2, name: 'Plumber', description: 'Pipes', icon: '🔧' },
];
const providers = [
  { id: 1, name: 'Provider 1', category: 'Electrician', area: 'Tirur, Kerala', experience: 5, rating: 4.8, price: 350, image: '/assets/services/electrician-wiring-pro-v2.jpg', description: 'Reliable pro', available: true, verified: true, services: [{ id: 1, categoryId: 1, category: 'Electrician', serviceName: 'Wiring', description: '', imageUrl: '', basePrice: 350 }], categories: ['Electrician'] },
];

test('providers find-services search/filter structure', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-providers-search-verify';
  fs.mkdirSync(outDir, { recursive: true });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(categories) });
    if (/\/api\/Providers\/\d+\/reviews/.test(url)) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    const m = url.match(/\/api\/Providers\/(\d+)(\?|$)/);
    if (m) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(providers[0]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(providers) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });

  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/providers', { waitUntil: 'domcontentloaded' });
  const filters = page.locator('.filters').first();
  await expect(filters).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.filters-title')).toBeVisible();
  await expect(page.locator('.filters-search app-search-bar')).toBeVisible();
  await expect(page.locator('.filters-controls')).toBeVisible();

  const metrics = await page.evaluate(() => {
    const f = document.querySelector('.filters') as HTMLElement | null;
    const b = document.querySelector('.filters-body') as HTMLElement | null;
    const fs = f ? getComputedStyle(f) : null;
    const bs = b ? getComputedStyle(b) : null;
    const r = (el: Element | null) => el ? { x: el.getBoundingClientRect().x, y: el.getBoundingClientRect().y, w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height } : null;
    return { padding: fs?.padding, gap: fs?.gap, grid: bs?.gridTemplateColumns, filtersRect: r(f), searchRect: r(document.querySelector('.filters-search')), controlsRect: r(document.querySelector('.filters-controls')) };
  });
  console.log('providers-filters-metrics', JSON.stringify(metrics));

  await filters.screenshot({ path: path.join(outDir, 'providers-filters-desktop.png') });
  await page.screenshot({ path: path.join(outDir, 'providers-desktop.png'), fullPage: false });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/providers', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.filters').first()).toBeVisible({ timeout: 15000 });
  await page.locator('.filters').first().screenshot({ path: path.join(outDir, 'providers-filters-mobile.png') });
});
