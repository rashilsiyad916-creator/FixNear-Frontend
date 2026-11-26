import { test, expect } from '@playwright/test';
test('debug2', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:10, fullName:'Pro User', email:'pro@test.com', role:'Provider', profileImage:null })); });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/\/provider\/me/i.test(url)) return json({ id:1,userId:10,businessName:'Pro Studio',description:'d',serviceArea:'Kochi',address:'A',image:'',email:'p@t.com',phone:'9',experience:5,verified:true,available:true,rating:4.7,reviewCount:12,activeServices:2 });
    if (/\/provider\/services/i.test(url)) return json([{id:1,categoryId:1,categoryName:'Electrician',serviceName:'Fan Repair',description:'D',imageUrl:'',basePrice:499,isActive:true,bookingCount:5,approvalStatus:'Approved'}]);
    if (/\/provider\/stats/i.test(url)) return json({ totalBookings:10,pendingBookings:1,acceptedBookings:2,completedBookings:7,cancelledBookings:0,todayBookings:1,totalEarnings:5000,activeServices:2,totalServices:2,averageRating:4.7,reviewCount:12 });
    if (/\/provider\/bookings/i.test(url)) return json([{id:101,customerName:'Jane',customerEmail:'j@t.com',customerPhone:'9',serviceName:'Fan Repair',category:'Electrician',bookingDate:'2026-11-24',timeSlot:'10:00 AM',serviceAddress:'Kochi',problemDescription:'x',status:'Pending',totalPrice:499,createdAt:'2026-11-23'}]);
    if (/\/provider\/reviews/i.test(url)) return json([]);
    if (/\/provider\/category-requests/i.test(url)) return json([]);
    if (/\/Categories/i.test(url)) return json([{id:1,name:'Electrician',icon:'E',description:''}]);
    return json([]);
  });
  await page.goto('/provider', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.stat-card').first()).toBeVisible({ timeout: 15000 });
  await page.locator('.nav-item', { hasText: 'Bookings' }).first().click();
  await page.waitForTimeout(2000);
  console.log('titles', await page.locator('.panel-title').allTextContents());
  console.log('url', page.url());
  await page.screenshot({ path: 'test-results/debug2.png', fullPage: true });
});
