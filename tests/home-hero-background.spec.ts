import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('home hero background includes search bar', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-home-hero-bg';
  fs.mkdirSync(outDir, { recursive: true });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{categoryId:1,name:'Electrician',description:'',icon:'⚡'},{categoryId:2,name:'Plumber',description:'',icon:'🔧'}]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });

  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const hero = page.locator('.hero').first();
  await expect(hero).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.hero-search-wrap')).toBeVisible();
  await expect(page.locator('.visual-main img')).toBeVisible();

  const bg = await hero.evaluate(el => {
    const c = getComputedStyle(el);
    return { backgroundImage: c.backgroundImage, backgroundSize: c.backgroundSize };
  });
  console.log('hero-bg', JSON.stringify(bg).slice(0, 300));
  expect(bg.backgroundImage).toContain('rgb(15, 46, 34)'); // bold dark green
  expect(bg.backgroundImage).toContain('rgb(31, 90, 67)');

  const styles = await page.evaluate(() => {
    const g = (s: string) => { const el = document.querySelector(s) as HTMLElement | null; if(!el) return null; const c=getComputedStyle(el); return {color:c.color, bg:c.backgroundColor, fontWeight:c.fontWeight}; };
    return { heroText: g('.hero-text'), kicker: g('.search-kicker'), subtext: g('.search-subtext'), wrapBg: getComputedStyle(document.querySelector('.hero-search-wrap') as Element).backgroundColor };
  });
  console.log('hero-styles', JSON.stringify(styles));

  await hero.screenshot({ path: path.join(outDir, 'home-hero-desktop.png') });
  await page.screenshot({ path: path.join(outDir, 'home-page-top-desktop.png'), fullPage: false });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.hero').first()).toBeVisible({ timeout: 15000 });
  await page.locator('.hero').first().screenshot({ path: path.join(outDir, 'home-hero-mobile.png') });
});
