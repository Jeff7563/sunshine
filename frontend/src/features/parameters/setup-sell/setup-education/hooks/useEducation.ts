import { useEffect, useState } from 'react';
import { educationApi } from '../services/educationApi';
import type { EducationResult } from '../types';

export const useEducation = () => {
  const [data, setData] = useState<EducationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEducations = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await educationApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching educations:', err);
      setError('ไม่สามารถดึงข้อมูลระดับการศึกษาได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEducations();
  }, []);

  return { data, loading, error, refetch: fetchEducations };
};
