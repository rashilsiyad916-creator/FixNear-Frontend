import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('home hero image updated', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-home-hero-image';
  fs.mkdirSync(outDir, { recursive: true });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const img = page.locator('.visual-main img').first();
  await expect(img).toBeVisible({ timeout: 15000 });
  await expect(img).toHaveAttribute('src', /6195125/);
  const styles = await page.evaluate(() => {
    const vm = document.querySelector('.visual-main') as HTMLElement;
    const img = document.querySelector('.visual-main img') as HTMLElement;
    const cs = getComputedStyle(vm); const ics = getComputedStyle(img);
    return { padding: cs.padding, boxShadow: cs.boxShadow, filter: ics.filter, borderRadius: cs.borderRadius };
  });
  console.log('visual-styles', JSON.stringify(styles));
  await page.locator('.hero').first().screenshot({ path: path.join(outDir, 'home-hero-image-desktop.png') });
  await page.locator('.visual-main').first().screenshot({ path: path.join(outDir, 'hero-visual.png') });
});
