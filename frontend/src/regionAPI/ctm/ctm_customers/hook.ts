// RegionAPI: Hook layer
// File: ctm\ctm_customers\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmCustomersAPI } from './api';
import type {
  CtmCustomerPhotoUploadPayload,
  CtmCustomerRecord,
  CtmCustomerUpsertPayload,
} from './types';

export const useCtmCustomers = () => {
  const [data, setData] = useState<CtmCustomerRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = async (customerCode?: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmCustomersAPI.listCustomers(customerCode);
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching customers:', err);
      // AbortError is expected when requests time out or get cancelled.
      // Avoid throwing from mount effects (prevents white screen from unhandled promises).
      if (err instanceof DOMException && err.name === 'AbortError') {
        return [];
      }
      setError('ไม่สามารถดึงข้อมูลลูกค้าได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createCustomer = async (payload: CtmCustomerUpsertPayload) => {
    setError(null);
    try {
      const created = await ctmCustomersAPI.createCustomer(payload);
      await fetchCustomers();
      return created;
    } catch (err) {
      console.error('Error creating customer:', err);
      throw err;
    }
  };

  const updateCustomer = async (id: number, payload: CtmCustomerUpsertPayload) => {
    setError(null);
    try {
      const updated = await ctmCustomersAPI.updateCustomer(id, payload);
      await fetchCustomers();
      return updated;
    } catch (err) {
      console.error('Error updating customer:', err);
      throw err;
    }
  };

  const deleteCustomer = async (id: number) => {
    setError(null);
    try {
      await ctmCustomersAPI.deleteCustomer(id);
      await fetchCustomers();
    } catch (err) {
      console.error('Error deleting customer:', err);
      throw err;
    }
  };

  const uploadCustomerPhoto = async (id: number, payload: CtmCustomerPhotoUploadPayload) => {
    setError(null);
    try {
      return await ctmCustomersAPI.uploadCustomerPhoto(id, payload);
    } catch (err) {
      console.error('Error uploading customer photo:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchCustomers().catch(() => {
      // Intentionally swallow errors here; hook state is updated via `error`.
    });
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    uploadCustomerPhoto,
  };
};

export * from './hooks';
