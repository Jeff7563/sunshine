import { useEffect, useState } from 'react';
import { incomeRangeApi } from '../services/incomeRangeApi';
import type { IncomeRangeResult } from '../types';

export const useIncomeRange = () => {
  const [data, setData] = useState<IncomeRangeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchIncomeRanges = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await incomeRangeApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching income ranges:', err);
      setError('ไม่สามารถดึงข้อมูลช่วงรายได้ได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomeRanges();
  }, []);

  return { data, loading, error, refetch: fetchIncomeRanges };
};
