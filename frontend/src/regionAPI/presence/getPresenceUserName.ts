import type { Account } from '@/regionAPI/auth/types';

/** ชื่อที่ใช้แสดงใน presence indicator จาก account ปัจจุบัน (ใช้ acc_fname+acc_lname, ตกลงมาที่ acc_user, สุดท้าย 'User') */
export function getPresenceUserName(account?: Pick<Account, 'acc_fname' | 'acc_lname' | 'acc_user'> | null): string {
  if (!account) return 'User';
  return `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User';
}
