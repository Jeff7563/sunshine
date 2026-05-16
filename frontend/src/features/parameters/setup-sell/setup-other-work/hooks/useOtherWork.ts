import { useEffect, useState } from 'react';
import { otherWorkApi } from '../services/otherWorkApi';
import type { OtherWorkResult } from '../types';

export const useOtherWork = () => {
  const [data, setData] = useState<OtherWorkResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOtherWork = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await otherWorkApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching other work items:', err);
      setError('ไม่สามารถดึงข้อมูลงานนอก/ของแถมได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOtherWork();
  }, []);

  return { data, loading, error, refetch: fetchOtherWork };
};
