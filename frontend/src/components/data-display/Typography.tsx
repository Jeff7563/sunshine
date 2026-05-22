/**
 * Typography — ระบบ Text มาตรฐาน Sunshine ERP
 *
 * 3 ระดับ:
 *   PageTitle   → text-2xl font-bold   (หัวข้อใหญ่หลัก — ชื่อหน้า / Dashboard)
 *   SectionTitle → text-xl font-semibold (หัวข้อรอง — หัวหมวด / Section)
 *   BodyText    → text-base font-semibold (ข้อความทั่วไป — Label / Card / ปุ่ม)
 *
 * วิธีใช้ (Component):
 *   import { PageTitle, SectionTitle, BodyText } from '@/components';
 *   <PageTitle>การจัดการสต็อก</PageTitle>
 *   <SectionTitle>รายการบันทึก</SectionTitle>
 *   <BodyText>ข้อความทั่วไป</BodyText>
 *
 * วิธีใช้ (CSS Class — ใช้ใน className ได้เลย):
 *   <h1 className="ui-title">หัวข้อใหญ่</h1>
 *   <h2 className="ui-section">หัวข้อรอง</h2>
 *   <p className="ui-body">ข้อความทั่วไป</p>
 */

import React from 'react';

// ─── Props ────────────────────────────────────────────────────────────────────
interface TextProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
  /** Override tag HTML เช่น as="span" */
  as?: keyof JSX.IntrinsicElements;
  /** className เพิ่มเติม */
  className?: string;
}

// ─── PageTitle ────────────────────────────────────────────────────────────────
// ใช้สำหรับ: ชื่อหน้าหลัก, หัว Dashboard, ชื่อ Feature
// ตัวอย่าง: "จัดการสต็อก", "รายงานการขาย"
export const PageTitle: React.FC<TextProps> = ({ children, as, className = '', ...props }) => {
  const Tag = (as ?? 'h1') as keyof JSX.IntrinsicElements;
  return React.createElement(
    Tag,
    { className: `text-2xl font-bold text-gray-900 leading-tight tracking-tight ${className}`.trim(), ...props },
    children
  );
};

// ─── SectionTitle ─────────────────────────────────────────────────────────────
// ใช้สำหรับ: หัวหมวด, หัว Section, หัว Card ใหญ่
// ตัวอย่าง: "รายการบันทึก", "ข้อมูลรถ", "สรุปยอด"
export const SectionTitle: React.FC<TextProps> = ({ children, as, className = '', ...props }) => {
  const Tag = (as ?? 'h2') as keyof JSX.IntrinsicElements;
  return React.createElement(
    Tag,
    { className: `text-xl font-semibold text-gray-800 leading-snug ${className}`.trim(), ...props },
    children
  );
};

// ─── BodyText ─────────────────────────────────────────────────────────────────
// ใช้สำหรับ: Label form, ข้อความใน Card, ปุ่ม, cell ตาราง, ข้อมูลทั่วไป
// ตัวอย่าง: "เลขตัวถัง", "สาขา", ค่าต่างๆ ใน form
export const BodyText: React.FC<TextProps> = ({ children, as, className = '', ...props }) => {
  const Tag = (as ?? 'p') as keyof JSX.IntrinsicElements;
  return React.createElement(
    Tag,
    { className: `text-base font-semibold text-gray-700 ${className}`.trim(), ...props },
    children
  );
};

// ─── Default Export ──────────────────────────────────────────────────────────
const Typography = {
  PageTitle,
  SectionTitle,
  BodyText,
};

export default Typography;

