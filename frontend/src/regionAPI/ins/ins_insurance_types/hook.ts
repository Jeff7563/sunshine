import { useState, useCallback, useEffect } from 'react';
import { 
  getInsInsuranceTypes, 
  createInsInsuranceType as apiCreate, 
  updateInsInsuranceType as apiUpdate, 
  deleteInsInsuranceType as apiDelete 
} from './api';
import type { InsInsuranceTypeRecord, InsInsuranceTypeUpsertUpsertPayload } from './types';

export const useInsInsuranceTypes = () => {
  const [data, setData] = useState<InsInsuranceTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const items = await getInsInsuranceTypes();
      setData(items);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const createItem = async (payload: InsInsuranceTypeUpsertUpsertPayload) => {
    const newItem = await apiCreate(payload);
    setData(prev => [...prev, newItem]);
    return newItem;
  };

  const updateItem = async (id: number, payload: InsInsuranceTypeUpsertUpsertPayload) => {
    const updatedItem = await apiUpdate(id, payload);
    setData(prev => prev.map(item => item.ins_insurance_types_id === ins_insurance_types_id ? updatedItem : item));
    return updatedItem;
  };

  const deleteItem = async (id: number) => {
    await apiDelete(id);
    setData(prev => prev.filter(item => item.ins_insurance_types_id !== ins_insurance_types_id));
  };

  return {
    data,
    loading,
    error,
    refetch: fetchItems,
    createItem,
    updateItem,
    deleteItem
  };
};
