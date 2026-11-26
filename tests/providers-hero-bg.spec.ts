import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('providers hero background', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-providers-hero-bg';
  fs.mkdirSync(outDir, { recursive: true });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{categoryId:1,name:'Electrician',description:'',icon:'⚡'}]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{id:1,name:'P1',category:'Electrician',area:'Tirur, Kerala',experience:5,rating:4.8,price:350,image:'',description:'',available:true,verified:true,services:[{id:1,categoryId:1,category:'Electrician',serviceName:'Wiring',description:'',imageUrl:'',basePrice:350}],categories:['Electrician']}]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/providers', { waitUntil: 'domcontentloaded' });
  const hero = page.locator('.page-hero').first();
  await expect(hero).toBeVisible({ timeout: 15000 });
  const bg = await hero.evaluate(el => getComputedStyle(el).backgroundImage);
  console.log('hero-bg', bg.slice(0,120));
  expect(bg).toContain('rgb(15, 46, 34)');
  await hero.screenshot({ path: path.join(outDir, 'providers-hero-desktop.png') });
  await page.screenshot({ path: path.join(outDir, 'providers-page-desktop.png'), fullPage: false });
});
