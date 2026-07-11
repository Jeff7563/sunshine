const PATH_LABEL_OVERRIDES: Record<string, string> = {
  '/sales/installment/hire-purchase-request': 'บันทึกขายผ่อนเช่าซื้อ',
};

const NAME_LABEL_OVERRIDES: Record<string, string> = {
  'บันทึกใบคำขอเช่าซื้อ': 'บันทึกขายผ่อนเช่าซื้อ',
  'บันทึกการขายผ่อน/เช่าซื้อ': 'บันทึกขายผ่อนเช่าซื้อ',
};

export const resolveMenuDisplayName = (name: string, path?: string | null): string => {
  if (path && PATH_LABEL_OVERRIDES[path]) return PATH_LABEL_OVERRIDES[path];
  return NAME_LABEL_OVERRIDES[name] ?? name;
};
