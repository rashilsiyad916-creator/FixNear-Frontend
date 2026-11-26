
import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { Provider } from 'src/models/provider';
import { FixnearService, providerCategories } from '../../services/fixnear.service';
import { ToastService } from '../../services/toast.service';
import { FancyOption } from '../../shared/fancy-select/fancy-select.component';
import { SearchEvent } from '../../shared/search-bar/search-bar.component';
import { titleCase } from '../../shared/text-case';
import { serviceImageUrl, serviceImageFallbacks } from '../../shared/service-image';

@Component({
  selector: 'app-providers',
  templateUrl: './providers.component.html',
  styleUrls: ['./providers.component.css']
})
export class ProvidersComponent implements OnInit, OnDestroy, AfterViewInit {
  category = '';
  area = '';
  sort = '';
  availableOnly = false;
  favoritesOnly = false;
  providers: Provider[] = [];
  localProviders: Provider[] = [];
  nearbyProviders: Provider[] = [];
  otherProviders: Provider[] = [];
  loading = true;
  favCount = 0;
  private favSub?: Subscription;
  searchLat: number | null = null;
  searchLng: number | null = null;
  imageOverrides: Record<number, string> = {};

  quickCategories = [
    { name: 'Medicine Delivery', icon: '💊' },
    { name: 'Pet Medicine Delivery', icon: '🐾💊' },
    { name: 'Home Nursing', icon: '🩺' },
    { name: 'Pet Doctor', icon: '🩺🐾' },
    { name: 'Pet Boarding', icon: '🏠🐾' },
    { name: 'Pet Grooming', icon: '🐾' },
    { name: 'Electrician', icon: '⚡' },
    { name: 'Plumber', icon: '🔧' }
  ];

  constructor(
    private route: ActivatedRoute,
    public fixnearService: FixnearService,
    private toast: ToastService,
    private host: ElementRef<HTMLElement>
  ) {}

  ngOnInit(): void {
    this.fixnearService.loadCategories().subscribe();
    this.route.queryParams.subscribe(params => {
      this.category = params['category'] || '';
      this.area = params['area'] || '';
      const lat = params['lat'] ? Number(params['lat']) : null;
      const lng = params['lng'] ? Number(params['lng']) : null;
      this.searchLat = lat != null && !isNaN(lat) ? lat : null;
      this.searchLng = lng != null && !isNaN(lng) ? lng : null;
      if (!this.loading) this.search();
    });
    this.loading = true;
    this.fixnearService.loadProviders(true).subscribe({
      next: () => {
        this.loading = false;
        this.search();
      },
      error: () => {
        this.loading = false;
        this.search();
      }
    });
    this.favSub = this.fixnearService.favorites$.subscribe(favs => {
      this.favCount = favs.length;
      if (this.favoritesOnly) this.search();
    });
  }

  ngAfterViewInit(): void {
    this.scheduleBrokenImageScan();
  }

  ngOnDestroy(): void {
    this.favSub?.unsubscribe();
  }

  toggleCategory(name: string): void {
    this.category = this.category === name ? '' : name;
    this.search();
  }

  get categoryOptions(): FancyOption[] {
    return [
      { value: '', label: 'All categories', icon: '✨' },
      ...this.fixnearService.categories.map(c => ({
        value: c.name,
        label: c.name,
        icon: c.icon || '🛠️'
      }))
    ];
  }

  categoriesFor(provider: Provider): string[] {
    return providerCategories(provider);
  }

  extraCategories(provider: Provider, limit = 2): string[] {
    return this.categoriesFor(provider).slice(1, limit + 1);
  }

  /** Services that belong to the category currently being filtered. */
  matchedServices(provider: Provider): string[] {
    if (!this.category) return [];
    const target = this.category.toLowerCase();
    return (provider.services || [])
      .filter(s => s.category.toLowerCase() === target)
      .map(s => s.serviceName);
  }

  cardServices(provider: Provider, limit = 2): string[] {
    const names = this.category
      ? this.matchedServices(provider)
      : (provider.services || []).map(s => s.serviceName);
    return names.slice(0, limit).map(titleCase);
  }

  hiddenServiceCount(provider: Provider, limit = 2): number {
    const total = this.category
      ? this.matchedServices(provider).length
      : (provider.services || []).length;
    return Math.max(0, total - limit);
  }

  formatService(name: string): string {
    return titleCase(name);
  }

  providerImage(provider: Provider): string {
    if (this.imageOverrides[provider.id]) return this.imageOverrides[provider.id];
    const preferredCategory = this.category || provider.category;
    const service = (provider.services || []).find(s => s.category === preferredCategory && s.imageUrl?.trim())
      || (provider.services || []).find(s => s.category === provider.category && s.imageUrl?.trim())
      || (provider.services || []).find(s => !!s.imageUrl?.trim());
    return serviceImageUrl(service?.imageUrl, service?.category || preferredCategory, provider.id);
  }

  onProviderImageError(provider: Provider, event: Event): void {
    this.swapProviderImageFallback(provider, event.target as HTMLImageElement);
  }

  onProviderImageLoad(provider: Provider, event: Event): void {
    const img = event.target as HTMLImageElement;
    if (!img) return;
    if (img.complete && img.naturalWidth === 0) {
      this.swapProviderImageFallback(provider, img);
    }
  }

  private swapProviderImageFallback(provider: Provider, img: HTMLImageElement | null): void {
    if (!img) return;
    const current = this.imageOverrides[provider.id] || img.getAttribute('src') || img.src || img.currentSrc || '';
    const tried = (img.dataset['fallbackTried'] || '').split('|').filter(Boolean);
    [current, img.getAttribute('src') || '', img.src, img.currentSrc].forEach(u => { if (u && !tried.includes(u)) tried.push(u); });
    const fallbackCategory = this.category || provider.category;
    const candidates = serviceImageFallbacks(fallbackCategory, provider.id, tried);
    let next = '';
    for (const c of candidates) {
      try {
        const abs = new URL(c, document.baseURI).href;
        let curAbs = '';
        try { curAbs = new URL(current || img.src, document.baseURI).href; } catch {}
        if (!tried.includes(c) && !tried.includes(abs) && abs !== curAbs) { next = c; break; }
      } catch { if (!tried.includes(c) && c !== current && c !== img.src) { next = c; break; } }
    }
    if (!next) {
      next = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eef5f0"/><stop offset="100%" stop-color="#f7f1e3"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#355245" font-family="Arial, sans-serif" font-size="28" font-weight="700">Service image</text></svg>');
    }
    img.dataset['fallbackTried'] = tried.join('|');
    if (next && this.imageOverrides[provider.id] !== next) {
      this.imageOverrides = { ...this.imageOverrides, [provider.id]: next };
    }
    if (img.src !== next) img.src = next;
  }

  private scheduleBrokenImageScan(): void {
    [0, 500, 1200, 2500, 4500, 7000, 10000].forEach(delay => setTimeout(() => this.fixBrokenRenderedImages(), delay));
  }

  private fixBrokenRenderedImages(): void {
    const root = this.host?.nativeElement;
    if (!root) return;
    const imgs = Array.from(root.querySelectorAll('.provider-card .card-image img')) as HTMLImageElement[];
    const placeholder = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eef5f0"/><stop offset="100%" stop-color="#f7f1e3"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#355245" font-family="Arial, sans-serif" font-size="28" font-weight="700">Service image</text></svg>');
    imgs.forEach(img => {
      const broken = img.complete && img.naturalWidth === 0;
      if (!broken) {
        if (!img.dataset['fallbackWatch']) {
          img.dataset['fallbackWatch'] = '1';
          img.addEventListener('error', () => this.fixBrokenRenderedImages(), { once: true });
        }
        return;
      }
      const card = img.closest('.provider-card');
      const link = card?.querySelector('a[href*="/providers/"]') as HTMLAnchorElement | null;
      const href = link?.getAttribute('href') || link?.getAttribute('ng-reflect-router-link') || '';
      const idMatch = String(href).match(/\/providers\/(\d+)/);
      const id = idMatch ? Number(idMatch[1]) : NaN;
      const provider = (!isNaN(id) && (this.providers.find(p => p.id === id) || this.localProviders.find(p => p.id === id) || this.nearbyProviders.find(p => p.id === id)))
        || this.providers.find(p => img.alt?.includes(p.name));

      if (provider) {
        this.swapProviderImageFallback(provider, img);
        setTimeout(() => {
          if (!(img.complete && img.naturalWidth === 0)) return;
          const safeLocal = 'assets/services/fixnear-services-business.jpg';
          this.imageOverrides = { ...this.imageOverrides, [provider.id]: safeLocal };
          img.src = safeLocal;
          setTimeout(() => {
            if (img.complete && img.naturalWidth === 0) {
              this.imageOverrides = { ...this.imageOverrides, [provider.id]: placeholder };
              img.src = placeholder;
            }
          }, 500);
        }, 250);
      } else {
        this.swapGenericImageFallback(img);
        setTimeout(() => {
          if (!(img.complete && img.naturalWidth === 0)) return;
          img.src = 'assets/services/fixnear-services-business.jpg';
          setTimeout(() => { if (img.complete && img.naturalWidth === 0) img.src = placeholder; }, 500);
        }, 250);
      }
    });
  }

  private swapGenericImageFallback(img: HTMLImageElement, forceData = false): void {
    const tried = (img.dataset['fallbackTried'] || '').split('|').filter(Boolean);
    [img.getAttribute('src') || '', img.src, img.currentSrc].forEach(u => { if (u && !tried.includes(u)) tried.push(u); });
    const candidates = forceData ? [] : [
      'assets/services/electrician-wiring-pro-v2.jpg',
      'assets/services/plumber-leak-pro.jpg',
      'assets/services/cleaning-pro.jpg',
      'assets/services/carpenter-pro.jpg',
      'assets/services/fixnear-services-business.jpg'
    ];
    let next = '';
    for (const c of candidates) {
      try {
        const abs = new URL(c, document.baseURI).href;
        if (abs !== img.src && abs !== img.currentSrc && !tried.includes(c) && !tried.includes(abs)) { next = c; break; }
      } catch { if (c !== img.src && !tried.includes(c)) { next = c; break; } }
    }
    if (!next) next = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eef5f0"/><stop offset="100%" stop-color="#f7f1e3"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#355245" font-family="Arial, sans-serif" font-size="28" font-weight="700">Service image</text></svg>');
    img.dataset['fallbackTried'] = tried.join('|');
    if (img.src !== next) img.src = next;
  }

  get sortOptions(): FancyOption[] {
    return [
      { value: '', label: 'Recommended', icon: '✨' },
      { value: 'rating', label: 'Top rated', icon: '*' },
      { value: 'price-asc', label: 'Price: low to high', icon: '💸' },
      { value: 'price-desc', label: 'Price: high to low', icon: '💰' },
      { value: 'experience', label: 'Most experienced', icon: '🏆' }
    ];
  }

  onCategoryChange(value: string): void {
    this.category = value;
    this.search();
  }

  onSortChange(value: string): void {
    this.sort = value;
    this.search();
  }

  onSearchBar(event: SearchEvent): void {
    this.category = event.service;
    this.area = event.location;
    this.searchLat = event.lat ?? null;
    this.searchLng = event.lng ?? null;
    this.search();
  }

  get hasLocationSearch(): boolean {
    return !!this.area.trim() || this.searchLat != null || this.searchLng != null;
  }

  search(): void {
    let results = this.fixnearService.searchProviders(
      this.category,
      this.area,
      this.searchLat,
      this.searchLng
    );

    if (this.availableOnly) results = results.filter(p => p.available);
    if (this.favoritesOnly) results = results.filter(p => this.fixnearService.isFavorite(p.id));

    if (this.hasLocationSearch) {
      this.localProviders = [];
      this.nearbyProviders = [];
      this.otherProviders = [];
      results.forEach(p => {
        const type = this.fixnearService.getLocationMatchType(p, this.area, this.searchLat, this.searchLng);
        if (type === 'current') this.localProviders.push(p);
        else if (type === 'nearby') this.nearbyProviders.push(p);
        // type 'other' excluded: only show nearest/current-location services
      });
      // Apply explicit sort only when user chose one; default keeps relevance/nearest order.
      if (this.sort) {
        this.localProviders = this.sortProviders(this.localProviders);
        this.nearbyProviders = this.sortProviders(this.nearbyProviders);
      }
      this.providers = [...this.localProviders, ...this.nearbyProviders];
    } else {
      this.localProviders = [];
      this.nearbyProviders = [];
      this.otherProviders = [];
      this.providers = this.sortProviders(results);
    }
    this.scheduleBrokenImageScan();
  }

  sortProviders(list: Provider[]): Provider[] {
    switch (this.sort) {
      case 'rating':
        return [...list].sort((a, b) => b.rating - a.rating);
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...list].sort((a, b) => b.price - a.price);
      case 'experience':
        return [...list].sort((a, b) => b.experience - a.experience);
      default:
        return list;
    }
  }

  isFavorite(id: number): boolean {
    return this.fixnearService.isFavorite(id);
  }

  toggleFavorite(provider: Provider, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const added = this.fixnearService.toggleFavorite(provider.id);
    this.toast.info(
      added
        ? `♥ ${provider.name} saved to favorites`
        : `Removed ${provider.name} from favorites`
    );
  }

  clearFilters(): void {
    this.category = '';
    this.area = '';
    this.sort = '';
    this.availableOnly = false;
    this.favoritesOnly = false;
    this.searchLat = null;
    this.searchLng = null;
    this.search();
  }

  get hasActiveFilters(): boolean {
    return !!(this.category || this.area || this.availableOnly ||
              this.favoritesOnly || this.sort);
  }

  get hasOtherFilters(): boolean {
    return !!(this.category || this.area || this.availableOnly || this.sort);
  }

  trackByProvider(index: number, item: Provider): number { return item?.id ?? index; }
  trackByIndex(index: number): number { return index; }
  trackByName(index: number, item: { name: string }): string { return item?.name ?? index; }
  trackByString(index: number, item: string): string { return item || index.toString(); }
}
