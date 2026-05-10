import { useEffect, useState } from 'react';

import { residentialTypesApi } from '../services/residentialTypesApi';
import type { ResidentialTypeResult } from '../types';

export const useResidentialTypes = () => {
  const [data, setData] = useState<ResidentialTypeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchResidentialTypes = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await residentialTypesApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching residential types:', err);
      setError('ไม่สามารถดึงข้อมูลลักษณะที่อยู่อาศัยได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResidentialTypes();
  }, []);

  return { data, loading, error, refetch: fetchResidentialTypes };
};