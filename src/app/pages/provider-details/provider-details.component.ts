
import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { firstValueFrom } from 'rxjs';
import { Provider, Review } from 'src/models/provider';
import { AuthService } from '../../services/auth.service';
import { FixnearService, providerCategories } from '../../services/fixnear.service';
import { ToastService } from '../../services/toast.service';
import { serviceImageUrl } from '../../shared/service-image';
import { titleCase } from '../../shared/text-case';
import { mapsUrl } from '../../shared/maps';
import { hasGoogleMapsApiKey, loadGoogleMaps } from '../../shared/google-maps-loader';

@Component({
  selector: 'app-provider-details',
  templateUrl: './provider-details.component.html',
  styleUrls: ['./provider-details.component.css']
})
export class ProviderDetailsComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('addressInput') addressInput?: ElementRef<HTMLInputElement>;
  @ViewChild('googleMapContainer') googleMapContainer?: ElementRef<HTMLDivElement>;

  provider?: Provider;
  reviews: Review[] = [];
  loading = true;
  providerNotFound = false;
  selectedServiceId: number | null = null;
  date = '';
  customerPhone = '';
  address = '';
  problem = '';
  message = '';
  bookingSuccess = false;
  submitted = false;
  paymentProcessing = false;
  locationStatus: 'idle' | 'locating' | 'found' | 'error' = 'idle';
  bookingLat: number | null = null;
  bookingLng: number | null = null;
  readonly problemMax = 500;
  readonly googleMapsConfigured = hasGoogleMapsApiKey();
  googleMapsReady = false;
  private googleMaps: any = null;
  private map: any = null;
  private marker: any = null;
  private autocomplete: any = null;
  private autocompleteListener: any = null;
  private markerDragListener: any = null;
  private mapClickListener: any = null;

  today = new Date().toISOString().slice(0, 10);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public authService: AuthService,
    private fixnearService: FixnearService,
    private toast: ToastService,
    private sanitizer: DomSanitizer,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    // Carry the area the customer searched for into the booking form so the
    // saved location matches where they actually want the service.
    const searchedArea = this.route.snapshot.queryParamMap.get('area');
    if (searchedArea) this.address = searchedArea.trim();

    this.loading = true;
    this.providerNotFound = false;
    this.fixnearService.getProviderById(id).subscribe(provider => {
      this.provider = provider;
      this.loading = false;
      this.providerNotFound = !provider;
      this.selectedServiceId = provider?.services?.length
        ? provider.services[0].id
        : null;
      if (provider && this.googleMapsReady) {
        this.focusMapOnArea(this.address || provider?.area || '');
      }
    });
    this.fixnearService.getReviewsByProvider(id).subscribe(reviews => {
      this.reviews = reviews;
    });
  }

  async ngAfterViewInit(): Promise<void> {
    if (!this.googleMapsConfigured) return;
    const maps = await loadGoogleMaps();
    if (!maps) return;
    this.googleMaps = maps;
    this.googleMapsReady = true;
    this.initGoogleMapFeatures();
  }

  ngOnDestroy(): void {
    this.autocompleteListener?.remove?.();
    this.markerDragListener?.remove?.();
    this.mapClickListener?.remove?.();
  }

  avgReviewRating(): number {
    if (!this.reviews.length) return 0;
    return this.reviews.reduce((s, r) => s + r.rating, 0) / this.reviews.length;
  }

  get problemLength(): number {
    return this.problem.length;
  }

  get categories(): string[] {
    return this.provider ? providerCategories(this.provider) : [];
  }

  get extraCategories(): string[] {
    return this.categories.slice(1);
  }

  formatService(name: string): string {
    return titleCase(name);
  }

  get selectedService() {
    if (!this.provider?.services?.length) return null;
    return (
      this.provider.services.find(s => s.id === this.selectedServiceId) ||
      this.provider.services[0]
    );
  }

  get displayPrice(): number {
    return this.selectedService?.basePrice ?? this.provider?.price ?? 0;
  }

  get selectedServiceImage(): string {
    return serviceImageUrl(
      this.selectedService?.imageUrl,
      this.selectedService?.category ?? this.provider?.category
    );
  }

  get providerProfileImage(): string {
    return serviceImageUrl(this.provider?.image, this.provider?.category);
  }

  onProfileImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    const fallback = serviceImageUrl(null, this.provider?.category);
    if (img && img.src !== new URL(fallback, document.baseURI).href) {
      img.src = fallback;
    }
  }

  onServiceImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    const fallback = serviceImageUrl(null, this.selectedService?.category ?? this.provider?.category);
    if (img && img.src !== new URL(fallback, document.baseURI).href) {
      img.src = fallback;
    }
  }

  selectService(id: number): void {
    this.selectedServiceId = id;
  }

  invalid(field: 'date' | 'phone' | 'address' | 'problem'): boolean {
    if (!this.submitted) return false;
    if (field === 'date') return !this.date;
    if (field === 'phone') {
      const phone = this.customerPhone.trim();
      return !phone || phone.length < 7 || phone.length > 20;
    }
    if (field === 'address') return !this.address.trim();
    return !this.problem.trim();
  }

  isFavorite(): boolean {
    return this.provider ? this.fixnearService.isFavorite(this.provider.id) : false;
  }

  toggleFavorite(event: Event): void {
    event.preventDefault();
    if (!this.provider) return;
    const added = this.fixnearService.toggleFavorite(this.provider.id);
    this.toast.info(
      added
        ? `♥ ${this.provider.name} saved to favorites`
        : `Removed ${this.provider.name} from favorites`
    );
  }

  shareProvider(): void {
    if (!this.provider) return;
    const url = window.location.href;
    const data = {
      title: `${this.provider.name} · FixNear`,
      text: `Check out ${this.provider.name} - ${this.provider.category} in ${this.provider.area}`,
      url
    };

    if (navigator.share) {
      navigator.share(data).catch(err => {
        if (err && err.name === 'AbortError') return;
        this.copyLink(url);
      });
      return;
    }

    this.copyLink(url);
  }

  private copyLink(url: string): void {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(
        () => this.toast.success('Profile link copied to clipboard!'),
        () => this.toast.error('Could not copy the link.')
      );
    } else {
      this.toast.info(url);
    }
  }

  scrollToBooking(): void {
    document.getElementById('booking-form')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  mapUrl(value: string | null | undefined): string {
    return mapsUrl(value);
  }

  bookingMapUrl(): string {
    return mapsUrl(this.address, this.bookingLat, this.bookingLng);
  }

  get bookingMapEmbedUrl(): SafeResourceUrl | null {
    if (this.googleMapsConfigured) return null;
    const query =
      this.hasExactLocation
        ? `${this.bookingLat},${this.bookingLng}`
        : (this.address || '').trim();
    if (!query) return null;
    const url = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  get hasExactLocation(): boolean {
    return this.bookingLat !== null && this.bookingLng !== null;
  }

  useCurrentLocation(): void {
    if (!navigator.geolocation) {
      this.locationStatus = 'error';
      this.toast.error('Location is not supported here. Please type your address.');
      return;
    }

    this.locationStatus = 'locating';
    navigator.geolocation.getCurrentPosition(
      position => {
        // Keep the raw GPS fix even if the address lookup fails - this is what
        // lets both the customer and the provider open the exact spot on a map.
        this.bookingLat = position.coords.latitude;
        this.bookingLng = position.coords.longitude;
        this.updateInteractiveMap(this.bookingLat, this.bookingLng);
        this.reverseGeocode(position.coords.latitude, position.coords.longitude);
      },
      () => {
        this.locationStatus = 'error';
        this.toast.error('Could not detect your location. Please type your address.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  onAddressInput(): void {
    if (this.bookingLat !== null || this.bookingLng !== null) {
      this.bookingLat = null;
      this.bookingLng = null;
      if (this.locationStatus === 'found') this.locationStatus = 'idle';
    }
  }

  onAddressBlur(): void {
    if (!this.googleMapsReady || !this.address.trim()) return;
    this.focusMapOnArea(this.address);
  }

  private reverseGeocode(lat: number, lon: number): void {
    if (this.googleMapsReady && this.googleMaps?.Geocoder) {
      const geocoder = new this.googleMaps.Geocoder();
      geocoder.geocode({ location: { lat, lng: lon } }, (results: any[], status: string) => {
        this.ngZone.run(() => {
          const formatted = status === 'OK' && results?.[0]?.formatted_address
            ? results[0].formatted_address
            : `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
          this.address = formatted;
          this.locationStatus = 'found';
          this.toast.success('Exact location added to your booking.');
        });
      });
      return;
    }

    const coords = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;

    // Convert coordinates into a readable address; if the lookup is blocked,
    // still keep the exact coordinates so the professional can find the spot.
    fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&lat=${lat}&lon=${lon}`)
      .then(response => (response.ok ? response.json() : Promise.reject(new Error('geocode failed'))))
      .then((data: { display_name?: string }) => {
        this.address = (data?.display_name || this.address || coords).trim();
        this.locationStatus = 'found';
        this.toast.success('Exact location added to your booking.');
      })
      .catch(() => {
        if (!this.address.trim()) this.address = coords;
        this.locationStatus = 'found';
        this.toast.info('Exact GPS location saved - add a landmark or flat number.');
      });
  }

  private initGoogleMapFeatures(): void {
    if (!this.googleMaps || !this.googleMapContainer?.nativeElement) return;

    const defaultCenter = { lat: 10.8505, lng: 76.2711 }; // Kerala
    this.map = new this.googleMaps.Map(this.googleMapContainer.nativeElement, {
      center: defaultCenter,
      zoom: this.hasExactLocation ? 16 : 11,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
    });

    this.mapClickListener = this.map.addListener('click', (event: any) => {
      const lat = event?.latLng?.lat?.();
      const lng = event?.latLng?.lng?.();
      if (typeof lat !== 'number' || typeof lng !== 'number') return;
      this.ngZone.run(() => {
        this.bookingLat = lat;
        this.bookingLng = lng;
        this.locationStatus = 'found';
        this.placeOrMoveMarker(lat, lng);
        this.reverseGeocode(lat, lng);
      });
    });

    if (this.addressInput?.nativeElement && this.googleMaps.places?.Autocomplete) {
      this.autocomplete = new this.googleMaps.places.Autocomplete(this.addressInput.nativeElement, {
        fields: ['formatted_address', 'geometry', 'name'],
      });
      this.autocompleteListener = this.autocomplete.addListener('place_changed', () => {
        const place = this.autocomplete.getPlace();
        const lat = place?.geometry?.location?.lat?.();
        const lng = place?.geometry?.location?.lng?.();
        const formatted = place?.formatted_address || place?.name;
        this.ngZone.run(() => {
          if (formatted) this.address = formatted;
          if (typeof lat === 'number' && typeof lng === 'number') {
            this.bookingLat = lat;
            this.bookingLng = lng;
            this.locationStatus = 'found';
            this.updateInteractiveMap(lat, lng);
          } else if (formatted) {
            this.focusMapOnArea(formatted);
          }
        });
      });
    }

    if (this.hasExactLocation && this.bookingLat !== null && this.bookingLng !== null) {
      this.updateInteractiveMap(this.bookingLat, this.bookingLng);
    } else if (this.address.trim()) {
      this.focusMapOnArea(this.address);
    } else if (this.provider?.area) {
      this.focusMapOnArea(this.provider.area);
    }
  }

  private placeOrMoveMarker(lat: number, lng: number): void {
    if (!this.map || !this.googleMaps) return;
    const position = { lat, lng };
    if (!this.marker) {
      this.marker = new this.googleMaps.Marker({
        map: this.map,
        position,
        draggable: true,
        title: 'Service location',
      });
      this.markerDragListener = this.marker.addListener('dragend', (event: any) => {
        const nlat = event?.latLng?.lat?.();
        const nlng = event?.latLng?.lng?.();
        if (typeof nlat !== 'number' || typeof nlng !== 'number') return;
        this.ngZone.run(() => {
          this.bookingLat = nlat;
          this.bookingLng = nlng;
          this.locationStatus = 'found';
          this.reverseGeocode(nlat, nlng);
        });
      });
    } else {
      this.marker.setPosition(position);
    }
  }

  private updateInteractiveMap(lat: number, lng: number): void {
    if (!this.map) return;
    this.placeOrMoveMarker(lat, lng);
    this.map.panTo({ lat, lng });
    this.map.setZoom(16);
  }

  private focusMapOnArea(query: string): void {
    if (!this.googleMapsReady || !this.googleMaps?.Geocoder || !this.map || !query.trim()) return;
    const geocoder = new this.googleMaps.Geocoder();
    geocoder.geocode({ address: query }, (results: any[], status: string) => {
      if (status !== 'OK' || !results?.[0]?.geometry?.location) return;
      const loc = results[0].geometry.location;
      const lat = loc.lat();
      const lng = loc.lng();
      this.ngZone.run(() => {
        this.map.panTo({ lat, lng });
        this.map.setZoom(this.hasExactLocation ? 16 : 14);
      });
    });
  }

  async bookService(): Promise<void> {
    this.submitted = true;

    const phone = this.customerPhone.trim();
    if (!this.provider || !this.date || !phone || !this.address.trim() ||
        !this.problem.trim()) {
      this.message = 'Please complete all booking fields.';
      return;
    }

    if (phone.length < 7 || phone.length > 20) {
      this.message = 'Please enter a valid contact number.';
      return;
    }

    if (this.problem.length > this.problemMax) {
      this.message = `Description must be ${this.problemMax} characters or fewer.`;
      return;
    }

    if (!this.provider.available) {
      this.message = 'This provider is busy right now and has paused new bookings. Please check back later or choose another professional.';
      return;
    }

    if (!this.authService.isLoggedIn) {
      this.message = 'Please log in to book and pay for this service.';
      this.toast.error('Please log in to book and pay for this service.');
      return;
    }

    this.message = '';
    this.paymentProcessing = true;
    this.fixnearService
      .addBooking({
        providerId: this.provider.id,
        providerServiceId: this.selectedService?.id,
        date: this.date,
        address: this.address.trim(),
        latitude: this.bookingLat,
        longitude: this.bookingLng,
        customerPhone: phone,
        problem: this.problem.trim()
      })
      .subscribe({
        next: () => {
          this.paymentProcessing = false;
          this.bookingSuccess = true;
          this.toast.success(`Booking created for ${this.provider!.name}. You can pay after the service is completed.`);
          this.date = '';
          this.customerPhone = '';
          this.address = '';
          this.problem = '';
          this.bookingLat = null;
          this.bookingLng = null;
          this.locationStatus = 'idle';
          setTimeout(() => this.router.navigate(['/my-bookings']), 1200);
        },
        error: err => {
          this.paymentProcessing = false;
          this.message =
            err?.error?.message || 'Could not create the booking. Please try again.';
          this.toast.error(this.message);
        }
      });
  }

  private async startPayment(booking: any): Promise<void> {
    try {
      const order = await firstValueFrom(this.fixnearService.createRazorpayOrder(booking.id));
      if (!order) throw new Error('Could not create payment order');

      // Dev/test mode: placeholder Razorpay keys cannot open real checkout.
      // Complete payment through the server-verified dev flow so booking can be confirmed.
      if (this.fixnearService.isPlaceholderRazorpayKey(order.keyId)) {
        await firstValueFrom(this.fixnearService.verifyRazorpayPayment({
          bookingId: booking.id,
          razorpayOrderId: order.orderId,
          razorpayPaymentId: `pay_dev_${booking.id}_${Date.now()}`,
          razorpaySignature: 'PLAYWRIGHT_TEST_SIGNATURE'
        }));
        this.paymentProcessing = false;
        this.bookingSuccess = true;
        this.toast.success(`Payment successful (test mode) for ${this.provider!.name}! Booking confirmed.`);
        this.date = '';
        this.customerPhone = '';
        this.address = '';
        this.problem = '';
        this.bookingLat = null;
        this.bookingLng = null;
        this.locationStatus = 'idle';
        setTimeout(() => this.router.navigate(['/my-bookings']), 1200);
        return;
      }

      const scriptLoaded = await this.fixnearService.loadRazorpayScript();
      if (!scriptLoaded || !(window as any).Razorpay) {
        throw new Error('Razorpay checkout could not be loaded. Check your connection or Razorpay configuration.');
      }

      const options: any = {
        key: order.keyId,
        amount: order.amountPaise,
        currency: order.currency || 'INR',
        name: order.companyName || 'FixNear',
        description: order.description || 'Service booking payment',
        order_id: order.orderId,
        prefill: {
          name: order.prefillName || '',
          email: order.prefillEmail || '',
          contact: order.prefillContact || ''
        },
        theme: { color: '#1f4d3a' },
        handler: (response: any) => {
          this.fixnearService.verifyRazorpayPayment({
            bookingId: booking.id,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature
          }).subscribe({
            next: () => {
              this.paymentProcessing = false;
              this.bookingSuccess = true;
              this.toast.success(`Payment successful for ${this.provider!.name}! Booking confirmed.`);
              this.date = '';
              this.customerPhone = '';
              this.address = '';
              this.problem = '';
              this.bookingLat = null;
              this.bookingLng = null;
              this.locationStatus = 'idle';
              setTimeout(() => this.router.navigate(['/my-bookings']), 1600);
            },
            error: (err) => {
              this.paymentProcessing = false;
              this.message = err?.error?.message || 'Payment verification failed. Please contact support if amount was deducted.';
              this.toast.error(this.message);
              this.router.navigate(['/my-bookings']);
            }
          });
        },
        modal: {
          ondismiss: () => {
            this.paymentProcessing = false;
            this.toast.info('Payment cancelled. You can pay later from My Bookings.');
            this.router.navigate(['/my-bookings']);
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', (resp: any) => {
        this.paymentProcessing = false;
        this.message = resp?.error?.description || 'Payment failed. You can try again from My Bookings.';
        this.toast.error(this.message);
        this.router.navigate(['/my-bookings']);
      });
      rzp.open();
    } catch (e: any) {
      this.paymentProcessing = false;
      this.message = e?.message || 'Could not start payment. You can pay later from My Bookings.';
      this.toast.error(this.message);
      this.router.navigate(['/my-bookings']);
    }
  }
}
