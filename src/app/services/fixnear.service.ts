import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, finalize, map, shareReplay, tap } from 'rxjs/operators';
import {
  Booking,
  Provider,
  Review,
  ServiceCategory
} from 'src/models/provider';
import { environment } from 'src/environments/environment';
import { AuthService } from './auth.service';

const CATEGORY_ICONS: Record<string, string> = {
  'Electrician': '⚡',
  'Plumber': '🔧',
  'Mechanic': '🚗',
  'Appliance Repair': '🛠️',
  'Car Wash': '🚿',
  'Carpenter': '🪚',
  'Painter': '🎨',
  'Cleaning': '🧹',
  'Pest Control': '🐜',
  'AC Repair': '❄️',
  'Gardening': '🌿',
  'Locksmith': '🔐',
  'Solar Fitting': '☀️',
  'Tank Cleaning': '🛢️',
  'Welding': '🔥',
  'Tiling': '🧱',
  'CCTV Installation': '📹',
  'Water Purifier': '💧',
  'House Shifting': '📦',
  'False Ceiling': '🏗️',
  'Mobile Repair': '📱',
  'Laptop Repair': '💻',
  'Pet Grooming': '🐾',
  'Salon at Home': '💇‍♀️',
  'Inverter Service': '🔋',
  'Photography': '📷',
  'Home Nursing': '🩺',
  'Pet Doctor': '🩺🐾',
  'Pet Boarding': '🏠🐾',
  'Medicine Delivery': '💊',
  'Pet Medicine Delivery': '🐾💊'
};

interface ProviderDto {
  id: number;
  name: string;
  category: string;
  area: string;
  experience: number;
  rating: number;
  price: number;
  image: string;
  description: string;
  available: boolean;
  verified?: boolean;
  services?: {
    id: number;
    categoryId: number;
    category: string;
    serviceName: string;
    description: string;
    imageUrl?: string | null;
    basePrice: number;
  }[];
}

interface ReviewDto {
  id: number;
  providerId: number;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

interface BookingDto {
  id: number;
  providerId: number;
  providerName: string;
  service: string;
  category?: string | null;
  serviceImageUrl?: string | null;
  date: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  status: string;
  hasReview?: boolean;
  amount?: number;
  paymentStatus?: string;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  paidAt?: string | null;
}

interface RazorpayOrderDto {
  bookingId: number;
  orderId: string;
  amount: number;
  amountPaise: number;
  currency: string;
  keyId: string;
  companyName: string;
  description: string;
  prefillName: string;
  prefillEmail: string;
  prefillContact: string;
}

@Injectable({
  providedIn: 'root'
})
export class FixnearService {
  categories: ServiceCategory[] = [];
  private categoriesLoaded = false;
  private categoriesRequest$?: Observable<ServiceCategory[]>;
  private categoriesLoadingSubject = new BehaviorSubject<boolean>(false);
  categoriesLoading$ = this.categoriesLoadingSubject.asObservable();

  providers: Provider[] = [];
  private providersLoaded = false;
  private providersRequest$?: Observable<Provider[]>;
  private providersLoadingSubject = new BehaviorSubject<boolean>(false);
  providersLoading$ = this.providersLoadingSubject.asObservable();

  private bookingsSubject = new BehaviorSubject<Booking[]>([]);
  bookings$ = this.bookingsSubject.asObservable();
  private bookingsLoadingSubject = new BehaviorSubject<boolean>(false);
  bookingsLoading$ = this.bookingsLoadingSubject.asObservable();
  private bookingsLoaded = false;

  private favoritesSubject = new BehaviorSubject<number[]>(readFavorites());
  favorites$ = this.favoritesSubject.asObservable();

  constructor(private http: HttpClient, private auth: AuthService) {
    this.auth.currentUser$.subscribe(user => {
      if (user) this.pullFavoritesFromServer();
    });
  }

  loadCategories(force = false): Observable<ServiceCategory[]> {
    if (this.categoriesLoaded && !force) {
      return of(this.categories);
    }
    if (this.categoriesRequest$ && !force) {
      return this.categoriesRequest$;
    }

    this.categoriesLoadingSubject.next(true);
    this.categoriesRequest$ = this.http
      .get<any[]>(`${environment.apiUrl}/Categories`)
      .pipe(
        map(items =>
          items.map(c => ({
            id: c.categoryId,
            name: c.name,
            icon: CATEGORY_ICONS[c.name] || 'dY"',
            description: c.description || ''
          }))
        ),
        tap(cats => {
          this.categories = cats;
          this.categoriesLoaded = true;
        }),
        catchError(() => of(this.categories || [])),
        finalize(() => {
          this.categoriesLoadingSubject.next(false);
          this.categoriesRequest$ = undefined;
        }),
        shareReplay(1)
      );
    return this.categoriesRequest$;
  }

  loadProviders(force = false): Observable<Provider[]> {
    if (this.providersLoaded && !force) {
      return of(this.providers);
    }
    if (this.providersRequest$ && !force) {
      return this.providersRequest$;
    }

    this.providersLoadingSubject.next(true);
    this.providersRequest$ = this.http
      .get<ProviderDto[]>(`${environment.apiUrl}/Providers`)
      .pipe(
        map(items => items.map(mapProvider)),
        tap(list => {
          this.providers = list;
          this.providersLoaded = true;
        }),
        catchError(() => of(this.providers || [])),
        finalize(() => {
          this.providersLoadingSubject.next(false);
          this.providersRequest$ = undefined;
        }),
        shareReplay(1)
      );
    return this.providersRequest$;
  }

  getProviders(): Provider[] {
    return this.providers;
  }

  getProviderById(id: number): Observable<Provider | undefined> {
    return this.http
      .get<ProviderDto>(`${environment.apiUrl}/Providers/${id}`)
      .pipe(
        map(mapProvider),
        catchError(() => of(undefined))
      );
  }

  getReviewsByProvider(providerId: number): Observable<Review[]> {
    return this.http
      .get<ReviewDto[]>(`${environment.apiUrl}/Providers/${providerId}/reviews`)
      .pipe(
        map(items =>
          items.map(r => ({
            id: r.id,
            providerId: r.providerId,
            author: r.author,
            rating: r.rating,
            comment: r.comment,
            date: r.date
          }))
        ),
        catchError(() => of([] as Review[]))
      );
  }

  searchProviders(
    category: string,
    area: string,
    lat?: number | null,
    lng?: number | null
  ): Provider[] {
    const target = category.trim().toLowerCase();
    const areaTerm = (area || '').trim().toLowerCase();

    const matchesCategory = (provider: Provider) =>
      !target ||
      providerCategories(provider).some(c => c.toLowerCase() === target);

    const base = this.providers.filter(matchesCategory);
    if (!areaTerm && lat == null && lng == null) {
      return base;
    }

    const ranked = base.map(provider => {
      const providerArea = (provider.area || '').toLowerCase();
      const exact = areaTerm ? providerArea.includes(areaTerm) || areaTerm.includes(providerArea) : false;
      const partial = areaTerm
        ? areaTerm.split(/[\s,]+/).filter(Boolean).some(part => providerArea.includes(part))
        : false;
      const coords = this.getAreaCoordinates(provider.area);
      const distance = lat != null && lng != null && coords
        ? this.distanceKm(lat, lng, coords.lat, coords.lng)
        : Number.POSITIVE_INFINITY;

      let score = 3; // other/nearby
      if (exact) score = 0;
      else if (partial) score = 1;
      else if (isFinite(distance) && distance <= 25) score = 1;
      else if (isFinite(distance)) score = 2;

      return { provider, score, distance, exact, partial };
    });

    // When searching by location, show current-location matches and also nearest/other services.
    ranked.sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      if (a.distance !== b.distance) return a.distance - b.distance;
      return b.provider.rating - a.provider.rating;
    });

    return ranked.map(r => r.provider);
  }

  getLocationMatchType(
    provider: Provider,
    area: string,
    lat?: number | null,
    lng?: number | null
  ): 'current' | 'nearby' | 'other' {
    const areaTerm = (area || '').trim().toLowerCase();
    if (!areaTerm && lat == null && lng == null) return 'other';
    const providerArea = (provider.area || '').toLowerCase();
    const exact = areaTerm ? providerArea.includes(areaTerm) || areaTerm.includes(providerArea) : false;
    const partial = areaTerm
      ? areaTerm.split(/[\s,]+/).filter(Boolean).some(part => part.length > 2 && providerArea.includes(part))
      : false;
    if (exact || partial) return 'current';
    const coords = this.getAreaCoordinates(provider.area);
    const distance = lat != null && lng != null && coords
      ? this.distanceKm(lat, lng, coords.lat, coords.lng)
      : Number.POSITIVE_INFINITY;
    if (isFinite(distance) && distance <= 50) return 'nearby';
    return 'other';
  }

  private getAreaCoordinates(area: string): { lat: number; lng: number } | null {
    const key = (area || '').toLowerCase();
    const map: Array<{ keys: string[]; lat: number; lng: number }> = [
      { keys: ['tirur'], lat: 10.9167, lng: 75.9247 },
      { keys: ['kottakkal'], lat: 11.0012, lng: 76.0015 },
      { keys: ['malappuram'], lat: 11.0510, lng: 76.0711 },
      { keys: ['tirurangadi', 'tirurangady'], lat: 11.0420, lng: 75.9298 },
      { keys: ['puthanathaani', 'puthanathani'], lat: 10.9850, lng: 75.9810 },
      { keys: ['kondotty'], lat: 11.1456, lng: 75.9630 },
      { keys: ['kozhikode', 'calicut'], lat: 11.2588, lng: 75.7804 },
      { keys: ['manjeri'], lat: 11.1203, lng: 76.1199 },
      { keys: ['perinthalmanna'], lat: 10.9770, lng: 76.2254 }
    ];
    for (const entry of map) {
      if (entry.keys.some(k => key.includes(k))) return { lat: entry.lat, lng: entry.lng };
    }
    return null;
  }

  private distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  loadBookings(force = false): Observable<Booking[]> {
    if (this.bookingsLoaded && !force) {
      return of(this.bookingsSubject.value);
    }
    this.bookingsLoadingSubject.next(true);
    const request$ = this.http
      .get<BookingDto[]>(`${environment.apiUrl}/Bookings`)
      .pipe(
        map(items => items.map(mapBooking)),
        tap(list => {
          this.bookingsSubject.next(list);
          this.bookingsLoaded = true;
        }),
        catchError(() => of(this.bookingsSubject.value)),
        finalize(() => this.bookingsLoadingSubject.next(false)),
        shareReplay(1)
      );
    request$.subscribe();
    return request$;
  }

  addBooking(data: {
    providerId: number;
    providerServiceId?: number;
    date: string;
    customerPhone: string;
    address: string;
    latitude?: number | null;
    longitude?: number | null;
    problem: string;
  }): Observable<Booking> {
    return this.http
      .post<BookingDto>(`${environment.apiUrl}/Bookings`, data)
      .pipe(
        map(mapBooking),
        tap(() => this.loadBookings(true))
      );
  }

  cancelBooking(id: number): Observable<Booking> {
    return this.http
      .put<BookingDto>(`${environment.apiUrl}/Bookings/${id}/cancel`, {})
      .pipe(
        map(mapBooking),
        tap(() => this.loadBookings(true))
      );
  }

  submitReview(bookingId: number, rating: number, comment: string): Observable<Review> {
    return this.http
      .post<ReviewDto>(`${environment.apiUrl}/Bookings/${bookingId}/review`, {
        rating,
        comment
      })
      .pipe(
        map(r => ({
          id: r.id,
          providerId: r.providerId,
          author: r.author,
          rating: r.rating,
          comment: r.comment,
          date: r.date
        })),
        tap(() => {
          this.loadBookings(true);
          // Ratings are derived from reviews, so refresh the public cards too.
          this.loadProviders(true).subscribe();
        })
      );
  }

  createRazorpayOrder(bookingId: number): Observable<RazorpayOrderDto> {
    return this.http.post<RazorpayOrderDto>(`${environment.apiUrl}/Payments/razorpay/order`, { bookingId });
  }

  verifyRazorpayPayment(payload: { bookingId: number; razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string; }): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/Payments/razorpay/verify`, payload).pipe(
      tap(() => this.loadBookings(true))
    );
  }

  isPlaceholderRazorpayKey(key: string | null | undefined): boolean {
    const v = (key || '').trim().toLowerCase();
    return !v || v.includes('replace_me');
  }

  loadRazorpayScript(): Promise<boolean> {
    return new Promise(resolve => {
      if ((window as any).Razorpay) { resolve(true); return; }
      const existing = document.querySelector('script[data-razorpay-checkout="true"]') as HTMLScriptElement | null;
      if (existing) {
        existing.addEventListener('load', () => resolve(!!(window as any).Razorpay), { once: true });
        existing.addEventListener('error', () => resolve(false), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.dataset['razorpayCheckout'] = 'true';
      script.onload = () => resolve(!!(window as any).Razorpay);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  isFavorite(id: number): boolean {
    return this.favoritesSubject.value.includes(id);
  }

  toggleFavorite(id: number): boolean {
    const current = this.favoritesSubject.value;
    const adding = !current.includes(id);
    const next = adding ? [...current, id] : current.filter(x => x !== id);

    this.persistFavorites(next);

    if (this.auth.isLoggedIn) {
      const request = adding
        ? this.http.post(`${environment.apiUrl}/Favorites/${id}`, {})
        : this.http.delete(`${environment.apiUrl}/Favorites/${id}`);
      request.pipe(catchError(() => of(null))).subscribe();
    }

    return next.includes(id);
  }

  private persistFavorites(ids: number[]): void {
    try {
      localStorage.setItem('fixnear_favorites', JSON.stringify(ids));
    } catch {}
    this.favoritesSubject.next(ids);
  }

  private pullFavoritesFromServer(): void {
    this.http
      .get<number[]>(`${environment.apiUrl}/Favorites`)
      .pipe(catchError(() => of(null)))
      .subscribe(serverIds => {
        if (!serverIds) return;
        const local = this.favoritesSubject.value;
        const merged = [...new Set([...serverIds, ...local])];
        const unsynced = local.filter(id => !serverIds.includes(id));
        this.persistFavorites(merged);
        unsynced.forEach(id =>
          this.http
            .post(`${environment.apiUrl}/Favorites/${id}`, {})
            .pipe(catchError(() => of(null)))
            .subscribe()
        );
      });
  }

  countProvidersByCategory(category: string): number {
    const target = category.trim().toLowerCase();
    return this.providers.filter(p =>
      providerCategories(p).some(c => c.toLowerCase() === target)
    ).length;
  }

  getPopularAreas(): string[] {
    const counts = new Map<string, number>();
    this.providers.forEach(p =>
      counts.set(p.area, (counts.get(p.area) || 0) + 1)
    );
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([area]) => area);
  }
}

function mapProvider(p: ProviderDto): Provider {
  const services = (p.services || []).map(s => ({
    id: s.id,
    categoryId: s.categoryId,
    category: s.category,
    serviceName: s.serviceName,
    description: s.description,
    imageUrl: s.imageUrl ?? null,
    basePrice: Number(s.basePrice)
  }));

  return {
    id: p.id,
    name: p.name,
    category: p.category,
    area: p.area,
    experience: p.experience,
    rating: p.rating,
    price: Number(p.price),
    image: p.image,
    description: p.description,
    available: p.available,
    verified: p.verified ?? false,
    services,
    categories: providerCategories({
      category: p.category,
      services
    } as Provider)
  };
}

/**
 * A provider can offer services in more than one category. The API only gives
 * us the first as `category`, so derive the full list from the service list.
 */
export function providerCategories(provider: Pick<Provider, 'category' | 'services' | 'categories'>): string[] {
  const seen = new Set<string>();
  const list: string[] = [];

  const add = (value?: string | null) => {
    const name = (value || '').trim();
    if (!name || seen.has(name.toLowerCase())) return;
    seen.add(name.toLowerCase());
    list.push(name);
  };

  add(provider.category);
  (provider.categories || []).forEach(add);
  (provider.services || []).forEach(s => add(s.category));

  return list;
}

function mapBooking(b: BookingDto): Booking {
  // The backend auto-completes past bookings, but also normalize here so the
  // UI never shows a stale "Pending" badge if an older API response is cached.
  const isOpen = b.status === 'Pending' || b.status === 'Accepted';
  const status: Booking['status'] =
    isOpen && b.date && b.date < localTodayIso() ? 'Completed' : (b.status as Booking['status']);

  return {
    id: b.id,
    providerId: b.providerId,
    providerName: b.providerName,
    service: b.service,
    category: b.category ?? null,
    serviceImageUrl: b.serviceImageUrl ?? null,
    date: b.date,
    address: b.address,
    latitude: b.latitude ?? null,
    longitude: b.longitude ?? null,
    status,
    hasReview: !!b.hasReview,
    amount: b.amount,
    paymentStatus: (b.paymentStatus as any) || 'Pending',
    razorpayOrderId: b.razorpayOrderId ?? null,
    razorpayPaymentId: b.razorpayPaymentId ?? null,
    paidAt: b.paidAt ?? null
  };
}

function localTodayIso(): string {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');
  const day = `${now.getDate()}`.padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function readFavorites(): number[] {
  try {
    const raw = localStorage.getItem('fixnear_favorites');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
