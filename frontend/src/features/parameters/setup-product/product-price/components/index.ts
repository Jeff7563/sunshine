/**
 * Barrel export: components ของ feature ตั้งราคามาตรฐาน
 *
 * เชื่อมกับ:
 * - หน้า: pages/PriceSetup.tsx
 * - Re-export จาก: index.ts (feature root)
 */
export { BrandModal } from "./BrandModal";
export { ModelModal } from "./ModelModal";
export { DesignStyleModal } from "./DesignStyleModal";
export { default as InstallmentCalculatorModal } from "./InstallmentCalculatorModal";
export { default as ExcelTemplatePreviewModal } from "./excel/ExcelTemplatePreviewModal";
export { default as ImportPreviewModal } from "./excel/ImportPreviewModal";
export { default as ImportExcelDropOverlay } from "./ImportExcelDropOverlay";
export * from "./sections";
