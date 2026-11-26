import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('page backgrounds polished', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-page-backgrounds';
  fs.mkdirSync(outDir, { recursive: true });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{categoryId:1,name:'Electrician',description:'',icon:'⚡'}]) });
    if (/\/api\/Providers\/\d+\/reviews/.test(url)) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (/\/api\/Providers\/\d+(\?|$)/.test(url)) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({id:1,name:'P1',category:'Electrician',area:'Tirur, Kerala',experience:5,rating:4.8,price:350,image:'',description:'Reliable pro',available:true,verified:true,services:[{id:1,categoryId:1,category:'Electrician',serviceName:'Wiring',description:'',imageUrl:'',basePrice:350}],categories:['Electrician']}) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/api/Bookings') || url.includes('/api/bookings')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });

  // provider details
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/providers/1', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(outDir, 'provider-details.png'), fullPage: false });

  // my-bookings (mock logged in by setting localStorage)
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Test', email:'t@t.com', role:'Customer', profileImage:null }));
  });
  await page.goto('/my-bookings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const headBg = await page.evaluate(() => {
    const el = document.querySelector('.page-head') as HTMLElement | null;
    return el ? getComputedStyle(el).backgroundImage : null;
  });
  console.log('mybookings-head', headBg?.slice(0,80));
  await page.screenshot({ path: path.join(outDir, 'my-bookings.png'), fullPage: false });
});
