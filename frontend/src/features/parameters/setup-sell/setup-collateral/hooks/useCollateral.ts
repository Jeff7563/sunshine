import { useEffect, useState } from 'react';
import { collateralApi } from '../services/collateralApi';
import type { CollateralResult } from '../types';

export const useCollateral = () => {
  const [data, setData] = useState<CollateralResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCollaterals = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await collateralApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching collaterals:', err);
      setError('ไม่สามารถดึงข้อมูลหลักทรัพย์ได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollaterals();
  }, []);

  return { data, loading, error, refetch: fetchCollaterals };
};
