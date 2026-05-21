import { useEffect, useState } from 'react';
import { returnedCheckReasonApi } from '../services/returnedCheckReasonApi';
import type { ReturnedCheckReason } from '../types';

export const useSetupReturnedCheckReason = () => {
  const [data, setData] = useState<ReturnedCheckReason[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReturnedCheckReasons = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await returnedCheckReasonApi.getAll();
      // Map API response to include id field for DashboardMainTable compatibility
      const mappedData = result.map((item: any) => ({
        ...item,
        id: item.returned_check_reason_id,
      }));
      setData(mappedData);
    } catch (err) {
      console.error('Error fetching returned check reasons:', err);
      setError('ไม่สามารถดึงข้อมูลรหัสการคืนเช็คได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturnedCheckReasons();
  }, []);

  return { data, loading, error, refetch: fetchReturnedCheckReasons };
};
