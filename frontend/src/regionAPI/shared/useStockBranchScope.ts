import { useMemo } from 'react';
import { useAuth } from '@/regionAPI/auth/useAuth';

export function useStockBranchScope() {
  const { account } = useAuth();

  return useMemo(() => {
    const branchId = (account as { branch_id?: number } | null)?.branch_id ?? null;
    const branchName = account?.branch_name ?? '';

    return {
      branchId,
      branchName,
      isBranchLocked: false,
      filterByBranch: <T extends { branch_id?: number }>(items: T[]) => items,
    };
  }, [account]);
}
