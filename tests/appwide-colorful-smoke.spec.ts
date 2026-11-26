import { test, expect } from '@playwright/test';

test('app-wide colorful UI smoke across pages', async ({ page }) => {
  test.setTimeout(90000);
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const method = route.request().method();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/\/Categories/i.test(url)) return json([{categoryId:1,name:'Electrician',icon:'⚡',description:'Electrical',isActive:true},{categoryId:2,name:'Plumbing',icon:'🔧',description:'Plumbing',isActive:true}]);
    if (/\/Providers|providers/i.test(url) && method==='GET') return json([{id:1,name:'Pro One',category:'Electrician',area:'Kochi',experience:5,rating:4.8,price:500,image:'',description:'Good',available:true,verified:true,services:[{id:1,providerId:1,name:'Fix',category:'Electrician',categoryName:'Electrician',description:'',imageUrl:'',price:500,basePrice:500,available:true,isActive:true,approvalStatus:'Approved',bookingCount:0}]}]);
    if (/\/bookings/i.test(url) && method==='GET') return json([]);
    if (/\/provider\/me|\/ProviderPortal\/profile/i.test(url)) return json({ id:1,userId:10,businessName:'Pro Studio',description:'desc',serviceArea:'Kochi',address:'Addr',image:'',email:'pro@test.com',phone:'9999999999',experience:5,verified:true,available:true,rating:4.7,reviewCount:12,activeServices:2 });
    if (/\/provider\/stats|\/ProviderPortal\/stats/i.test(url)) return json({ totalBookings:10,pendingBookings:1,acceptedBookings:2,completedBookings:7,cancelledBookings:0,todayBookings:1,totalEarnings:5000,activeServices:2,totalServices:2,averageRating:4.7,reviewCount:12 });
    if (/\/provider\/services|\/ProviderPortal\/services/i.test(url)) return json([]);
    if (/\/provider\/bookings|\/ProviderPortal\/bookings/i.test(url)) return json([]);
    if (/\/provider\/reviews|\/ProviderPortal\/reviews/i.test(url)) return json([]);
    if (/\/provider\/category-requests/i.test(url)) return json([]);
    if (/\/admin\/overview/i.test(url)) return json({ totalUsers:10,totalCustomers:5,totalProviders:3,totalAdmins:2,totalBookings:4,pendingBookings:1,completedBookings:1,cancelledBookings:1,totalServices:5,pendingServiceRequests:0,pendingCategoryRequests:0,totalRevenue:1000,weeklyRevenue:500 });
    if (/\/admin\/bookings/i.test(url)) return json([]);
    if (/\/admin\//i.test(url)) return json([]);
    if (/category-requests|CategoryAdmin/i.test(url)) return json([]);
    if (/\/Auth\/me/i.test(url)) return json({userId:1,fullName:'Jane',email:'j@t.com',role:'Customer'});
    return json([]);
  });

  const checkPage = async (name: string, path: string, user?: any) => {
    if (user) await page.addInitScript((u) => localStorage.setItem('fixnear_user', JSON.stringify(u)), user);
    else await page.addInitScript(() => localStorage.removeItem('fixnear_user'));
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await expect(page.locator('body')).toBeVisible();
    await page.screenshot({ path: `test-results/appwide-${name}.png`, fullPage: false });
  };

  await checkPage('home', '/');
  await checkPage('providers', '/providers');
  await checkPage('login', '/login');
  await checkPage('register', '/register');
  await checkPage('dashboard', '/dashboard', { token:'t', userId:1, fullName:'Jane', email:'j@t.com', role:'Customer', profileImage:null });
  await checkPage('my-bookings', '/my-bookings', { token:'t', userId:1, fullName:'Jane', email:'j@t.com', role:'Customer', profileImage:null });
  await checkPage('provider', '/provider', { token:'t', userId:10, fullName:'Pro User', email:'pro@test.com', role:'Provider', profileImage:null });
  await checkPage('admin', '/admin', { token:'t', userId:1, fullName:'Admin', email:'admin@test.com', role:'Admin', profileImage:null });
});
