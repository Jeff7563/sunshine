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
