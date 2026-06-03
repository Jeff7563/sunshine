// RegionAPI: Hook layer
// File: ctm\ctm_address_type\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmAddressTypeAPI } from './api';
import type { CtmAddressTypeRecord, CtmAddressTypeUpsertPayload } from './types';

export const useCtmAddressType = () => {
  const [data, setData] = useState<CtmAddressTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmAddressTypeAPI.listAddressTypes();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer address types:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmAddressTypeUpsertPayload) => {
    setError(null);
    try {
      await ctmAddressTypeAPI.createAddressType(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer address type:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmAddressTypeUpsertPayload) => {
    setError(null);
    try {
      await ctmAddressTypeAPI.updateAddressType(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer address type:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmAddressTypeAPI.deleteAddressType(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer address type:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchItems,
    createItem,
    updateItem,
    deleteItem,
  };
};
