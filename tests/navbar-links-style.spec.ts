import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

async function mock(page) {
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{categoryId:1,name:'Electrician',description:'Wiring',icon:'⚡'}]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/api/admin/overview')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ totalUsers:1,totalCustomers:1,totalProviders:0,totalAdmins:1,totalBookings:0,pendingBookings:0,completedBookings:0,cancelledBookings:0,totalServices:0,pendingServiceRequests:0,pendingCategoryRequests:0,totalRevenue:0,weeklyRevenue:0 }) });
    if (url.includes('/api/admin/') || url.includes('/api/Admin')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });
}

async function setUser(page, user) {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.evaluate((u) => localStorage.setItem('fixnear_user', JSON.stringify(u)), user);
}

test('navbar links bold and beautiful across roles', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-navbar-links-verify';
  fs.mkdirSync(outDir, { recursive: true });
  await mock(page);
  await page.setViewportSize({ width: 1400, height: 900 });

  const check = async (name, user, url) => {
    if (user) await setUser(page, user);
    else { await page.goto('/', { waitUntil: 'domcontentloaded' }); await page.evaluate(() => localStorage.removeItem('fixnear_user')); }
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    const styles = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('.nav-links a')).map(a => {
        const s = getComputedStyle(a as HTMLElement);
        return { text: (a.textContent || '').trim(), weight: s.fontWeight, size: s.fontSize, color: s.color };
      });
      return links;
    });
    console.log(name, JSON.stringify(styles));
    await page.locator('.navbar').screenshot({ path: path.join(outDir, `${name}.png`) });
  };

  await check('customer-loggedout', null, '/');
  await check('customer', { token: 't', role: 'Customer', fullName: 'Demo Customer', userId: 3 }, '/');
  await check('provider', { token: 't', role: 'Provider', fullName: 'Demo Provider', userId: 4 }, '/');
  await check('admin', { token: 't', role: 'Admin', fullName: 'Admin User', userId: 2 }, '/admin');
});
