const isTruthy = (value: unknown): boolean => value === true || value === 'true';

export const isDevFullAccessEnabled = (): boolean => {
  const env = (import.meta as any).env;
  const flag = env?.VITE_DEV_FULL_ACCESS;

  if (flag === undefined) {
    return env?.DEV === true;
  }

  return isTruthy(flag);
};

export const getEffectiveRoleCodes = (roleCodes: string[] | undefined): string[] => {
  if (isDevFullAccessEnabled()) {
    return ['ADMIN'];
  }

  return Array.isArray(roleCodes) ? roleCodes : [];
};
