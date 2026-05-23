export * from './PremiumsPageHeader';

/**
 * ═══ Standardized UI V4 (Global Components) ═══
 * คอมโพเนนต์มาตรฐานที่ดึงมาจากส่วนกลาง (@/components) เพื่อคุมธีม V4 ให้เหมือนกันทั้งระบบ
 * (รูปแบบเดียวกับ @/features/stock/components — ใช้ import จากไฟล์นี้แทนการอ้าง @/components โดยตรง)
 */
export { default as PageHeader } from '@/components/PageHeader';
export { default as DashboardMainTable } from '@/components/DashboardMainTable';
export { default as SummaryCard } from '@/components/SummaryCard';
export { default as FeatureCard } from '@/components/FeatureCard';
export { default as LookupModal } from '@/components/LookupModal';
export { default as LookupField } from '@/components/LookupField';
export { default as LookupInput } from '@/components/LookupInput';
export { default as Pagination } from '@/components/Pagination';
export { default as ScrollToTop } from '@/components/ScrollToTop';
export { default as EmptyState } from '@/components/EmptyState';
export { default as StickyFormHeader } from '@/components/StickyFormHeader';
export { default as InquiryButton } from '@/components/InquiryButton';
export { default as SearchBar } from '@/components/SearchBar';
export { default as ActionSpeedDial } from '@/components/ActionSpeedDial';
export { PageTitle, SectionTitle, BodyText } from '@/components/Typography';
export { FormRow, InputNew } from './FormFields';
export { default as PremiumsInquiryModal } from './PremiumsInquiryModal';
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
    CardSkeleton
} from '@/components/LoadingSkeleton';
