import { TbFolder } from 'react-icons/tb';

interface PaymentReportLookupFieldProps {
  label: string;
  code: string;
  name?: string;
  placeholder?: string;
  onCodeChange: (value: string) => void;
  onLookup: () => void;
}

export const PaymentReportLookupField = ({
  label,
  code,
  name,
  placeholder = '-- ทั้งหมด --',
  onCodeChange,
  onLookup,
}: PaymentReportLookupFieldProps) => (
  <div>
    <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
    <div className="flex gap-2">
      <div className="relative flex w-2/5 items-center overflow-hidden rounded-lg border border-gray-300 bg-white focus-within:border-primary-500">
        <input
          type="text"
          value={code}
          onChange={(e) => onCodeChange(e.target.value)}
          placeholder={placeholder}
          className="h-11 w-full border-none px-3 text-sm font-normal text-gray-900 outline-none"
        />
        <button
          type="button"
          onClick={onLookup}
          className="flex h-11 w-11 shrink-0 items-center justify-center bg-primary-500 text-primary-text transition-colors hover:bg-primary-600"
        >
          <TbFolder size={18} />
        </button>
      </div>
      <div className="flex h-11 flex-1 items-center truncate rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700">
        {name || '—'}
      </div>
    </div>
  </div>
);
