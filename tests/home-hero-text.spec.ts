import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('home hero text styling', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-hero-text-verify';
  fs.mkdirSync(outDir, { recursive: true });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{categoryId:1,name:'Electrician',description:'Wiring',icon:'⚡'}]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const heroText = page.locator('.hero-text').first();
  await expect(heroText).toBeVisible({ timeout: 15000 });
  await expect(heroText).toContainText('From quick repairs');

  const styles = await heroText.evaluate(el => {
    const s = getComputedStyle(el);
    const strong = el.querySelector('strong');
    const ss = strong ? getComputedStyle(strong) : null;
    return { color: s.color, fontSize: s.fontSize, fontWeight: s.fontWeight, fontStyle: s.fontStyle, fontFamily: s.fontFamily, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, strongColor: ss?.color, strongWeight: ss?.fontWeight, strongFontStyle: ss?.fontStyle, strongBg: ss?.backgroundImage };
  });
  console.log('hero-text-styles', JSON.stringify(styles));

  await page.locator('.hero-content').screenshot({ path: path.join(outDir, 'hero-text-desktop.png') });
  await page.screenshot({ path: path.join(outDir, 'hero-desktop.png'), fullPage: false });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.hero-text').first()).toBeVisible({ timeout: 15000 });
  await page.locator('.hero-content').screenshot({ path: path.join(outDir, 'hero-text-mobile.png') });
});
