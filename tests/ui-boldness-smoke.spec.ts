import { test, expect } from '@playwright/test';
test('global UI structure and boldness smoke', async ({ page }) => {
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/Categories')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([{categoryId:1,name:'Electrician',description:'desc',isActive:true},{categoryId:2,name:'Plumber',description:'desc',isActive:true}]) });
    if (url.includes('/Providers')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([{id:1,name:'Pro One',category:'Electrician',area:'Kochi',experience:5,rating:4.8,price:500,image:'',description:'Good service',available:true,verified:true,services:[]}]) });
    if (url.includes('/Bookings')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
    if (url.includes('/Auth/me')) return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify({userId:1,fullName:'Jane',email:'j@t.com',role:'Customer'}) });
    return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) });
  });
  await page.goto('/', { waitUntil:'domcontentloaded' });
  await expect(page.locator('body')).toBeVisible();
  await expect(page.locator('h1').first()).toBeVisible({ timeout:15000 });
  const h1Weight = await page.locator('h1').first().evaluate(el => getComputedStyle(el).fontWeight);
  expect(Number(h1Weight)).toBeGreaterThanOrEqual(700);
  await page.goto('/providers', { waitUntil:'domcontentloaded' });
  await expect(page.locator('body')).toBeVisible();
  await page.goto('/login', { waitUntil:'domcontentloaded' });
  await expect(page.locator('body')).toBeVisible();
});
