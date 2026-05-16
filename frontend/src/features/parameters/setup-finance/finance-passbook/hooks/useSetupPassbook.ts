import { useEffect, useState } from 'react';
import { passbookApi } from '../services/passbookApi';
import type { DepositAccount } from '../types';

export const useSetupPassbook = () => {
  const [data, setData] = useState<DepositAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPassbooks = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await passbookApi.getAll();
      // Map API response to include id field for DashboardMainTable compatibility
      const mappedData = result.map((item: any) => ({
        ...item,
        id: item.passbook_id,
      }));
      setData(mappedData);
    } catch (err) {
      console.error('Error fetching deposit accounts:', err);
      setError('ไม่สามารถดึงข้อมูลบัญชีนำฝากได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPassbooks();
  }, []);

  return { data, loading, error, refetch: fetchPassbooks };
};
