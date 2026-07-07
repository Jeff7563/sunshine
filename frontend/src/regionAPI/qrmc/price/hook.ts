// RegionAPI: Hook layer
// File: qrmc/price/hook.ts

import { useCallback, useEffect, useState } from 'react';
import { priceAPI } from './api';
import type { MotorcyclePrice } from './types';

export const useMotorcyclePrices = () => {
  const [data, setData] = useState<MotorcyclePrice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await priceAPI.listAll());
    } catch (err) {
      console.error('Error fetching motorcycle prices:', err);
      setError('ไม่สามารถดึงข้อมูลราคาได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};
