import { STATUS_FILTER_OPTIONS } from '@/regionAPI/sl/pageHooks/sales-installment/constants/creditApprovalTabs';
import type { CreditStatus } from '@/regionAPI/sl/pageHooks/sales-installment/types';

interface CreditApprovalStatusPanelProps {
  value: CreditStatus | '';
  onChange: (value: CreditStatus | '') => void;
}

export const CreditApprovalStatusPanel = ({ value, onChange }: CreditApprovalStatusPanelProps) => (
  <fieldset className="rounded-lg border border-slate-200 p-3 sm:p-4 h-full">
    <legend className="px-2 text-xs font-semibold text-slate-600">เงื่อนไข</legend>
    <div className="space-y-1.5 max-h-[200px] overflow-y-auto pr-1">
      {STATUS_FILTER_OPTIONS.map((opt) => (
        <label
          key={opt.value || 'all'}
          className="flex items-start gap-2 cursor-pointer text-xs text-slate-700 hover:text-slate-900"
        >
          <input
            type="radio"
            name="creditApprovalStatusFilter"
            className="mt-0.5 accent-primary-500"
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
          />
          <span className="leading-snug">{opt.label}</span>
        </label>
      ))}
    </div>
  </fieldset>
);
