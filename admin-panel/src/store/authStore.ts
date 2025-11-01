import { create } from 'zustand';
import { AuthState, LoginCredentials } from '../types/auth';
import { apiService } from '../services/api';

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: localStorage.getItem('accessToken'),
  refreshToken: localStorage.getItem('refreshToken'),
  isAuthenticated: !!localStorage.getItem('accessToken'),
  isLoading: false,
  error: null,

  login: async (credentials: LoginCredentials) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await apiService.login(credentials.email, credentials.password);

      if (response.success && response.data) {
        const { user, accessToken, refreshToken } = response.data;

        // Verify user is admin
        if (user.role !== 'SUPER_ADMIN' && user.role !== 'AGENCY_ADMIN') {
          throw new Error('Access denied. Admin privileges required.');
        }

        // Store tokens
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);

        set({
          user,
          accessToken,
          refreshToken,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } else {
        throw new Error(response.error?.message || 'Login failed');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error?.message || error.message || 'Login failed';
      
      set({
        isLoading: false,
        error: errorMessage,
      });
      
      throw error;
    }
  },

  logout: () => {
    // Call logout API
    apiService.logout().catch(console.error);

    // Clear storage
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');

    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      error: null,
    });
  },

  refreshAuth: async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (!refreshToken) {
      set({ isAuthenticated: false });
      return;
    }

    try {
      const response = await apiService.refreshToken(refreshToken);
      const { accessToken: newAccessToken } = response.data;

      localStorage.setItem('accessToken', newAccessToken);

      set({
        accessToken: newAccessToken,
        isAuthenticated: true,
      });
    } catch (error) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
      });
    }
  },

  clearError: () => set({ error: null }),
}));
