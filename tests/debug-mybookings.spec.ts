import { test } from '@playwright/test';
test('debug my bookings', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Jane', email:'j@t.com', role:'Customer' })); });
  await page.route('**/api/**', async r => {
    const u=r.request().url();
    if(u.includes('/Bookings')) return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify([{id:1,providerId:1,providerName:'Pro',category:'Plumber',serviceName:'Fix',date:'2026-12-01',address:'Addr',amount:500,status:'Completed',paymentStatus:'Pending',createdAt:new Date().toISOString()}])});
    return r.fulfill({status:200,contentType:'application/json',body:'[]'});
  });
  await page.goto('/my-bookings',{waitUntil:'domcontentloaded'});
  await page.waitForTimeout(2000);
  await page.screenshot({path:'C:/Users/admin/AppData/Local/Temp/opencode/my-bookings-debug.png',fullPage:true});
});
