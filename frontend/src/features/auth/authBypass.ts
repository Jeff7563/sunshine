import type { Account } from '@/regionAPI/auth/types';

const toBoolean = (value: unknown): boolean => {
  if (typeof value !== 'string') return false;
  const normalized = value.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on';
};

/**
 * ⚠️  AUTH BYPASS - DEV ONLY
 * 
 * เปิดใช้ dev auth bypass เมื่อ DEV mode + VITE_AUTH_BYPASS=true
 * 
 * วิธีปิด:
 * 1. ลบ VITE_AUTH_BYPASS จาก .env.development
 * 2. หรือ set VITE_AUTH_BYPASS=false
 * 3. สำคัญ: ต้องปิด bypass ตอน production และตอนทดสอบกับ backend จริง
 */
export const isAuthBypassEnabled = (): boolean => {
  const env = (import.meta as { env?: { DEV?: boolean; VITE_AUTH_BYPASS?: string } }).env;
  return Boolean(env?.DEV) && toBoolean(env?.VITE_AUTH_BYPASS);
};

export const getBypassAccount = (): Account => ({
  acc_id: 1,
  ukh_id: 1,
  dep_id: 1,
  acc_user: 'dev-bypass',
  acc_fname: 'Dev',
  acc_lname: 'Bypass',
  nickname: 'Bypass',
  department: 'Development',
  role_codes: ['SUPER_ADMIN'],
});
