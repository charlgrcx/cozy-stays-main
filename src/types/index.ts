// API Types for Condo Rental Application

export interface Room {
  _id: string;
  title: string;
  description: string;
  pricePerNight: number;
  amenities: string[];
  rules: string;
  locationText: string;
  updatedAt: string;
}

export interface RoomImage {
  _id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt: string;
}

export interface BookingRequest {
  _id: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  fullName: string;
  email: string;
  phone: string;
  message?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  adminNote?: string;
  createdAt: string;
}

export interface BlockedDate {
  _id: string;
  startDate: string;
  endDate: string;
  reason?: string;
  createdAt: string;
}

export interface User {
  _id: string;
  email: string;
  role: 'ADMIN' | 'STAFF';
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  userId: string;
  userEmail?: string;
  action: string;
  targetCollection: string;
  targetId?: string;
  ip: string;
  createdAt: string;
}

export interface BookingFormData {
  checkIn: string;
  checkOut: string;
  guests: number;
  fullName: string;
  email: string;
  phone: string;
  message?: string;
}

export interface CreateUserData {
  email: string;
  password: string;
  role: 'ADMIN' | 'STAFF';
}

export interface RoomUpdateData {
  title: string;
  description: string;
  pricePerNight: number;
  amenities: string[];
  rules: string;
  locationText: string;
}

export interface BlockedDateCreate {
  startDate: string;
  endDate: string;
  reason?: string;
}

export interface StatusUpdate {
  status: BookingRequest['status'];
  adminNote?: string;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string>;
}

export interface AuthUser {
  _id: string;
  email: string;
  role: 'ADMIN' | 'STAFF';
}
