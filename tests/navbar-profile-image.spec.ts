import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('provider profile image shows in navbar after login', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-navbar-avatar-verify';
  fs.mkdirSync(outDir, { recursive: true });

  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const method = route.request().method();
    if (url.includes('/api/Auth/login') && method === 'POST') {
      return route.fulfill({
        status: 200, contentType: 'application/json',
        body: JSON.stringify({
          token: 'mock-token',
          expiresAt: new Date(Date.now() + 3600000).toISOString(),
          userId: 10,
          fullName: 'Demo Provider',
          email: 'provider@demo.com',
          role: 'Provider',
          profileImage: 'https://example.com/provider-photo.jpg'
        })
      });
    }
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    if (url.includes('/api/provider/me') || url.includes('/api/Provider/')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({}) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });

  // Also mock the image request so it "loads"
  await page.route('https://example.com/provider-photo.jpg', async route => {
    return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#2f7d53"/><text x="32" y="38" font-size="28" text-anchor="middle" fill="white">P</text></svg>' });
  });

  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"], input[name="email"], input[formcontrolname="email"]').first().fill('provider@demo.com');
  await page.locator('input[type="password"]').first().fill('Password123!');
  await page.locator('button[type="submit"], button:has-text("Log in"), button:has-text("Login")').first().click();

  // After login it may navigate to / or /provider; wait for navbar avatar
  await page.waitForTimeout(1500);
  const avatarImg = page.locator('.navbar .avatar-img');
  await expect(avatarImg).toBeVisible({ timeout: 10000 });
  await expect(avatarImg).toHaveAttribute('src', 'https://example.com/provider-photo.jpg');

  await page.locator('.navbar .user-menu').screenshot({ path: path.join(outDir, 'navbar-provider-avatar.png') });
  await page.locator('.navbar').screenshot({ path: path.join(outDir, 'navbar-with-avatar.png') });

  console.log('avatar-ok');
});
