import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const categories = [
  { categoryId: 1, name: 'Electrician', description: 'Wiring and repairs', icon: '⚡' },
  { categoryId: 2, name: 'Plumber', description: 'Pipes and leaks', icon: '🔧' },
  { categoryId: 3, name: 'Carpenter', description: 'Wood work', icon: '🪚' },
  { categoryId: 4, name: 'Painter', description: 'Painting services', icon: '🎨' },
  { categoryId: 5, name: 'Cleaning', description: 'Home cleaning', icon: '🧹' },
  { categoryId: 6, name: 'AC Repair', description: 'Cooling services', icon: '❄️' },
  { categoryId: 7, name: 'Appliance Repair', description: 'Appliance fixes', icon: '🔌' },
  { categoryId: 8, name: 'Mechanic', description: 'Vehicle repair', icon: '🚗' },
];
const providers = categories.map((c, i) => ({ id: i + 1, name: `P${i+1}`, category: c.name, area: 'Tirur, Kerala', experience: 3, rating: 4.5, price: 300, image: '', description: '', available: true, verified: true, services: [{ id: i+1, categoryId: c.categoryId, category: c.name, serviceName: 'Svc', description: '', imageUrl: '', basePrice: 300 }], categories: [c.name] }));

async function mockApis(page: Page) {
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(categories) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(providers) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });
}

test('home categories use muted standard colors', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-category-muted-verify';
  fs.mkdirSync(outDir, { recursive: true });
  await mockApis(page);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const grid = page.locator('.category-grid');
  await expect(grid).toBeVisible({ timeout: 15000 });
  await grid.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);

  const data = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.category-card')).slice(0, 8);
    return cards.map(c => {
      const el = c as HTMLElement;
      const s = getComputedStyle(el);
      const icon = el.querySelector('.category-icon') as HTMLElement | null;
      const arrow = el.querySelector('.arrow-btn') as HTMLElement | null;
      const is = icon ? getComputedStyle(icon) : null;
      const as = arrow ? getComputedStyle(arrow) : null;
      return {
        name: el.querySelector('h3')?.textContent?.trim(),
        className: el.className,
        bg: s.backgroundColor,
        border: s.borderColor,
        iconBg: is?.backgroundColor,
        iconColor: is?.color,
        arrowColor: as?.color,
        arrowBorder: as?.borderColor,
      };
    });
  });
  console.log('category-colors', JSON.stringify(data));

  await grid.screenshot({ path: path.join(outDir, 'categories-desktop.png') });
  await page.screenshot({ path: path.join(outDir, 'home-categories-desktop.png'), fullPage: false });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.category-grid')).toBeVisible({ timeout: 15000 });
  await page.locator('.category-grid').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.locator('.category-grid').screenshot({ path: path.join(outDir, 'categories-mobile.png') });
});
