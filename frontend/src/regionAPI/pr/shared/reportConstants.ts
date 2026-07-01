import type { PrinterType, ReportLookupItem } from './reportTypes';

export type { PrinterType, ReportLookupItem };

export const THAI_MONTHS = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

export const PRINTER_OPTIONS: Array<{ id: PrinterType; label: string }> = [
  { id: 'dot-matrix', label: 'Dot Matrix' },
  { id: 'laser', label: 'Laser Print' },
];

export const BRANCH_LOOKUP: ReportLookupItem[] = [];
export const PRODUCT_GROUP_LOOKUP: ReportLookupItem[] = [];
export const PRODUCT_LOOKUP: ReportLookupItem[] = [];
export const VENDOR_LOOKUP: ReportLookupItem[] = [];
export const BRAND_LOOKUP: ReportLookupItem[] = [];

export const PRODUCT_CODE_HINT =
  '** ระบุรหัสสินค้าเต็ม หรือ เฉพาะอักษรตัวแรก **';

export const COST_RIGHTS_NOTE =
  '*** สิทธิการเห็นต้นทุน ขึ้นอยู่กับ Password ที่ Set ไว้ ***';

export const todayISO = () => new Date().toISOString().split('T')[0] ?? '';

export const currentMonth = () => new Date().getMonth() + 1;

export const currentYear = () => new Date().getFullYear();
