import type { Account } from '@/regionAPI/auth/types';

export function getUserActivityMatchKeys(account: Account | null | undefined): string[] {
  if (!account) return [];

  const keys = new Set<string>();
  const empId = String(account.acc_user ?? account.acc_id ?? '').trim();
  const fullName = [account.acc_fname, account.acc_lname].filter(Boolean).join(' ').trim();
  const displayName = String(account.display_name ?? '').trim();

  if (empId) keys.add(empId.toLowerCase());
  if (fullName) keys.add(fullName.toLowerCase());
  if (displayName) keys.add(displayName.toLowerCase());
  if (account.acc_user) keys.add(String(account.acc_user).toLowerCase());

  return [...keys].filter((key) => key.length > 0);
}

export function logMatchesUser(performedBy: string | null | undefined, matchKeys: string[]): boolean {
  if (!performedBy || matchKeys.length === 0) return false;

  const normalized = performedBy.toLowerCase().trim();
  return matchKeys.some((key) => normalized.includes(key));
}
