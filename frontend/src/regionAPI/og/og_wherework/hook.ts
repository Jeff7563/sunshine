// RegionAPI: Hook layer
// File: og\og_wherework\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and helper methods.

import { useEffect, useState } from 'react';
import { ogWhereworkAPI } from './api';
import type { OgWhereworkListParams, OgWhereworkRecord } from './types';

export const useOgWherework = (initialParams?: OgWhereworkListParams) => {
  const [data, setData] = useState<OgWhereworkRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = async (params?: OgWhereworkListParams) => {
    setLoading(true);
    setError(null);

    try {
      const rows = await ogWhereworkAPI.list(params ?? initialParams);
      setData(rows);
      return rows;
    } catch (err) {
      console.error('Error fetching wherework list:', err);
      setError('ไม่สามารถดึงข้อมูลเขตได้');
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
