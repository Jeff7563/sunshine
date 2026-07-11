import { TbPrinter, TbSearch, TbX } from 'react-icons/tb';
import { FormField as Field } from '@/components';
import { LookupField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';
import Button from '@/components/forms/Button';
import type { UsePaymentStatusReturn } from '../view/usePaymentStatus';

interface PaymentStatusFilterBarProps {
  state: UsePaymentStatusReturn;
  onOpenModal: (key: 'branch' | 'machine') => void;
  onClose: () => void;
}

export const PaymentStatusFilterBar = ({
  state,
  onOpenModal,
  onClose,
}: PaymentStatusFilterBarProps) => {
  const { filters, loading, handleSearch } = state;

  return (
    <fieldset className="p-6 pb-4 border-b border-zinc-100">
      <div className="grid grid-cols-12 gap-4 items-end">
        <Field label="รหัสสาขา" className="col-span-12 md:col-span-4">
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

        <Field label="รหัสเครื่องเก็บเงิน" className="col-span-12 md:col-span-4">
          <div className="flex gap-2">
            <div className="w-2/5">
              <LookupField
                compact
                hideLabel
                value={filters.machineCode}
                placeholder="รหัสเครื่อง"
                onClick={() => onOpenModal('machine')}
              />
            </div>
            <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
              {filters.machineName || '—'}
            </div>
          </div>
        </Field>

        <Field label="วันที่" className="col-span-12 md:col-span-2">
          <DatePicker
            compact
            value={filters.dateFrom}
            onChange={(v) => state.setFilter('dateFrom', v)}
          />
        </Field>

        <Field label="ถึงวันที่" className="col-span-12 md:col-span-2">
          <DatePicker
            compact
            value={filters.dateTo}
            onChange={(v) => state.setFilter('dateTo', v)}
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="primary"
          icon={TbSearch}
          onClick={() => void handleSearch()}
          disabled={loading}
        >
          {loading ? 'กำลังค้นหา...' : 'ค้นหา'}
        </Button>
        <Button variant="outline" icon={TbPrinter} onClick={() => window.print()}>
          Print
        </Button>
        <Button variant="outline" icon={TbX} onClick={onClose}>
          Close
        </Button>
      </div>
    </fieldset>
  );
};
