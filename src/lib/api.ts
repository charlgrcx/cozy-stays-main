// API Client for Condo Rental Application
// Configure API_BASE_URL in your .env file

import type {
  Room,
  RoomImage,
  BookingRequest,
  BlockedDate,
  User,
  AuditLog,
  BookingFormData,
  CreateUserData,
  RoomUpdateData,
  BlockedDateCreate,
  StatusUpdate,
  AuthUser,
} from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

let csrfToken: string | null = null;

// Fetch CSRF token
async function fetchCsrfToken(): Promise<string> {
  if (csrfToken) return csrfToken;
  
  const response = await fetch(`${API_BASE_URL}/csrf`, {
    credentials: 'include',
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch CSRF token');
  }
  
  const data = await response.json();
  csrfToken = data.csrfToken;
  return csrfToken!;
}

// Clear CSRF token (call on logout)
export function clearCsrfToken() {
  csrfToken = null;
}

// Base fetch with credentials and CSRF
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  // Add CSRF token for mutating requests
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(options.method || '')) {
    const token = await fetchCsrfToken();
    (headers as Record<string, string>)['X-CSRF-Token'] = token;
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

// File upload fetch
async function apiUpload<T>(
  endpoint: string,
  formData: FormData
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = await fetchCsrfToken();

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'X-CSRF-Token': token,
    },
    body: formData,
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Upload failed' }));
    throw new Error(error.message || 'Upload failed');
  }

  return response.json();
}

// ============ PUBLIC API ============

export const publicApi = {
  getRoom: () => apiFetch<Room>('/room'),
  
  getPhotos: () => apiFetch<RoomImage[]>('/photos'),
  
  getAvailability: () => apiFetch<BlockedDate[]>('/availability'),
  
  submitBooking: (data: BookingFormData) =>
    apiFetch<{ message: string; confirmationId: string }>('/booking', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ============ AUTH API ============

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<{ user: AuthUser }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  
  logout: () => {
    clearCsrfToken();
    return apiFetch<{ message: string }>('/admin/logout', {
      method: 'POST',
    });
  },
  
  me: () => apiFetch<AuthUser>('/admin/me'),
};

// ============ ADMIN API ============

export const adminApi = {
  // Room
  updateRoom: (data: RoomUpdateData) =>
    apiFetch<Room>('/admin/room', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  // Photos
  uploadPhoto: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiUpload<RoomImage>('/admin/photos', formData);
  },
  
  deletePhoto: (id: string) =>
    apiFetch<{ message: string }>(`/admin/photos/${id}`, {
      method: 'DELETE',
    }),

  // Bookings
  getBookings: (status?: string) => {
    const query = status ? `?status=${status}` : '';
    return apiFetch<BookingRequest[]>(`/admin/bookings${query}`);
  },
  
  updateBookingStatus: (id: string, data: StatusUpdate) =>
    apiFetch<BookingRequest>(`/admin/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  // Blocked Dates
  getBlockedDates: () => apiFetch<BlockedDate[]>('/admin/blocked-dates'),
  
  addBlockedDate: (data: BlockedDateCreate) =>
    apiFetch<BlockedDate>('/admin/blocked-dates', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  deleteBlockedDate: (id: string) =>
    apiFetch<{ message: string }>(`/admin/blocked-dates/${id}`, {
      method: 'DELETE',
    }),

  // Users (ADMIN only)
  getUsers: () => apiFetch<User[]>('/admin/users'),
  
  createUser: (data: CreateUserData) =>
    apiFetch<User>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Audit Logs (ADMIN only)
  getAuditLogs: () => apiFetch<AuditLog[]>('/admin/audit-logs'),
};
