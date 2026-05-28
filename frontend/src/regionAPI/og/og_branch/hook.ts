// RegionAPI: Hook layer
// File: og\og_branch\hook.ts
// Purpose: Wrap API calls with React state and convenient cascade helpers.

import { useEffect, useState } from 'react';
import { ogBranchAPI } from './api';
import type { OgBranchListParams, OgBranchRecord } from './types';

export const useOgBranch = (initialParams?: OgBranchListParams) => {
  const [data, setData] = useState<OgBranchRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBranches = async (params?: OgBranchListParams) => {
    setLoading(true);
    setError(null);

    try {
      const rows = await ogBranchAPI.list(params ?? initialParams);
      setData(rows);
      return rows;
    } catch (err) {
      console.error('Error fetching og branch:', err);
      setError('ไม่สามารถดึงข้อมูลสาขาได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches(initialParams);
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchBranches,
  };
};
