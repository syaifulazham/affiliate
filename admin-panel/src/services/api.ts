import axios, { AxiosInstance, AxiosError } from 'axios';
import { AuthResponse } from '../types/auth';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor - add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - handle token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError<any>) => {
        const originalRequest = error.config as any;

        // Check for invalid or expired token errors
        const isInvalidToken = error.response?.data?.error?.code === 'INVALID_TOKEN' ||
                               error.response?.data?.error?.message?.includes('Invalid or expired token') ||
                               error.response?.data?.error?.message?.includes('expired token');

        // Handle 401 Unauthorized or 403 with invalid token
        if ((error.response?.status === 401 || (error.response?.status === 403 && isInvalidToken)) && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
              const response = await this.refreshToken(refreshToken);
              const { accessToken, refreshToken: newRefreshToken } = response.data.data;

              localStorage.setItem('accessToken', accessToken);
              if (newRefreshToken) {
                localStorage.setItem('refreshToken', newRefreshToken);
              }
              originalRequest.headers.Authorization = `Bearer ${accessToken}`;

              return this.api(originalRequest);
            } else {
              // No refresh token - redirect to login
              console.log('No refresh token found - redirecting to login');
              localStorage.clear();
              window.location.href = '/login';
              return Promise.reject(error);
            }
          } catch (refreshError: any) {
            // Refresh failed - logout user
            console.error('Token refresh failed:', refreshError);
            localStorage.clear();
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        // If we get here and it's still an invalid token error, redirect
        if (isInvalidToken || error.response?.status === 401 || error.response?.status === 403) {
          console.log('Invalid or expired token detected - redirecting to login');
          localStorage.clear();
          window.location.href = '/login';
        }

        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/auth/login', {
      email,
      password,
    });
    return response.data;
  }

  async logout(): Promise<void> {
    await this.api.post('/auth/logout');
  }

  async refreshToken(refreshToken: string) {
    return this.api.post('/auth/refresh', { refreshToken });
  }

  // Principal Management
  async getPrincipals() {
    const response = await this.api.get('/admin/principals');
    return response.data;
  }

  async getPrincipalById(id: string) {
    const response = await this.api.get(`/admin/principals/${id}`);
    return response.data;
  }

  async createPrincipal(data: {
    name: string;
    code: string;
    email: string;
    phone: string;
    address?: string;
    city?: string;
    state?: string;
    postcode?: string;
    contactPerson?: string;
    description?: string;
    website?: string;
    isActive?: boolean;
  }) {
    const response = await this.api.post('/admin/principals', data);
    return response.data;
  }

  async updatePrincipal(id: string, data: {
    name?: string;
    code?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    postcode?: string;
    contactPerson?: string;
    description?: string;
    website?: string;
    isActive?: boolean;
  }) {
    const response = await this.api.put(`/admin/principals/${id}`, data);
    return response.data;
  }

  async deletePrincipal(id: string) {
    const response = await this.api.delete(`/admin/principals/${id}`);
    return response.data;
  }

  // Product Management
  async getProducts(filters?: {
    principalId?: string;
    category?: string;
    status?: string;
  }) {
    const response = await this.api.get('/admin/products', { params: filters });
    return response.data;
  }

  async getProductById(id: string) {
    const response = await this.api.get(`/admin/products/${id}`);
    return response.data;
  }

  async createProduct(data: {
    principalId: string;
    name: string;
    code: string;
    category: string;
    description?: string;
    baseCommissionRate: number;
    minCommissionRate?: number;
    maxCommissionRate?: number;
    status?: 'ACTIVE' | 'INACTIVE';
  }) {
    const response = await this.api.post('/admin/products', data);
    return response.data;
  }

  async updateProduct(id: string, data: {
    principalId?: string;
    name?: string;
    code?: string;
    category?: string;
    description?: string;
    baseCommissionRate?: number;
    minCommissionRate?: number;
    maxCommissionRate?: number;
    status?: 'ACTIVE' | 'INACTIVE';
  }) {
    const response = await this.api.put(`/admin/products/${id}`, data);
    return response.data;
  }

  async deleteProduct(id: string) {
    const response = await this.api.delete(`/admin/products/${id}`);
    return response.data;
  }

  async updateProductCustomFields(id: string, customFields: any[]) {
    const response = await this.api.put(`/admin/products/${id}/custom-fields`, { customFields });
    return response.data;
  }

  // Commission Rate endpoints
  async getCommissionRates(productId: string) {
    const response = await this.api.get(`/admin/products/${productId}/commission-rates`);
    return response.data;
  }

  async upsertCommissionRates(productId: string, tiers: Array<{ tierLevel: number; ratePercentage: number; fixedAmount?: number }>) {
    const response = await this.api.put(`/admin/products/${productId}/commission-rates`, { tiers });
    return response.data;
  }

  async deleteAllCommissionRates(productId: string) {
    const response = await this.api.delete(`/admin/products/${productId}/commission-rates`);
    return response.data;
  }

  // Dashboard endpoints
  async getDashboardStats() {
    const response = await this.api.get('/admin/dashboard/stats');
    return response.data;
  }

  async getRecentActivity(limit?: number) {
    const response = await this.api.get('/admin/dashboard/activity', {
      params: { limit }
    });
    return response.data;
  }

  // Members endpoints
  async getAllMembers(params?: { page?: number; limit?: number; status?: string; search?: string }) {
    const response = await this.api.get('/admin/members', { params });
    return response.data;
  }

  async getMemberById(memberId: string) {
    const response = await this.api.get(`/admin/members/${memberId}`);
    return response.data;
  }

  // Network endpoints
  async getMemberNetwork(memberId: string, uplineDepth?: number, downlineDepth?: number) {
    const response = await this.api.get(`/admin/members/${memberId}/network`, {
      params: { uplineDepth, downlineDepth }
    });
    return response.data;
  }

  async getNetworkUpline() {
    const response = await this.api.get('/network/upline');
    return response.data;
  }

  async getNetworkDownline(includeIndirect?: boolean) {
    const response = await this.api.get('/network/downline', {
      params: { includeIndirect }
    });
    return response.data;
  }

  async getNetworkTree(maxDepth?: number) {
    const response = await this.api.get('/network/tree', {
      params: { maxDepth }
    });
    return response.data;
  }

  async getNetworkStats() {
    const response = await this.api.get('/network/stats');
    return response.data;
  }

  // Admin Users endpoints
  async getAllAdminUsers(params?: { page?: number; limit?: number; role?: string; status?: string; search?: string }) {
    const response = await this.api.get('/admin/users', { params });
    return response.data;
  }

  async getUserById(userId: string) {
    const response = await this.api.get(`/admin/users/${userId}`);
    return response.data;
  }

  async createAdminUser(userData: {
    email: string;
    phone: string;
    password: string;
    role: string;
    firstName: string;
    lastName: string;
    identificationNo: string;
    address1?: string;
    city?: string;
    state?: string;
    postcode?: string;
  }) {
    const response = await this.api.post('/admin/users', userData);
    return response.data;
  }

  async updateUserStatus(userId: string, status: string) {
    const response = await this.api.patch(`/admin/users/${userId}/status`, { status });
    return response.data;
  }

  async deleteUser(userId: string) {
    const response = await this.api.delete(`/admin/users/${userId}`);
    return response.data;
  }

  // Get authenticated instance for other requests
  getApi() {
    return this.api;
  }
}

export const apiService = new ApiService();
export default apiService;
