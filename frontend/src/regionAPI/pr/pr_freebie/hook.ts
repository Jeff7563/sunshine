// RegionAPI: Hook layer
// File: pr\pr_freebie\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { prFreebieAPI } from './api';
import type { PrFreebieRecord, PrFreebieUpsertUpsertPayload } from './types';

export const usePrFreebie = () => {
  const [data, setData] = useState<PrFreebieRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [includeInactive, setIncludeInactive] = useState(false);

  const fetchPrFreebie = async (nextIncludeInactive = includeInactive) => {
    setLoading(true);
    setError(null);
    try {
      const result = await prFreebieAPI.listPrFreebie(nextIncludeInactive);
      setData(result);
      setIncludeInactive(nextIncludeInactive);
    } catch (err) {
      console.error('Error fetching pr freebie:', err);
      setError('ไม่สามารถดึงข้อมูลของแถมได้');
    } finally {
      setLoading(false);
    }
  };

  const createPrFreebie = async (formData: PrFreebieUpsertUpsertPayload) => {
    setError(null);
    try {
      await prFreebieAPI.createPrFreebie(formData);
      await fetchPrFreebie(includeInactive);
    } catch (err) {
      console.error('Error creating pr freebie:', err);
      throw err;
    }
  };

  const updatePrFreebie = async (id: number, formData: PrFreebieUpsertUpsertPayload) => {
    setError(null);
    try {
      await prFreebieAPI.updatePrFreebie(id, formData);
      await fetchPrFreebie(includeInactive);
    } catch (err) {
      console.error('Error updating pr freebie:', err);
      throw err;
    }
  };

  const deletePrFreebie = async (id: number) => {
    setError(null);
    try {
      await prFreebieAPI.deletePrFreebie(id);
      await fetchPrFreebie(includeInactive);
    } catch (err) {
      console.error('Error deleting pr freebie:', err);
      throw err;
    }
  };

  const restorePrFreebie = async (id: number) => {
    setError(null);
    try {
      await prFreebieAPI.restorePrFreebie(id);
      await fetchPrFreebie(includeInactive);
    } catch (err) {
      console.error('Error restoring pr freebie:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchPrFreebie(false);
  }, []);

  return {
    data,
    loading,
    error,
    includeInactive,
    refetch: fetchPrFreebie,
    createPrFreebie,
    updatePrFreebie,
    deletePrFreebie,
    restorePrFreebie,
  };
};
