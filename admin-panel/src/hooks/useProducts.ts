import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

export interface Product {
  id: string;
  principalId: string;
  name: string;
  code: string;
  category: string;
  description?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
  principal?: {
    id: string;
    name: string;
    code: string;
  };
  commissionRates?: Array<{
    id: string;
    tierLevel: number;
    ratePercentage: string;
    fixedAmount?: string;
    isActive: boolean;
  }>;
}

export interface ProductFormData {
  principalId: string;
  name: string;
  code: string;
  category: string;
  description?: string;
  baseCommissionRate: number;
  minCommissionRate?: number;
  maxCommissionRate?: number;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface ProductFilters {
  principalId?: string;
  category?: string;
  status?: string;
}

export const useProducts = (initialFilters?: ProductFilters) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ProductFilters>(initialFilters || {});

  const fetchProducts = async (newFilters?: ProductFilters) => {
    setLoading(true);
    setError(null);
    try {
      const appliedFilters = newFilters || filters;
      const response = await apiService.getProducts(appliedFilters);
      if (response.success) {
        setProducts(response.data);
      } else {
        setError(response.error?.message || 'Failed to fetch products');
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getProductById = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.getProductById(id);
      if (response.success) {
        return response.data;
      } else {
        setError(response.error?.message || 'Failed to fetch product');
        return null;
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'An error occurred');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createProduct = async (data: ProductFormData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.createProduct(data);
      if (response.success) {
        await fetchProducts(); // Refresh list
        return { success: true, data: response.data };
      } else {
        setError(response.error?.message || 'Failed to create product');
        return { success: false, error: response.error?.message };
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error?.message || 'An error occurred';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const updateProduct = async (id: string, data: Partial<ProductFormData>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.updateProduct(id, data);
      if (response.success) {
        await fetchProducts(); // Refresh list
        return { success: true, data: response.data };
      } else {
        setError(response.error?.message || 'Failed to update product');
        return { success: false, error: response.error?.message };
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error?.message || 'An error occurred';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.deleteProduct(id);
      if (response.success) {
        await fetchProducts(); // Refresh list
        return { success: true };
      } else {
        setError(response.error?.message || 'Failed to delete product');
        return { success: false, error: response.error?.message };
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error?.message || 'An error occurred';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const updateFilters = (newFilters: ProductFilters) => {
    setFilters(newFilters);
    fetchProducts(newFilters);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return {
    products,
    loading,
    error,
    filters,
    fetchProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    updateFilters,
  };
};
