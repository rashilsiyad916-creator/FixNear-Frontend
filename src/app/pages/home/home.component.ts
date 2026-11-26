
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FixnearService } from '../../services/fixnear.service';
import { FancyOption } from '../../shared/fancy-select/fancy-select.component';
import { SearchEvent } from '../../shared/search-bar/search-bar.component';
import { serviceImageUrl, serviceImageFallbacks } from '../../shared/service-image';
import { Provider } from 'src/models/provider';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  category = '';
  area = '';
  searchLat: number | null = null;
  searchLng: number | null = null;
  popularAreas: string[] = [];
  categoryCounts: Record<string, number> = {};

  testimonials = [
    { name: 'Sarah Mathew', role: 'Customer · Tirur', rating: 5, quote: 'Booked an electrician at 9 PM, he came the next morning. FixNear made a stressful situation effortless.' },
    { name: 'Arun Pillai', role: 'Customer · Kottakkal', rating: 5, quote: 'Compared three plumbers, checked reviews, and booked in under two minutes. Leak fixed same day.' },
    { name: 'Nisha Rahman', role: 'Customer · Malappuram', rating: 4, quote: 'The upfront pricing was a lifesaver. No surprises, no haggling - just honest work.' }
  ];

  faqs = [
    { q: 'How do I book a professional?', a: 'Browse categories or search by area, open a provider profile, pick a date, describe your issue, and send a request. You\'ll get confirmation once they accept.', open: true },
    { q: 'Is FixNear free to use?', a: 'Yes. Browsing, searching, and booking requests are completely free. You only pay the provider for the service completed.' },
    { q: 'Are professionals verified?', a: 'Every provider goes through a background check and identity verification before joining the platform.' },
    { q: 'Can I cancel a booking?', a: 'Yes. Open My Bookings and cancel any Pending request before the provider confirms. Free rescheduling support is also available.' },
    { q: 'What areas do you cover?', a: 'We currently serve Tirur, Kottakkal, Malappuram, and surrounding areas - with more locations launching soon.' }
  ];

  constructor(
    public fixnearService: FixnearService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fixnearService.loadCategories().subscribe(() => this.updateCategoryCounts());
    // Refresh so category counts include services providers added recently.
    this.fixnearService.loadProviders(true).subscribe(() => {
      this.popularAreas = this.fixnearService.getPopularAreas().slice(0, 4);
      this.updateCategoryCounts();
    });
  }

  private updateCategoryCounts(): void {
    const counts: Record<string, number> = {};
    for (const cat of this.fixnearService.categories || []) {
      counts[cat.name] = this.fixnearService.countProvidersByCategory(cat.name);
    }
    this.categoryCounts = counts;
  }

  getCategoryCount(name: string): number {
    return this.categoryCounts[name] ?? this.fixnearService.countProvidersByCategory(name);
  }

  trackByIndex(index: number): number { return index; }
  trackByCategory(index: number, item: { id?: number; name: string }): string | number { return item?.id ?? item?.name ?? index; }
  trackByProvider(index: number, item: Provider): number { return item?.id ?? index; }
  trackByTestimonial(index: number, item: { name: string }): string { return item?.name ?? index; }
  trackByFaq(index: number, item: { q: string }): string { return item?.q ?? index; }

  searchByArea(area: string): void {
    this.area = area;
    this.category = '';
    this.search();
  }

  get serviceOptions(): FancyOption[] {
    return [
      { value: '', label: 'All services', icon: '✨' },
      ...this.fixnearService.categories.map(c => ({
        value: c.name,
        label: c.name,
        icon: c.icon || '🛠️'
      }))
    ];
  }

  search(): void {
    this.router.navigate(['/providers'], {
      queryParams: {
        category: this.category || null,
        area: this.area || null,
        lat: this.searchLat,
        lng: this.searchLng
      }
    });
  }

  onSearch(event: SearchEvent): void {
    this.category = event.service;
    this.area = event.location;
    this.searchLat = event.lat ?? null;
    this.searchLng = event.lng ?? null;
    this.search();
  }

  getCategoryColorClass(item: { name?: string; id?: number } | string, index: number): string {
    const name = (typeof item === 'string' ? item : (item?.name || '')).toLowerCase().trim();
    const palette: Record<string, string> = {
      'electrician': 'cat-electrician',
      'plumber': 'cat-plumber',
      'plumbing': 'cat-plumber',
      'carpenter': 'cat-carpenter',
      'carpentry': 'cat-carpenter',
      'painter': 'cat-painter',
      'painting': 'cat-painter',
      'cleaning': 'cat-cleaning',
      'cleaner': 'cat-cleaning',
      'ac repair': 'cat-ac',
      'ac service': 'cat-ac',
      'air conditioner': 'cat-ac',
      'appliance repair': 'cat-appliance',
      'appliance': 'cat-appliance',
      'mechanic': 'cat-mechanic',
      'pest control': 'cat-pest',
      'gardening': 'cat-gardening',
      'gardener': 'cat-gardening',
      'salon at home': 'cat-salon',
      'beauty': 'cat-salon',
      'pet grooming': 'cat-pet',
      'pet': 'cat-pet',
      'cctv': 'cat-cctv',
      'cctv installation': 'cat-cctv',
      'locksmith': 'cat-locksmith',
      'roofing': 'cat-roofing',
      'welding': 'cat-welding',
      'mason': 'cat-mason',
      'interior': 'cat-interior'
    };
    if (palette[name]) return palette[name];
    for (const key of Object.keys(palette)) {
      if (name.includes(key)) return palette[key];
    }
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
    const n = 12;
    return `cat-color-${Math.abs(hash || index) % n}`;
  }

  providerImage(provider: Provider): string {
    const service = (provider.services || []).find(s => s.category === provider.category && s.imageUrl?.trim())
      || (provider.services || []).find(s => !!s.imageUrl?.trim());
    return serviceImageUrl(service?.imageUrl, service?.category || provider.category, provider.id);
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
    const tried = (img.dataset['fallbackTried'] || '').split('|').filter(Boolean);
    const failed = img.getAttribute('src') || img.src || img.currentSrc;
    [failed, img.src, img.currentSrc].forEach(u => { if (u && !tried.includes(u)) tried.push(u); });
    const candidates = serviceImageFallbacks(provider.category, provider.id, tried);
    let next = '';
    for (const c of candidates) {
      try {
        const abs = new URL(c, document.baseURI).href;
        if (!tried.includes(c) && !tried.includes(abs) && abs !== img.src && abs !== img.currentSrc) { next = c; break; }
      } catch { if (!tried.includes(c) && c !== img.src) { next = c; break; } }
    }
    if (!next) {
      next = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><rect width="100%" height="100%" fill="#e8efe9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#355245" font-family="Arial" font-size="28">Service image</text></svg>');
    }
    img.dataset['fallbackTried'] = tried.join('|');
    if (img.src !== next) img.src = next;
  }
}
