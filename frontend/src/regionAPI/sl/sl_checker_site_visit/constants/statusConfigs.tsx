import { 
  TbClipboardList, TbCircleCheck, TbCircleX 
} from 'react-icons/tb';
import type { CaseStatus } from '../types';

export type FilterStatus = 'all' | 'pending_visit' | 'visit_approved' | 'visit_rejected';

export const STATUS_CONFIG: Record<FilterStatus, { label: string; icon: React.ReactNode; color: string; dot: string }> = {
  all:           { label: 'เธ—เธฑเนเธเธซเธกเธ”',   icon: <TbClipboardList size={14} />, color: 'bg-gray-100 text-gray-700 border-gray-200',     dot: 'bg-gray-400' },
  pending_visit: { label: 'เธฃเธญเธฅเธเธเธทเนเธเธ—เธตเน', icon: <TbClipboardList size={14} />, color: 'bg-amber-100 text-amber-700 border-amber-200',   dot: 'bg-amber-500' },
  visit_approved:{ label: 'เธญเธเธธเธกเธฑเธ•เธดเนเธฅเนเธง', icon: <TbCircleCheck size={14} />,  color: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  visit_rejected:{ label: 'เนเธกเนเธเนเธฒเธ',   icon: <TbCircleX size={14} />,      color: 'bg-red-100 text-red-700 border-red-200',         dot: 'bg-red-500' },
};

export const CARD_STATUS_STYLE: Record<CaseStatus, string> = {
  pending_review: 'border-l-gray-300',
  pending_visit:  'border-l-amber-400',
  visit_approved: 'border-l-emerald-400',
  visit_rejected: 'border-l-red-400',
};
