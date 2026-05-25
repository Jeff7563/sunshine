// RegionAPI: Hook layer
// File: ctm\ctm_collateral\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmCollateralAPI } from './api';
import type { CtmCollateralRecord, CtmCollateralUpsertPayload } from './types';

export const useCtmCollateral = () => {
  const [data, setData] = useState<CtmCollateralRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmCollateralAPI.listCollaterals();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer collaterals:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (formData: CtmCollateralUpsertPayload) => {
    setError(null);
    try {
      await ctmCollateralAPI.createCollateral(formData);
      await fetchItems();
    } catch (err) {
      console.error('Error creating customer collaterals:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, formData: CtmCollateralUpsertPayload) => {
    setError(null);
    try {
      await ctmCollateralAPI.updateCollateral(id, formData);
      await fetchItems();
    } catch (err) {
      console.error('Error updating customer collaterals:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await ctmCollateralAPI.deleteCollateral(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting customer collaterals:', err);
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
