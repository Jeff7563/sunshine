import type { LookupColumn } from '@/components/forms';

export const VEHICLE_LOOKUP_COLUMNS: LookupColumn[] = [
  { key: 'chassisNo', label: 'เลขตัวถัง' },
  { key: 'engineNo', label: 'เลขเครื่อง' },
  { key: 'license', label: 'เลขทะเบียน' },
  { key: 'keyNo', label: 'เลขกุญแจ' },
  { key: 'status', label: 'สถานะการขาย' },
  { key: 'reservationNo', label: 'เลขที่จอง' },
  { key: 'contractNo', label: 'เลขที่อ้างอิง' },
  { key: 'brand', label: 'ยี่ห้อ' },
  { key: 'model', label: 'รุ่นรถ' },
  { key: 'style', label: 'แบบ' },
  { key: 'color', label: 'สี' },
  { key: 'cc', label: 'ขนาด' },
  { key: 'countLocation', label: 'สาขา' },
  { key: 'warehouse', label: 'คลังที่เก็บ' },
];

export const VEHICLE_STATUS_LABELS: Record<string, string> = {
  N: 'พร้อมขาย',
  O: 'จองแล้ว',
};
