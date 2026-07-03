/**
 * ═══ Standardized UI V4 (Global Components) ═══
 * คอมโพเนนต์มาตรฐานที่ดึงมาจากส่วนกลาง (@/components) เพื่อคุมธีม V4 ให้เหมือนกันทั้งระบบ
 */
export {
  PageHeader,
  DashboardMainTable,
  SummaryCard,
  LookupModal,
  LookupField,
  LookupInput,
  Pagination,
  ScrollToTop,
  EmptyState,
  LoadingSkeleton,
  DashboardSkeleton,
  Skeleton,
  TableSkeleton,
  CardSkeleton,
  StickyFormHeader,
  InquiryButton,
  SearchBar,
  ActionSpeedDial,
  StepFormLayout,
  PageTitle,
  type DateFilterValue,
  type DateFilterMode,
} from '@/components';

/**
 * ═══ Stock-Specific Components ═══
 */
export * from './form';
export * from './layout';
export * from './modals';
export * from './void';
export * from './audit';
export * from './document';
export * from './lib';
export * from './dashboard';
