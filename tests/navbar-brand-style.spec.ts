import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('navbar brand style is standard and clear', async ({ page }) => {
  const outDir = 'C:/Users/admin/AppData/Local/Temp/opencode/ui-navbar-brand-verify';
  fs.mkdirSync(outDir, { recursive: true });
  await page.route('**/api/**', async route => {
    const url = route.request().url();
    if (url.includes('/api/Categories')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{categoryId:1,name:'Electrician',description:'Wiring',icon:'⚡'}]) });
    if (url.includes('/api/Providers')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });

  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const brand = page.locator('.brand').first();
  await expect(brand).toBeVisible({ timeout: 15000 });

  const styles = await page.evaluate(() => {
    const brand = document.querySelector('.brand') as HTMLElement | null;
    const text = document.querySelector('.brand-text') as HTMLElement | null;
    const icon = document.querySelector('.brand-icon') as HTMLElement | null;
    const svg = document.querySelector('.brand-logo-svg') as SVGElement | null;
    const dot = document.querySelector('.brand .dot') as HTMLElement | null;
    const gs = (el: Element | null) => el ? getComputedStyle(el as Element) : null;
    const bs = gs(brand), ts = gs(text), is = gs(icon), ds = gs(dot);
    return {
      brand: bs ? { fontSize: bs.fontSize, fontWeight: bs.fontWeight, letterSpacing: bs.letterSpacing } : null,
      text: ts ? { fontSize: ts.fontSize, fontWeight: ts.fontWeight, letterSpacing: ts.letterSpacing, color: ts.color } : null,
      icon: is ? { width: is.width, height: is.height, borderRadius: is.borderRadius, filter: is.filter } : null,
      hasSvg: !!svg,
      dot: ds ? { color: ds.color, fontWeight: ds.fontWeight } : null,
    };
  });
  console.log('navbar-brand-styles', JSON.stringify(styles));

  await page.locator('.navbar').screenshot({ path: path.join(outDir, 'navbar-desktop.png') });
  await page.locator('.navbar .brand').first().screenshot({ path: path.join(outDir, 'brand-desktop.png') });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.navbar .brand').first()).toBeVisible({ timeout: 15000 });
  await page.locator('.navbar').screenshot({ path: path.join(outDir, 'navbar-mobile.png') });

  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('footer').scrollIntoViewIfNeeded();
  await expect(page.locator('footer .brand').first()).toBeVisible({ timeout: 15000 });
  const footerStyles = await page.evaluate(() => {
    const b = document.querySelector('footer .brand-text') as HTMLElement | null;
    const a = document.querySelector('footer .brand-text-accent') as HTMLElement | null;
    const d = document.querySelector('footer .dot') as HTMLElement | null;
    const s = (el: HTMLElement | null) => el ? getComputedStyle(el) : null;
    return { text: s(b)?.color, accent: s(a)?.color, dot: s(d)?.color, hasSvg: !!document.querySelector('footer .brand-logo-svg') };
  });
  console.log('footer-brand-styles', JSON.stringify(footerStyles));
  await page.locator('footer .footer-brand').screenshot({ path: path.join(outDir, 'footer-brand-desktop.png') });
});
