import { test, expect } from '@playwright/test';
test('home category arrows are beautiful and styled', async ({ page }) => {
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/\/Categories/i.test(url)) return json([
      { categoryId:1, name:'Electrician', icon:'⚡', description:'Electrical work', isActive:true },
      { categoryId:2, name:'Plumber', icon:'🔧', description:'Plumbing work', isActive:true },
      { categoryId:3, name:'Cleaning', icon:'🧹', description:'Cleaning work', isActive:true }
    ]);
    if (/\/Providers|\/providers/i.test(url)) return json([]);
    return json([]);
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const arrow = page.locator('.category-card .arrow-btn').first();
  await expect(arrow).toBeVisible({ timeout: 15000 });
  const styles = await arrow.evaluate(el => {
    const cs = getComputedStyle(el);
    return { color: cs.color, borderRadius: cs.borderRadius, borderColor: cs.borderColor };
  });
  console.log(JSON.stringify(styles));
  expect(parseInt(styles.borderRadius, 10)).toBeGreaterThanOrEqual(10);
  // should be greenish, not default black
  await page.screenshot({ path: 'test-results/home-category-arrows.png', fullPage: false });
  await arrow.hover();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/home-category-arrow-hover.png', fullPage: false });
});
