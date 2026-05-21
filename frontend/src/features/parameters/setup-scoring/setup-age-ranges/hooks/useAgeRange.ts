import { useEffect, useState } from 'react';
import { ageRangeApi } from '../services/ageRangeApi';
import type { AgeRangeResult } from '../types';

export const useAgeRange = () => {
  const [data, setData] = useState<AgeRangeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAgeRanges = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ageRangeApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching age ranges:', err);
      setError('ไม่สามารถดึงข้อมูลช่วงอายุได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgeRanges();
  }, []);

  return { data, loading, error, refetch: fetchAgeRanges };
};
