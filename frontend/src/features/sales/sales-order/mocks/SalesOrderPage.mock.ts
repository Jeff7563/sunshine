import type { SalesAccessoryItem } from '../types';

// ค่ารูปแบบ input, label และ field แบบอ่านอย่างเดียวที่ใช้ซ้ำในหน้าบันทึกการขายสด
export const inputCls =
    'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';
export const labelCls = 'text-sm font-bold text-gray-700 block mb-1';
export const readOnlyCls =
    'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';

// mock data สำหรับอุปกรณ์เสริมในหน้าบันทึกการขายสด
export const emptyAccessory: Omit<SalesAccessoryItem, 'id'> = {
    code: '',
    name: '',
    is_gift: 'N',
    quantity: 1,
    unit_price: 0,
    discount: 0,
    source: 'internal',
};

// รายการวิธีการชำระเงิน demo ที่ใช้ใน modal เลือกวิธีชำระ
export const CASH_PAYMENT_OPTIONS = [
    { code: 'CASH', name: 'เงินสด' },
    { code: 'TRANSFER', name: 'เงินโอน' },
    { code: 'CREDIT_CARD', name: 'บัตรเครดิต' },
    { code: 'DEBIT_CARD', name: 'บัตรเดบิต' },
    { code: 'CHEQUE', name: 'เช็ค' },
    { code: 'QR', name: 'QR Code' },
];
