import { test, expect } from '@playwright/test';
test('debug quick actions', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:10, fullName:'Pro User', email:'pro@test.com', role:'Provider', profileImage:null }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body:any) => route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify(body) });
    if (url.includes('/profile')) return json({ id:1,userId:10,businessName:'Pro Studio',description:'desc',serviceArea:'Kochi',address:'Addr',image:'',email:'pro@test.com',phone:'9999999999',experience:5,verified:true,available:true,rating:4.7,reviewCount:12,activeServices:2 });
    if (url.includes('/services')) return json([]);
    if (url.includes('/stats')) return json({ totalBookings:10,pendingBookings:1,acceptedBookings:2,completedBookings:7,cancelledBookings:0,todayBookings:1,totalEarnings:5000,activeServices:2,totalServices:2,averageRating:4.7,reviewCount:12 });
    if (url.includes('/bookings')) return json([]);
    if (url.includes('/Categories')) return json([]);
    if (url.includes('/category-requests') || url.includes('/CategoryRequests')) return json([]);
    return json([]);
  });
  await page.goto('/provider', { waitUntil:'domcontentloaded' });
  await page.waitForTimeout(2000);
  const data = await page.evaluate(() => {
    const sels = ['.hero-action-card .btn, .hero-action-card a.btn', '.quick-actions-card .qa-item'];
    const res:any[] = [];
    document.querySelectorAll(sels.join(',')).forEach(el => {
      const cs = getComputedStyle(el);
      res.push({ text: (el.textContent||'').trim().slice(0,40), color: cs.color, bg: cs.backgroundColor, bgImg: cs.backgroundImage.slice(0,60) });
    });
    return res;
  });
  console.log(JSON.stringify(data,null,2));
  await page.screenshot({ path: 'test-results/qa-debug.png', fullPage: true });
});
