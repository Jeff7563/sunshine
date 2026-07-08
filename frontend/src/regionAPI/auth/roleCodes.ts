// RegionAPI: Shared module
// File: auth\roleCodes.ts
// Purpose: Common helper utilities for API communication and typed responses.

export const normalizeRoleCodes = (roleCodes: string[]): string[] => {
  return roleCodes
    .map((code) => String(code).trim().toUpperCase())
    .filter(Boolean);
};

const ADMIN_ROLE_CODES = new Set(['ADMIN', 'SYSADMIN', 'SUPERADMIN', 'RBAC_ADMIN']);

export const hasAdminRole = (roleCodes: string[]): boolean => {
  return normalizeRoleCodes(roleCodes).some((code) => ADMIN_ROLE_CODES.has(code));
};

// ใช้แยกจาก ADMIN_ROLE_CODES เพราะ dev/devops ควรเห็นแค่ diagnostics/log ทางเทคนิค
// ไม่ควรได้สิทธิ์ admin เต็มระบบ (isAdmin() ที่ผูกกับ hasAdminRole)
const DEV_ROLE_CODES = new Set(['DEV', 'DEVELOPER', 'DEVOPS']);

export const hasDevRole = (roleCodes: string[]): boolean => {
  return normalizeRoleCodes(roleCodes).some((code) => DEV_ROLE_CODES.has(code));
};
