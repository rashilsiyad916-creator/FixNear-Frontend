import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('ui polish smoke', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-polish-smoke';
  fs.mkdirSync(outDir, { recursive: true });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{categoryId:1,name:'Electrician',description:'',icon:'⚡'}]) });
    if (/\/api\/Providers\/\d+\/reviews/.test(url)) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (/\/api\/Providers\/\d+(\?|$)/.test(url)) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({id:1,name:'P1',category:'Electrician',area:'Tirur, Kerala',experience:5,rating:4.8,price:350,image:'',description:'Reliable pro',available:true,verified:true,services:[{id:1,categoryId:1,category:'Electrician',serviceName:'Wiring',description:'',imageUrl:'',basePrice:350}],categories:['Electrician']}) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{id:1,name:'P1',category:'Electrician',area:'Tirur, Kerala',experience:5,rating:4.8,price:350,image:'',description:'Reliable pro',available:true,verified:true,services:[{id:1,categoryId:1,category:'Electrician',serviceName:'Wiring',description:'',imageUrl:'',basePrice:350}],categories:['Electrician']}]) });
    if (url.includes('/api/Bookings') || url.includes('/api/bookings')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });

  await page.setViewportSize({ width: 1400, height: 900 });
  for (const [name, pathUrl] of [['home','/'], ['providers','/providers'], ['details','/providers/1']] as const) {
    await page.goto(pathUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: false });
  }

  // check hero text still light on home
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const heroText = await page.evaluate(() => getComputedStyle(document.querySelector('.hero-text') as Element).color);
  console.log('hero-text', heroText);
  expect(heroText).toBe('rgb(255, 255, 255)');
});
