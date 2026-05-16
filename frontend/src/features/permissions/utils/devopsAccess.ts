/** Role codes ที่เข้า RBAC API Tools (/rbac/api-tools) ได้ */
export const DEVOPS_ROLE_CODES = ['DEVOPS'] as const;

export const isDevOpsUser = (roleCodes: string[] | undefined | null): boolean => {
  if (!roleCodes?.length) return false;
  const normalized = new Set(roleCodes.map((code) => code.trim().toUpperCase()));
  return DEVOPS_ROLE_CODES.some((code) => normalized.has(code));
};
