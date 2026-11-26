import { test, expect } from '@playwright/test';

test('provider studio all pages are bold and beautiful', async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:10, fullName:'Pro User', email:'pro@test.com', role:'Provider', profileImage:null }));
  });

  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/\/provider\/me|\/ProviderPortal\/profile|\/provider\/profile/i.test(url)) return json({ id:1,userId:10,businessName:'Pro Studio',description:'Quality home services',serviceArea:'Kochi',address:'Addr',image:'',email:'pro@test.com',phone:'9999999999',experience:5,verified:true,available:true,rating:4.7,reviewCount:12,activeServices:2 });
    if (/\/ProviderPortal\/services|\/provider\/services/i.test(url)) return json([
      { id:1, categoryId:1, categoryName:'Electrician', serviceName:'Fan Repair', description:'Quick and safe fan repair service.', imageUrl:'', basePrice:499, isActive:true, bookingCount:5, approvalStatus:'Approved' },
      { id:2, categoryId:2, categoryName:'Plumbing', serviceName:'Leak Fix', description:'Fix leaks fast.', imageUrl:'', basePrice:699, isActive:true, bookingCount:2, approvalStatus:'Pending' }
    ]);
    if (/\/ProviderPortal\/stats|\/provider\/stats/i.test(url)) return json({ totalBookings:10,pendingBookings:1,acceptedBookings:2,completedBookings:7,cancelledBookings:0,todayBookings:1,totalEarnings:5000,activeServices:2,totalServices:2,averageRating:4.7,reviewCount:12 });
    if (/\/ProviderPortal\/bookings|\/provider\/bookings/i.test(url)) return json([
      { id:101, customerName:'Jane', customerEmail:'j@t.com', customerPhone:'9876543210', serviceName:'Fan Repair', category:'Electrician', bookingDate:'2026-11-24', timeSlot:'10:00 AM', serviceAddress:'Kochi', problemDescription:'Fan not working', status:'Pending', totalPrice:499, createdAt:'2026-11-23' },
      { id:102, customerName:'Bob', customerEmail:'b@t.com', customerPhone:'9876543211', serviceName:'Leak Fix', category:'Plumbing', bookingDate:'2026-11-25', timeSlot:'11:00 AM', serviceAddress:'Ernakulam', problemDescription:'Leak', status:'Completed', totalPrice:699, createdAt:'2026-11-22' }
    ]);
    if (/\/ProviderPortal\/reviews|\/provider\/reviews/i.test(url)) return json([{ id:1, customerName:'Jane', rating:5, comment:'Great service!', createdAt:'2026-11-20' }]);
    if (/\/Categories/i.test(url)) return json([{id:1,name:'Electrician',icon:'⚡',description:'Electrical'},{id:2,name:'Plumbing',icon:'🔧',description:'Plumbing'}]);
    if (/category-requests|CategoryRequests/i.test(url)) return json([]);
    return json([]);
  });

  await page.goto('/provider', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: /Overview/i }).first()).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.loading-state')).toBeHidden({ timeout: 15000 }).catch(() => {});
  await expect(page.locator('.stat-card').first()).toBeVisible({ timeout: 15000 });

  const checkBold = async (selector: string) => {
    const w = await page.locator(selector).first().evaluate(el => parseInt(getComputedStyle(el).fontWeight, 10) || 400);
    expect(w).toBeGreaterThanOrEqual(700);
  };

  // Overview
  await expect(page.locator('.stat-card').first()).toBeVisible({ timeout: 15000 });
  await checkBold('.stat-value');
  await page.screenshot({ path: 'test-results/provider-studio-overview.png', fullPage: false });

  // Bookings
  await page.locator('.nav-item', { hasText: 'Bookings' }).first().scrollIntoViewIfNeeded();
  await page.locator('.nav-item', { hasText: 'Bookings' }).first().click();
  await expect(page.locator('.panel-title', { hasText: 'Booking Requests' })).toBeVisible({ timeout: 15000 });
  await checkBold('.panel-title');
  await page.screenshot({ path: 'test-results/provider-studio-bookings.png', fullPage: false });

  // Services
  await page.locator('.nav-item', { hasText: 'My Services' }).first().click();
  await expect(page.locator('.panel-title', { hasText: 'My Services' })).toBeVisible({ timeout: 10000 });
  await checkBold('.panel-title');
  await page.screenshot({ path: 'test-results/provider-studio-services.png', fullPage: false });

  // Categories
  await page.locator('.nav-item', { hasText: 'Categories' }).first().click();
  await expect(page.locator('.panel-title', { hasText: 'Categories' })).toBeVisible({ timeout: 10000 });
  await checkBold('.panel-title');
  await page.screenshot({ path: 'test-results/provider-studio-categories.png', fullPage: false });

  // Reviews
  await page.locator('.nav-item', { hasText: 'Reviews' }).first().click();
  await expect(page.locator('.panel-title', { hasText: 'Reviews' })).toBeVisible({ timeout: 10000 });
  await checkBold('.panel-title');
  await page.screenshot({ path: 'test-results/provider-studio-reviews.png', fullPage: false });

  // Profile
  await page.locator('.nav-item', { hasText: /Profile|Business Profile/i }).first().click();
  await expect(page.locator('.panel-title', { hasText: /Profile|Business/i })).toBeVisible({ timeout: 10000 });
  await checkBold('.panel-title');
  await page.screenshot({ path: 'test-results/provider-studio-profile.png', fullPage: false });
});

