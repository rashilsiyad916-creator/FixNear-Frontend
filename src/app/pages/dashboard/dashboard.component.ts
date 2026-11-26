import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Booking } from 'src/models/provider';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { FixnearService } from '../../services/fixnear.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  bookings$: Observable<Booking[]>;
  uploadingPhoto = false;

  constructor(
    public authService: AuthService,
    public fixnearService: FixnearService,
    private toast: ToastService
  ) {
    this.bookings$ = this.fixnearService.bookings$;
  }

  ngOnInit(): void {
    this.fixnearService.loadBookings();
    this.fixnearService.loadProviders().subscribe();
  }

  getPendingCount(): number {
    const bookings = (this.fixnearService as any).bookingsSubject?.value || [];
    return bookings.filter((b: Booking) => b.status === 'Pending').length;
  }

  isCustomer(): boolean {
    return this.authService.currentUser?.role === 'Customer';
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploadingPhoto = true;
    this.authService.uploadProfilePhoto(file).subscribe({
      next: () => { this.uploadingPhoto = false; this.toast.success('Profile photo updated.'); input.value = ''; },
      error: (err) => { this.uploadingPhoto = false; this.toast.error(err?.error?.message || 'Could not upload photo.'); input.value = ''; }
    });
  }
}
