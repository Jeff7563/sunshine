import { useState, useCallback } from 'react';
import { BkPassbookAPI } from './api';
import type { BkPassbookRecord, BkPassbookUpsertUpsertPayload } from './types';

export const useBkPassbook = () => {
  const [data, setData] = useState<BkPassbookRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await BkPassbookAPI.listBkPassbook();
      setData(items);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch passbooks'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createItem = useCallback(async (payload: BkPassbookUpsertUpsertPayload) => {
    try {
      const newItem = await BkPassbookAPI.createBkPassbook(payload);
      setData(prev => [...prev, newItem]);
      return newItem;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to create passbook'));
      throw err;
    }
  }, []);

  const updateItem = useCallback(async (id: number, payload: BkPassbookUpsertUpsertPayload) => {
    try {
      const updatedItem = await BkPassbookAPI.updateBkPassbook(id, payload);
      setData(prev => prev.map(item => (item.bk_passbook_id === bk_passbook_id ? updatedItem : item)));
      return updatedItem;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update passbook'));
      throw err;
    }
  }, []);

  const deleteItem = useCallback(async (id: number) => {
    try {
      await BkPassbookAPI.deleteBkPassbook(id);
      setData(prev => prev.filter(item => item.bk_passbook_id !== bk_passbook_id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete passbook'));
      throw err;
    }
  }, []);

  return {
    data,
    loading,
    error,
    fetchAll,
    createItem,
    updateItem,
    deleteItem,
  };
};
