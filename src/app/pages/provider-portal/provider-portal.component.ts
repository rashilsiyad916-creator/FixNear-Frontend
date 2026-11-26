import { Component, OnInit } from '@angular/core';
import { firstValueFrom, forkJoin } from 'rxjs';
import {
  CategoryRequest,
  ProviderBooking,
  ProviderProfile,
  ProviderProfileRequest,
  ProviderServiceOffering,
  ProviderServiceRequest,
  ProviderStats,
  ProviderSubscription,
  ProviderSubscriptionOrderResponse,
  ProviderSubscriptionStatusResponse,
  Review,
  ServiceCategory,
  SubscriptionPlan
} from 'src/models/provider';
import { AuthService } from '../../services/auth.service';
import { FixnearService } from '../../services/fixnear.service';
import { ProviderPortalService } from '../../services/provider-portal.service';
import { ToastService } from '../../services/toast.service';
import { serviceImageUrl } from '../../shared/service-image';
import { mapsUrl, hasCoordinates } from '../../shared/maps';
import { titleCase } from '../../shared/text-case';

type PortalTab = 'overview' | 'bookings' | 'services' | 'categories' | 'reviews' | 'profile' | 'subscription';
type ImageUploadTarget = 'profile' | 'service' | 'onboardingService';
type CropDragMode = 'move' | 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

interface CropState {
  target: ImageUploadTarget;
  fileName: string;
  imageSrc: string;
  naturalWidth: number;
  naturalHeight: number;
  displayWidth: number;
  displayHeight: number;
  displayLeft: number;
  displayTop: number;
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
  dragging: boolean;
  dragMode: CropDragMode | null;
  dragStartX: number;
  dragStartY: number;
  startCropX: number;
  startCropY: number;
  startCropWidth: number;
  startCropHeight: number;
}

interface CompletenessItem {
  key: string;
  label: string;
  hint: string;
  done: boolean;
  tab: PortalTab;
}

interface ProfileForm {
  businessName: string;
  description: string;
  serviceArea: string;
  address: string;
  phone: string;
  experience: number;
  categoryId: number | null;
  serviceName: string;
  serviceDescription: string;
  serviceImageUrl: string | null;
  basePrice: number;
}

interface ServiceForm {
  id: number | null;
  categoryId: number | null;
  serviceName: string;
  description: string;
  imageUrl: string | null;
  basePrice: number;
  isActive: boolean;
}

@Component({
  selector: 'app-provider-portal',
  templateUrl: './provider-portal.component.html',
  styleUrls: ['./provider-portal.component.css']
})
export class ProviderPortalComponent implements OnInit {
  tab: PortalTab = 'overview';
  loading = true;
  savingProfile = false;
  savingService = false;
  uploadingPhoto = false;
  uploadingServicePhoto = false;
  showServiceForm = false;
  bookingFilter = 'All';
  bookingSearch = '';
  bookingRange: 'all' | 'today' | '7' | '30' = 'all';

  cropState: CropState | null = null;
  readonly cropViewportSize = 360;
  readonly minCropSize = 40;

  profile: ProviderProfile | null = null;
  stats: ProviderStats | null = null;
  services: ProviderServiceOffering[] = [];
  bookings: ProviderBooking[] = [];
  reviews: Review[] = [];
  categories: ServiceCategory[] = [];
  categoryRequests: CategoryRequest[] = [];
  showCategoryRequest = false;
  savingCategoryRequest = false;
  categoryRequestName = '';
  categoryRequestDescription = '';
  categorySearch = '';

  subscriptionStatus: ProviderSubscriptionStatusResponse | null = null;
  subscriptionLoading = false;
  subscriptionBuyingPlanId: string | null = null;

  profileForm: ProfileForm = this.emptyProfileForm();
  serviceForm: ServiceForm = this.emptyServiceForm();

  readonly bookingFilters = ['All', 'Pending', 'Accepted', 'Completed', 'Cancelled'];
  readonly maxDescription = 600;

  constructor(
    public authService: AuthService,
    private portal: ProviderPortalService,
    private fixnear: FixnearService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.refreshCategories();
    this.refreshAll();
  }

  refreshCategories(force = false): void {
    this.fixnear.loadCategories(force).subscribe(cats => (this.categories = cats));
  }

  refreshAll(): void {
    this.loading = true;
    forkJoin({
      profile: this.portal.getProfile(),
      stats: this.portal.getStats(),
      services: this.portal.getServices(),
      bookings: this.portal.getBookings(),
      reviews: this.portal.getReviews(),
      categoryRequests: this.portal.getCategoryRequests(),
      subscription: this.portal.getSubscriptionStatus()
    }).subscribe(({ profile, stats, services, bookings, reviews, categoryRequests, subscription }) => {
      this.profile = profile;
      this.stats = stats;
      this.services = services;
      this.bookings = bookings;
      this.reviews = reviews;
      this.categoryRequests = categoryRequests;
      this.subscriptionStatus = subscription;
      this.loading = false;

      if (profile) {
        this.profileForm = {
          businessName: profile.businessName,
          description: profile.description,
          serviceArea: profile.serviceArea,
          address: profile.address,
          phone: profile.phone,
          experience: profile.experience,
          categoryId: null,
          serviceName: '',
          serviceDescription: '',
          serviceImageUrl: null,
          basePrice: 0
        };
      } else {
        this.tab = 'profile';
      }
    });
  }

  setTab(tab: PortalTab): void {
    this.tab = tab;
    if (tab === 'services') this.showServiceForm = false;
  }

  get isOnboarding(): boolean {
    return !this.profile;
  }

  get filteredBookings(): ProviderBooking[] {
    const term = this.bookingSearch.trim().toLowerCase();
    const todayIso = this.localTodayIsoString();
    return this.bookings.filter(b => {
      if (this.bookingFilter !== 'All' && b.status !== this.bookingFilter) return false;
      if (this.bookingRange !== 'all' && b.date) {
        if (this.bookingRange === 'today' && b.date !== todayIso) return false;
        if (this.bookingRange === '7' || this.bookingRange === '30') {
          const days = Number(this.bookingRange);
          const limit = new Date();
          limit.setDate(limit.getDate() - days);
          const limitIso = this.toIsoLocalDate(limit);
          if (b.date < limitIso || b.date > todayIso) return false;
        }
      }
      if (!term) return true;
      const haystack = [
        b.id,
        b.service,
        b.customerName,
        b.customerEmail,
        b.customerPhone,
        b.address,
        b.problem,
        b.date,
        b.status,
        b.price
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }

  get bookingSearchTerm(): string {
    return this.bookingSearch.trim();
  }

  clearBookingSearch(): void {
    this.bookingSearch = '';
  }

  get completenessItems(): CompletenessItem[] {
    const p = this.profile;
    const liveServices = this.services.filter(s => s.isActive).length;

    return [
      {
        key: 'name',
        label: 'Business name',
        hint: 'Tell customers who you are',
        done: !!p?.businessName?.trim(),
        tab: 'profile'
      },
      {
        key: 'story',
        label: 'About your business',
        hint: 'Share 60+ characters about your craft',
        done: (p?.description?.length ?? 0) >= 60,
        tab: 'profile'
      },
      {
        key: 'area',
        label: 'Service area',
        hint: 'Help nearby customers find you',
        done: !!p?.serviceArea?.trim(),
        tab: 'profile'
      },
      {
        key: 'address',
        label: 'Business address',
        hint: 'Set a base for your jobs',
        done: !!p?.address?.trim(),
        tab: 'profile'
      },
      {
        key: 'phone',
        label: 'Contact number',
        hint: 'Make it easy to reach you',
        done: !!p?.phone?.trim(),
        tab: 'profile'
      },
      {
        key: 'photo',
        label: 'Storefront photo',
        hint: 'A friendly face builds trust',
        done: this.hasProviderStorefrontPhoto,
        tab: 'profile'
      },
      {
        key: 'services',
        label: 'Live service',
        hint: 'Give customers something to book',
        done: liveServices > 0,
        tab: 'services'
      },
      {
        key: 'reviews',
        label: 'First review',
        hint: 'Finish a job to earn your first star',
        done: (p?.reviewCount ?? 0) > 0,
        tab: 'reviews'
      }
    ];
  }

  get completenessScore(): number {
    const items = this.completenessItems;
    if (!items.length) return 0;
    return Math.round((items.filter(i => i.done).length / items.length) * 100);
  }

  get completenessDone(): number {
    return this.completenessItems.filter(i => i.done).length;
  }

  get completenessTotal(): number {
    return this.completenessItems.length;
  }

  get completenessNext(): CompletenessItem | null {
    return this.completenessItems.find(i => !i.done) ?? null;
  }

  get completenessTone(): string {
    if (this.completenessScore >= 100) return 'complete';
    if (this.completenessScore >= 70) return 'strong';
    if (this.completenessScore >= 40) return 'growing';
    return 'starting';
  }

  get completenessHeadline(): string {
    if (this.completenessScore >= 100) return 'Storefront fully polished';
    if (this.completenessScore >= 70) return 'Almost there - a few finishing touches';
    if (this.completenessScore >= 40) return 'Your storefront is taking shape';
    return 'Let’s get your storefront ready';
  }

  openCompletenessStep(item: CompletenessItem): void {
    this.setTab(item.tab);
  }

  get serviceFormImage(): string {
    const category = this.categories.find(c => c.id === this.serviceForm.categoryId);
    return serviceImageUrl(this.serviceForm.imageUrl, category?.name);
  }

  get serviceFormHasCustomImage(): boolean {
    return !!this.serviceForm.imageUrl;
  }

  get onboardingServiceImage(): string {
    const category = this.categories.find(c => c.id === this.profileForm.categoryId);
    return serviceImageUrl(this.profileForm.serviceImageUrl, category?.name);
  }

  get onboardingServiceHasCustomImage(): boolean {
    return !!this.profileForm.serviceImageUrl;
  }

  get providerStorefrontPhoto(): string | null {
    const image = this.profile?.image?.trim();
    if (!image) return null;

    const normalized = image.startsWith('/') ? image.slice(1) : image;
    const systemDefaults = new Set([
      'assets/services/electrician-wiring-pro-v2.jpg',
      'assets/services/fixnear-services-business.jpg',
      'assets/services/fixnear-services-business.png'
    ]);

    return systemDefaults.has(normalized) ? null : image;
  }

  get hasProviderStorefrontPhoto(): boolean {
    return !!this.providerStorefrontPhoto;
  }

  get pendingCategoryRequests(): CategoryRequest[] {
    return this.categoryRequests.filter(r => r.status === 'Pending');
  }

  get latestCategoryRequests(): CategoryRequest[] {
    return this.categoryRequests.slice(0, 4);
  }

  openCategoryRequest(): void {
    this.showCategoryRequest = true;
    this.categoryRequestName = '';
    this.categoryRequestDescription = '';
  }

  cancelCategoryRequest(): void {
    this.showCategoryRequest = false;
    this.categoryRequestName = '';
    this.categoryRequestDescription = '';
  }

  submitCategoryRequest(): void {
    const name = this.categoryRequestName.trim();
    if (name.length < 2) {
      this.toast.error('Enter a category name of at least 2 characters.');
      return;
    }

    this.savingCategoryRequest = true;
    this.portal
      .requestCategory({
        name,
        description: this.categoryRequestDescription.trim()
      })
      .subscribe({
        next: request => {
          this.categoryRequests = [request, ...this.categoryRequests];
          this.savingCategoryRequest = false;
          this.showCategoryRequest = false;
          this.categoryRequestName = '';
          this.categoryRequestDescription = '';
          this.toast.success(
            `"${request.name}" was sent to the admin team for approval.`
          );
        },
        error: err => {
          this.savingCategoryRequest = false;
          this.toast.error(
            err?.error?.message || 'Could not submit the category request.'
          );
        }
      });
  }

  refreshCategoryData(): void {
    this.refreshCategories(true);
    this.portal.getCategoryRequests().subscribe(requests => {
      this.categoryRequests = requests;
      this.toast.info('Categories and approval status refreshed.');
    });
  }

  get filteredCategories(): ServiceCategory[] {
    const q = this.categorySearch.trim().toLowerCase();
    if (!q) return this.categories;
    return this.categories.filter(c =>
      c.name.toLowerCase().includes(q) || (c.description && c.description.toLowerCase().includes(q))
    );
  }

  offerServiceInCategory(category: ServiceCategory): void {
    this.setTab('services');
    this.openNewService();
    this.serviceForm.categoryId = category.id;
  }

  serviceImage(service: ProviderServiceOffering): string {
    return serviceImageUrl(service.imageUrl, service.categoryName);
  }

  formatService(name: string): string {
    return titleCase(name);
  }

  get pendingCount(): number {
    return this.bookings.filter(b => b.status === 'Pending').length;
  }

  get todayCount(): number {
    return this.todayBookings.length;
  }

  get todayBookings(): ProviderBooking[] {
    const today = new Date().toISOString().slice(0, 10);
    const priority: Record<string, number> = { Pending: 0, Accepted: 1, Completed: 2, Cancelled: 3 };
    return this.bookings
      .filter(b => b.date === today && b.status !== 'Cancelled')
      .slice()
      .sort((a, b) => (priority[a.status] ?? 9) - (priority[b.status] ?? 9));
  }

  get thisMonthEarnings(): number {
    const month = new Date().toISOString().slice(0, 7);
    return this.bookings
      .filter(b => b.status === 'Completed' && (b.date || '').startsWith(month))
      .reduce((sum, b) => sum + Number(b.price || 0), 0);
  }

  get recentBookings(): ProviderBooking[] {
    return this.bookings.slice(0, 4);
  }

  telHref(phone: string | null | undefined): string | null {
    const digits = (phone || '').replace(/[^\d+]/g, '');
    return digits ? `tel:${digits}` : null;
  }

  get activeServices(): ProviderServiceOffering[] {
    return this.services.filter(s => s.isActive);
  }

  firstName(): string {
    return this.authService.currentUser?.fullName?.split(' ')[0] || 'there';
  }

  statusCount(status: string): number {
    if (status === 'All') return this.bookings.length;
    return this.bookings.filter(b => b.status === status).length;
  }

  bookingStatCount(status: 'All' | 'Pending' | 'Accepted' | 'Completed' | 'Cancelled'): number {
    const stats = this.stats;
    if (status === 'All') return stats?.totalBookings ?? this.bookings.length;
    if (status === 'Pending') return stats?.pendingBookings ?? this.bookings.filter(b => b.status === 'Pending').length;
    if (status === 'Accepted') return stats?.acceptedBookings ?? this.bookings.filter(b => b.status === 'Accepted').length;
    if (status === 'Completed') return stats?.completedBookings ?? this.bookings.filter(b => b.status === 'Completed').length;
    return stats?.cancelledBookings ?? this.bookings.filter(b => b.status === 'Cancelled').length;
  }

  serviceIconLetter(serviceName: string): string {
    const name = (serviceName || '').trim();
    return name ? name.charAt(0).toUpperCase() : 'S';
  }

  serviceIconTone(serviceName: string): string {
    const name = (serviceName || '').trim().toLowerCase();
    if (name.includes('mobile') || name.includes('phone') || name.includes('electronic')) return 'violet';
    if (name.includes('plumb') || name.includes('water') || name.includes('tap')) return 'sky';
    if (name.includes('electric') || name.includes('wiring') || name.includes('fan')) return 'amber';
    if (name.includes('clean')) return 'green';
    if (name.includes('paint')) return 'rose';
    return 'blue';
  }

  bookingIdLabel(booking: ProviderBooking): string {
    const raw = String(booking.id || '').padStart(4, '0');
    return `#BK${raw}`;
  }

  private localTodayIsoString(): string {
    return this.toIsoLocalDate(new Date());
  }

  private toIsoLocalDate(date: Date): string {
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }

  saveProfile(): void {
    if (!this.profileForm.businessName.trim()) {
      this.toast.error('Business name is required.');
      return;
    }
    if (!this.profileForm.serviceArea.trim()) {
      this.toast.error('Service area is required.');
      return;
    }
    if (!this.profileForm.address.trim()) {
      this.toast.error('Business address is required.');
      return;
    }
    if (this.isOnboarding) {
      if (!this.profileForm.categoryId) {
        this.toast.error('Choose the category you work in.');
        return;
      }
      if (!this.profileForm.serviceName.trim()) {
        this.toast.error('Add the first service you offer.');
        return;
      }
    }

    const request: ProviderProfileRequest = {
      businessName: this.profileForm.businessName.trim(),
      description: this.profileForm.description.trim(),
      serviceArea: this.profileForm.serviceArea.trim(),
      address: this.profileForm.address.trim(),
      phone: this.profileForm.phone.trim(),
      experience: Number(this.profileForm.experience) || 0,
      available: this.profile ? this.profile.available : true
    };

    if (this.isOnboarding) {
      request.categoryId = this.profileForm.categoryId!;
      request.serviceName = titleCase(this.profileForm.serviceName);
      request.serviceDescription = this.profileForm.serviceDescription.trim();
      request.serviceImageUrl = this.profileForm.serviceImageUrl;
      request.basePrice = Number(this.profileForm.basePrice) || 0;
    }

    this.savingProfile = true;
    this.portal.saveProfile(request).subscribe({
      next: saved => {
        this.profile = saved;
        this.authService.updateStoredUser({ profileImage: saved.image, fullName: saved.businessName || this.authService.currentUser?.fullName });
        this.savingProfile = false;
        this.toast.success(
          this.isOnboarding
            ? 'Your provider storefront is live!'
            : 'Business profile updated.'
        );
        this.refreshAll();
        this.tab = 'overview';
      },
      error: err => {
        this.savingProfile = false;
        const msg = err?.error?.message || 'Could not save your profile.';
        this.toast.error(msg);
        if (/subscription/i.test(msg)) this.setTab('subscription');
      }
    });
  }

  onPhotoSelected(event: Event): void {
    this.openImageCropper(event, 'profile');
  }

  onServicePhotoSelected(event: Event): void {
    this.openImageCropper(event, 'service');
  }

  removeServicePhoto(): void {
    this.serviceForm.imageUrl = null;
    this.toast.info('Using the category photo for this service.');
  }

  onOnboardingServicePhotoSelected(event: Event): void {
    this.openImageCropper(event, 'onboardingService');
  }

  private openImageCropper(event: Event, target: ImageUploadTarget): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (!/\.(jpe?g|png|webp)$/i.test(file.name)) {
      this.toast.error('Only JPG, PNG or WEBP images are allowed.');
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.toast.error('Image must be 5 MB or smaller.');
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const naturalWidth = img.naturalWidth || img.width;
        const naturalHeight = img.naturalHeight || img.height;
        const scale = Math.min(this.cropViewportSize / naturalWidth, this.cropViewportSize / naturalHeight);
        const displayWidth = naturalWidth * scale;
        const displayHeight = naturalHeight * scale;
        const displayLeft = (this.cropViewportSize - displayWidth) / 2;
        const displayTop = (this.cropViewportSize - displayHeight) / 2;

        let cropWidth = displayWidth;
        let cropHeight = displayHeight;
        let cropX = displayLeft;
        let cropY = displayTop;
        if (target === 'profile') {
          const size = Math.min(displayWidth, displayHeight);
          cropWidth = size;
          cropHeight = size;
          cropX = displayLeft + (displayWidth - size) / 2;
          cropY = displayTop + (displayHeight - size) / 2;
        }

        this.cropState = {
          target,
          fileName: file.name,
          imageSrc: src,
          naturalWidth,
          naturalHeight,
          displayWidth,
          displayHeight,
          displayLeft,
          displayTop,
          cropX,
          cropY,
          cropWidth,
          cropHeight,
          dragging: false,
          dragMode: null,
          dragStartX: 0,
          dragStartY: 0,
          startCropX: cropX,
          startCropY: cropY,
          startCropWidth: cropWidth,
          startCropHeight: cropHeight
        };
        input.value = '';
      };
      img.onerror = () => {
        this.toast.error('Could not load that image. Please try another file.');
        input.value = '';
      };
      img.src = src;
    };
    reader.onerror = () => {
      this.toast.error('Could not read that image. Please try again.');
      input.value = '';
    };
    reader.readAsDataURL(file);
  }

  get cropImageStyle(): { [key: string]: string } {
    if (!this.cropState) return {};
    return {
      width: `${this.cropState.displayWidth}px`,
      height: `${this.cropState.displayHeight}px`,
      left: `${this.cropState.displayLeft}px`,
      top: `${this.cropState.displayTop}px`
    };
  }

  get cropSelectionStyle(): { [key: string]: string } {
    if (!this.cropState) return {};
    return {
      left: `${this.cropState.cropX}px`,
      top: `${this.cropState.cropY}px`,
      width: `${this.cropState.cropWidth}px`,
      height: `${this.cropState.cropHeight}px`,
      borderRadius: this.cropState.target === 'profile' ? '50%' : '0'
    };
  }

  get isRoundCrop(): boolean {
    return this.cropState?.target === 'profile';
  }

  startCropDrag(event: MouseEvent | TouchEvent, mode: CropDragMode = 'move'): void {
    if (!this.cropState) return;
    const point = this.getPointer(event);
    if (!point) return;
    event.preventDefault();
    event.stopPropagation();
    this.cropState.dragging = true;
    this.cropState.dragMode = mode;
    this.cropState.dragStartX = point.x;
    this.cropState.dragStartY = point.y;
    this.cropState.startCropX = this.cropState.cropX;
    this.cropState.startCropY = this.cropState.cropY;
    this.cropState.startCropWidth = this.cropState.cropWidth;
    this.cropState.startCropHeight = this.cropState.cropHeight;
  }

  onCropDrag(event: MouseEvent | TouchEvent): void {
    if (!this.cropState?.dragging || !this.cropState.dragMode) return;
    const point = this.getPointer(event);
    if (!point) return;
    event.preventDefault();

    const dx = point.x - this.cropState.dragStartX;
    const dy = point.y - this.cropState.dragStartY;
    const minW = Math.min(this.minCropSize, this.cropState.displayWidth);
    const minH = Math.min(this.minCropSize, this.cropState.displayHeight);
    const imgLeft = this.cropState.displayLeft;
    const imgTop = this.cropState.displayTop;
    const imgRight = this.cropState.displayLeft + this.cropState.displayWidth;
    const imgBottom = this.cropState.displayTop + this.cropState.displayHeight;

    let x = this.cropState.startCropX;
    let y = this.cropState.startCropY;
    let w = this.cropState.startCropWidth;
    let h = this.cropState.startCropHeight;
    const mode = this.cropState.dragMode;

    if (mode === 'move') {
      x = Math.min(imgRight - w, Math.max(imgLeft, x + dx));
      y = Math.min(imgBottom - h, Math.max(imgTop, y + dy));
    } else if (this.cropState.target === 'profile') {
      const startCenterX = this.cropState.startCropX + this.cropState.startCropWidth / 2;
      const startCenterY = this.cropState.startCropY + this.cropState.startCropHeight / 2;
      const maxSize = Math.min(this.cropState.displayWidth, this.cropState.displayHeight);
      let size = this.cropState.startCropWidth;

      if (mode === 'e' || mode === 'ne' || mode === 'se') size = this.cropState.startCropWidth + dx * 2;
      else if (mode === 'w' || mode === 'nw' || mode === 'sw') size = this.cropState.startCropWidth - dx * 2;
      else if (mode === 's') size = this.cropState.startCropHeight + dy * 2;
      else if (mode === 'n') size = this.cropState.startCropHeight - dy * 2;

      const minSize = Math.min(this.minCropSize, maxSize);
      size = Math.max(minSize, Math.min(maxSize, size));

      x = startCenterX - size / 2;
      y = startCenterY - size / 2;
      if (x < imgLeft) x = imgLeft;
      if (y < imgTop) y = imgTop;
      if (x + size > imgRight) x = imgRight - size;
      if (y + size > imgBottom) y = imgBottom - size;
      w = size;
      h = size;
    } else {
      if (mode.includes('e')) w = Math.min(imgRight - x, Math.max(minW, w + dx));
      if (mode.includes('s')) h = Math.min(imgBottom - y, Math.max(minH, h + dy));
      if (mode.includes('w')) {
        const newX = Math.min(x + w - minW, Math.max(imgLeft, x + dx));
        w = w + (x - newX);
        x = newX;
      }
      if (mode.includes('n')) {
        const newY = Math.min(y + h - minH, Math.max(imgTop, y + dy));
        h = h + (y - newY);
        y = newY;
      }
    }

    this.cropState.cropX = x;
    this.cropState.cropY = y;
    this.cropState.cropWidth = w;
    this.cropState.cropHeight = h;
  }

  endCropDrag(): void {
    if (this.cropState) {
      this.cropState.dragging = false;
      this.cropState.dragMode = null;
    }
  }

  private getPointer(event: MouseEvent | TouchEvent): { x: number; y: number } | null {
    if ('touches' in event) {
      const touch = event.touches[0] || event.changedTouches[0];
      return touch ? { x: touch.clientX, y: touch.clientY } : null;
    }
    return { x: event.clientX, y: event.clientY };
  }

  cancelImageCrop(): void {
    this.cropState = null;
  }

  async confirmImageCrop(): Promise<void> {
    if (!this.cropState) return;
    const { target } = this.cropState;
    try {
      const file = await this.createCroppedFile();
      this.cropState = null;

      if (target === 'profile') {
        this.uploadingPhoto = true;
        this.portal.uploadPhoto(file).subscribe({
          next: res => {
            if (this.profile) this.profile.image = res.imageUrl;
            this.authService.updateStoredUser({ profileImage: res.imageUrl });
            this.uploadingPhoto = false;
            this.toast.success('Profile photo updated.');
          },
          error: err => {
            this.uploadingPhoto = false;
            this.toast.error(err?.error?.message || 'Photo upload failed.');
          }
        });
        return;
      }

      this.uploadingServicePhoto = true;
      this.portal.uploadServicePhoto(file).subscribe({
        next: res => {
          if (target === 'service') {
            this.serviceForm.imageUrl = res.imageUrl;
            this.toast.success('Service photo added.');
          } else {
            this.profileForm.serviceImageUrl = res.imageUrl;
            this.toast.success('First service photo added.');
          }
          this.uploadingServicePhoto = false;
        },
        error: err => {
          this.uploadingServicePhoto = false;
          this.toast.error(err?.error?.message || 'Service photo upload failed.');
        }
      });
    } catch {
      this.toast.error('Could not prepare the selected image. Please try again.');
    }
  }

  private createCroppedFile(): Promise<File> {
    return new Promise((resolve, reject) => {
      if (!this.cropState) {
        reject(new Error('No image selected'));
        return;
      }
      const state = this.cropState;
      const image = new Image();
      image.onload = () => {
        const scaleX = state.naturalWidth / state.displayWidth;
        const scaleY = state.naturalHeight / state.displayHeight;
        const sx = (state.cropX - state.displayLeft) * scaleX;
        const sy = (state.cropY - state.displayTop) * scaleY;
        const sw = state.cropWidth * scaleX;
        const sh = state.cropHeight * scaleY;

        const outputWidth = Math.max(1, Math.round(sw));
        const outputHeight = Math.max(1, Math.round(sh));
        const canvas = document.createElement('canvas');
        canvas.width = outputWidth;
        canvas.height = outputHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }

        if (state.target === 'profile') {
          ctx.clearRect(0, 0, outputWidth, outputHeight);
          ctx.save();
          ctx.beginPath();
          ctx.arc(outputWidth / 2, outputHeight / 2, Math.min(outputWidth, outputHeight) / 2, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(image, sx, sy, sw, sh, 0, 0, outputWidth, outputHeight);
          ctx.restore();

          canvas.toBlob(blob => {
            if (!blob) {
              reject(new Error('Could not create image'));
              return;
            }
            const safeName = state.fileName.replace(/\.(jpe?g|png|webp)$/i, '') + '.png';
            resolve(new File([blob], safeName, { type: 'image/png' }));
          }, 'image/png');
          return;
        }

        ctx.drawImage(image, sx, sy, sw, sh, 0, 0, outputWidth, outputHeight);

        canvas.toBlob(blob => {
          if (!blob) {
            reject(new Error('Could not create image'));
            return;
          }
          const safeName = state.fileName.replace(/\.(jpe?g|png|webp)$/i, '') + '.jpg';
          resolve(new File([blob], safeName, { type: 'image/jpeg', lastModified: Date.now() } as any));
        }, 'image/jpeg', 0.92);
      };
      image.onerror = () => reject(new Error('Could not load image'));
      image.src = state.imageSrc;
    });
  }

  removeOnboardingServicePhoto(): void {
    this.profileForm.serviceImageUrl = null;
    this.toast.info('Using the category photo for your first service.');
  }

  openPublicProfile(): void {
    const url = this.publicProfileUrl;
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  get publicProfileUrl(): string | null {
    const slug = this.profile?.businessName?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return slug ? `/providers/${slug}` : null;
  }

  toggleAvailability(): void {
    if (!this.profile) return;
    const next = !this.profile.available;
    this.portal.setAvailability(next).subscribe({
      next: res => {
        if (this.profile) this.profile.available = res.available;
        this.toast.info(
          res.available
            ? 'Bookings resumed. Customers can book your services again.'
            : 'Services paused. Customers can’t place new bookings while you’re busy.'
        );
      },
      error: () => this.toast.error('Could not update availability.')
    });
  }

  openNewService(): void {
    if (!this.subscriptionStatus?.hasActiveSubscription) {
      this.toast.info('An active subscription is required to add services.');
      this.setTab('subscription');
      return;
    }
    this.serviceForm = this.emptyServiceForm();
    this.showServiceForm = true;
  }

  editService(service: ProviderServiceOffering): void {
    this.serviceForm = {
      id: service.id,
      categoryId: service.categoryId,
      serviceName: service.serviceName,
      description: service.description,
      imageUrl: service.imageUrl ?? null,
      basePrice: service.basePrice,
      isActive: service.isActive
    };
    this.showServiceForm = true;
  }

  cancelServiceForm(): void {
    this.showServiceForm = false;
    this.serviceForm = this.emptyServiceForm();
  }

  saveService(): void {
    if (!this.serviceForm.categoryId) {
      this.toast.error('Please choose a category.');
      return;
    }
    if (!this.serviceForm.serviceName.trim()) {
      this.toast.error('Service name is required.');
      return;
    }
    if (Number(this.serviceForm.basePrice) < 0) {
      this.toast.error('Base price cannot be negative.');
      return;
    }

    const request: ProviderServiceRequest = {
      categoryId: Number(this.serviceForm.categoryId),
      serviceName: titleCase(this.serviceForm.serviceName),
      description: this.serviceForm.description.trim(),
      imageUrl: this.serviceForm.imageUrl,
      basePrice: Number(this.serviceForm.basePrice) || 0,
      isActive: this.serviceForm.isActive
    };

    this.savingService = true;
    const done = (saved?: ProviderServiceOffering) => {
      if (saved) {
        const index = this.services.findIndex(s => s.id === saved.id);
        if (index >= 0) this.services[index] = saved;
        else this.services = [saved, ...this.services];
      }
      this.savingService = false;
      this.showServiceForm = false;
      this.serviceForm = this.emptyServiceForm();
      this.reloadServices();
    };

    if (this.serviceForm.id) {
      this.portal.updateService(this.serviceForm.id, request).subscribe({
        next: (updated) => {
          this.toast.success('Service updated.');
          done(updated);
        },
        error: err => {
          this.savingService = false;
          this.toast.error(err?.error?.message || 'Could not update service.');
        }
      });
    } else {
      this.portal.addService(request).subscribe({
        next: (created) => {
          this.toast.success('Service added to your storefront.');
          done(created);
        },
        error: err => {
          this.savingService = false;
          const msg = err?.error?.message || 'Could not add service.';
          this.toast.error(msg);
          if (/subscription/i.test(msg)) this.setTab('subscription');
        }
      });
    }
  }

  toggleServiceActive(service: ProviderServiceOffering): void {
    const request: ProviderServiceRequest = {
      categoryId: service.categoryId,
      serviceName: service.serviceName,
      description: service.description,
      imageUrl: service.imageUrl ?? null,
      basePrice: service.basePrice,
      isActive: !service.isActive
    };
    this.portal.updateService(service.id, request).subscribe({
      next: updated => {
        const index = this.services.findIndex(s => s.id === updated.id);
        if (index >= 0) this.services[index] = updated;
        this.toast.info(
          updated.isActive ? 'Service is now visible.' : 'Service hidden from customers.'
        );
      },
      error: () => this.toast.error('Could not update the service.')
    });
  }

  deleteService(service: ProviderServiceOffering): void {
    const label = service.bookingCount > 0 ? 'hide' : 'delete';
    if (!confirm(`Are you sure you want to ${label} "${titleCase(service.serviceName)}"?`)) return;

    this.portal.deleteService(service.id).subscribe({
      next: () => {
        this.toast.success(
          service.bookingCount > 0
            ? 'Service hidden - past bookings are preserved.'
            : 'Service deleted.'
        );
        this.reloadServices();
      },
      error: () => this.toast.error('Could not remove the service.')
    });
  }

  setBookingStatus(booking: ProviderBooking, status: string): void {
    this.portal.updateBookingStatus(booking.id, status).subscribe({
      next: updated => {
        const index = this.bookings.findIndex(b => b.id === updated.id);
        if (index >= 0) this.bookings[index] = updated;
        this.toast.success(
          status === 'Accepted'
            ? 'Booking accepted.'
            : status === 'Completed'
              ? 'Booking marked as completed.'
              : 'Booking cancelled.'
        );
        this.portal.getStats().subscribe(stats => (this.stats = stats));
      },
      error: err =>
        this.toast.error(err?.error?.message || 'Could not update booking.')
    });
  }

  reloadServices(): void {
    this.portal.getServices().subscribe(list => (this.services = list));
    this.portal.getStats().subscribe(stats => (this.stats = stats));
  }

  exportBookingsCsv(): void {
    const rows = this.filteredBookings;
    if (!rows.length) {
      this.toast.info('No bookings match your current view.');
      return;
    }

    const escape = (value: unknown): string => {
      const text = value === null || value === undefined ? '' : String(value);
      return `"${text.replace(/"/g, '""')}"`;
    };

    const header = [
      'Booking ID',
      'Customer',
      'Email',
      'Phone',
      'Service',
      'Price',
      'Scheduled date',
      'Status',
      'Address',
      'Problem'
    ];

    const lines = [header.map(escape).join(',')];
    rows.forEach(b => {
      lines.push(
        [
          b.id,
          b.customerName,
          b.customerEmail,
          b.customerPhone,
          b.service,
          b.price,
          this.prettyDate(b.date),
          b.status,
          b.address,
          b.problem
        ]
          .map(escape)
          .join(',')
      );
    });

    const csv = '\uFEFF' + lines.join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `fixnear-bookings-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    this.toast.success(`Exported ${rows.length} booking${rows.length === 1 ? '' : 's'} to CSV.`);
  }

  loadSubscription(): void {
    this.subscriptionLoading = true;
    this.portal.getSubscriptionStatus().subscribe({
      next: (res) => { this.subscriptionStatus = res; this.subscriptionLoading = false; },
      error: () => { this.subscriptionLoading = false; this.toast.error('Could not load subscription details.'); }
    });
  }

  buySubscription(plan: SubscriptionPlan): void {
    if (this.subscriptionBuyingPlanId) return;
    this.subscriptionBuyingPlanId = plan.planId;
    this.portal.createSubscriptionOrder(plan.planId).subscribe({
      next: async (order: ProviderSubscriptionOrderResponse) => {
        try {
          if (this.fixnear.isPlaceholderRazorpayKey(order.keyId)) {
            await firstValueFrom(this.portal.verifySubscriptionPayment({
              subscriptionId: order.subscriptionId,
              razorpayOrderId: order.orderId,
              razorpayPaymentId: `pay_sub_dev_${order.subscriptionId}_${Date.now()}`,
              razorpaySignature: 'PLAYWRIGHT_TEST_SIGNATURE'
            }));
            this.toast.success(`${plan.name} subscription activated (test mode)!`);
            this.subscriptionBuyingPlanId = null;
            this.loadSubscription();
            return;
          }
          const loaded = await this.fixnear.loadRazorpayScript();
          if (!loaded || !(window as any).Razorpay) throw new Error('Razorpay checkout could not be loaded.');
          const options = {
            key: order.keyId,
            amount: order.amountPaise,
            currency: order.currency,
            name: order.companyName || 'FixNear',
            description: order.description || `Subscription - ${plan.name}`,
            order_id: order.orderId,
            prefill: { name: order.prefillName, email: order.prefillEmail, contact: order.prefillContact },
            theme: { color: '#1f8a57' },
            handler: (response: any) => {
              this.portal.verifySubscriptionPayment({
                subscriptionId: order.subscriptionId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature
              }).subscribe({
                next: () => { this.subscriptionBuyingPlanId = null; this.toast.success(`${plan.name} subscription activated!`); this.loadSubscription(); },
                error: (err) => { this.subscriptionBuyingPlanId = null; this.toast.error(err?.error?.message || 'Payment verification failed.'); this.loadSubscription(); }
              });
            },
            modal: { ondismiss: () => { this.subscriptionBuyingPlanId = null; this.toast.info('Payment cancelled.'); } }
          };
          const rzp = new (window as any).Razorpay(options);
          rzp.on('payment.failed', (resp: any) => { this.subscriptionBuyingPlanId = null; this.toast.error(resp?.error?.description || 'Payment failed. Please try again.'); });
          rzp.open();
        } catch (e: any) {
          this.subscriptionBuyingPlanId = null;
          this.toast.error(e?.message || 'Could not start subscription payment.');
        }
      },
      error: (err) => { this.subscriptionBuyingPlanId = null; this.toast.error(err?.error?.message || 'Could not create subscription order.'); }
    });
  }

  get activeSubscription(): ProviderSubscription | null {
    return this.subscriptionStatus?.currentSubscription ?? null;
  }

  get isSubscriptionEndingSoon(): boolean {
    const s = this.activeSubscription;
    if (!s?.endsAt) return false;
    const days = (new Date(s.endsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return days > 0 && days <= 7;
  }

  get subscriptionDaysLeft(): number {
    const s = this.activeSubscription;
    if (!s?.endsAt) return 0;
    return Math.max(0, Math.ceil((new Date(s.endsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
  }

  readonly fallbackPlans: SubscriptionPlan[] = [
    {
      planId: '1M',
      name: '1 Month',
      durationMonths: 1,
      amount: 499,
      currency: 'INR',
      description: 'Try FixNear for 1 month. Add your services, get visible to customers, and receive bookings.',
      recommended: false
    },
    {
      planId: '3M',
      name: '3 Months',
      durationMonths: 3,
      amount: 899,
      currency: 'INR',
      description: 'Popular plan for growing providers. Add services, manage bookings, and stay visible for 3 months.',
      recommended: false
    },
    {
      planId: '1Y',
      name: '12 Months',
      durationMonths: 12,
      amount: 2299,
      currency: 'INR',
      description: 'Best value for full-year service. Add unlimited services, get bookings, and stay active for 12 months.',
      recommended: true
    }
  ];

  get plans(): SubscriptionPlan[] {
    const fromApi = this.subscriptionStatus?.plans;
    return fromApi && fromApi.length ? fromApi : this.fallbackPlans;
  }

  get subscriptionLoadFailed(): boolean {
    return !this.subscriptionStatus;
  }

  money(value: number): string {
    return `₹${Number(value || 0).toLocaleString('en-IN')}`;
  }

  mapUrl(
    address: string | null | undefined,
    latitude?: number | null,
    longitude?: number | null
  ): string {
    return mapsUrl(address, latitude, longitude);
  }

  hasExactPin(booking: ProviderBooking): boolean {
    return hasCoordinates(booking.latitude, booking.longitude);
  }

  prettyDate(value: string): string {
    if (!value) return '-';
    const date = new Date(value + 'T00:00:00');
    if (isNaN(date.getTime())) return value;
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  stars(rating: number): string {
    const value = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    return `${value}/5`;
  }

  private emptyProfileForm(): ProfileForm {
    return {
      businessName: '',
      description: '',
      serviceArea: '',
      address: '',
      phone: '',
      experience: 1,
      categoryId: null,
      serviceName: '',
      serviceDescription: '',
      serviceImageUrl: null,
      basePrice: 0
    };
  }

  private emptyServiceForm(): ServiceForm {
    return {
      id: null,
      categoryId: null,
      serviceName: '',
      description: '',
      imageUrl: null,
      basePrice: 0,
      isActive: true
    };
  }
}
