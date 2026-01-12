// Shared types used across frontend and backend

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'coordinator' | 'volunteer' | 'member';
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface ApiError {
  error: string;
  message?: string;
  code?: string;
  status: number;
  timestamp: string;
}

export interface HealthResponse {
  status: 'ok' | 'error';
  timestamp: string;
  service: string;
  version: string;
}

export type UserRole = 'admin' | 'coordinator' | 'volunteer' | 'member';

