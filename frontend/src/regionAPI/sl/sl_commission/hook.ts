import { useEffect, useState } from 'react';
import { slCommissionAPI } from './api';
import type { SlCommissionRecord, SlCommissionUpsertPayload } from './types';

export const useSlCommission = () => {
  const [data, setData] = useState<SlCommissionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slCommissionAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching commissions:', err);
      setError('ไม่สามารถดึงข้อมูลคอมมิชชั่นได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: SlCommissionUpsertPayload) => {
    setError(null);
    await slCommissionAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: SlCommissionUpsertPayload) => {
    setError(null);
    await slCommissionAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await slCommissionAPI.delete(id);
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
