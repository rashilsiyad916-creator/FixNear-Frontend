import { test, expect } from '@playwright/test';
test('provider studio my services is structured and beautiful', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:10, fullName:'Pro User', email:'pro@test.com', role:'Provider', profileImage:null }));
  });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body:any) => route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify(body) });
    if (url.includes('/ProviderPortal/profile') || url.includes('/provider/profile')) return json({ id:1,userId:10,businessName:'Pro Studio',description:'desc',serviceArea:'Kochi',address:'Addr',image:'',email:'pro@test.com',phone:'9999999999',experience:5,verified:true,available:true,rating:4.7,reviewCount:12,activeServices:2 });
    if (url.includes('/ProviderPortal/services') || url.includes('/provider/services')) return json([
      { id:1, categoryId:1, categoryName:'Electrician', serviceName:'Fan Repair', description:'Quick and safe fan repair service.', imageUrl:'', basePrice:499, isActive:true, bookingCount:5, approvalStatus:'Approved' },
      { id:2, categoryId:2, categoryName:'Plumbing', serviceName:'Leak Fix', description:'Fix leaks fast.', imageUrl:'', basePrice:699, isActive:true, bookingCount:2, approvalStatus:'Pending' }
    ]);
    if (url.includes('/ProviderPortal/stats') || url.includes('/provider/stats')) return json({ totalBookings:10,pendingBookings:1,acceptedBookings:2,completedBookings:7,cancelledBookings:0,todayBookings:1,totalEarnings:5000,activeServices:2,totalServices:2,averageRating:4.7,reviewCount:12 });
    if (url.includes('/ProviderPortal/bookings') || url.includes('/provider/bookings')) return json([]);
    if (url.includes('/Categories')) return json([{id:1,name:'Electrician',icon:'⚡',description:''},{id:2,name:'Plumbing',icon:'🔧',description:''}]);
    if (url.includes('/category-requests') || url.includes('/CategoryRequests')) return json([]);
    return json([]);
  });
  await page.goto('/provider', { waitUntil:'domcontentloaded' });
  await expect(page.getByRole('button', { name: /My Services/i })).toBeVisible({ timeout:15000 });
  await page.getByRole('button', { name: /My Services/i }).click();
  await expect(page.getByRole('heading', { name: /My Services/i })).toBeVisible({ timeout:10000 });
  const cards = page.locator('.service-card');
  await expect(cards).toHaveCount(2);
  await expect(cards.first().locator('.service-name')).toBeVisible();
  await expect(cards.first().locator('.service-price-row strong')).toBeVisible();
  await expect(cards.first().locator('.service-actions')).toBeVisible();
  await page.screenshot({ path: 'test-results/provider-my-services.png', fullPage: true });
});
