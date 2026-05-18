import { useEffect, useState } from 'react';
import { careerApi } from '../services/careerApi';
import type { CareerResult } from '../types';

export const useCareer = () => {
  const [data, setData] = useState<CareerResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCareers = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await careerApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching careers:', err);
      setError('ไม่สามารถดึงข้อมูลอาชีพได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCareers();
  }, []);

  return { data, loading, error, refetch: fetchCareers };
};
