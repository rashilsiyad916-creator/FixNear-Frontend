import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('home stats background style', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-home-stats';
  fs.mkdirSync(outDir, { recursive: true });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const stats = page.locator('.stats-bar').first();
  await expect(stats).toBeVisible({ timeout: 15000 });
  const bg = await stats.evaluate(el => ({ bg: getComputedStyle(el).backgroundColor, img: getComputedStyle(el).backgroundImage }));
  console.log('stats-bg', JSON.stringify(bg).slice(0,120));
  expect(bg.img).toContain('linear-gradient');
  await stats.screenshot({ path: path.join(outDir, 'stats-desktop.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('.stats-bar').first().screenshot({ path: path.join(outDir, 'stats-mobile.png') });
});
