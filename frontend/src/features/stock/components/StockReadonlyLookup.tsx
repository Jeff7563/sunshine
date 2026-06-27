import { TbFolder } from 'react-icons/tb';

interface StockReadonlyLookupProps {
  value: string;
  placeholder?: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

/** Readonly lookup field — compact 38px, matches /stock/receive pattern */
const StockReadonlyLookup = ({
  value,
  placeholder = 'คลิกเพื่อเลือก...',
  onClick,
  disabled = false,
  className = '',
}: StockReadonlyLookupProps) => (
  <div
    className={`flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm ${disabled ? 'opacity-50' : ''} ${className}`}
  >
    <input
      type="text"
      readOnly
      disabled={disabled}
      value={value}
      placeholder={placeholder}
      onClick={disabled ? undefined : onClick}
      className={`w-full px-3 py-2 text-sm font-normal outline-none bg-white min-w-0 h-[38px] ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
    />
    <button
      type="button"
      disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className="w-10 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors disabled:cursor-not-allowed"
    >
      <TbFolder size={16} />
    </button>
  </div>
);

export default StockReadonlyLookup;
