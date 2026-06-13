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
  /** htmlFor for label */
  htmlFor?: string;
  /** className เพิ่มเติม */
  className?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const mergeClasses = (defaultClasses: string, customClasses: string): string => {
  if (!customClasses) return defaultClasses;
  
  const defaults = defaultClasses.split(' ').map(x => x.trim()).filter(Boolean);
  const customs = customClasses.split(' ').map(x => x.trim()).filter(Boolean);
  
  const hasOverride = (checkFn: (c: string) => boolean) => customs.some(checkFn);
  
  const isTextSize = (c: string) => /^text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)$/.test(c);
  const isFontWeight = (c: string) => /^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.test(c);
  const isTextColor = (c: string) => /^text-/.test(c) && !isTextSize(c);
  
  const filteredDefaults = defaults.filter(d => {
    if (isTextSize(d) && hasOverride(isTextSize)) return false;
    if (isFontWeight(d) && hasOverride(isFontWeight)) return false;
    if (isTextColor(d) && hasOverride(isTextColor)) return false;
    return true;
  });
  
  return [...filteredDefaults, ...customs].join(' ');
};

// ─── PageTitle ────────────────────────────────────────────────────────────────
// ใช้สำหรับ: ชื่อหน้าหลัก, หัว Dashboard, ชื่อ Feature
// ตัวอย่าง: "จัดการสต็อก", "รายงานการขาย"
export const PageTitle: React.FC<TextProps> = ({ children, as, className = '', ...props }) => {
  const Tag = as ?? 'h1';
  const merged = mergeClasses('text-2xl font-bold text-gray-900 leading-tight tracking-tight', className);
  return React.createElement(
    Tag,
    { className: merged, ...props },
    children
  );
};

// ─── SectionTitle ─────────────────────────────────────────────────────────────
// ใช้สำหรับ: หัวหมวด, หัว Section, หัว Card ใหญ่
// ตัวอย่าง: "รายการบันทึก", "ข้อมูลรถ", "สรุปยอด"
export const SectionTitle: React.FC<TextProps> = ({ children, as, className = '', ...props }) => {
  const Tag = as ?? 'h2';
  const merged = mergeClasses('text-xl font-semibold text-gray-800 leading-snug', className);
  return React.createElement(
    Tag,
    { className: merged, ...props },
    children
  );
};

// ─── BodyText ─────────────────────────────────────────────────────────────────
// ใช้สำหรับ: Label form, ข้อความใน Card, ปุ่ม, cell ตาราง, ข้อมูลทั่วไป
// ตัวอย่าง: "เลขตัวถัง", "สาขา", ค่าต่างๆ ใน form
export const BodyText: React.FC<TextProps> = ({ children, as, className = '', ...props }) => {
  const Tag = as ?? 'p';
  const merged = mergeClasses('text-sm font-normal text-gray-700 leading-relaxed', className);
  return React.createElement(
    Tag,
    { className: merged, ...props },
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

