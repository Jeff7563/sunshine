import { useEffect, useState } from 'react';
import { activityApi } from '../services/activityApi';
import type { ActivityResult } from '../types';

export const useActivity = () => {
  const [data, setData] = useState<ActivityResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchActivities = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await activityApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching activities:', err);
      setError('ไม่สามารถดึงข้อมูลกิจกรรมได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  return { data, loading, error, refetch: fetchActivities };
};
