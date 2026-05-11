import { useEffect, useState } from 'react';
import { collectionZoneApi } from '../services/collectionZoneApi';
import type { CollectionZoneResult } from '../types';

export const useCollectionZone = () => {
  const [data, setData] = useState<CollectionZoneResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCollectionZones = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await collectionZoneApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching collection zones:', err);
      setError('ไม่สามารถดึงข้อมูลเขตบริหารหนี้ได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollectionZones();
  }, []);

  return { data, loading, error, refetch: fetchCollectionZones };
};
