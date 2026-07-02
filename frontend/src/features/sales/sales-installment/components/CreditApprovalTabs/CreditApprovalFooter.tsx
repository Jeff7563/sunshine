import { TbCheck, TbLockOpen, TbX } from 'react-icons/tb';
import { STATUS_LEGEND } from '@/regionAPI/sl/pageHooks/sales-installment/constants/creditApprovalTabs';

interface CreditApprovalFooterProps {
  onSave: () => void;
  onUnlock: () => void;
  onClose: () => void;
  canUnlock?: boolean;
  saving?: boolean;
  saveLabel?: string;
  showUnlock?: boolean;
}

export const CreditApprovalFooter = ({
  onSave,
  onUnlock,
  onClose,
  canUnlock = false,
  saving,
  saveLabel = 'บันทึกอนุมัติสินเชื่อ',
  showUnlock = true,
}: CreditApprovalFooterProps) => (
  <div className="border-t border-slate-200 bg-slate-50/80 px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
      {STATUS_LEGEND.map((item) => (
        <span key={item.code} className={item.colorClass}>
          <span className="font-semibold">{item.code}:</span> {item.label}
        </span>
      ))}
    </div>

    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
      {showUnlock && (
        <span className="text-[11px] text-red-500 hidden xl:inline">
          *** ผู้ Lock สัญญา เท่านั้น ถึงจะ ยกเลิกการ lock สัญญาได้
        </span>
      )}
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="inline-flex items-center gap-1.5 h-[36px] px-4 rounded-lg bg-primary-500 text-white text-xs font-semibold hover:bg-primary-600 disabled:opacity-60"
      >
        <TbCheck size={15} />
        {saveLabel}
      </button>
      {showUnlock && (
        <button
          type="button"
          onClick={onUnlock}
          disabled={!canUnlock}
          className="inline-flex items-center gap-1.5 h-[36px] px-4 rounded-lg border border-red-200 bg-white text-red-600 text-xs font-semibold hover:bg-red-50 disabled:opacity-40"
        >
          <TbLockOpen size={15} />
          ยกเลิกการ LOCK ใบคำขอ
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        className="inline-flex items-center gap-1.5 h-[36px] px-4 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs font-semibold hover:bg-slate-50"
      >
        <TbX size={15} />
        Close
      </button>
    </div>
  </div>
);
