//// Reusable Form Layout Components
//// ใช้สำหรับสร้างโครงสร้างฟอร์มมาตรฐานของระบบ
//// ประกอบด้วย:
//// - FormCard     : container หลักของฟอร์ม
//// - FormSection  : section แบ่งกลุ่มข้อมูลในฟอร์ม
//// - FormField    : wrapper ของ input พร้อม label และ error
////
//// รองรับ:
//// - responsive grid layout
//// - form title / subtitle
//// - header actions
//// - validation error
//// - required field
//// - dynamic column layout
////
//// เหมาะสำหรับ:
//// - ฟอร์มเพิ่มข้อมูล
//// - ฟอร์มแก้ไขข้อมูล
//// - ERP Form Layout
//// - Dashboard Form UI

import React from "react";
import { PageTitle, BodyText } from "./Typography";

// ============================================================================
// 1. FormCard
// ============================================================================
export interface FormCardProps {
  /** Icon component from react-icons (optional) */
  icon?: React.ComponentType<{ size: number }>;
  /** Card main title text */
  title: string;
  /** Optional secondary subtitle text */
  subtitle?: string;
  /** Right-aligned custom buttons/actions (optional) */
  headerActions?: React.ReactNode;
  /** Form content */
  children: React.ReactNode;
  /** Custom wrapper CSS classes */
  className?: string;
}

/**
 * FormCard represents the standard Sunshine V4 container card.
 * Features: Premium shadows, rounded corner design, clean headers, and customizable actions.
 */
export const FormCard: React.FC<FormCardProps> = ({
  icon: Icon,
  title,
  subtitle,
  headerActions,
  children,
  className = "",
}) => {
  return (
    <div
      className={`w-full bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-xl shadow-gray-200/30 ${className}`}
    >
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 border-b border-gray-50 pb-8">
        <div className="flex items-center gap-4">
          {Icon && (
            <div className="p-3 bg-orange-50 text-orange-500 rounded-2xl border border-orange-100 shrink-0">
              <Icon size={32} />
            </div>
          )}
          <div>
            <PageTitle
              as="h4"
              className="text-2xl font-bold text-gray-800 tracking-tight"
            >
              {title}
            </PageTitle>
            {subtitle && (
              <BodyText className="text-xs text-gray-400 font-medium mt-1">
                {subtitle}
              </BodyText>
            )}
          </div>
        </div>
        {headerActions && (
          <div className="flex items-center gap-4 shrink-0">
            {headerActions}
          </div>
        )}
      </div>

      {/* Main Form Fields Container */}
      <div className="space-y-8">{children}</div>
    </div>
  );
};

// ============================================================================
// 2. FormSection
// ============================================================================
export interface FormSectionProps {
  /** Title text for this sub-section (displays as beautiful small uppercase text) */
  title: string;
  /** Displays a separator line above the section (defaults to true) */
  showDivider?: boolean;
  /** Grid column counts for responsive viewports (defaults to 3 columns) */
  cols?: 1 | 2 | 3 | 4;
  /** Section inputs/fields */
  children: React.ReactNode;
  /** Extra CSS classes */
  className?: string;
}

/**
 * FormSection groups related form fields into a unified responsive grid layout.
 * Features built-in dividers and semantic visual headings.
 */
export const FormSection: React.FC<FormSectionProps> = ({
  title,
  showDivider = true,
  cols = 3,
  children,
  className = "",
}) => {
  const gridColsMap = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {showDivider && <hr className="border-gray-100" />}
      <div>
        <BodyText className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
          {title}
        </BodyText>
        <div className={`grid ${gridColsMap[cols]} gap-x-5 gap-y-4`}>
          {children}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. FormField
// ============================================================================
export interface FormFieldProps {
  /** Field descriptive text displayed above the control */
  label: string;
  /** Marks the field as required with a red asterisk (defaults to false) */
  required?: boolean;
  /** Validation error text message shown below the input */
  error?: string;
  /** Optional layout grid width (colspan) on desktop */
  colSpan?: 1 | 2 | 3 | 4;
  /** Interactive input control child (e.g. <input>, <select>, <LookupInput>) */
  children: React.ReactNode;
  /** Extra CSS classes */
  className?: string;
}

/**
 * FormField is a wrapper that maps label typography and validation error feedback.
 */
export const FormField: React.FC<FormFieldProps> = ({
  label,
  required = false,
  error,
  colSpan,
  children,
  className = "",
}) => {
  const colSpanMap = {
    1: "md:col-span-1",
    2: "md:col-span-2",
    3: "md:col-span-3",
    4: "md:col-span-4",
  };

  const spanClass = colSpan ? colSpanMap[colSpan] : "";

  return (
    <div className={`space-y-1.5 text-left ${spanClass} ${className}`}>
      <BodyText
        as="label"
        className="text-sm font-bold text-gray-700 block cursor-pointer"
      >
        {label}
        {required && <span className="text-rose-500 ml-1">*</span>}
      </BodyText>
      {children}
      {error && (
        <BodyText className="text-xs font-semibold text-rose-500 mt-1">
          {error}
        </BodyText>
      )}
    </div>
  );
};
