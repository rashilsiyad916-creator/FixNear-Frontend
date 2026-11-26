import { test, expect } from '@playwright/test';
test('service/category dropdown overlays', async ({ page }) => {
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{categoryId:1,name:'Electrician',description:'Wiring',icon:'⚡'},{categoryId:2,name:'Plumber',description:'Pipes',icon:'🔧'}]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{id:1,name:'P1',category:'Electrician',area:'Tirur, Kerala',experience:5,rating:4.8,price:350,image:'',description:'',available:true,verified:true,services:[{id:1,categoryId:1,category:'Electrician',serviceName:'Wiring',description:'',imageUrl:'',basePrice:350}],categories:['Electrician']}]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/providers', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.filters-search .fancy-trigger').first()).toBeVisible({ timeout: 15000 });
  await page.locator('.filters-search .fancy-trigger').first().click();
  await page.waitForTimeout(300);
  const menu = page.locator('.filters-search .fancy-menu').first();
  await expect(menu).toBeVisible();
  const box = await menu.boundingBox();
  if (!box) throw new Error('no box');
  const topEl = await page.evaluate(({x,y}) => {
    const el = document.elementFromPoint(x,y);
    return el?.closest('.fancy-menu') ? 'menu' : (el?.closest('.filters-controls') ? 'controls' : (el?.className || el?.tagName || 'unknown'));
  }, { x: box.x + box.width/2, y: box.y + 30 });
  console.log('topEl', topEl);
  expect(topEl).toBe('menu');
});
