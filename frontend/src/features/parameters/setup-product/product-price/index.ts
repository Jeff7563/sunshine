/**
 * Feature: ตั้งค่าราคามาตรฐานสินค้า (Product Price Setup)
 *
 * หน้าที่:
 * - UI สำหรับเพิ่ม/แก้ไข/นำเข้า Excel ราคามาตรฐาน (เงินสด / เงินผ่อน / ประกัน)
 * - แยก components ฟอร์ม, modal คำนวณค่างวด, และ preview นำเข้า Excel
 *
 * เชื่อมกับ:
 * - Route: /parameters/setup-product/price (Parameters → ตั้งค่าสินค้า → ราคามาตรฐาน)
 * - RegionAPI: @/regionAPI/pd/pd_product_price (ข้อมูลราคา, สูตรคำนวณ, options ดาวน์/ดอกเบี้ย/งวด)
 * - Master data: ยี่ห้อ/รุ่น/แบบ (pd_product_brand, submodel, design_style)
 *
 * โครงสร้างหลัก:
 * - pages/PriceSetup.tsx          — หน้าหลัก (ตาราง + ฟอร์ม 3 แท็บ)
 * - components/sections/*         — แท็บเงินสด / เงินผ่อน / ประกัน
 * - components/InstallmentCalculatorModal.tsx — popup คำนวณค่างวดรถ
 */
export { default as PriceSetup } from './pages/PriceSetup';
