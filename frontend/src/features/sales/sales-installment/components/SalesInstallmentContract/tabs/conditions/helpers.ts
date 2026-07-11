/**
 * helpers ของแท็บเงื่อนไขการขายผ่อน
 * - จัดรูปแบบตัวเลขเงิน (fmt / parseNum / numDisplay)
 * - คอลัมน์ lookup รหัส-ชื่อ และเติม option ปัจจุบันถ้ายังไม่อยู่ในรายการ
 */
export type CodeNameRow = { code: string; name: string };

export const CODE_NAME_COLUMNS = [
  { key: 'code' as const, label: 'รหัส', width: '30%' },
  { key: 'name' as const, label: 'ชื่อ', width: '70%' },
];

export const fmt = (n: number) =>
  Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const parseNum = (raw: string) => Number(String(raw).replace(/[^0-9.]/g, '')) || 0;

export const numDisplay = (value: number | string) => {
  const n = typeof value === 'number' ? value : parseNum(String(value));
  return n === 0 ? '' : value;
};

export const withCurrentOption = (
  data: CodeNameRow[] | undefined,
  code: string,
  name: string,
): CodeNameRow[] => {
  const list = data ?? [];
  if (!code) return list;
  if (list.some((row) => row.code === code)) return list;
  return [{ code, name: name || '' }, ...list];
};

export const formatCodeName = (code: string, name: string) =>
  code ? (name ? `${code} - ${name}` : code) : '';
