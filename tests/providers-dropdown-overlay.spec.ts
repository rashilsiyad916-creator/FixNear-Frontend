import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const categories = [
  { categoryId: 1, name: 'Electrician', description: 'Wiring', icon: '⚡' },
  { categoryId: 2, name: 'Plumber', description: 'Pipes', icon: '🔧' },
  { categoryId: 3, name: 'Cleaning', description: 'Clean', icon: '🧹' },
];
const providers = Array.from({ length: 6 }).map((_, i) => ({
  id: i + 1, name: `Provider ${i + 1}`, category: i % 2 ? 'Plumber' : 'Electrician',
  area: 'Tirur, Kerala', experience: 5, rating: 4.8, price: 350, image: '',
  description: 'Reliable pro', available: true, verified: true,
  services: [{ id: i + 1, categoryId: i % 2 ? 2 : 1, category: i % 2 ? 'Plumber' : 'Electrician', serviceName: 'Service', description: '', imageUrl: '', basePrice: 350 }],
  categories: [i % 2 ? 'Plumber' : 'Electrician']
}));

test('providers filter dropdowns overlay content below hero', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-providers-dropdown-overlay';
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
  await expect(page.locator('.filters-search .fancy-trigger').first()).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.provider-grid, .results-bar').first()).toBeVisible({ timeout: 15000 });

  // Service/Categories dropdown
  await page.locator('.filters-search .fancy-trigger').first().click();
  await page.waitForTimeout(300);
  const catMenu = page.locator('.filters-search .fancy-menu').first();
  await expect(catMenu).toBeVisible();
  const catBox = await catMenu.boundingBox();
  if (!catBox) throw new Error('no cat menu box');
  const catTop = await page.evaluate(({x,y}) => {
    const el = document.elementFromPoint(x, y);
    return el?.closest('.fancy-menu') ? 'menu' : (el?.closest('.results-bar,.provider-grid,.page')?.className || el?.className || String(el?.tagName));
  }, { x: catBox.x + catBox.width / 2, y: Math.min(catBox.y + catBox.height - 20, 880) });
  console.log('category-top', catTop);
  expect(catTop).toBe('menu');
  await page.screenshot({ path: path.join(outDir, 'category-open.png'), fullPage: false });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  // Sort/Recommended dropdown
  await page.locator('.filters-controls .fancy-trigger').first().click();
  await page.waitForTimeout(300);
  const sortMenu = page.locator('.filters-controls .fancy-menu').first();
  await expect(sortMenu).toBeVisible();
  const sortBox = await sortMenu.boundingBox();
  if (!sortBox) throw new Error('no sort menu box');
  const sortTop = await page.evaluate(({x,y}) => {
    const el = document.elementFromPoint(x, y);
    return el?.closest('.fancy-menu') ? 'menu' : (el?.closest('.results-bar,.provider-grid,.page')?.className || el?.className || String(el?.tagName));
  }, { x: sortBox.x + sortBox.width / 2, y: Math.min(sortBox.y + sortBox.height - 20, 880) });
  console.log('sort-top', sortTop);
  expect(sortTop).toBe('menu');
  await page.screenshot({ path: path.join(outDir, 'sort-open.png'), fullPage: false });
});
