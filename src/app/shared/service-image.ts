const CATEGORY_IMAGES: Record<string, string[]> = {
  Electrician: [
    'assets/services/electrician-wiring-pro-v2.jpg',
    'assets/services/electrician-repair-pro-v2.jpg',
    'assets/services/electrician-wiring-pro.jpg',
    'assets/services/electrician-repair-pro.jpg'
  ],
  Plumber: [
    'assets/services/plumber-leak-pro.jpg',
    'assets/services/plumber-fitting.jpg',
    'assets/services/plumber-leak.jpg'
  ],
  Mechanic: [
    'assets/services/mechanic-car-pro.jpg',
    'assets/services/mechanic-bike-pro.jpg',
    'assets/services/mechanic-car.jpg',
    'assets/services/mechanic-bike.jpg'
  ],
  'Appliance Repair': [
    'assets/services/appliance-repair-pro-v2.jpg',
    'assets/services/appliance-repair-pro.jpg',
    'assets/services/appliance-repair.jpg'
  ],
  'Car Wash': ['assets/services/car-wash-pro.jpg', 'assets/services/carwash2.jpg'],
  Carpenter: ['assets/services/carpenter-pro.jpg', 'assets/services/carpenter.jpg'],
  Painter: ['assets/services/painter-pro.jpg', 'assets/services/painter.jpg'],
  Cleaning: ['assets/services/cleaning-pro.jpg', 'assets/services/cleaning.jpg'],
  'Pest Control': ['assets/services/pest-control-pro.jpg', 'assets/services/pest-control.jpg'],
  'AC Repair': ['assets/services/ac-repair-pro.jpg', 'assets/services/ac-service-pro.jpg', 'assets/services/ac-service.jpg'],
  Gardening: ['assets/services/gardening-pro.jpg', 'assets/services/gardening.jpg'],
  Locksmith: ['assets/services/locksmith-pro-v2.jpg', 'assets/services/locksmith-pro.jpg', 'assets/services/locksmith.jpg'],
  'Solar Fitting': ['assets/services/solar-fitting-pro.jpg', 'assets/services/solar-fitting.jpg'],
  'Tank Cleaning': ['assets/services/tank-cleaning-pro-v2.jpg', 'assets/services/tank-cleaning-pro.jpg', 'assets/services/tank-cleaning.jpg'],
  Welding: ['assets/services/welding-pro-v3.jpg', 'assets/services/welding-pro-v2.jpg', 'assets/services/welding-pro-v3b1.jpg', 'assets/services/welding-pro-v3b2.jpg'],
  Tiling: ['assets/services/tiling-pro.jpg', 'assets/services/tiling.jpg'],
  'CCTV Installation': ['assets/services/cctv-installation-pro.jpg', 'assets/services/cctv-installation.jpg'],
  'Water Purifier': ['assets/services/water-purifier-pro.jpg', 'assets/services/water-purifier.jpg'],
  'House Shifting': ['assets/services/house-shifting-pro.jpg', 'assets/services/house-shifting.jpg'],
  'False Ceiling': ['assets/services/false-ceiling-pro.jpg', 'assets/services/false-ceiling.jpg'],
  'Mobile Repair': ['assets/services/mobile-repair-pro.jpg', 'assets/services/mobile-repair.jpg'],
  'Laptop Repair': ['assets/services/laptop-repair-pro.jpg', 'assets/services/laptop-repair.jpg'],
  'Pet Grooming': ['assets/services/pet-grooming-pro.jpg', 'assets/services/pet-grooming.jpg'],
  'Salon at Home': ['assets/services/salon-at-home-pro.jpg', 'assets/services/salon-at-home.jpg'],
  'Inverter Service': ['assets/services/inverter-service-pro.jpg', 'assets/services/inverter-service.jpg'],
  Photography: ['assets/services/photography-pro.jpg', 'assets/services/photography.jpg', 'assets/services/video-editing-pro-v2.jpg'],
  'Home Nursing': ['assets/services/home-nursing-pro.jpg'],
  'Pet Doctor': ['assets/services/pet-doctor-pro.jpg'],
  'Pet Boarding': ['assets/services/pet-boarding-pro.jpg'],
  'Medicine Delivery': ['assets/services/medicine-delivery-pro.jpg'],
  'Pet Medicine Delivery': ['assets/services/pet-medicine-delivery-pro.jpg']
};

export const DEFAULT_SERVICE_IMAGE = 'assets/services/electrician-wiring-pro-v2.jpg';

function seedIndex(seed: string | number | null | undefined, length: number): number {
  if (length <= 1) return 0;
  if (seed === null || seed === undefined || seed === '') return 0;
  const text = String(seed);
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % length;
}

export function serviceImageUrl(
  imageUrl: string | null | undefined,
  categoryName: string | null | undefined,
  seed?: string | number | null
): string {
  if (imageUrl && imageUrl.trim()) return imageUrl.trim();

  const images = (categoryName && CATEGORY_IMAGES[categoryName]) || [DEFAULT_SERVICE_IMAGE];
  return images[seedIndex(seed ?? categoryName ?? DEFAULT_SERVICE_IMAGE, images.length)];
}

export function serviceImageFallbacks(
  categoryName: string | null | undefined,
  seed?: string | number | null,
  exclude: string[] = []
): string[] {
  const images = (categoryName && CATEGORY_IMAGES[categoryName]) || [DEFAULT_SERVICE_IMAGE];
  const start = seedIndex(seed ?? categoryName ?? DEFAULT_SERVICE_IMAGE, images.length);
  const ordered = [...images.slice(start), ...images.slice(0, start)];
  const excludeSet = new Set(exclude.filter(Boolean).map(u => u.trim()));
  const candidates = ordered.filter(u => !excludeSet.has(u));
  if (!candidates.includes(DEFAULT_SERVICE_IMAGE) && !excludeSet.has(DEFAULT_SERVICE_IMAGE)) {
    candidates.push(DEFAULT_SERVICE_IMAGE);
  }
  // final safety: a generic local image
  if (!candidates.includes('assets/services/fixnear-services-business.jpg')) {
    candidates.push('assets/services/fixnear-services-business.jpg');
  }
  return [...new Set(candidates)];
}
