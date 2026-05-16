import { useEffect, useState } from 'react';
import { nationalityApi } from '../services/nationalityApi';
import type { NationalityResult } from '../types';

export const useNationality = () => {
  const [data, setData] = useState<NationalityResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNationalities = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await nationalityApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching nationalities:', err);
      setError('ไม่สามารถดึงข้อมูลสัญชาติได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNationalities();
  }, []);

  return { data, loading, error, refetch: fetchNationalities };
};