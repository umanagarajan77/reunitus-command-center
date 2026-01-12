// Common types for the application

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'coordinator' | 'volunteer' | 'member';
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface ApiError {
  message: string;
  code?: string;
  status: number;
}

