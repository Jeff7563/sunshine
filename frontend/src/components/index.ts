// ─── Shared Components (Global) ────────────────────────────────────────────
// McLaren Design System: White 70% / Orange 20% / Black 5% / Gray 5%

export { default as PageHeader }         from './PageHeader';
export { default as DashboardMainTable } from './DashboardMainTable';
export { default as SummaryCard }        from './SummaryCard';
export { default as StatusBadge }        from './StatusBadge';    // ← NEW
export { default as LookupModal }        from './LookupModal';
export { default as LookupField }        from './LookupField';
export { default as LookupInput }        from './LookupInput';
export { default as Pagination }         from './Pagination';
export { default as ScrollToTop }        from './ScrollToTop';
export { default as EmptyState }         from './EmptyState';
export { default as StickyFormHeader }   from './StickyFormHeader';
export { default as InquiryButton }      from './InquiryButton';
export { default as SearchBar }          from './SearchBar';
export { default as ActionSpeedDial }    from './ActionSpeedDial';
export * from './LoadingSkeleton';
export * from './types';

// ─── Re-export types for convenience ─────────────────────────────────────────
export type { DateFilterConfig, DateFilterValue, DateFilterMode } from './DashboardMainTable';
export type { ColumnDefinition, DashboardMainTableProps }         from './DashboardMainTable';
export type { PaginationProps }                                   from './Pagination';
