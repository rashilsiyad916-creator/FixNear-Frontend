
export interface ServiceCategory {
  id: number;
  name: string;
  icon: string;
  description: string;
}

export interface ProviderServiceSummary {
  id: number;
  categoryId: number;
  category: string;
  serviceName: string;
  description: string;
  imageUrl?: string | null;
  basePrice: number;
}

export interface Provider {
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
  services?: ProviderServiceSummary[];
  /** Every category this provider has an active service in. */
  categories?: string[];
}

export interface Booking {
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
  status: 'Pending' | 'Accepted' | 'Completed' | 'Cancelled';
  hasReview?: boolean;
  amount?: number;
  paymentStatus?: 'Pending' | 'Paid' | 'Failed' | string;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  paidAt?: string | null;
}

export interface RazorpayOrderResponse {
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

export interface VerifyRazorpayPaymentRequest {
  bookingId: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface Review {
  id: number;
  providerId: number;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface ProviderServiceOffering {
  id: number;
  categoryId: number;
  categoryName: string;
  serviceName: string;
  description: string;
  imageUrl?: string | null;
  basePrice: number;
  isActive: boolean;
  bookingCount: number;
  approvalStatus?: 'Pending' | 'Approved' | 'Rejected' | string;
  adminNote?: string | null;
  reviewedAt?: string | null;
}

export interface AdminServiceRequest {
  id: number;
  providerId: number;
  providerName: string;
  providerArea: string;
  categoryId: number;
  categoryName: string;
  serviceName: string;
  description: string;
  imageUrl?: string | null;
  basePrice: number;
  isActive: boolean;
  approvalStatus: 'Pending' | 'Approved' | 'Rejected' | string;
  adminNote?: string | null;
  reviewedAt?: string | null;
}

export interface AdminUser {
  userId: number;
  fullName: string;
  email: string;
  phone?: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
  providerId?: number | null;
  businessName?: string | null;
}

export interface AdminProvider {
  providerId: number;
  userId: number;
  fullName: string;
  email: string;
  phone?: string | null;
  businessName: string;
  serviceArea: string;
  address: string;
  isVerified: boolean;
  available: boolean;
  isActiveUser: boolean;
  totalServices: number;
  approvedServices: number;
  pendingServices: number;
}

export interface AdminBooking {
  bookingId: number;
  customerId: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  providerId: number;
  providerName: string;
  providerArea: string;
  providerServiceId: number;
  serviceName: string;
  categoryName: string;
  serviceImageUrl?: string | null;
  price: number;
  scheduledAt: string;
  address: string;
  problemDescription: string;
  status: string;
  createdAt: string;
}

export interface AdminOverview {
  totalUsers: number;
  totalCustomers: number;
  totalProviders: number;
  totalAdmins: number;
  totalBookings: number;
  pendingBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalServices: number;
  pendingServiceRequests: number;
  pendingCategoryRequests: number;
  totalRevenue: number;
  weeklyRevenue?: number;
}

export interface AdminCategory {
  categoryId: number;
  name: string;
  description?: string | null;
  isActive: boolean;
  serviceCount: number;
}

export interface AdminServiceManage {
  id: number;
  providerId: number;
  providerName: string;
  categoryId: number;
  categoryName: string;
  serviceName: string;
  description: string;
  imageUrl?: string | null;
  basePrice: number;
  isActive: boolean;
  approvalStatus: string;
  adminNote?: string | null;
  bookingCount: number;
}

export interface ProviderServiceRequest {
  categoryId: number;
  serviceName: string;
  description: string;
  imageUrl?: string | null;
  basePrice: number;
  isActive: boolean;
}

export interface ProviderProfile {
  id: number;
  userId: number;
  businessName: string;
  description: string;
  serviceArea: string;
  address: string;
  image: string;
  email: string;
  phone: string;
  experience: number;
  verified: boolean;
  available: boolean;
  rating: number;
  reviewCount: number;
  activeServices: number;
}

export interface ProviderProfileRequest {
  businessName: string;
  description: string;
  serviceArea: string;
  address: string;
  image?: string;
  phone?: string;
  experience: number;
  available?: boolean;
  categoryId?: number;
  serviceName?: string;
  serviceDescription?: string;
  serviceImageUrl?: string | null;
  basePrice?: number;
}

export interface ProviderBooking {
  id: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  service: string;
  price: number;
  date: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  problem: string;
  status: 'Pending' | 'Accepted' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface ProviderStats {
  totalBookings: number;
  pendingBookings: number;
  acceptedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  todayBookings: number;
  totalEarnings: number;
  activeServices: number;
  totalServices: number;
  averageRating: number;
  reviewCount: number;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  userId: number;
  fullName: string;
  email: string;
  role: string;
  profileImage?: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  role: string;
}

/** Response contract shared by every Cloudinary-backed upload endpoint. */
export interface ImageUploadResponse {
  imageUrl: string;
  url?: string;
  secureUrl?: string;
  publicId: string;
  format: string;
  resourceType?: string;
  width: number;
  height: number;
  bytes: number;
  folder: string;
  success?: boolean;
  message?: string;
  createdAt?: string;
}

export type CategoryRequestStatus = 'Pending' | 'Approved' | 'Rejected';

export interface CategoryRequest {
  id: number;
  providerId: number;
  providerName: string;
  name: string;
  description: string;
  status: CategoryRequestStatus;
  adminNote: string;
  createdAt: string;
  reviewedAt: string | null;
}

export interface CreateCategoryRequest {
  name: string;
  description: string;
}


export interface SubscriptionPlan {
  planId: string;
  name: string;
  durationMonths: number;
  amount: number;
  currency: string;
  description: string;
  recommended: boolean;
}

export interface ProviderSubscription {
  subscriptionId: number;
  planId: string;
  planName: string;
  durationMonths: number;
  amount: number;
  currency: string;
  status: string;
  paidAt?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  isActive: boolean;
}

export interface ProviderSubscriptionStatusResponse {
  hasActiveSubscription: boolean;
  currentSubscription?: ProviderSubscription | null;
  history: ProviderSubscription[];
  plans: SubscriptionPlan[];
}

export interface ProviderSubscriptionOrderResponse {
  subscriptionId: number;
  planId: string;
  planName: string;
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

export interface AdminProviderSubscription {
  subscriptionId: number;
  providerId: number;
  providerName: string;
  providerEmail: string;
  providerPhone?: string | null;
  businessName: string;
  planId: string;
  planName: string;
  durationMonths: number;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
  paidAt?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  isActive: boolean;
}

export interface AdminSubscriptionPlan {
  subscriptionPlanId: number;
  planId: string;
  name: string;
  durationMonths: number;
  amount: number;
  currency: string;
  description: string;
  recommended: boolean;
  isActive: boolean;
}
