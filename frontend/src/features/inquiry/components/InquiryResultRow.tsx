import type { ReactNode } from 'react';
import { TbEye } from 'react-icons/tb';

interface InquiryResultRowProps {
  onView: () => void;
  children: ReactNode;
}

export const InquiryResultField = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="min-w-0">
    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">{label}</p>
    <div className="text-sm font-medium text-slate-800 truncate">{value}</div>
  </div>
);

const InquiryResultRow = ({ onView, children }: InquiryResultRowProps) => (
  <div className="px-5 py-4 hover:bg-slate-50/80 transition-colors">
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 min-w-0">{children}</div>
      <button
        type="button"
        onClick={onView}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-primary-600 border border-primary-200 bg-primary-50/50 hover:bg-primary-50 transition-all shrink-0"
      >
        <TbEye size={15} />
        ดูรายละเอียด
      </button>
    </div>
  </div>
);

export default InquiryResultRow;
