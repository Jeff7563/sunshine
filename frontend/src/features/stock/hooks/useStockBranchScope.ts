import { useMemo } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';

/**
 * Light branch-scope helper for stock pages.
 * Backend will enforce permissions later — frontend only prepares the hook shape.
 */
export function useStockBranchScope() {
  const { account } = useAuth();

  return useMemo(() => {
    const branchId = (account as { branch_id?: number } | null)?.branch_id ?? null;
    const branchName = account?.branch_name ?? '';

    return {
      branchId,
      branchName,
      /** When true, UI should lock branch selectors — keep false until backend is ready */
      isBranchLocked: false,
      /** Pass-through filter; replace with server-side filter when API supports it */
      filterByBranch: <T extends { branch_id?: number }>(items: T[]) => items,
    };
  }, [account]);
}
