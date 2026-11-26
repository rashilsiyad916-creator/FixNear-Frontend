import { test } from '@playwright/test';
test('find services heading', async ({ page }) => {
  await page.route('**/api/**', r => r.fulfill({status:200,contentType:'application/json',body:'[]'}));
  await page.goto('/providers', { waitUntil:'domcontentloaded' });
  await page.waitForTimeout(1200);
  const info = await page.locator('h1').first().evaluate(el => {
    const s=getComputedStyle(el); const r=el.getBoundingClientRect();
    return {text:el.textContent?.trim(), color:s.color, bg:getComputedStyle(el.parentElement as Element).backgroundColor, opacity:s.opacity, visibility:s.visibility, w:r.width, h:r.height};
  });
  console.log(JSON.stringify(info));
});
