import type { Account } from '@/regionAPI/auth/types';

/** ชื่อพนักงานจาก session login (token) สำหรับบันทึก created_by */
export function getStockLoginUserDisplay(account: Account | null | undefined): string {
  if (!account) return 'แอดมินระบบ';
  const name = account.acc_fname
    ? `${account.acc_fname} ${account.acc_lname || ''}`.trim()
    : (account.display_name || account.acc_user || 'User');
  const code = account.acc_user?.trim();
  if (code && name && !name.includes(code)) return `${code} - ${name}`;
  return name || code || 'User';
}
