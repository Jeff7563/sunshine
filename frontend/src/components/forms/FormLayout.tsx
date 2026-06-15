import { SectionTitle } from '@/components';
import React from 'react';
import { PageTitle, BodyText } from '../data-display/Typography';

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
  className = '',
}) => {
  return (
    <div className={`w-full bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-lg shadow-gray-200/20 ${className}`}>
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-gray-100 pb-6">
        <div className="flex items-center gap-4">
          {Icon && (
            <div className="p-2.5 bg-primary-50 text-primary-500 rounded-xl border border-primary-100 shrink-0">
              <Icon size={28} />
            </div>
          )}
          <div>
            <PageTitle as="h4" className="text-xl font-bold text-gray-800 tracking-tight">{title}</PageTitle>
            {subtitle && <BodyText className="text-xs text-gray-500 font-medium mt-0.5">{subtitle}</BodyText>}
          </div>
        </div>
        {headerActions && (
          <div className="flex items-center gap-3 shrink-0">{headerActions}</div>
        )}
      </div>

      {/* Main Form Fields Container */}
      <div className="space-y-6">{children}</div>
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
  className = '',
}) => {
  const gridColsMap = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {showDivider && <hr className="border-gray-100" />}
      <div>
        <BodyText className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">
          {title}
        </BodyText>
        <div className={`grid ${gridColsMap[cols]} gap-x-4 gap-y-3.5`}>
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
  /** Right side content next to label (e.g. action buttons) */
  labelRight?: React.ReactNode;
  /** Marks the field as required with a red asterisk (defaults to false) */
  required?: boolean;
  /** Validation error text message shown below the input */
  error?: string;
  /** Optional layout grid width (colspan) on desktop */
  colSpan?: 1 | 2 | 3 | 4;
  /** ID of the input element to associate with the label */
  htmlFor?: string;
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
  labelRight,
  required = false,
  error,
  colSpan,
  htmlFor,
  children,
  className = '',
}) => {
  const colSpanMap = {
    1: 'md:col-span-1',
    2: 'md:col-span-2',
    3: 'md:col-span-3',
    4: 'md:col-span-4',
  };

  const spanClass = colSpan ? colSpanMap[colSpan] : '';

  return (
    <div className={`space-y-1 text-left ${spanClass} ${className}`}>
      <div className="flex items-center justify-between">
        <BodyText as="label" htmlFor={htmlFor} className="text-[13px] font-medium text-slate-700 block cursor-pointer">
          {label}
          {required && <span className="text-rose-500 ml-1">*</span>}
        </BodyText>
        {labelRight && <div>{labelRight}</div>}
      </div>
      {children}
      {error && <BodyText className="text-xs font-medium text-rose-500 mt-0.5">{error}</BodyText>}
    </div>
  );
};
// ============================================================================
// 4. Dashboard Grid Layout (New Column-Based Design)
// ============================================================================

export interface DashboardGridLayoutProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * DashboardGridLayout wraps columns in a responsive 3-column grid.
 */
export const DashboardGridLayout: React.FC<DashboardGridLayoutProps> = ({ children, className = '' }) => (
  <div className={`grid grid-cols-1 lg:grid-cols-3 gap-8 xl:gap-12 ${className}`}>
    {children}
  </div>
);

export interface DashboardGridColumnProps {
  /** Column Title */
  title: string;
  /** Optional color class for the title (e.g. text-primary-600) */
  titleColor?: string;
  /** Form fields */
  children: React.ReactNode;
  /** Extra CSS classes */
  className?: string;
}

/**
 * DashboardGridColumn represents a vertical column section with a bottom-bordered header.
 */
export const DashboardGridColumn: React.FC<DashboardGridColumnProps> = ({ 
  title, 
  titleColor = 'text-slate-800', 
  children, 
  className = '' 
}) => (
  <div className={`flex flex-col ${className}`}>
    <SectionTitle as="h3" className={`font-semibold text-base ${titleColor} mb-5 pb-2 border-b border-slate-200 flex items-center gap-2`}>
      {title}
    </SectionTitle>
    <div className="space-y-4">
      {children}
    </div>
  </div>
);
