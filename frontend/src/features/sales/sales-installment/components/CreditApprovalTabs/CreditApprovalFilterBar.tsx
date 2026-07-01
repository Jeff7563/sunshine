import { TbSearch } from 'react-icons/tb';
import { FormField as Field } from '@/components';
import { LookupField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';
import type { CreditApprovalFilters } from '@/regionAPI/sl/pageHooks/sales-installment/types';

interface CreditApprovalFilterBarProps {
  filters: CreditApprovalFilters;
  onChange: (patch: Partial<CreditApprovalFilters>) => void;
  onSearch: () => void;
  searching?: boolean;
  onOpenModal: (key: 'branch' | 'customer' | 'creditRequest') => void;
}

export const CreditApprovalFilterBar = ({
  filters,
  onChange,
  onSearch,
  searching,
  onOpenModal,
}: CreditApprovalFilterBarProps) => (
  <fieldset className="rounded-lg border border-slate-200 p-3 sm:p-4">
    <legend className="px-2 text-xs font-semibold text-slate-600">เงื่อนไขการกรองข้อมูล</legend>
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-4 gap-y-3">
      <Field label="รหัสสาขา">
        <LookupField
          compact
          hideLabel
          value={filters.branchCode}
          placeholder="รหัสสาขา"
          onClick={() => onOpenModal('branch')}
        />
      </Field>
      <Field label="รหัสลูกค้า">
        <LookupField
          compact
          hideLabel
          value={filters.customerCode}
          placeholder="รหัสลูกค้า"
          onClick={() => onOpenModal('customer')}
        />
      </Field>
      <Field label="วันที่ใบคำขอสินเชื่อ">
        <DatePicker
          compact
          value={filters.requestDate}
          onChange={(v) => onChange({ requestDate: v })}
        />
      </Field>
      <Field label="เลขที่ใบคำขอสินเชื่อ">
        <LookupField
          compact
          hideLabel
          value={filters.creditRequestNo}
          placeholder="เลขที่ใบคำขอ"
          onClick={() => onOpenModal('creditRequest')}
        />
      </Field>
    </div>
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onSearch}
        disabled={searching}
        className="inline-flex items-center gap-2 h-[38px] px-4 rounded-lg bg-primary-500 text-white text-sm font-semibold hover:bg-primary-600 transition-colors disabled:opacity-60"
      >
        <TbSearch size={16} />
        {searching ? 'กำลังค้นหา...' : 'ค้นหาข้อมูล'}
      </button>
      <span className="text-xs text-slate-400">*** ว่างคือทั้งหมด</span>
    </div>
  </fieldset>
);
