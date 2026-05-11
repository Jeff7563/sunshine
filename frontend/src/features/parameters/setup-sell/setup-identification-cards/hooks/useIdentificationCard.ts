import { useEffect, useState } from 'react';
import { identificationCardApi } from '../services/identificationCardApi';
import type { IdentificationCardItem } from '../types';

export const useIdentificationCard = () => {
  const [data, setData] = useState<IdentificationCardItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await identificationCardApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching identification cards:', err);
      setError('ไม่สามารถดึงข้อมูลบัตรประจำตัวได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  return { data, loading, error, refetch: fetchAll };
};
