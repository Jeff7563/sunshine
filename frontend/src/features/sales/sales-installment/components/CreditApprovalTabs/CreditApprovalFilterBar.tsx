import { TbBell } from 'react-icons/tb';
import { FormField as Field } from '@/components';
import { LookupField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';
import { CreditApprovalStatusPanel } from './CreditApprovalStatusPanel';
import type { CreditApprovalFilters, CreditStatus } from '@/regionAPI/sl/sl_sales_installment/types';

interface CreditApprovalFilterBarProps {
  filters: CreditApprovalFilters;
  onChange: (patch: Partial<CreditApprovalFilters>) => void;
  onSearch: () => void;
  searching?: boolean;
  onOpenModal: (key: 'branch' | 'customer' | 'creditRequest') => void;
  statusFilter: CreditStatus | '';
  onStatusFilterChange: (value: CreditStatus | '') => void;
  selectionHint?: string;
}

export const CreditApprovalFilterBar = ({
  filters,
  onChange,
  onSearch,
  searching,
  onOpenModal,
  statusFilter,
  onStatusFilterChange,
  selectionHint,
}: CreditApprovalFilterBarProps) => (
  <fieldset className="p-6 pb-4 flex flex-col gap-4 shrink-0 border-b border-zinc-100">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-9 space-y-4">
        <div className="grid grid-cols-12 gap-4 items-end">
          <Field label="รหัสสาขา" className="col-span-12 md:col-span-6">
            <div className="flex gap-2">
              <div className="w-2/5">
                <LookupField
                  compact
                  hideLabel
                  value={filters.branchCode}
                  placeholder="รหัสสาขา"
                  onClick={() => onOpenModal('branch')}
                />
              </div>
              <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
                {filters.branchName || '—'}
              </div>
            </div>
          </Field>

          <Field label="รหัสลูกค้า" className="col-span-12 md:col-span-6">
            <div className="flex gap-2">
              <div className="w-2/5">
                <LookupField
                  compact
                  hideLabel
                  value={filters.customerCode}
                  placeholder="รหัสลูกค้า"
                  onClick={() => onOpenModal('customer')}
                />
              </div>
              <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
                {filters.customerName || '—'}
              </div>
            </div>
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4 items-end">
          <Field label="วันที่ใบคำขอสินเชื่อ" className="col-span-12 md:col-span-4">
            <DatePicker
              compact
              value={filters.requestDate}
              onChange={(v) => onChange({ requestDate: v })}
            />
          </Field>

          <Field label="เลขที่ใบคำขอสินเชื่อ" className="col-span-12 md:col-span-4">
            <LookupField
              compact
              hideLabel
              value={filters.creditRequestNo}
              placeholder="เลขที่ใบคำขอ"
              onClick={() => onOpenModal('creditRequest')}
            />
          </Field>

          <div className="col-span-12 md:col-span-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={onSearch}
              disabled={searching}
              className="inline-flex items-center justify-center gap-2 h-[42px] px-4 rounded-lg bg-amber-400 text-amber-950 text-sm font-bold hover:bg-amber-500 transition-colors disabled:opacity-60 shadow-sm"
            >
              <TbBell size={18} />
              {searching ? 'กำลังค้นหา...' : 'ค้นหาข้อมูล'}
            </button>
            <span className="text-xs text-slate-400 text-center">*** ว่างคือทั้งหมด</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-3">
        <CreditApprovalStatusPanel value={statusFilter} onChange={onStatusFilterChange} />
      </div>
    </div>

    {selectionHint ? (
      <p className="text-xs text-red-500 font-medium">{selectionHint}</p>
    ) : null}
  </fieldset>
);
