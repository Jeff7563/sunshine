/**
 * Barrel export: แท็บฟอร์มราคามาตรฐาน (sections)
 *
 * เชื่อมกับ:
 * - หน้า: pages/PriceSetup.tsx
 * - Re-export จาก: components/index.ts
 */
export { default as CashPriceSection } from "./CashPriceSection";
export { default as FinancePriceSection } from "./FinancePriceSection";
export { default as InsuranceSection } from "./InsuranceSection";
export { default as ProductIdentityFields } from "./ProductIdentityFields";
export type { PriceSectionContext } from "./types";
