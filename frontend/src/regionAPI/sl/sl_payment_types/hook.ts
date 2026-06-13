import { useEffect, useState } from 'react';
import { slPaymentTypesAPI } from './api';
import type { SlPaymentTypesRecord, SlPaymentTypesUpsertPayload } from './types';

export const useSlPaymentTypes = () => {
  const [data, setData] = useState<SlPaymentTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await slPaymentTypesAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching payment types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทการชำระเงินได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: SlPaymentTypesUpsertPayload) => {
    setError(null);
    await slPaymentTypesAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: SlPaymentTypesUpsertPayload) => {
    setError(null);
    await slPaymentTypesAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await slPaymentTypesAPI.delete(id);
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
