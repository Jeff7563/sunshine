import { useEffect, useState } from 'react';
import { masterStAPI } from './api';
import type { MasterStRecord, MasterStUpsertPayload } from './types';

export const useMasterSt = () => {
  const [data, setData] = useState<MasterStRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await masterStAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching master st:', err);
      setError('ไม่สามารถดึงข้อมูล master st ได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: MasterStUpsertPayload) => {
    setError(null);
    await masterStAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: MasterStUpsertPayload) => {
    setError(null);
    await masterStAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await masterStAPI.delete(id);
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
