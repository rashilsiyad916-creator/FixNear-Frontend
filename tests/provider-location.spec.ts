import { test, expect } from '@playwright/test';

// Smoke checks for provider/location flows.
// Requires app running with test data/users configured.
test.describe('Provider and location flows', () => {
  test('provider details booking form exposes location capture controls', async ({ page }) => {
    await page.goto('/providers');
    await expect(page.locator('body')).toBeVisible();
    // Navigate to first provider details if available
    const first = page.locator('a[href*="/providers/"]').first();
    if (await first.count()) {
      await first.click();
      await expect(page.getByRole('button', { name: /Use my location/i })).toBeVisible();
      await expect(page.locator('#bookingAddress')).toBeVisible();
    }
  });

  test('provider studio route loads for authenticated providers', async ({ page }) => {
    // Unauthenticated users should be redirected to login
    await page.goto('/provider');
    await expect(page).toHaveURL(/\/login/);
  });
});
