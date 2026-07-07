/**
 * Types: บริบทแท็บฟอร์มราคามาตรฐาน
 *
 * หน้าที่:
 * - PriceSectionContext ระบุว่า modal สร้างยี่ห้อ/รุ่น/แบบ ถูกเปิดจากแท็บเงินสดหรือเงินผ่อน
 *
 * เชื่อมกับ:
 * - ใช้ใน: pages/PriceSetup.tsx (sectionHandlers, applyModalSuccess)
 */
export type PriceSectionContext = "cash" | "finance";
