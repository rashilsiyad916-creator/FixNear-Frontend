import { Component, OnInit } from '@angular/core';
import { Observable, firstValueFrom } from 'rxjs';
import { Booking } from 'src/models/provider';
import { FixnearService } from '../../services/fixnear.service';
import { ToastService } from '../../services/toast.service';
import { titleCase } from '../../shared/text-case';
import { mapsUrl, hasCoordinates } from '../../shared/maps';
import { serviceImageUrl } from '../../shared/service-image';

@Component({
  selector: 'app-my-bookings',
  templateUrl: './my-bookings.component.html',
  styleUrls: ['./my-bookings.component.css']
})
export class MyBookingsComponent implements OnInit {
  bookings$: Observable<Booking[]>;
  bookingsLoading$: Observable<boolean>;
  statusFilter: 'All' | 'Pending' | 'Accepted' | 'Completed' | 'Cancelled' = 'All';
  statusTabs: Array<'All' | 'Pending' | 'Accepted' | 'Completed' | 'Cancelled'> = [
    'All',
    'Pending',
    'Accepted',
    'Completed',
    'Cancelled'
  ];

  readonly stars = [1, 2, 3, 4, 5];
  reviewingId: number | null = null;
  reviewRating = 0;
  reviewComment = '';
  reviewSubmitting = false;
  private reviewedIds = new Set<number>();
  payingId: number | null = null;

  constructor(
    private fixnearService: FixnearService,
    private toast: ToastService
  ) {
    this.bookings$ = this.fixnearService.bookings$;
    this.bookingsLoading$ = this.fixnearService.bookingsLoading$;
  }

  ngOnInit(): void {
    this.fixnearService.loadBookings(true);
  }

  getServiceIcon(service: string): string {
    const icons: Record<string, string> = {
      'Electrician': '⚡',
      'Plumber': '🔧',
      'Mechanic': '🚗',
      'Appliance Repair': '🛠️'
    };
    return icons[service] || '🔧';
  }

  serviceImage(booking: Booking): string {
    return serviceImageUrl(booking.serviceImageUrl, booking.category || booking.service, booking.providerId);
  }

  onServiceImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
    const fallback = img.nextElementSibling as HTMLElement | null;
    if (fallback) fallback.style.setProperty('display', 'grid', 'important');
  }

  formatService(name: string): string {
    return titleCase(name);
  }

  mapUrl(
    address: string | null | undefined,
    latitude?: number | null,
    longitude?: number | null
  ): string {
    return mapsUrl(address, latitude, longitude);
  }

  hasExactPin(booking: Booking): boolean {
    return hasCoordinates(booking.latitude, booking.longitude);
  }

  hasReview(booking: Booking): boolean {
    return !!booking.hasReview || this.reviewedIds.has(booking.id);
  }

  canReview(booking: Booking): boolean {
    return booking.status === 'Completed' && !this.hasReview(booking);
  }

  startReview(booking: Booking): void {
    this.reviewingId = booking.id;
    this.reviewRating = 0;
    this.reviewComment = '';
  }

  cancelReview(): void {
    this.reviewingId = null;
    this.reviewRating = 0;
    this.reviewComment = '';
  }

  setRating(value: number): void {
    this.reviewRating = value;
  }

  get ratingLabel(): string {
    switch (this.reviewRating) {
      case 1: return 'Not great';
      case 2: return 'Could be better';
      case 3: return 'Good';
      case 4: return 'Great';
      case 5: return 'Excellent';
      default: return 'Tap a star to rate';
    }
  }

  submitReview(booking: Booking): void {
    if (!this.reviewRating) {
      this.toast.error('Choose a star rating first.');
      return;
    }

    this.reviewSubmitting = true;
    this.fixnearService
      .submitReview(booking.id, this.reviewRating, this.reviewComment.trim())
      .subscribe({
        next: () => {
          this.reviewSubmitting = false;
          this.reviewedIds.add(booking.id);
          this.reviewingId = null;
          this.toast.success('Thank you! Your review is now live.');
        },
        error: err => {
          this.reviewSubmitting = false;
          this.toast.error(
            err?.error?.message || 'Could not submit your review. Please try again.'
          );
        }
      });
  }

  isPaid(booking: Booking): boolean {
    return (booking.paymentStatus || '').toLowerCase() === 'paid';
  }

  canPay(booking: Booking): boolean {
    return !this.isPaid(booking) && booking.status === 'Completed';
  }

  async payNow(booking: Booking): Promise<void> {
    if (!this.canPay(booking) || this.payingId) return;
    this.payingId = booking.id;
    try {
      const order = await firstValueFrom(this.fixnearService.createRazorpayOrder(booking.id));
      if (!order) throw new Error('Could not create payment order');

      // Dev/test mode: placeholder Razorpay keys cannot open real checkout.
      if (this.fixnearService.isPlaceholderRazorpayKey(order.keyId)) {
        await firstValueFrom(this.fixnearService.verifyRazorpayPayment({
          bookingId: booking.id,
          razorpayOrderId: order.orderId,
          razorpayPaymentId: `pay_dev_${booking.id}_${Date.now()}`,
          razorpaySignature: 'PLAYWRIGHT_TEST_SIGNATURE'
        }));
        this.payingId = null;
        this.toast.success('Payment successful (test mode)!');
        this.fixnearService.loadBookings(true);
        return;
      }

      const scriptLoaded = await this.fixnearService.loadRazorpayScript();
      if (!scriptLoaded || !(window as any).Razorpay) throw new Error('Razorpay checkout could not be loaded. Check your connection or Razorpay configuration.');

      const options: any = {
        key: order.keyId,
        amount: order.amountPaise,
        currency: order.currency || 'INR',
        name: order.companyName || 'FixNear',
        description: order.description || 'Service booking payment',
        order_id: order.orderId,
        prefill: { name: order.prefillName || '', email: order.prefillEmail || '', contact: order.prefillContact || '' },
        theme: { color: '#1f4d3a' },
        handler: (response: any) => {
          this.fixnearService.verifyRazorpayPayment({
            bookingId: booking.id,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature
          }).subscribe({
            next: () => { this.payingId = null; this.toast.success('Payment successful!'); this.fixnearService.loadBookings(true); },
            error: (err) => { this.payingId = null; this.toast.error(err?.error?.message || 'Payment verification failed.'); this.fixnearService.loadBookings(true); }
          });
        },
        modal: { ondismiss: () => { this.payingId = null; this.toast.info('Payment cancelled.'); } }
      };
      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', (resp: any) => {
        this.payingId = null;
        this.toast.error(resp?.error?.description || 'Payment failed. Please try again.');
      });
      rzp.open();
    } catch (e: any) {
      this.payingId = null;
      this.toast.error(e?.message || 'Could not start payment.');
    }
  }

  setStatusFilter(status: 'All' | 'Pending' | 'Accepted' | 'Completed' | 'Cancelled'): void {
    this.statusFilter = status;
  }

  filterBookings(bookings: Booking[]): Booking[] {
    if (this.statusFilter === 'All') {
      return bookings;
    }
    return bookings.filter(b => b.status === this.statusFilter);
  }

  countByStatus(bookings: Booking[], status: string): number {
    if (status === 'All') {
      return bookings.length;
    }
    return bookings.filter(b => b.status === status).length;
  }

  cancelBooking(id: number): void {
    this.fixnearService.cancelBooking(id).subscribe({
      next: () => this.toast.info('Booking cancelled.'),
      error: err =>
        this.toast.error(
          err?.error?.message || 'Could not cancel the booking.'
        )
    });
  }

  trackByBooking(index: number, item: Booking): number { return item?.id ?? index; }
  trackByStatus(index: number, item: string): string { return item || index.toString(); }
  trackByStar(index: number, item: number): number { return item ?? index; }
}
