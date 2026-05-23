/**
 * ============================================================
 * ค่าคงที่และสไตล์ที่ใช้ร่วมกัน
 * ============================================================
 * Shared constants and styles for SalesAgent module
 */

import { TbUser, TbReportMoney, TbFileText } from 'react-icons/tb';

// ─── CSS Classes ──────────────────────────────────────────

export const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';

export const readOnlyCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';

export const labelCls = 'text-sm font-bold text-gray-700 block mb-1';

// ─── Types ────────────────────────────────────────────────

export type TabKey = 'customer' | 'payment' | 'notes';
export type ViewMode = 'dashboard' | 'agent_form';

// ─── Status Mapping ────────────────────────────────────────

export const STATUS_MAP: Record<string, { cls: string; label: string }> = {
  pending: { cls: 'bg-accent-100 text-accent-600 border-accent-200', label: 'รอดำเนินการ' },
  completed: { cls: 'bg-green-100 text-green-600 border-green-200', label: 'เสร็จสิ้น' },
  cancelled: { cls: 'bg-red-100 text-red-500 border-red-200', label: 'ยกเลิก' },
};

// ─── Tab Definitions ──────────────────────────────────────

export const TAB_DEFINITIONS = (paymentItemsCount: number) => [
  {
    key: 'customer' as const,
    label: 'ผู้ซื้อสินค้า',
    icon: <TbUser size={ 16} />,
  color: 'accent' as const,
  },
{
  key: 'payment' as const,
    label: 'รายการสินค้า',
      icon: <TbReportMoney size={ 16 } />,
  color: 'blue' as const,
    badge: paymentItemsCount > 0 ? paymentItemsCount : undefined,
  },
{
  key: 'notes' as const,
    label: 'บันทึกเพิ่มเติม',
      icon: <TbFileText size={ 16 } />,
  color: 'emerald' as const,
  },
];

// ─── Utility Functions ────────────────────────────────────

/** จัดรูปแบบตัวเลขเป็นสกุลเงินไทย */
export const fmt = (n: number): string =>
  n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** คำนวณ VAT ตามประเภท */
export const calculateVAT = (
  salePrice: number,
  vatRate: number,
  vatType: 'include' | 'exclude'
) => {
  const productValue =
    vatType === 'include'
      ? Math.round((salePrice / (1 + vatRate / 100)) * 100) / 100
      : salePrice;
  const vat = Math.round((productValue * vatRate) / 100 * 100) / 100;
  const salePriceIncVat =
    vatType === 'include'
      ? salePrice
      : Math.round((salePrice + vat) * 100) / 100;

  return { productValue, vat, salePriceIncVat };
};
