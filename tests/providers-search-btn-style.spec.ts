import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('providers search button style', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-providers-search-btn';
  fs.mkdirSync(outDir, { recursive: true });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{categoryId:1,name:'Electrician',description:'',icon:'⚡'}]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{id:1,name:'P1',category:'Electrician',area:'Tirur, Kerala',experience:5,rating:4.8,price:350,image:'',description:'',available:true,verified:true,services:[{id:1,categoryId:1,category:'Electrician',serviceName:'Wiring',description:'',imageUrl:'',basePrice:350}],categories:['Electrician']}]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/providers', { waitUntil: 'domcontentloaded' });
  const btn = page.locator('.sb-btn').first();
  await expect(btn).toBeVisible({ timeout: 15000 });
  const styles = await btn.evaluate(el => {
    const c = getComputedStyle(el);
    return { fontWeight: c.fontWeight, fontSize: c.fontSize, borderRadius: c.borderRadius, minHeight: c.minHeight, backgroundImage: c.backgroundImage, boxShadow: c.boxShadow, color: c.color };
  });
  console.log('search-btn-styles', JSON.stringify(styles));
  await btn.screenshot({ path: path.join(outDir, 'search-btn-desktop.png') });
  await page.locator('.filters').first().screenshot({ path: path.join(outDir, 'filters-with-btn-desktop.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/providers', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.sb-btn').first()).toBeVisible({ timeout: 15000 });
  await page.locator('.sb-btn').first().screenshot({ path: path.join(outDir, 'search-btn-mobile.png') });
});
