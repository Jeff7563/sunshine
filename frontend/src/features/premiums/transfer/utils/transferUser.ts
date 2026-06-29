import { useAuth } from '@/features/auth/hooks/useAuth';

export function usePremiumsTransferUser() {
  const { account } = useAuth();
  const staffCode = account?.acc_user || '-';
  const staffName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || '-'
    : '-';
  const recorderName =
    staffCode !== '-' && staffName !== '-' && staffCode !== staffName
      ? `${staffCode} (${staffName})`
      : staffCode;

  return { staffCode, staffName, recorderName };
}
