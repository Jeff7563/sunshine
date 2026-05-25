// RegionAPI: Hook layer
// File: ctm\ctm_residential_type\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmResidentialTypeAPI } from './api';
import type { CtmResidentialTypeRecord, CtmResidentialTypeUpsertPayload } from './types';

export const useCtmResidentialType = () => {
  const [data, setData] = useState<CtmResidentialTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmResidentialTypeAPI.listResidentialTypes();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer residential types:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmResidentialTypeUpsertPayload) => {
    setError(null);
    try {
      await ctmResidentialTypeAPI.createResidentialType(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer residential types:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmResidentialTypeUpsertPayload) => {
    setError(null);
    try {
      await ctmResidentialTypeAPI.updateResidentialType(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer residential types:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmResidentialTypeAPI.deleteResidentialType(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer residential types:', err);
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
