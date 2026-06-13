import { useEffect, useState } from 'react';
import { slTypesSellAPI } from './api';
import type { SlTypesSellRecord, SlTypesSellUpsertPayload } from './types';

export const useSlTypesSell = () => {
  const [data, setData] = useState<SlTypesSellRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slTypesSellAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching sell types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทการขายได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: SlTypesSellUpsertPayload) => {
    setError(null);
    await slTypesSellAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: SlTypesSellUpsertPayload) => {
    setError(null);
    await slTypesSellAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await slTypesSellAPI.delete(id);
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
