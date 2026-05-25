// RegionAPI: Hook layer
// File: ctm\ctm_marital_status\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmMaritalStatusAPI } from './api';
import type { CtmMaritalStatusRecord, CtmMaritalStatusUpsertPayload } from './types';

export const useCtmMaritalStatus = () => {
  const [data, setData] = useState<CtmMaritalStatusRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmMaritalStatusAPI.listMaritalStatuses();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer marital statuses:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmMaritalStatusUpsertPayload) => {
    setError(null);
    try {
      await ctmMaritalStatusAPI.createMaritalStatus(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer marital statuses:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmMaritalStatusUpsertPayload) => {
    setError(null);
    try {
      await ctmMaritalStatusAPI.updateMaritalStatus(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer marital statuses:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmMaritalStatusAPI.deleteMaritalStatus(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer marital statuses:', err);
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
