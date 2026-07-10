// RegionAPI: Hook layer
// File: og\og_zone\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and helper methods.

import { useEffect, useState } from 'react';
import { ogZoneAPI } from './api';
import type { OgZoneListParams, OgZoneRecord } from './types';

export const useOgZone = (initialParams?: OgZoneListParams) => {
  const [data, setData] = useState<OgZoneRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = async (params?: OgZoneListParams) => {
    setLoading(true);
    setError(null);

    try {
      const rows = await ogZoneAPI.list(params ?? initialParams);
      setData(rows);
      return rows;
    } catch (err) {
      console.error('Error fetching zone list:', err);
      setError('ไม่สามารถดึงข้อมูลเขตพื้นที่ได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refetch(initialParams);
  }, []);

  return { data, loading, error, refetch };
};
