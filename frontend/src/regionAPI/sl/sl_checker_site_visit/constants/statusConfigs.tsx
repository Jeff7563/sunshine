import { 
  TbClipboardList, TbMapPin, TbCircleCheck, TbCircleX, TbHourglass
} from 'react-icons/tb';
import type { CaseStatus } from '../types';

export type FilterStatus = 'all' | 'pending_review' | 'pending_visit' | 'visit_approved' | 'visit_rejected';

/** Filter pills สำหรับหน้า field staff (ไม่มี pending_review) */
export const FIELD_STAFF_FILTER_KEYS: FilterStatus[] = [
  'all',
  'pending_visit',
  'visit_approved',
  'visit_rejected',
];

export const STATUS_CONFIG: Record<FilterStatus, { label: string; icon: React.ReactNode; color: string; dot: string }> = {
  all:            { label: 'ทั้งหมด',     icon: <TbClipboardList size={14} />, color: 'bg-gray-100 text-gray-700 border-gray-200',       dot: 'bg-gray-400' },
  pending_review: { label: 'รอตรวจสอบ',   icon: <TbHourglass size={14} />,     color: 'bg-amber-100 text-amber-700 border-amber-200',   dot: 'bg-amber-500' },
  pending_visit:  { label: 'รอลงพื้นที่', icon: <TbMapPin size={14} />,        color: 'bg-blue-100 text-blue-700 border-blue-200',       dot: 'bg-blue-500' },
  visit_approved: { label: 'อนุมัติแล้ว', icon: <TbCircleCheck size={14} />,  color: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  visit_rejected: { label: 'ไม่ผ่าน',     icon: <TbCircleX size={14} />,      color: 'bg-red-100 text-red-700 border-red-200',           dot: 'bg-red-500' },
};

export const CARD_STATUS_STYLE: Record<CaseStatus, string> = {
  pending_review: 'border-l-amber-400',
  pending_visit:  'border-l-blue-400',
  visit_approved: 'border-l-emerald-400',
  visit_rejected: 'border-l-red-400',
};
