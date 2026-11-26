import { test, expect } from '@playwright/test';
test('backend and frontend smoke after port fix', async ({ page, request }) => {
  let apiOk = false;
  for (let i=0;i<20;i++) {
    try { const r = await request.get('http://localhost:5232/swagger/index.html'); if (r.ok()) { apiOk = true; break; } } catch {}
    await new Promise(res => setTimeout(res, 1500));
  }
  expect(apiOk).toBeTruthy();
  await page.goto('http://127.0.0.1:4200/', { waitUntil:'domcontentloaded', timeout:30000 });
  await expect(page.locator('body')).toBeVisible();
});
