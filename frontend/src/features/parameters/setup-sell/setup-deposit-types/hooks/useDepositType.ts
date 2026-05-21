import { useEffect, useState } from 'react';
import { depositTypeApi } from '../services/depositTypeApi';
import type { DepositTypeResult } from '../types';

export const useDepositType = () => {
  const [data, setData] = useState<DepositTypeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDepositTypes = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await depositTypeApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching deposit types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทเงินมัดจำได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepositTypes();
  }, []);

  return { data, loading, error, refetch: fetchDepositTypes };
};
