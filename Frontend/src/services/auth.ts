import api from './api';
import { User } from '@/types/auth';

interface SignupData {
  email: string;
  password: string;
  name: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export const authService = {
  async signup(data: SignupData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/v1/auth/signup', data);
    return response.data;
  },

  async login(data: LoginData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/v1/auth/login', data);
    return response.data;
  },

  async validateToken(token: string): Promise<User> {
    // Set token temporarily to test it
    const originalToken = localStorage.getItem('token');
    localStorage.setItem('token', token);

    try {
      // Get user info with the token
      const response = await api.get<User>('/api/v1/auth/me');
      return response.data;
    } catch (error) {
      // Restore original token on failure
      if (originalToken) {
        localStorage.setItem('token', originalToken);
      } else {
        localStorage.removeItem('token');
      }
      throw new Error('Invalid token');
    }
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};
