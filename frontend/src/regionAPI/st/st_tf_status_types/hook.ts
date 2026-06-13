import { useEffect, useState } from 'react';
import { stTfStatusTypesAPI } from './api';
import type { StTfStatusTypesRecord, StTfStatusTypesUpsertPayload } from './types';

export const useStTfStatusTypes = () => {
  const [data, setData] = useState<StTfStatusTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await stTfStatusTypesAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching tf status types:', err);
      setError('ไม่สามารถดึงข้อมูลสถานะการโอนได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: StTfStatusTypesUpsertPayload) => {
    setError(null);
    await stTfStatusTypesAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: StTfStatusTypesUpsertPayload) => {
    setError(null);
    await stTfStatusTypesAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await stTfStatusTypesAPI.delete(id);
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
