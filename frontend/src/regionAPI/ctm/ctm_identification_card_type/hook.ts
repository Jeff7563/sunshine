// RegionAPI: Hook layer
// File: ctm\ctm_identification_card_type\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmIdentificationCardTypeAPI } from './api';
import type { CtmIdentificationCardTypeRecord, CtmIdentificationCardTypeUpsertPayload } from './types';

export const useCtmIdentificationCardType = () => {
  const [data, setData] = useState<CtmIdentificationCardTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmIdentificationCardTypeAPI.listIdentificationCardTypes();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer identification card types:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmIdentificationCardTypeUpsertPayload) => {
    setError(null);
    try {
      await ctmIdentificationCardTypeAPI.createIdentificationCardType(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer identification card types:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmIdentificationCardTypeUpsertPayload) => {
    setError(null);
    try {
      await ctmIdentificationCardTypeAPI.updateIdentificationCardType(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer identification card types:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmIdentificationCardTypeAPI.deleteIdentificationCardType(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer identification card types:', err);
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
