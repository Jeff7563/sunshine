import { useAuth } from '@/features/auth/hooks/useAuth';
import type { Account } from './types';

export const useCurrentUser = (): Account | null => {
  const { account } = useAuth();
  return account;
};

export const useCurrentBranch = (): Pick<Account, 'branch_id' | 'branch_code' | 'branch_name'> => {
  const { account } = useAuth();
return {
    branch_id: account?.branch_id,
    branch_code: account?.branch_code,
    branch_name: account?.branch_name,
  };
};
