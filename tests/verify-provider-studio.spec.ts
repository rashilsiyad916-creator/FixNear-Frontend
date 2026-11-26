import { test, expect } from '@playwright/test';

const mockProfile = {
  id: 101,
  userId: 501,
  businessName: 'Rahul Home Services',
  description: 'Trusted electrical and home maintenance services with quick response, transparent pricing, and quality workmanship for homes and small businesses.',
  serviceArea: 'Tirur, Malappuram',
  address: 'Near Railway Station, Tirur',
  image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600',
  email: 'rahul@example.com',
  phone: '+91 98765 43210',
  experience: 7,
  verified: true,
  available: true,
  rating: 4.7,
  reviewCount: 23,
  activeServices: 3
};

const mockStats = {
  totalBookings: 48,
  pendingBookings: 4,
  acceptedBookings: 6,
  completedBookings: 36,
  cancelledBookings: 2,
  todayBookings: 2,
  totalEarnings: 78500,
  activeServices: 3,
  totalServices: 4,
  averageRating: 4.7,
  reviewCount: 23
};

const mockServices = [
  { id: 1, categoryId: 1, categoryName: 'Electrician', serviceName: 'Home Wiring Repair', description: 'Complete wiring checks, fault fixing, and safe repairs.', imageUrl: null, basePrice: 499, isActive: true, bookingCount: 18, approvalStatus: 'Approved', adminNote: null, reviewedAt: null },
  { id: 2, categoryId: 1, categoryName: 'Electrician', serviceName: 'Fan & Light Installation', description: 'Professional installation with clean finishing.', imageUrl: null, basePrice: 299, isActive: true, bookingCount: 12, approvalStatus: 'Approved', adminNote: null, reviewedAt: null },
  { id: 3, categoryId: 8, categoryName: 'Cleaning', serviceName: 'Kitchen Deep Cleaning', description: 'Detailed kitchen cleaning including grease removal.', imageUrl: null, basePrice: 899, isActive: true, bookingCount: 6, approvalStatus: 'Pending', adminNote: null, reviewedAt: null }
];

const today = new Date().toISOString().slice(0, 10);
const mockBookings = [
  { id: 9001, customerName: 'Anita Varma', customerEmail: 'anita@example.com', customerPhone: '+91 90000 11111', service: 'Home Wiring Repair', price: 499, date: today, address: 'MG Road, Tirur', latitude: 10.9167, longitude: 75.9247, problem: 'Switchboard sparking intermittently.', status: 'Pending', createdAt: today },
  { id: 9002, customerName: 'Faisal K', customerEmail: 'faisal@example.com', customerPhone: '+91 90000 22222', service: 'Fan & Light Installation', price: 299, date: today, address: 'Kottakkal Town', latitude: null, longitude: null, problem: 'Install two ceiling fans.', status: 'Accepted', createdAt: today },
  { id: 9003, customerName: 'Meera Das', customerEmail: 'meera@example.com', customerPhone: '+91 90000 33333', service: 'Kitchen Deep Cleaning', price: 899, date: '2026-11-20', address: 'Malappuram', latitude: null, longitude: null, problem: 'Full kitchen deep clean before event.', status: 'Completed', createdAt: '2026-11-10' }
];

const mockReviews = [
  { id: 1, providerId: 101, author: 'Anita Varma', rating: 5, comment: 'Very professional and quick. Fixed the issue neatly.', date: '2026-11-10' },
  { id: 2, providerId: 101, author: 'Faisal K', rating: 4, comment: 'Good work and on time.', date: '2026-11-05' }
];

const mockCategories = [
  { categoryId: 1, name: 'Electrician', description: 'Electrical repairs and installations', isActive: true },
  { categoryId: 8, name: 'Cleaning', description: 'Home and deep cleaning', isActive: true },
  { categoryId: 2, name: 'Plumber', description: 'Plumbing services', isActive: true }
];

const mockCategoryRequests = [
  { id: 1, providerId: 101, providerName: 'Rahul Home Services', name: 'Solar Panel Cleaning', description: 'Cleaning and maintenance for rooftop solar panels.', status: 'Pending', adminNote: '', createdAt: '2026-11-12T10:00:00Z', reviewedAt: null }
];

test.describe('Provider Studio structure and layout', () => {
  test('keeps the global navbar and opens Provider Studio from the navbar entry', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('fixnear_user', JSON.stringify({
        token: 'mock-token',
        expiresAt: new Date(Date.now() + 86400000).toISOString(),
        userId: 501,
        fullName: 'Rahul Kumar',
        email: 'rahul@example.com',
        role: 'Provider'
      }));
    });

    await page.route('**/api/**', async (route) => {
      const url = route.request().url();
      const respond = (json: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(json) });

      if (url.includes('/api/provider/me')) return respond(mockProfile);
      if (url.includes('/api/provider/stats')) return respond(mockStats);
      if (url.includes('/api/provider/services')) return respond(mockServices);
      if (url.includes('/api/provider/bookings')) return respond(mockBookings);
      if (url.includes('/api/provider/reviews')) return respond(mockReviews);
      if (url.includes('/api/provider/category-requests')) return respond(mockCategoryRequests);
      if (url.includes('/api/Categories')) return respond(mockCategories);
      return respond([]);
    });

    await page.setViewportSize({ width: 1440, height: 1100 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.locator('.navbar').getByRole('link', { name: /Provider studio/i }).click();
    await expect(page).toHaveURL(/\/provider/);
    await expect(page.locator('.navbar')).toBeVisible();
    await expect(page.locator('.provider-page')).toBeVisible({ timeout: 30000 });
    await expect(page.locator('.ps-shell')).toBeVisible();
    await page.screenshot({ path: 'test-results/provider-studio-navbar-entry.png', fullPage: true });
  });

  test('renders all provider studio sections with professional spacing', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('fixnear_user', JSON.stringify({
        token: 'mock-token',
        expiresAt: new Date(Date.now() + 86400000).toISOString(),
        userId: 501,
        fullName: 'Rahul Kumar',
        email: 'rahul@example.com',
        role: 'Provider'
      }));
    });

    await page.route('**/api/**', async (route) => {
      const url = route.request().url();
      const respond = (json: any) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(json) });

      if (url.includes('/api/provider/me')) return respond(mockProfile);
      if (url.includes('/api/provider/stats')) return respond(mockStats);
      if (url.includes('/api/provider/services')) return respond(mockServices);
      if (url.includes('/api/provider/bookings')) return respond(mockBookings);
      if (url.includes('/api/provider/reviews')) return respond(mockReviews);
      if (url.includes('/api/provider/category-requests')) return respond(mockCategoryRequests);
      if (url.includes('/api/Categories')) return respond(mockCategories);
      return respond([]);
    });

    await page.setViewportSize({ width: 1440, height: 1200 });
    // Start at the dedicated Provider Studio shell with authenticated provider state
    await page.goto('/provider', { waitUntil: 'domcontentloaded' });
    // Provider studio navbar entry should be visible and navigate straight to /provider
    await expect(page.locator('.navbar')).toBeVisible();
    await expect(page.locator('.navbar').getByRole('link', { name: /Provider studio/i })).toBeVisible();

    // Check new studio shell structure (navbar stays visible)
    await expect(page.locator('.provider-page')).toBeVisible({ timeout: 30000 });
    await expect(page.locator('.ps-shell')).toBeVisible();
    await expect(page.locator('.ps-sidebar')).toBeVisible();
    await expect(page.locator('.ps-nav .ps-nav-item')).toHaveCount(6);
    await expect(page.locator('.ps-main-nav')).toHaveCount(0);
    await expect(page.locator('.footer')).toBeVisible();
    await expect(page.locator('.ps-sidebar-logout')).toHaveCount(0);
    await expect(page.locator('.ps-topbar')).toBeVisible();
    await expect(page.locator('.ps-appbar')).toBeVisible();
    await expect(page.locator('.panel-title, .card-title').first()).toBeVisible();

    await page.waitForTimeout(800);
    await page.screenshot({ path: '../artifacts/provider-studio-overview.png', fullPage: true }).catch(async () => {
      await page.screenshot({ path: 'test-results/provider-studio-overview.png', fullPage: true });
    });

    // Bookings tab
    await page.locator('.ps-nav-item', { hasText: 'Bookings' }).click();
    await expect(page.locator('.bookings-title')).toBeVisible();
    await expect(page.locator('.booking-stat')).toHaveCount(4);
    await expect(page.locator('.booking-request-card').first()).toBeVisible();
    await page.screenshot({ path: 'test-results/provider-studio-bookings.png', fullPage: true });

    // Services tab
    await page.locator('.ps-nav-item', { hasText: 'My Services' }).click();
    await expect(page.locator('.panel-title', { hasText: 'My Services' })).toBeVisible();
    await expect(page.locator('.service-card').first()).toBeVisible();
    await page.screenshot({ path: 'test-results/provider-studio-services.png', fullPage: true });

    // Categories tab
    await page.locator('.ps-nav-item', { hasText: 'Categories' }).click();
    await expect(page.locator('.panel-title', { hasText: 'Service Categories' })).toBeVisible();
    await page.screenshot({ path: 'test-results/provider-studio-categories.png', fullPage: true });

    // Reviews tab
    await page.locator('.ps-nav-item', { hasText: 'Reviews' }).click();
    await expect(page.locator('.panel-title', { hasText: 'Customer Reviews' })).toBeVisible();
    await page.screenshot({ path: 'test-results/provider-studio-reviews.png', fullPage: true });

    // Profile tab
    await page.locator('.ps-nav-item', { hasText: 'Business Profile' }).click();
    await expect(page.locator('.panel-title', { hasText: 'Business Profile' })).toBeVisible();
    await expect(page.locator('#providerBusinessName')).toHaveValue('Rahul Home Services');
    await page.screenshot({ path: 'test-results/provider-studio-profile.png', fullPage: true });

    // Check layout spacing indicators: panel gaps and card padding exist via computed styles
    const panel = page.locator('.panel').first();
    await expect(panel).toBeVisible();
    const panelGap = await panel.evaluate((el) => {
      const cs = getComputedStyle(el);
      return parseFloat(cs.rowGap || cs.gap || '0px');
    });
    expect(Math.round(panelGap)).toBeGreaterThanOrEqual(24);
  });
});
