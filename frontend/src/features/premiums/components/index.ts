export * from './PremiumsPageHeader';
export { PREMIUMS_TOOLS_CATALOG } from './premiumsToolsCatalog';

/**
 * Standardized UI V4 — re-export global components from reorganized @/components paths
 */
export { default as PageHeader } from '@/components/layout/PageHeader';
export { default as DashboardMainTable } from '@/components/data-display/DashboardMainTable';
export { default as SummaryCard } from '@/components/data-display/SummaryCard';
export { default as FeatureCard } from '@/components/data-display/FeatureCard';
export { default as LookupModal } from '@/components/forms/LookupModal';
export type { LookupColumn } from '@/components/forms/LookupModal';
export { default as LookupField } from '@/components/forms/LookupField';
export { default as LookupInput } from '@/components/forms/LookupInput';
export { default as Pagination } from '@/components/navigation/Pagination';
export { default as ScrollToTop } from '@/components/layout/ScrollToTop';
export { StepFormLayout } from '@/components/layout/StepFormLayout';
export { default as EmptyState } from '@/components/feedback/EmptyState';
export { default as StickyFormHeader } from './StickyFormHeader';
export { default as InquiryButton } from '@/components/forms/InquiryButton';
export { default as SearchBar } from '@/components/forms/SearchBar';
export { default as ActionSpeedDial } from '@/components/navigation/ActionSpeedDial';
export { PageTitle, SectionTitle, BodyText } from '@/components/data-display/Typography';
export { FormRow, InputNew } from './FormFields';
export { default as PremiumsInquiryModal } from './PremiumsInquiryModal';
export { default as ReportPageShell, reportActionButtons } from './ReportPageShell';
export * from './responsive';
export type {
  InquirySearchOption,
  InquiryTableColumn,
  PremiumsInquiryModalProps,
} from './PremiumsInquiryModal';
export { ModalFrame } from '@/components/ui/Modal';
export {
  LoadingSkeleton,
  DashboardSkeleton,
  Skeleton,
  TableSkeleton,
  CardSkeleton,
} from '@/components/feedback/LoadingSkeleton';
