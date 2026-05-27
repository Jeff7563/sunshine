// RegionAPI: Hook layer
// File: og\og_province\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and helper methods.

import { useEffect, useState } from 'react';
import { ogProvinceAPI } from './api';
import type { OgProvinceListParams, OgProvinceRecord } from './types';

export const useOgProvince = (initialParams?: OgProvinceListParams) => {
  const [data, setData] = useState<OgProvinceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = async (params?: OgProvinceListParams) => {
    setLoading(true);
    setError(null);

    try {
      const rows = await ogProvinceAPI.list(params ?? initialParams);
      setData(rows);
      return rows;
    } catch (err) {
      console.error('Error fetching province list:', err);
      setError('ไม่สามารถดึงข้อมูลจังหวัดได้');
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
