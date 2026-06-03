// RegionAPI: Hook layer
// File: ctm\ctm_card_citizen_type\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmCardCitizenTypeAPI } from './api';
import type { CtmCardCitizenTypeRecord, CtmCardCitizenTypeUpsertPayload } from './types';

export const useCtmCardCitizenType = () => {
  const [data, setData] = useState<CtmCardCitizenTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmCardCitizenTypeAPI.listCardCitizenTypes();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer citizen card types:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmCardCitizenTypeUpsertPayload) => {
    setError(null);
    try {
      await ctmCardCitizenTypeAPI.createCardCitizenType(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer citizen card type:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmCardCitizenTypeUpsertPayload) => {
    setError(null);
    try {
      await ctmCardCitizenTypeAPI.updateCardCitizenType(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer citizen card type:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmCardCitizenTypeAPI.deleteCardCitizenType(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer citizen card type:', err);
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
