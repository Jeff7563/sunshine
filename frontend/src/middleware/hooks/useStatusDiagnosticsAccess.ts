import { useAuth } from '@/features/auth/hooks/useAuth';
import { isAuthBypassEnabled } from '@/features/auth/authBypass';
import { hasAdminRole } from '@/regionAPI/auth/roleCodes';
import type { Account } from '@/regionAPI/auth/types';

/** แผนก/กลุ่มที่ควรเห็นรายละเอียดทางเทคนิคบนหน้า status */
const IT_DEPARTMENT_RE =
  /(?:\bIT\b|DT\/IT|DTIT|ไอที|เทคโน|information\s*tech|developer|พัฒนาระบบ|พัฒนาโปรแกรม)/i;

function isItDepartment(account: Account | null): boolean {
  if (!account) return false;

  const haystack = [account.department, account.department_key, account.department_group]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .join(' ');

  return IT_DEPARTMENT_RE.test(haystack);
}

/**
 * ผู้ใช้ทั่วไปเห็นเฉพาะข้อความที่เข้าใจง่าย
 * ทีม DT/IT / admin เท่านั้นที่เห็น diagnostics และตัวอย่าง HTTP response
 */
export function useStatusDiagnosticsAccess(): boolean {
  const { account, roleCodes, isAdmin, loading } = useAuth();

  if (loading) return false;
  if (isAuthBypassEnabled()) return true;
  if (isAdmin() || hasAdminRole(roleCodes)) return true;

  return isItDepartment(account);
}
