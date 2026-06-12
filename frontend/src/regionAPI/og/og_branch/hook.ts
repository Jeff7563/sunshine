// RegionAPI: Hook layer
// File: og\og_branch\hook.ts
// Purpose: Wrap API calls with React state and convenient cascade helpers.

import { useEffect, useState, useCallback } from 'react';
import { ogBranchAPI } from './api';
import type { 
  OgBranchListParams, 
  OgBranchRecord, 
  CreateOgBranchRequest, 
  UpdateOgBranchRequest 
} from './types';

export const useOgBranch = (initialParams?: OgBranchListParams) => {
  const [data, setData] = useState<OgBranchRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBranches = useCallback(async (params?: OgBranchListParams) => {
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
  }, [initialParams]);

  const createBranch = async (req: CreateOgBranchRequest) => {
    try {
      const id = await ogBranchAPI.create(req);
      await fetchBranches();
      return id;
    } catch (err) {
      console.error('Error creating og branch:', err);
      throw err;
    }
  };

  const updateBranch = async (id: number, req: UpdateOgBranchRequest) => {
    try {
      const success = await ogBranchAPI.update(id, req);
      if (success) {
        await fetchBranches();
      }
      return success;
    } catch (err) {
      console.error('Error updating og branch:', err);
      throw err;
    }
  };

  const deleteBranch = async (id: number) => {
    try {
      const success = await ogBranchAPI.delete(id);
      if (success) {
        await fetchBranches();
      }
      return success;
    } catch (err) {
      console.error('Error deleting og branch:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchBranches(initialParams);
  }, [fetchBranches]);

  return {
    data,
    loading,
    error,
    refetch: fetchBranches,
    createBranch,
    updateBranch,
    deleteBranch,
  };
};
