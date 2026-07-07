// RegionAPI: Hook layer
// File: qrmc/type_of_repair/hook.ts

import { useCallback, useEffect, useState } from 'react';
import { typeOfRepairAPI } from './api';
import type { TypeOfRepair } from './types';

export const useTypeOfRepairs = () => {
  const [data, setData] = useState<TypeOfRepair[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await typeOfRepairAPI.listAll());
    } catch (err) {
      console.error('Error fetching type of repairs:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทการซ่อมได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};
