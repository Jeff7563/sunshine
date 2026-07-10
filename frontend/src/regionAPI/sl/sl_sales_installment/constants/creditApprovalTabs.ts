import type { CreditStatus, TabKey } from '@/regionAPI/sl/sl_sales_installment/types';

export const STATUS_LEGEND: { code: CreditStatus; label: string; colorClass: string }[] = [
  { code: 'W', label: 'รอพิจารณา', colorClass: 'text-gray-900' },
  { code: 'P', label: 'อนุมัติสินเชื่อ ผ่าน', colorClass: 'text-blue-600' },
  { code: 'C', label: 'ทำสัญญาแล้ว', colorClass: 'text-emerald-600' },
  { code: 'R', label: 'Reject', colorClass: 'text-red-600' },
  { code: 'U', label: 'ยกเลิกใบคำขอสินเชื่อ', colorClass: 'text-fuchsia-600' },
  { code: 'L', label: 'LOCK สินเชื่อ', colorClass: 'text-amber-700' },
];

export const STATUS_FILTER_OPTIONS: { value: CreditStatus | ''; label: string }[] = [
  { value: '', label: 'ทั้งหมด' },
  { value: 'W', label: 'W : รอการพิจารณาสินเชื่อ' },
  { value: 'P', label: 'P : ผ่านการอนุมัติสินเชื่อ' },
  { value: 'C', label: 'C : ทำสัญญาแล้ว' },
  { value: 'R', label: 'R : Reject' },
  { value: 'U', label: 'U : ยกเลิกใบคำขอสินเชื่อ' },
  { value: 'L', label: 'L : Lock สินเชื่อ' },
  { value: 'WLP', label: 'W,L,P : รอการพิจารณาสินเชื่อ, Lock สินเชื่อ, ผ่านการพิจารณาสินเชื่อ' },
];

export const CREDIT_APPROVAL_TABS: { id: TabKey; label: string }[] = [
  { id: 'list', label: 'รายการใบคำขอสินเชื่อ' },
  { id: 'conditions', label: 'เงื่อนไขการผ่อน' },
  { id: 'guarantor', label: 'ผู้ค้ำประกัน' },
  { id: 'history', label: 'ประวัติการทำสัญญาของลูกค้า/ถ้ามีสัญญา' },
  { id: 'result', label: 'ผลการพิจารณา' },
];
