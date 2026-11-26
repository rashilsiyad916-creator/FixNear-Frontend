import { test, expect } from '@playwright/test';
test('debug provider studio', async ({ page }) => {
  page.on('pageerror', e => console.log('PAGEERR', e.message));
  page.on('console', m => { if (m.type()==='error') console.log('CONSOLE', m.text().slice(0,200)); });
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:10, fullName:'Pro User', email:'pro@test.com', role:'Provider', profileImage:null }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    console.log('API', url);
    if (/\/provider\/me|\/ProviderPortal\/profile/i.test(url)) return json({ id:1,userId:10,businessName:'Pro Studio',description:'Quality home services',serviceArea:'Kochi',address:'Addr',image:'',email:'pro@test.com',phone:'9999999999',experience:5,verified:true,available:true,rating:4.7,reviewCount:12,activeServices:2 });
    if (/\/provider\/services/i.test(url)) return json([{ id:1, categoryId:1, categoryName:'Electrician', serviceName:'Fan Repair', description:'Desc', imageUrl:'', basePrice:499, isActive:true, bookingCount:5, approvalStatus:'Approved' }]);
    if (/\/provider\/stats/i.test(url)) return json({ totalBookings:10,pendingBookings:1,acceptedBookings:2,completedBookings:7,cancelledBookings:0,todayBookings:1,totalEarnings:5000,activeServices:2,totalServices:2,averageRating:4.7,reviewCount:12 });
    if (/\/provider\/bookings/i.test(url)) return json([]);
    if (/\/provider\/reviews/i.test(url)) return json([]);
    if (/\/provider\/category-requests/i.test(url)) return json([]);
    if (/\/Categories/i.test(url)) return json([{id:1,name:'Electrician',icon:'E',description:''}]);
    return json([]);
  });
  await page.goto('/provider', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);
  await page.screenshot({ path: 'test-results/debug-provider.png', fullPage: true });
  const loading = await page.locator('.loading-state').isVisible().catch(()=>false);
  const panel = await page.locator('.panel-title').count();
  const body = await page.locator('.provider-content').innerText().catch(()=>'no');
  console.log('loading', loading, 'panels', panel, 'content', body.slice(0,200));
});
