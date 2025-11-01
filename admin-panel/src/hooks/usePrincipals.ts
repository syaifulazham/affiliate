import { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { handleAuthError } from '../utils/auth';

export interface Principal {
  id: string;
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
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    products: number;
  };
}

export interface PrincipalFormData {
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
}

export const usePrincipals = () => {
  const [principals, setPrincipals] = useState<Principal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrincipals = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.getPrincipals();
      if (response.success) {
        setPrincipals(response.data);
      } else {
        setError(response.error?.message || 'Failed to fetch principals');
      }
    } catch (err: any) {
      handleAuthError(err);
      setError(err.response?.data?.error?.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getPrincipalById = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.getPrincipalById(id);
      if (response.success) {
        return response.data;
      } else {
        setError(response.error?.message || 'Failed to fetch principal');
        return null;
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'An error occurred');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createPrincipal = async (data: PrincipalFormData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.createPrincipal(data);
      if (response.success) {
        await fetchPrincipals(); // Refresh list
        return { success: true, data: response.data };
      } else {
        setError(response.error?.message || 'Failed to create principal');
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

  const updatePrincipal = async (id: string, data: Partial<PrincipalFormData>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.updatePrincipal(id, data);
      if (response.success) {
        await fetchPrincipals(); // Refresh list
        return { success: true, data: response.data };
      } else {
        setError(response.error?.message || 'Failed to update principal');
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

  const deletePrincipal = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.deletePrincipal(id);
      if (response.success) {
        await fetchPrincipals(); // Refresh list
        return { success: true };
      } else {
        setError(response.error?.message || 'Failed to delete principal');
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

  useEffect(() => {
    fetchPrincipals();
  }, []);

  return {
    principals,
    loading,
    error,
    fetchPrincipals,
    getPrincipalById,
    createPrincipal,
    updatePrincipal,
    deletePrincipal,
  };
};
