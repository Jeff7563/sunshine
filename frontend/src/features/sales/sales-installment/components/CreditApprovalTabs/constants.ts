import type { CreditStatus } from './types';

export const STATUS_CONFIG: Record<CreditStatus, { label: string; color: string }> = {
  W: { label: 'รอพิจารณา',      color: 'bg-amber-50 text-amber-600 border-amber-200' },
  P: { label: 'อนุมัติ ผ่าน',    color: 'bg-primary-50 text-primary-600 border-primary-200' },
  C: { label: 'ทำสัญญาแล้ว',   color: 'bg-blue-50 text-blue-600 border-blue-200' },
  R: { label: 'Reject',         color: 'bg-red-50 text-red-500 border-red-200' },
  U: { label: 'ยกเลิก',         color: 'bg-gray-100 text-gray-500 border-gray-200' },
  L: { label: 'Lock',           color: 'bg-purple-50 text-purple-600 border-purple-200' },
  WLP: { label: 'W, L, P',      color: 'bg-purple-50 text-purple-600 border-purple-200' },
};

export const STATUS_OPTIONS: { value: CreditStatus; label: string }[] = [
  { value: 'W',   label: 'W : รอพิจารณา' },
  { value: 'P',   label: 'P : อนุมัติ ผ่าน' },
  { value: 'C',   label: 'C : ทำสัญญาแล้ว' },
  { value: 'R',   label: 'R : Reject' },
  { value: 'U',   label: 'U : ยกเลิก' },
  { value: 'L',   label: 'L : Lock สินเชื่อ' },
  { value: 'WLP', label: 'W,L,P : รอพิจารณา, Lock, อนุมัติ ผ่าน' },
];

export const CREDIT_APPROVAL_TABS = [
  { id: 'occupation',    label: 'อาชีพ' },
  { id: 'address',       label: 'ที่อยู่' },
  { id: 'productDetails',label: 'รายละเอียดสินค้า' },
  { id: 'accessories',   label: 'ของแถม' },
  { id: 'guarantor',     label: 'ผู้ค้ำประกัน' },
  { id: 'contact',       label: 'ช่องทางติดต่อ' },
  { id: 'attachments',   label: 'เอกสารแนบ' },
  { id: 'history',       label: 'ประวัติการทำสัญญา' },
  { id: 'result',        label: 'ผลพิจารณา' },
];

export const STYLES = {
  inputCls: "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 outline-none transition-all hover:border-primary-500 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10",
  readonlyCls: "w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-500 outline-none",
  primaryBtn: "flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-primary-600 active:scale-95",
  dangerBtn: "flex items-center gap-2 rounded-xl border-2 border-red-200 bg-red-50 px-6 py-2.5 text-sm font-bold text-red-600 transition-all hover:bg-red-100 active:scale-95",
  searchBtn: "flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 text-sm font-bold text-white transition-all hover:bg-primary-600 active:scale-95 shadow-lg shadow-primary-200",
  tableActionBtn: "w-full rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-600 transition-all hover:border-primary-500 hover:text-primary-600 active:scale-95",
};
