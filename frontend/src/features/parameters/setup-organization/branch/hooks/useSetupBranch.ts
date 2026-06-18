import { useState, useCallback, useMemo } from 'react';
import type { BranchItem, BranchFormData } from '../types';
import { useOgBranch } from '@/regionAPI/og/og_branch/hook';

/**
 * Refactored to map regionAPI og_branch to legacy UI BranchItem
 */
export const useSetupBranch = () => {
  const { 
    data: apiBranches, 
    loading: loadingRegion, 
    error: errorRegion, 
    createBranch, 
    updateBranch, 
    deleteBranch: removeBranch,
    refetch 
  } = useOgBranch();

  const [error, setError] = useState<string | null>(null);

  const items = useMemo<BranchItem[]>(() => {
    return (apiBranches || []).map(b => ({
      id: b.og_branch_id,
      branch_code: b.og_branch_code || '',
      branch_name: b.og_branch_name || '',
      is_active: b.og_branch_status ?? true,
      // mapping back to its own structure to avoid breaking 100+ files
      og_branch_id: b.og_branch_id,
      og_branch_code: b.og_branch_code,
      og_branch_name: b.og_branch_name
    })) as BranchItem[];
  }, [apiBranches]);

  const addItem = useCallback(async (data: BranchFormData): Promise<boolean> => {
    setError(null);
    try {
      await createBranch({
        og_branch_code: data.branch_code || '',
        og_branch_name: data.branch_name || '',
        og_branch_status: data.is_active ?? true,
        og_branch_province_id: 0,
      });
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถเพิ่มข้อมูลได้');
      return false;
    }
  }, [createBranch]);

  const updateItem = useCallback(async (id: number, data: BranchFormData): Promise<boolean> => {
    setError(null);
    try {
      await updateBranch(id, {
        og_branch_code: data.branch_code,
        og_branch_name: data.branch_name,
        og_branch_status: data.is_active,
      });
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถแก้ไขข้อมูลได้');
      return false;
    }
  }, [updateBranch]);

  const deleteItem = useCallback(async (id: number): Promise<boolean> => {
    setError(null);
    try {
      await removeBranch(id);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถลบข้อมูลได้');
      return false;
    }
  }, [removeBranch]);

  return { 
    items, 
    loading: loadingRegion, 
    error: error || errorRegion, 
    addItem, 
    updateItem, 
    deleteItem, 
    refetch 
  };
};
