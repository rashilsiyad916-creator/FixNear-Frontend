import { Component, OnInit } from '@angular/core';
import {
  AdminBooking,
  AdminCategory,
  AdminOverview,
  AdminProvider,
  AdminProviderSubscription,
  AdminServiceManage,
  AdminServiceRequest,
  AdminSubscriptionPlan,
  AdminUser,
  CategoryRequest,
  CategoryRequestStatus
} from 'src/models/provider';
import { CategoryAdminService } from '../../services/category-admin.service';
import { AdminManagementService } from '../../services/admin-management.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { serviceImageUrl } from '../../shared/service-image';

type RequestFilter = CategoryRequestStatus | 'All' | string;
type AdminTab = 'overview' | 'bookings' | 'categories' | 'services' | 'manage-categories' | 'manage-services' | 'customers' | 'providers' | 'subscriptions' | 'users';

@Component({
  selector: 'app-admin-approvals',
  templateUrl: './admin-approvals.component.html',
  styleUrls: ['./admin-approvals.component.css']
})
export class AdminApprovalsComponent implements OnInit {
  tab: AdminTab = 'overview';
  loading = true;
  filter: RequestFilter = 'Pending';
  filters: RequestFilter[] = ['Pending', 'Approved', 'Rejected', 'All'];
  bookingFilters: string[] = ['All', 'Pending', 'Accepted', 'Completed', 'Cancelled'];
  bookingFilter = 'All';
  serviceFilter = 'All';
  subscriptionFilter = 'All';
  subscriptionFilters: string[] = ['All', 'Active', 'Expired', 'Pending'];

  overview: AdminOverview | null = null;
  bookings: AdminBooking[] = [];
  get pendingBookingsInList(): number { return this.bookings.filter(b => b.status === 'Pending').length; }
  pendingIndex(booking: AdminBooking): number {
    if (booking.status !== 'Pending') return 0;
    const pending = this.bookings.filter(b => b.status === 'Pending');
    return pending.findIndex(b => b.bookingId === booking.bookingId) + 1;
  }
  bookingServiceImage(booking: AdminBooking): string {
    return serviceImageUrl(booking.serviceImageUrl, booking.categoryName || booking.serviceName, booking.bookingId);
  }
  onBookingImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img) img.src = serviceImageUrl(null, 'General', 0);
  }
  requests: CategoryRequest[] = [];
  notes: Record<number, string> = {};
  busyId: number | null = null;

  serviceRequests: AdminServiceRequest[] = [];
  serviceNotes: Record<number, string> = {};
  serviceBusyId: number | null = null;

  customers: AdminUser[] = [];
  providers: AdminProvider[] = [];
  providerSubscriptions: AdminProviderSubscription[] = [];
  subscriptionPlans: AdminSubscriptionPlan[] = [];
  planBusyId: number | null = null;
  editingPlanId: number | null = null;
  editPlanDraft: AdminSubscriptionPlan | null = null;
  users: AdminUser[] = [];
  userBusyId: number | null = null;
  bookingBusyId: number | null = null;
  providerBusyId: number | null = null;

  // manage categories/services
  allCategories: AdminCategory[] = [];
  allServices: AdminServiceManage[] = [];
  editingCategory: AdminCategory | null = null;
  newCategory = { name: '', description: '', isActive: true };
  editingService: AdminServiceManage | null = null;
  serviceEditForm: any = null;
  showAddServiceForm = false;
  newService: any = { providerId: null, categoryId: null, serviceName: '', description: '', imageUrl: '', basePrice: 0, isActive: true, approvalStatus: 'Approved', adminNote: '' };
  categoryBusy = false;
  serviceManageBusy = false;
  addServiceBusy = false;
  serviceImageUploading = false;

  pendingCategoryCount = 0;
  pendingServiceCount = 0;
  pendingBookingCount = 0;
  showPendingPopup = false;
  popupDismissedKey = '';

  constructor(
    private admin: CategoryAdminService,
    private adminMgmt: AdminManagementService,
    private auth: AuthService,
    private toast: ToastService
  ) {}

  ngOnInit(): void { this.loadCounts(); this.load(); }

  private loadCounts(): void {
    this.adminMgmt.getOverview().subscribe({
      next: (d) => {
        this.overview = this.overview || d;
        if (d) {
          this.pendingCategoryCount = d.pendingCategoryRequests || 0;
          this.pendingServiceCount = d.pendingServiceRequests || 0;
          this.pendingBookingCount = d.pendingBookings || 0;
          this.checkPendingPopup(d);
        }
      }
    });
  }

  private checkPendingPopup(d: AdminOverview): void {
    const key = `${d.pendingBookings || 0}-${d.pendingCategoryRequests || 0}-${d.pendingServiceRequests || 0}`;
    const hasPending = (d.pendingBookings || 0) > 0 || (d.pendingCategoryRequests || 0) > 0 || (d.pendingServiceRequests || 0) > 0;
    if (hasPending && this.popupDismissedKey !== key) {
      this.showPendingPopup = true;
      this.popupDismissedKey = key;
    }
  }

  dismissPendingPopup(): void { this.showPendingPopup = false; }
  get isSuperAdmin(): boolean { return this.auth.currentUser?.role === 'SuperAdmin'; }

  setTab(tab: AdminTab): void {
    if (tab === 'users' && !this.isSuperAdmin) return;
    this.tab = tab;
    if (tab === 'bookings') this.bookingFilter = 'All';
    if (tab === 'categories' || tab === 'services') this.filter = 'Pending';
    if (tab === 'manage-services') this.serviceFilter = 'All';
    this.editingCategory = null; this.editingService = null; this.serviceEditForm = null; this.showAddServiceForm = false;
    this.load();
  }
  setFilter(filter: RequestFilter): void { if (this.filter === filter) return; this.filter = filter; this.load(); }
  setBookingFilter(filter: string): void { if (this.bookingFilter === filter) return; this.bookingFilter = filter; this.load(); }
  setServiceFilter(filter: string): void { if (this.serviceFilter === filter) return; this.serviceFilter = filter; this.load(); }
  setSubscriptionFilter(filter: string): void { if (this.subscriptionFilter === filter) return; this.subscriptionFilter = filter; this.load(); }

  load(): void {
    this.loading = true;
    if (this.tab === 'overview') { this.adminMgmt.getOverview().subscribe(d => { this.overview = d; if (d) { this.pendingCategoryCount = d.pendingCategoryRequests || 0; this.pendingServiceCount = d.pendingServiceRequests || 0; this.pendingBookingCount = d.pendingBookings || 0; this.checkPendingPopup(d); } this.loading = false; }); return; }
    if (this.tab === 'bookings') { this.adminMgmt.getBookings(this.bookingFilter).subscribe(i => { this.bookings = i; this.loading = false; }); return; }
    if (this.tab === 'categories') { const status = this.filter === 'All' ? '' : this.filter; this.admin.getRequests(status).subscribe(r => { this.requests = r; this.loading = false; }); return; }
    if (this.tab === 'services') { const status = this.filter === 'All' ? 'All' : this.filter; this.adminMgmt.getServiceRequests(status).subscribe(i => { this.serviceRequests = i; this.loading = false; }); return; }
    if (this.tab === 'manage-categories') { this.adminMgmt.getCategories().subscribe(i => { this.allCategories = i; this.loading = false; }); return; }
    if (this.tab === 'manage-services') { this.adminMgmt.getAllServices(this.serviceFilter).subscribe(i => { this.allServices = i; this.loading = false; }); this.adminMgmt.getCategories().subscribe(i => this.allCategories = i); this.adminMgmt.getProviders().subscribe(i => this.providers = i); return; }
    if (this.tab === 'customers') { this.adminMgmt.getCustomers().subscribe(i => { this.customers = i; this.loading = false; }); return; }
    if (this.tab === 'providers') { this.adminMgmt.getProviders().subscribe(i => { this.providers = i; this.loading = false; }); return; }
    if (this.tab === 'subscriptions') {
      this.adminMgmt.getSubscriptionPlans().subscribe(p => this.subscriptionPlans = p);
      this.adminMgmt.getProviderSubscriptions(this.subscriptionFilter).subscribe(i => { this.providerSubscriptions = i; this.loading = false; });
      return;
    }
    if (this.tab === 'users') { this.adminMgmt.getUsers().subscribe(i => { this.users = i; this.loading = false; }); return; }
  }

  approve(request: CategoryRequest): void { this.busyId = request.id; this.admin.approve(request.id, this.notes[request.id] || '').subscribe({ next: a => { this.busyId = null; this.toast.success(`"${a.name}" category approved.`); this.load(); this.loadCounts(); }, error: e => { this.busyId = null; this.toast.error(e?.error?.message || 'Could not approve.'); } }); }
  reject(request: CategoryRequest): void { this.busyId = request.id; this.admin.reject(request.id, this.notes[request.id] || '').subscribe({ next: r => { this.busyId = null; this.toast.info(`"${r.name}" rejected.`); this.load(); this.loadCounts(); }, error: e => { this.busyId = null; this.toast.error(e?.error?.message || 'Could not reject.'); } }); }
  approveService(item: AdminServiceRequest): void { this.serviceBusyId = item.id; this.adminMgmt.approveService(item.id, this.serviceNotes[item.id] || '').subscribe({ next: s => { this.serviceBusyId = null; this.toast.success(`"${s.serviceName}" approved.`); this.load(); this.loadCounts(); }, error: e => { this.serviceBusyId = null; this.toast.error(e?.error?.message || 'Could not approve.'); } }); }
  rejectService(item: AdminServiceRequest): void { this.serviceBusyId = item.id; this.adminMgmt.rejectService(item.id, this.serviceNotes[item.id] || '').subscribe({ next: s => { this.serviceBusyId = null; this.toast.info(`"${s.serviceName}" rejected.`); this.load(); this.loadCounts(); }, error: e => { this.serviceBusyId = null; this.toast.error(e?.error?.message || 'Could not reject.'); } }); }

  toggleUserActive(user: AdminUser): void { this.userBusyId = user.userId; this.adminMgmt.setUserActive(user.userId, !user.isActive).subscribe({ next: () => { this.userBusyId = null; this.toast.success(user.isActive ? 'User deactivated.' : 'User activated.'); this.load(); }, error: e => { this.userBusyId = null; this.toast.error(e?.error?.message || 'Could not update user.'); } }); }
  changeRole(user: AdminUser, role: string): void { if (!this.isSuperAdmin || !role || user.role === role) return; this.userBusyId = user.userId; this.adminMgmt.setUserRole(user.userId, role).subscribe({ next: () => { this.userBusyId = null; this.toast.success(`Role updated to ${role}.`); this.load(); }, error: e => { this.userBusyId = null; this.toast.error(e?.error?.message || 'Could not update role.'); } }); }
  setBookingStatus(b: AdminBooking, status: string): void { this.bookingBusyId = b.bookingId; this.adminMgmt.setBookingStatus(b.bookingId, status).subscribe({ next: () => { this.bookingBusyId = null; this.toast.success(`Booking #${b.bookingId} marked ${status}.`); this.load(); }, error: e => { this.bookingBusyId = null; this.toast.error(e?.error?.message || 'Could not update booking.'); } }); }
  toggleProviderVerified(p: AdminProvider): void { this.providerBusyId = p.providerId; this.adminMgmt.setProviderVerified(p.providerId, !p.isVerified).subscribe({ next: () => { this.providerBusyId = null; this.toast.success(p.isVerified ? 'Provider unverified.' : 'Provider verified.'); this.load(); }, error: e => { this.providerBusyId = null; this.toast.error(e?.error?.message || 'Could not update provider.'); } }); }
  deactivateProviderUser(p: AdminProvider): void { this.userBusyId = p.userId; this.adminMgmt.setUserActive(p.userId, !p.isActiveUser).subscribe({ next: () => { this.userBusyId = null; this.toast.success(p.isActiveUser ? 'Provider account deactivated.' : 'Provider account activated.'); this.load(); }, error: e => { this.userBusyId = null; this.toast.error(e?.error?.message || 'Could not update provider.'); } }); }

  // manage categories
  startEditCategory(c: AdminCategory): void { this.editingCategory = { ...c }; }
  cancelEditCategory(): void { this.editingCategory = null; }
  createCategory(): void {
    if (!this.newCategory.name.trim()) { this.toast.error('Category name is required.'); return; }
    this.categoryBusy = true;
    this.adminMgmt.createCategory({ name: this.newCategory.name.trim(), description: this.newCategory.description?.trim(), isActive: this.newCategory.isActive }).subscribe({
      next: c => { this.categoryBusy = false; this.toast.success(`Category "${c.name}" created.`); this.newCategory = { name: '', description: '', isActive: true }; this.load(); },
      error: e => { this.categoryBusy = false; this.toast.error(e?.error?.message || 'Could not create category.'); }
    });
  }
  saveCategory(): void {
    if (!this.editingCategory) return;
    this.categoryBusy = true;
    this.adminMgmt.updateCategory(this.editingCategory.categoryId, { name: this.editingCategory.name.trim(), description: (this.editingCategory.description || '').trim(), isActive: this.editingCategory.isActive }).subscribe({
      next: c => { this.categoryBusy = false; this.toast.success(`Category "${c.name}" updated.`); this.editingCategory = null; this.load(); },
      error: e => { this.categoryBusy = false; this.toast.error(e?.error?.message || 'Could not update category.'); }
    });
  }

  // manage services
  startEditService(s: AdminServiceManage): void {
    this.showAddServiceForm = false;
    this.editingService = s;
    this.serviceEditForm = { ...s, description: s.description || '', imageUrl: s.imageUrl || '', adminNote: s.adminNote || '' };
  }
  cancelEditService(): void { this.editingService = null; this.serviceEditForm = null; this.serviceImageUploading = false; }

  openAddService(): void {
    this.editingService = null; this.serviceEditForm = null;
    this.newService = { providerId: null, categoryId: null, serviceName: '', description: '', imageUrl: '', basePrice: 0, isActive: true, approvalStatus: 'Approved', adminNote: '' };
    this.showAddServiceForm = true;
    if (!this.allCategories.length) this.adminMgmt.getCategories().subscribe(i => this.allCategories = i);
    if (!this.providers.length) this.adminMgmt.getProviders().subscribe(i => this.providers = i);
  }
  cancelAddService(): void { this.showAddServiceForm = false; this.serviceImageUploading = false; }
  createService(): void {
    if (!this.newService.providerId) { this.toast.error('Please select a provider.'); return; }
    if (!this.newService.categoryId) { this.toast.error('Please select a category.'); return; }
    if (!this.newService.serviceName?.trim()) { this.toast.error('Service name is required.'); return; }
    if (Number(this.newService.basePrice) < 0) { this.toast.error('Base price cannot be negative.'); return; }
    this.addServiceBusy = true;
    const body = {
      providerId: Number(this.newService.providerId),
      categoryId: Number(this.newService.categoryId),
      serviceName: this.newService.serviceName.trim(),
      description: this.newService.description || '',
      imageUrl: this.newService.imageUrl || '',
      basePrice: Number(this.newService.basePrice),
      isActive: !!this.newService.isActive,
      approvalStatus: this.newService.approvalStatus || 'Approved',
      adminNote: this.newService.adminNote || ''
    };
    this.adminMgmt.createService(body).subscribe({
      next: s => { this.addServiceBusy = false; this.toast.success(`Service "${s.serviceName}" created.`); this.showAddServiceForm = false; this.load(); },
      error: e => { this.addServiceBusy = false; this.toast.error(e?.error?.message || 'Could not create service.'); }
    });
  }

  startEditPlan(plan: AdminSubscriptionPlan): void {
    this.editingPlanId = plan.subscriptionPlanId;
    this.editPlanDraft = { ...plan };
  }

  cancelEditPlan(): void {
    this.editingPlanId = null;
    this.editPlanDraft = null;
  }

  saveSubscriptionPlan(): void {
    const plan = this.editPlanDraft;
    if (!plan) return;
    this.planBusyId = plan.subscriptionPlanId;
    this.adminMgmt.updateSubscriptionPlan(plan.subscriptionPlanId, {
      name: plan.name,
      durationMonths: Number(plan.durationMonths),
      amount: Number(plan.amount),
      currency: plan.currency || 'INR',
      description: plan.description || '',
      recommended: !!plan.recommended,
      isActive: !!plan.isActive
    }).subscribe({
      next: updated => {
        const i = this.subscriptionPlans.findIndex(p => p.subscriptionPlanId === updated.subscriptionPlanId);
        if (i >= 0) this.subscriptionPlans[i] = updated;
        this.planBusyId = null;
        this.cancelEditPlan();
        this.toast.success(`${updated.name} plan updated.`);
      },
      error: err => {
        this.planBusyId = null;
        this.toast.error(err?.error?.message || 'Could not update plan.');
      }
    });
  }

  onServiceImageFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    const target = this.serviceEditForm ? this.serviceEditForm : (this.showAddServiceForm ? this.newService : null);
    if (!file || !target) return;
    if (!file.type.startsWith('image/')) { this.toast.error('Please select a valid image file.'); return; }
    this.serviceImageUploading = true;
    this.adminMgmt.uploadServiceImage(file).subscribe({
      next: (res: any) => {
        const url = res?.imageUrl || res?.secureUrl || res?.url || '';
        if (url) {
          target.imageUrl = url;
          this.toast.success('Image uploaded to Cloudinary.');
        } else {
          this.toast.error('Upload succeeded but no image URL returned.');
        }
        this.serviceImageUploading = false;
        if (input) input.value = '';
      },
      error: (e) => {
        this.serviceImageUploading = false;
        this.toast.error(e?.error?.message || 'Could not upload image to Cloudinary.');
        if (input) input.value = '';
      }
    });
  }
  saveServiceEdit(): void {
    if (!this.editingService || !this.serviceEditForm) return;
    this.serviceManageBusy = true;
    const body = {
      categoryId: Number(this.serviceEditForm.categoryId),
      serviceName: (this.serviceEditForm.serviceName || '').trim(),
      description: this.serviceEditForm.description || '',
      imageUrl: this.serviceEditForm.imageUrl || '',
      basePrice: Number(this.serviceEditForm.basePrice),
      isActive: !!this.serviceEditForm.isActive,
      approvalStatus: this.serviceEditForm.approvalStatus || 'Approved',
      adminNote: this.serviceEditForm.adminNote || ''
    };
    this.adminMgmt.updateService(this.editingService.id, body).subscribe({
      next: s => { this.serviceManageBusy = false; this.toast.success(`Service "${s.serviceName}" updated.`); this.editingService = null; this.serviceEditForm = null; this.load(); },
      error: e => { this.serviceManageBusy = false; this.toast.error(e?.error?.message || 'Could not update service.'); }
    });
  }
}