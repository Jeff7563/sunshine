import { useEffect, useState } from 'react';
import { stStockBalanceAPI } from './api';
import type { StStockBalanceRecord, StStockBalanceUpsertPayload } from './types';

export const useStStockBalance = () => {
  const [data, setData] = useState<StStockBalanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await stStockBalanceAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching stock balances:', err);
      setError('ไม่สามารถดึงข้อมูลยอดสต็อกได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: StStockBalanceUpsertPayload) => {
    setError(null);
    await stStockBalanceAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: StStockBalanceUpsertPayload) => {
    setError(null);
    await stStockBalanceAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await stStockBalanceAPI.delete(id);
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
