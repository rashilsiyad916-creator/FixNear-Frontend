const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 1200 } });
  const page = await context.newPage();
  try {
    await page.goto('http://localhost:4200/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.fill('input[type="email"], input[name="email"]', 'playwright.provider.test@fixnear.local');
    await page.fill('input[type="password"], input[name="password"]', 'TestPass123!');
    await Promise.all([
      page.click('button[type="submit"], button:has-text("Login"), button:has-text("Sign in")').catch(()=>{}),
      page.waitForTimeout(1500)
    ]);
    await page.goto('http://localhost:4200/provider', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2500);
    const profileTab = page.locator('button:has-text("Business profile"), .nav-item:has-text("Business profile")').first();
    if (await profileTab.count()) {
      await profileTab.click();
      await page.waitForTimeout(1500);
    }
    await page.screenshot({ path: 'C:\\\\Users\\\\admin\\\\AppData\\\\Local\\\\Temp\\\\opencode\\\\provider-studio-business-profile-only-provider.png', fullPage: true });
    console.log('SCREENSHOT_OK');
  } catch (e) {
    console.error('ERR', e && e.message ? e.message : e);
    try { await page.screenshot({ path: 'C:\\\\Users\\\\admin\\\\AppData\\\\Local\\\\Temp\\\\opencode\\\\provider-studio-business-profile-error.png', fullPage: true }); } catch {}
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();