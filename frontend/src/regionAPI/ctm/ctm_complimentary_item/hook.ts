// RegionAPI: Hook layer
// File: ctm\ctm_complimentary_item\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmComplimentaryItemAPI } from './api';
import type { CtmComplimentaryItemRecord, CtmComplimentaryItemUpsertPayload } from './types';

export const useCtmComplimentaryItem = () => {
  const [data, setData] = useState<CtmComplimentaryItemRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmComplimentaryItemAPI.listComplimentaryItems();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer complimentary items:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmComplimentaryItemUpsertPayload) => {
    setError(null);
    try {
      await ctmComplimentaryItemAPI.createComplimentaryItem(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer complimentary items:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmComplimentaryItemUpsertPayload) => {
    setError(null);
    try {
      await ctmComplimentaryItemAPI.updateComplimentaryItem(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer complimentary items:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmComplimentaryItemAPI.deleteComplimentaryItem(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer complimentary items:', err);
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
