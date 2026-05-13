import { useEffect, useState } from 'react';
import { rejectionReasonApi } from '../services/rejectionReasonApi';
import type { RejectionReasonResult } from '../types';

export const useRejectionReason = () => {
  const [data, setData] = useState<RejectionReasonResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRejectionReasons = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await rejectionReasonApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching rejection reasons:', err);
      setError('ไม่สามารถดึงข้อมูลเหตุผลการปฏิเสธได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRejectionReasons();
  }, []);

  return { data, loading, error, refetch: fetchRejectionReasons };
};
