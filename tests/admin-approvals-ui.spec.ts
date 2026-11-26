import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('admin approvals popup and categories UI', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-admin-approvals';
  fs.mkdirSync(outDir, { recursive: true });

  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({
      token: 'mock-admin-token', userId: 1, fullName: 'Admin', email: 'admin@fixnear.app', role: 'Admin', profileImage: null
    }));
  });

  const overview = {
    totalUsers: 10, totalCustomers: 6, totalProviders: 3, totalAdmins: 1,
    totalBookings: 12, pendingBookings: 2, completedBookings: 8, cancelledBookings: 2,
    totalServices: 20, pendingServiceRequests: 3, pendingCategoryRequests: 1,
    totalRevenue: 5000, weeklyRevenue: 800
  };
  const categoryRequests = [
    { id: 101, name: 'Home Sanitization', description: 'Deep sanitization service for homes', status: 'Pending', providerId: 5, providerName: 'CleanCo', adminNote: null, createdAt: new Date().toISOString(), reviewedAt: null },
    { id: 102, name: 'AC Gas Refill', description: 'AC gas refill and check', status: 'Approved', providerId: 6, providerName: 'CoolAir', adminNote: 'Approved', createdAt: new Date().toISOString(), reviewedAt: new Date().toISOString() }
  ];

  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const method = route.request().method();
    if (url.includes('/Admin/overview') || url.includes('/admin/overview')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(overview) });
    if (url.includes('/CategoryRequests') || url.includes('/category-requests') || url.includes('/admin/categories/requests') || url.includes('/CategoryAdmin')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(categoryRequests.filter(r => !url.includes('status=Approved') || r.status === 'Approved')) });
    if (url.includes('/Admin/service-requests') || url.includes('/admin/service-requests')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
        if (url.includes('/Admin/bookings') || url.includes('/admin/bookings')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([
      { bookingId: 1, serviceName: 'Plumbing', categoryName: 'Plumber', customerName: 'A', customerEmail: 'a@t.com', customerPhone: '999', providerName: 'P', providerArea: 'Tirur', scheduledAt: new Date().toISOString(), address: 'Addr', status: 'Pending', price: 500 },
      { bookingId: 2, serviceName: 'Wiring', categoryName: 'Electrician', customerName: 'B', customerEmail: 'b@t.com', customerPhone: '888', providerName: 'Q', providerArea: 'Kottakkal', scheduledAt: new Date().toISOString(), address: 'Addr2', status: 'Pending', price: 700 }
    ]) });
    if (url.includes('/Admin/categories') || url.includes('/admin/categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/Admin/services') || url.includes('/admin/services')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/Admin/customers') || url.includes('/admin/customers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/Admin/providers') || url.includes('/admin/providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/Admin/users') || url.includes('/admin/users')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });

  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // no modal popup window - pending notice should be inline in bookings tab
  await expect(page.locator('.pending-popup')).toHaveCount(0);
  await page.locator('.admin-tab', { hasText: 'Bookings' }).click();
  await page.waitForTimeout(800);
  const inlineAlert = page.locator('.inline-pending-alert');
  await expect(inlineAlert).toBeVisible({ timeout: 10000 });
  await expect(inlineAlert).toContainText('pending booking');
  await expect(page.locator('.inline-pending-count')).toHaveText('2');
  await expect(page.locator('.pending-seq')).toHaveCount(2);
  await expect(page.locator('.pending-seq').first()).toHaveText('#1');
  await page.screenshot({ path: path.join(outDir, 'admin-bookings-inline.png'), fullPage: false });

  await page.locator('.admin-tab', { hasText: 'Category requests' }).click();
  await page.waitForTimeout(1000);
  await expect(page.locator('.section-head-card')).toBeVisible();
  await expect(page.locator('.approval-card')).toHaveCount(2);
  await page.screenshot({ path: path.join(outDir, 'admin-categories.png'), fullPage: false });
  await page.locator('.approval-card').first().screenshot({ path: path.join(outDir, 'category-card.png') });

  console.log('admin-approvals-ok');
});
