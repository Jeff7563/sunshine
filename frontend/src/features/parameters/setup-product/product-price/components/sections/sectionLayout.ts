/**
 * Shared: CSS class constants สำหรับ layout ฟอร์มราคามาตรฐาน
 *
 * หน้าที่:
 * - SECTION_GRID, SECTION_WRAP, FIELD_GROUP, FIELD_GROUP_TITLE
 *
 * เชื่อมกับ:
 * - ใช้ใน: CashPriceSection, FinancePriceSection, InsuranceSection, InstallmentCalculatorModal
 */
/** Grid กระชับ — 2 คอลัมน์มือถือ, 3 แท็บเล็ต, 4 เดสก์ท็อป */
export const SECTION_GRID =
  "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-3 gap-y-3";

export const SECTION_WRAP = "space-y-4";

export const FIELD_GROUP =
  "space-y-2 rounded-lg border border-gray-100 bg-gray-50/50 p-3";

export const FIELD_GROUP_TITLE =
  "text-xs font-semibold uppercase tracking-wide text-gray-500";
