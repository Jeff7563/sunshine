import { useEffect, useState } from 'react';
import { stStockMovementAPI } from './api';
import type { StStockMovementRecord, StStockMovementUpsertPayload } from './types';

export const useStStockMovement = () => {
  const [data, setData] = useState<StStockMovementRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await stStockMovementAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching stock movements:', err);
      setError('ไม่สามารถดึงข้อมูลการเคลื่อนไหวสต็อกได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: StStockMovementUpsertPayload) => {
    setError(null);
    await stStockMovementAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: StStockMovementUpsertPayload) => {
    setError(null);
    await stStockMovementAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await stStockMovementAPI.delete(id);
    await fetchData();
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
    createData,
    updateData,
    deleteData,
  };
};
