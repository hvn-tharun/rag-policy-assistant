export interface User {
  user_id: string;
  role: 'admin' | 'user';
  name?: string;
  email?: string;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export interface LoginCredentials {
  token: string;
}
