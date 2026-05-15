import { useEffect, useState } from 'react';
import { bankApi } from '../services/bankApi';
import type { BankItem } from '../types';

export const useSetupBank = () => {
  const [data, setData] = useState<BankItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBanks = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await bankApi.getAll();
      // Map API response to include id field for DashboardMainTable compatibility
      const mappedData = result.map((item: any) => ({
        ...item,
        id: item.bank_id,
      }));
      setData(mappedData);
    } catch (err) {
      console.error('Error fetching banks:', err);
      setError('ไม่สามารถดึงข้อมูลธนาคารได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanks();
  }, []);

  return { data, loading, error, refetch: fetchBanks };
};
