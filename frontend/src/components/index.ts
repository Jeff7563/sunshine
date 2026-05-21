// ─── Shared Components (Global) ────────────────────────────────────────────
// McLaren Design System: White 70% / Orange 20% / Black 5% / Gray 5%

export { default as PageHeader } from './PageHeader';
export { default as DashboardMainTable } from './DashboardMainTable';
export type { DashboardMainTableProps, ColumnDefinition } from './DashboardMainTable';
export { default as FormTable } from './FormTable';
export type { FormTableProps, ColumnDefinition as FormColumnDefinition } from './FormTable';
export { default as SummaryCard } from './SummaryCard';
export { default as FeatureCard } from './FeatureCard';    // ← Navigation/Hub card
export { default as StatusBadge } from './StatusBadge';
export { default as LookupModal } from './LookupModal';
export { default as LookupField } from './LookupField';
export { default as LookupInput } from './LookupInput';
export { default as InputField } from './InputField';
export { default as SegmentedControl } from './SegmentedControl';
export { default as Pagination } from './Pagination';
export { default as ScrollToTop } from './ScrollToTop';
export { default as EmptyState } from './EmptyState';
export { default as StickyFormHeader } from './StickyFormHeader';
export { default as InquiryButton } from './InquiryButton';
export { default as SearchBar } from './SearchBar';
export { default as ActionSpeedDial } from './ActionSpeedDial';
export { default as SubNavbar } from './SubNavbar';
export { default as FieldError } from './FieldError';
export * from './LoadingSkeleton';
export * from './types';
export * from './FormLayout';
export { default as Button } from './Button';

// ─── Typography System ────────────────────────────────────────────────────────
// 3 ระดับ: PageTitle / SectionTitle / BodyText
// CSS class: ui-title / ui-section / ui-body
export { default as Typography, PageTitle, SectionTitle, BodyText } from './Typography';

// ─── Re-export types for convenience ─────────────────────────────────────────
export type { DateFilterConfig, DateFilterValue, DateFilterMode } from './DashboardMainTable';
export type { ColumnDefinition, DashboardMainTableProps } from './DashboardMainTable';
export type { PaginationProps } from './Pagination';

