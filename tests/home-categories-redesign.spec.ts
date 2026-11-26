import { test, expect } from '@playwright/test';
test('home categories redesigned visual impact', async ({ page }) => {
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    const json = (body: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (/\/Categories/i.test(url)) return json([
      { categoryId:1, name:'Electrician', icon:'⚡', description:'Electrical repairs and wiring', isActive:true },
      { categoryId:2, name:'Plumber', icon:'🔧', description:'Pipes, leaks and fittings', isActive:true },
      { categoryId:3, name:'Cleaning', icon:'🧹', description:'Home deep cleaning', isActive:true },
      { categoryId:4, name:'AC Repair', icon:'❄️', description:'Cooling and service', isActive:true }
    ]);
    if (/\/Providers|\/providers/i.test(url)) return json([]);
    return json([]);
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const cards = page.locator('.category-card');
  await expect(cards.first()).toBeVisible({ timeout: 15000 });
  await expect(cards).toHaveCount(4);
  await expect(cards.first().locator('.category-top')).toBeVisible();
  await expect(cards.first().locator('.category-footer')).toBeVisible();
  await expect(cards.first().locator('.category-explore')).toHaveText(/Explore service/i);
  const h3Weight = await cards.first().locator('h3').evaluate(el => parseInt(getComputedStyle(el).fontWeight,10)||400);
  expect(h3Weight).toBeGreaterThanOrEqual(800);
  await page.screenshot({ path: 'test-results/home-categories-redesign.png', fullPage: false });
});
