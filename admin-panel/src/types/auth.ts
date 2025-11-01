export interface User {
  id: string;
  email: string;
  role: 'SUPER_ADMIN' | 'AGENCY_ADMIN' | 'AFFILIATE_MEMBER' | 'VIEWER';
  profile?: {
    firstName: string;
    lastName: string;
    avatarUrl?: string;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  data?: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
  error?: {
    code: string;
    message: string;
  };
  message?: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  refreshAuth: () => Promise<void>;
  clearError: () => void;
}
