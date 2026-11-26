import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, Input, NgZone, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FancyOption } from '../fancy-select/fancy-select.component';
import { hasGoogleMapsApiKey, loadGoogleMaps } from '../google-maps-loader';
import { KERALA_LOCATIONS, KeralaLocation } from '../kerala-locations';

export interface SearchEvent {
  service: string;
  location: string;
  lat?: number | null;
  lng?: number | null;
  useCurrentLocation?: boolean;
}

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.css']
})
export class SearchBarComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() serviceOptions: FancyOption[] = [];
  @Input() placeholder = 'Search area, town or city in Kerala';
  @Input() compact = false;
  @Input() initialService = '';
  @Input() initialLocation = '';
  @Input() initialLat: number | null = null;
  @Input() initialLng: number | null = null;

  @Output() searchTriggered = new EventEmitter<SearchEvent>();

  @ViewChild('locationInput') locationInput?: ElementRef<HTMLInputElement>;
  @ViewChild('mapContainer') mapContainer?: ElementRef<HTMLDivElement>;

  service = '';
  location = '';
  loading = false;
  locating = false;
  focused = false;
  currentLat: number | null = null;
  currentLng: number | null = null;
  usingCurrentLocation = false;

  showMap = false;
  mapStatus: 'idle' | 'loading' | 'ready' | 'unavailable' = 'idle';
  googleMapsKeyConfigured = hasGoogleMapsApiKey();

  // Kerala default suggestions
  allKeralaLocations: KeralaLocation[] = KERALA_LOCATIONS;
  locationSuggestions: KeralaLocation[] = [];
  showSuggestions = false;
  highlightIndex = -1;

  private googleMaps: any = null;
  private map: any = null;
  private marker: any = null;
  private autocomplete: any = null;
  private listeners: any[] = [];
  private viewReady = false;

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    this.viewReady = true;
    if (this.showMap) {
      void this.ensureMap();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialService']) {
      this.service = this.initialService || '';
    }
    if (changes['initialLocation'] || changes['initialLat'] || changes['initialLng']) {
      this.location = (this.initialLocation || '').trim();
      this.currentLat = this.initialLat;
      this.currentLng = this.initialLng;
      this.usingCurrentLocation = this.initialLat != null && this.initialLng != null;

      if (this.currentLat != null && this.currentLng != null && !this.location) {
        this.resolveLocationName(this.currentLat, this.currentLng, false, false);
      } else if (this.map && this.currentLat != null && this.currentLng != null) {
        this.setMapPosition(this.currentLat, this.currentLng, false);
      }
    }
  }

  ngOnDestroy(): void {
    this.listeners.forEach(l => l?.remove?.());
    this.listeners = [];
  }

  get hasCurrentLocation(): boolean {
    return this.usingCurrentLocation && this.currentLat != null && this.currentLng != null;
  }

  toggleMap(): void {
    this.showMap = !this.showMap;
    if (this.showMap) {
      void this.ensureMap();
    }
  }

  onSearch(): void {
    this.showSuggestions = false;
    this.highlightIndex = -1;
    this.loading = true;
    this.searchTriggered.emit({
      service: this.service,
      location: this.location.trim(),
      lat: this.currentLat,
      lng: this.currentLng,
      useCurrentLocation: this.hasCurrentLocation
    });
    setTimeout(() => (this.loading = false), 1200);
  }

  onClear(): void {
    this.location = '';
    this.currentLat = null;
    this.currentLng = null;
    this.usingCurrentLocation = false;
    this.locationSuggestions = [];
    this.showSuggestions = false;
    this.highlightIndex = -1;
    if (this.marker) this.marker.setMap(null);
    this.marker = null;
  }

  onLocationInput(): void {
    this.currentLat = null;
    this.currentLng = null;
    this.usingCurrentLocation = false;
    this.updateLocationSuggestions();
  }

  onLocationFocus(): void {
    this.focused = true;
    this.updateLocationSuggestions();
  }

  onLocationBlur(): void {
    this.focused = false;
    // delay to allow click selection
    setTimeout(() => { this.showSuggestions = false; this.highlightIndex = -1; }, 180);
  }

  private updateLocationSuggestions(): void {
    const q = (this.location || '').trim().toLowerCase();
    if (q.length < 2) {
      this.locationSuggestions = [];
      this.showSuggestions = false;
      this.highlightIndex = -1;
      return;
    }
    const qNorm = this.normalizeText(q);
    const scored = this.allKeralaLocations
      .map(loc => ({ loc, score: this.matchScore(qNorm, q, loc) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score || a.loc.name.localeCompare(b.loc.name))
      .slice(0, 10)
      .map(x => x.loc);
    this.locationSuggestions = scored;
    this.showSuggestions = scored.length > 0;
    this.highlightIndex = scored.length ? 0 : -1;
  }

  private normalizeText(s: string): string {
    return (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  private matchScore(qNorm: string, qRaw: string, loc: KeralaLocation): number {
    const candidates = [loc.name, loc.district, ...(loc.aliases || [])];
    let best = 0;
    for (const c of candidates) {
      const cRaw = c.toLowerCase();
      const cNorm = this.normalizeText(cRaw);
      if (!cNorm) continue;
      if (cNorm.startsWith(qNorm)) best = Math.max(best, 100 - (cNorm.length - qNorm.length));
      else if (cRaw.startsWith(qRaw)) best = Math.max(best, 95);
      else if (cNorm.includes(qNorm)) best = Math.max(best, 80 - Math.min(20, cNorm.indexOf(qNorm)));
      else if (cRaw.includes(qRaw)) best = Math.max(best, 75);
      else {
        // simple subsequence/typo-tolerant: count in-order chars and prefix similarity
        const sub = this.subsequenceScore(qNorm, cNorm);
        if (sub >= Math.max(2, qNorm.length - 1)) best = Math.max(best, 50 + sub);
        const ed = this.prefixEditDistance(qNorm, cNorm.slice(0, Math.max(qNorm.length, 3)));
        if (ed <= 1 && qNorm.length >= 3) best = Math.max(best, 60);
        else if (ed <= 2 && qNorm.length >= 4) best = Math.max(best, 45);
      }
    }
    return best;
  }

  private subsequenceScore(q: string, target: string): number {
    let i = 0, score = 0;
    for (let j = 0; j < target.length && i < q.length; j++) {
      if (target[j] === q[i]) { i++; score++; }
    }
    return i === q.length ? score : Math.max(0, score - 1);
  }

  private prefixEditDistance(a: string, b: string): number {
    const m = a.length, n = b.length;
    if (m === 0) return n; if (n === 0) return m;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[m][n];
  }

  selectSuggestion(loc: KeralaLocation): void {
    const label = `${loc.name}, ${loc.district}, Kerala`;
    this.location = label;
    this.showSuggestions = false;
    this.highlightIndex = -1;
    if (loc.lat != null && loc.lng != null) {
      this.currentLat = loc.lat;
      this.currentLng = loc.lng;
      this.usingCurrentLocation = false;
      if (this.showMap) {
        void this.ensureMap().then(() => this.setMapPosition(loc.lat!, loc.lng!, true));
      } else if (this.map) {
        this.setMapPosition(loc.lat, loc.lng, true);
      }
    } else {
      this.currentLat = null;
      this.currentLng = null;
      this.usingCurrentLocation = false;
    }
  }

  onLocationKeydown(event: KeyboardEvent): void {
    if (!this.showSuggestions || !this.locationSuggestions.length) {
      if (event.key === 'Enter') this.onSearch();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.highlightIndex = (this.highlightIndex + 1) % this.locationSuggestions.length;
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.highlightIndex = (this.highlightIndex - 1 + this.locationSuggestions.length) % this.locationSuggestions.length;
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const sel = this.locationSuggestions[this.highlightIndex >= 0 ? this.highlightIndex : 0];
      if (sel) this.selectSuggestion(sel);
      else this.onSearch();
    } else if (event.key === 'Escape') {
      this.showSuggestions = false;
      this.highlightIndex = -1;
    }
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    // handled by blur timeout; keep safe
  }

  useMyLocation(): void {
    if (!navigator.geolocation) {
      alert('Location is not supported in this browser. Please type your area.');
      return;
    }

    this.locating = true;
    navigator.geolocation.getCurrentPosition(
      pos => {
        this.currentLat = pos.coords.latitude;
        this.currentLng = pos.coords.longitude;
        this.usingCurrentLocation = true;
        this.resolveLocationName(this.currentLat, this.currentLng, true, true);
        if (this.map) this.setMapPosition(this.currentLat, this.currentLng, true);
      },
      () => {
        this.locating = false;
        alert('Could not detect your location. Please type your area or city.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  private async ensureMap(): Promise<void> {
    if (!this.viewReady) return;
    if (!this.googleMapsKeyConfigured) {
      this.mapStatus = 'unavailable';
      return;
    }
    if (this.map) {
      if (this.currentLat != null && this.currentLng != null) {
        this.setMapPosition(this.currentLat, this.currentLng, false);
      }
      return;
    }

    this.mapStatus = 'loading';
    const maps = await loadGoogleMaps();
    if (!maps) {
      this.mapStatus = 'unavailable';
      return;
    }
    this.googleMaps = maps;

    // Allow panel to render
    setTimeout(() => this.initMap(), 0);
  }

  private initMap(): void {
    if (!this.googleMaps || !this.mapContainer?.nativeElement || this.map) return;
    const center = (this.currentLat != null && this.currentLng != null)
      ? { lat: this.currentLat, lng: this.currentLng }
      : { lat: 10.9167, lng: 75.9247 }; // Tirur/Kerala default

    this.map = new this.googleMaps.Map(this.mapContainer.nativeElement, {
      center,
      zoom: (this.currentLat != null && this.currentLng != null) ? 15 : 11,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false
    });
    this.mapStatus = 'ready';

    if (this.locationInput?.nativeElement && this.googleMaps.places?.Autocomplete) {
      try {
        this.autocomplete = new this.googleMaps.places.Autocomplete(this.locationInput.nativeElement, {
          fields: ['formatted_address', 'geometry', 'name', 'address_components']
        });
        const acListener = this.autocomplete.addListener('place_changed', () => {
          const place = this.autocomplete.getPlace();
          const lat = place?.geometry?.location?.lat?.();
          const lng = place?.geometry?.location?.lng?.();
          const formatted = place?.formatted_address || place?.name || this.location;
          this.ngZone.run(() => {
            if (typeof lat === 'number' && typeof lng === 'number') {
              this.currentLat = lat;
              this.currentLng = lng;
              this.usingCurrentLocation = false;
              this.location = String(formatted || '').trim();
              this.setMapPosition(lat, lng, true);
              this.onSearch();
            } else if (formatted) {
              this.location = String(formatted).trim();
            }
          });
        });
        this.listeners.push(acListener);
      } catch { /* ignore autocomplete init issues */ }
    }

    const clickListener = this.map.addListener('click', (e: any) => {
      const lat = e?.latLng?.lat?.();
      const lng = e?.latLng?.lng?.();
      if (typeof lat !== 'number' || typeof lng !== 'number') return;
      this.ngZone.run(() => {
        this.currentLat = lat;
        this.currentLng = lng;
        this.usingCurrentLocation = false;
        this.setMapPosition(lat, lng, false);
        this.resolveLocationName(lat, lng, false, false);
      });
    });
    this.listeners.push(clickListener);

    if (this.currentLat != null && this.currentLng != null) {
      this.placeOrMoveMarker(this.currentLat, this.currentLng);
    }
  }

  private setMapPosition(lat: number, lng: number, pan: boolean): void {
    if (!this.map || !this.googleMaps) return;
    this.placeOrMoveMarker(lat, lng);
    if (pan) {
      this.map.panTo({ lat, lng });
      this.map.setZoom(15);
    }
  }

  private placeOrMoveMarker(lat: number, lng: number): void {
    if (!this.map || !this.googleMaps) return;
    const pos = { lat, lng };
    if (!this.marker) {
      this.marker = new this.googleMaps.Marker({
        map: this.map,
        position: pos,
        draggable: true,
        title: 'Selected location'
      });
      const dragListener = this.marker.addListener('dragend', (e: any) => {
        const nlat = e?.latLng?.lat?.();
        const nlng = e?.latLng?.lng?.();
        if (typeof nlat !== 'number' || typeof nlng !== 'number') return;
        this.ngZone.run(() => {
          this.currentLat = nlat;
          this.currentLng = nlng;
          this.usingCurrentLocation = false;
          this.resolveLocationName(nlat, nlng, false, false);
        });
      });
      this.listeners.push(dragListener);
    } else {
      this.marker.setPosition(pos);
      if (!this.marker.getMap()) this.marker.setMap(this.map);
    }
  }

  private resolveLocationName(lat: number, lon: number, triggerSearch: boolean, fromCurrentLocation: boolean): void {
    this.locating = this.locating || triggerSearch || fromCurrentLocation;
    const useGoogle = !!(this.googleMaps?.Geocoder);
    if (useGoogle) {
      try {
        const geocoder = new this.googleMaps.Geocoder();
        geocoder.geocode({ location: { lat, lng: lon } }, (results: any[], status: string) => {
          this.ngZone.run(() => {
            const formatted = status === 'OK' && results?.[0]?.formatted_address
              ? results[0].formatted_address
              : '';
            if (formatted) {
              this.location = this.pickShortName(results?.[0], formatted);
            }
            if (!this.location) this.location = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
            this.locating = false;
            if (triggerSearch) this.onSearch();
          });
        });
        return;
      } catch { /* fall through to nominatim */ }
    }

    fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&addressdetails=1&lat=${lat}&lon=${lon}`)
      .then(res => (res.ok ? res.json() : Promise.reject(new Error('geocode failed'))))
      .then((data: any) => {
        const a = data?.address || {};
        const exact = a.neighbourhood || a.suburb || a.village || a.town || a.city || a.hamlet || a.county || a.state_district || '';
        const broader = a.city || a.town || a.county || a.state_district || '';
        const name = exact || broader || data?.name || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        this.location = String(name).trim();
        this.locating = false;
        if (triggerSearch) this.onSearch();
      })
      .catch(() => {
        if (!this.location) this.location = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        this.locating = false;
        if (triggerSearch) this.onSearch();
      });
  }

  private pickShortName(result: any, fallback: string): string {
    const comps = result?.address_components || [];
    const find = (...types: string[]) => comps.find((c: any) => types.some(t => c.types?.includes(t)))?.long_name;
    return find('sublocality', 'neighborhood', 'locality', 'administrative_area_level_3', 'administrative_area_level_2')
      || find('postal_town')
      || fallback;
  }
}
