import { useEffect, useState } from 'react';
import { slPriceTypesAPI } from './api';
import type { SlPriceTypesRecord, SlPriceTypesUpsertPayload } from './types';

export const useSlPriceTypes = () => {
  const [data, setData] = useState<SlPriceTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slPriceTypesAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching price types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทราคาได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: SlPriceTypesUpsertPayload) => {
    setError(null);
    await slPriceTypesAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: SlPriceTypesUpsertPayload) => {
    setError(null);
    await slPriceTypesAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await slPriceTypesAPI.delete(id);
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
