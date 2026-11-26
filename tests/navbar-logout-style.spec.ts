import { test, expect } from '@playwright/test';
test('navbar logout button is rounded and styled', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fixnear_user', JSON.stringify({ token:'t', userId:1, fullName:'Pro User', email:'pro@test.com', role:'Provider', profileImage:null }));
  });
  await page.route('**/api/**', async route => route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify([]) }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const btn = page.locator('.navbar .logout-btn').first();
  await expect(btn).toBeVisible({ timeout: 15000 });
  await expect(btn).toContainText('Logout');
  const styles = await btn.evaluate(el => {
    const cs = getComputedStyle(el);
    return { radius: cs.borderRadius, color: cs.color, bg: cs.backgroundColor, display: cs.display, fontWeight: cs.fontWeight };
  });
  console.log(JSON.stringify(styles));
  // rounded pill
  expect(parseInt(styles.radius, 10)).toBeGreaterThanOrEqual(20);
  await page.screenshot({ path: 'test-results/navbar-logout.png', fullPage: false });
});
