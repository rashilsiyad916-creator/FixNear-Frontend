import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('sort dropdown appears above search on providers page', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-providers-sort-verify';
  fs.mkdirSync(outDir, { recursive: true });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{categoryId:1,name:'Electrician',description:'Wiring',icon:'⚡'},{categoryId:2,name:'Plumber',description:'Pipes',icon:'🔧'}]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{id:1,name:'P1',category:'Electrician',area:'Tirur, Kerala',experience:5,rating:4.8,price:350,image:'',description:'',available:true,verified:true,services:[{id:1,categoryId:1,category:'Electrician',serviceName:'Wiring',description:'',imageUrl:'',basePrice:350}],categories:['Electrician']}]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });

  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/providers', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.filters-controls')).toBeVisible({ timeout: 15000 });

  // open sort dropdown
  const sortTrigger = page.locator('.filters-controls .fancy-trigger').first();
  await sortTrigger.click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, 'sort-open-desktop.png'), fullPage: false });
  await page.locator('.filters').first().screenshot({ path: path.join(outDir, 'filters-sort-open.png') });

  // check if menu is visible
  const menu = page.locator('.filters-controls .fancy-menu');
  await expect(menu).toBeVisible();
  const box = await menu.boundingBox();
  console.log('menu-box', JSON.stringify(box));
});
