import axios, { AxiosError } from 'axios';
import { API_BASE_URL } from '@/utils/constants';
import toast from 'react-hot-toast';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ detail?: string; message?: string }>) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Clear auth state on 401 or 403
      localStorage.removeItem('token');
      localStorage.removeItem('auth-storage');
      
      // Only redirect if not already on login page
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
        toast.error('Session expired. Please login again.');
      }
    } else if (error.response?.status === 404) {
      toast.error('Resource not found.');
    } else if (error.response?.status && error.response.status >= 500) {
      toast.error('Server error. Please try again later.');
    } else {
      const message =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        'An error occurred';
      toast.error(message);
    }
    return Promise.reject(error);
  }
);

export default api;
