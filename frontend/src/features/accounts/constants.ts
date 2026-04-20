export const ACCOUNT_STATUS = {
  INACTIVE: 0,
  ACTIVE: 1,
} as const;

export const ACCOUNT_STATUS_LABELS = {
  [ACCOUNT_STATUS.INACTIVE]: 'ปิดใช้งาน',
  [ACCOUNT_STATUS.ACTIVE]: 'เปิดใช้งาน',
} as const;

export const ACCOUNT_STATUS_COLORS = {
  [ACCOUNT_STATUS.INACTIVE]: 'bg-red-100 text-red-800',
  [ACCOUNT_STATUS.ACTIVE]: 'bg-green-100 text-green-800',
} as const;
