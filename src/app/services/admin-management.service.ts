import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AdminBooking, AdminCategory, AdminOverview, AdminProvider, AdminProviderSubscription, AdminServiceManage, AdminServiceRequest, AdminSubscriptionPlan, AdminUser } from 'src/models/provider';

@Injectable({ providedIn: 'root' })
export class AdminManagementService {
  private base = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  getServiceRequests(status = 'Pending'): Observable<AdminServiceRequest[]> {
    const params = new HttpParams().set('status', status);
    return this.http.get<AdminServiceRequest[]>(`${this.base}/service-requests`, { params })
      .pipe(catchError(() => of([])));
  }

  approveService(id: number, note = ''): Observable<AdminServiceRequest> {
    return this.http.put<AdminServiceRequest>(`${this.base}/service-requests/${id}/approve`, { note });
  }

  rejectService(id: number, note = ''): Observable<AdminServiceRequest> {
    return this.http.put<AdminServiceRequest>(`${this.base}/service-requests/${id}/reject`, { note });
  }

  getCustomers(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(`${this.base}/customers`).pipe(catchError(() => of([])));
  }

  getProviders(): Observable<AdminProvider[]> {
    return this.http.get<AdminProvider[]>(`${this.base}/providers`).pipe(catchError(() => of([])));
  }

  getUsers(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(`${this.base}/users`).pipe(catchError(() => of([])));
  }

  setUserActive(userId: number, isActive: boolean): Observable<any> {
    return this.http.put(`${this.base}/users/${userId}/active`, { isActive });
  }

  setUserRole(userId: number, role: string): Observable<any> {
    return this.http.put(`${this.base}/users/${userId}/role`, { role });
  }

  getOverview(): Observable<AdminOverview | null> {
    return this.http.get<AdminOverview>(`${this.base}/overview`).pipe(catchError(() => of(null)));
  }

  getBookings(status = 'All'): Observable<AdminBooking[]> {
    const params = new HttpParams().set('status', status);
    return this.http.get<AdminBooking[]>(`${this.base}/bookings`, { params }).pipe(catchError(() => of([])));
  }

  setBookingStatus(bookingId: number, status: string): Observable<any> {
    return this.http.put(`${this.base}/bookings/${bookingId}/status`, { status });
  }

  setProviderVerified(providerId: number, isVerified: boolean): Observable<any> {
    return this.http.put(`${this.base}/providers/${providerId}/verify`, { isActive: isVerified });
  }

  getCategories(): Observable<AdminCategory[]> {
    return this.http.get<AdminCategory[]>(`${this.base}/categories`).pipe(catchError(() => of([])));
  }
  createCategory(body: { name: string; description?: string; isActive: boolean }): Observable<AdminCategory> {
    return this.http.post<AdminCategory>(`${this.base}/categories`, body);
  }
  updateCategory(id: number, body: { name: string; description?: string; isActive: boolean }): Observable<AdminCategory> {
    return this.http.put<AdminCategory>(`${this.base}/categories/${id}`, body);
  }

  getAllServices(status = 'All'): Observable<AdminServiceManage[]> {
    const params = new HttpParams().set('status', status);
    return this.http.get<AdminServiceManage[]>(`${this.base}/services`, { params }).pipe(catchError(() => of([])));
  }
  createService(body: any): Observable<AdminServiceManage> {
    return this.http.post<AdminServiceManage>(`${this.base}/services`, body);
  }
  updateService(id: number, body: any): Observable<AdminServiceManage> {
    return this.http.put<AdminServiceManage>(`${this.base}/services/${id}`, body);
  }

  uploadServiceImage(file: File): Observable<{ imageUrl?: string; url?: string; secureUrl?: string }> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<{ imageUrl?: string; url?: string; secureUrl?: string }>(`${this.base}/upload/service-image`, form);
  }

  getProviderSubscriptions(status = 'All'): Observable<AdminProviderSubscription[]> {
    const params = new HttpParams().set('status', status);
    return this.http.get<AdminProviderSubscription[]>(`${this.base}/provider-subscriptions`, { params }).pipe(catchError(() => of([])));
  }

  getSubscriptionPlans(): Observable<AdminSubscriptionPlan[]> {
    return this.http.get<AdminSubscriptionPlan[]>(`${this.base}/subscription-plans`).pipe(catchError(() => of([])));
  }

  updateSubscriptionPlan(id: number, body: Partial<AdminSubscriptionPlan>): Observable<AdminSubscriptionPlan> {
    return this.http.put<AdminSubscriptionPlan>(`${this.base}/subscription-plans/${id}`, body);
  }
}