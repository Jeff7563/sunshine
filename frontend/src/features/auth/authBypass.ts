import type { Account } from '@/regionAPI/auth/types';

const toBoolean = (value: unknown): boolean => {
  if (typeof value !== 'string') return false;
  const normalized = value.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on';
};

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
