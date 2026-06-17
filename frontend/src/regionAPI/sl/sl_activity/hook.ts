import { useEffect, useState } from 'react';
import { slActivityAPI } from './api';
import type { SlActivityRecord, SlActivityUpsertPayload } from './types';

export const useSlActivity = () => {
  const [data, setData] = useState<SlActivityRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slActivityAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching activities:', err);
      setError('ไม่สามารถดึงข้อมูลกิจกรรมได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: SlActivityUpsertPayload) => {
    setError(null);
    await slActivityAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: SlActivityUpsertPayload) => {
    setError(null);
    await slActivityAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await slActivityAPI.delete(id);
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
