/**
 * Shared API utilities
 */
export const unwrap = (res: any) => {
  if (res?.data && typeof res.data === 'object' && 'data' in res.data) return res.data.data;
  return res?.data;
};

/**
 * Role color scheme for badges and labels
 */
export const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'bg-slate-200 text-slate-800',
  DEVOPS: 'bg-primary-100 text-primary-700',
  SUPERVISOR: 'bg-slate-100 text-slate-700',
  STAFF: 'bg-amber-100 text-amber-700',
};

/**
 * Role color scheme with borders (for inline editing)
 */
export const ROLE_COLORS_WITH_BORDER: Record<string, string> = {
  ADMIN: 'bg-slate-200 text-slate-800 border-slate-300',
  DEVOPS: 'bg-primary-100 text-primary-700 border-primary-200',
  SUPERVISOR: 'bg-slate-100 text-slate-700 border-slate-200',
  STAFF: 'bg-amber-100 text-amber-700 border-amber-200',
};
