import { FaMagnifyingGlass } from 'react-icons/fa6';
import { TbFolder } from 'react-icons/tb';

interface LookupFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  onClick: () => void;
  hideLabel?: boolean;
  customClass?: string;
}

/** Read-only input with search button — opens LookupModal */
const LookupField = ({ 
  label, 
  value, 
  placeholder, 
  required, 
  disabled = false, 
  onClick,
  hideLabel = false,
  customClass
}: LookupFieldProps) => (
  <div className={hideLabel ? '' : 'flex flex-col gap-1.5'}>
    {!hideLabel && (
      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
    )}
    <div className="flex group relative">
      <input
        type="text"
        readOnly
        value={value}
        placeholder={placeholder ?? 'คลิกเพื่อเลือก...'}
        onClick={disabled ? undefined : onClick}
        className={customClass ?? `flex-1 px-5 py-3 rounded-l-2xl border border-r-0 border-gray-200 text-sm font-bold text-gray-700 outline-none transition-all truncate shadow-sm ${
          disabled 
            ? 'bg-gray-100 cursor-not-allowed text-gray-400' 
            : 'bg-white cursor-pointer hover:bg-gray-50 group-focus-within:border-orange-500 group-focus-within:ring-4 group-focus-within:ring-orange-500/10'
        }`}
      />
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`px-5 py-3 rounded-r-2xl border transition-all flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed shadow-sm active:scale-95 ${
          value.trim() 
            ? 'bg-orange-500 border-orange-500 text-white hover:bg-orange-600 shadow-orange-200/50' 
            : 'bg-white border-gray-200 text-gray-400 hover:text-orange-500 border-l-gray-100'
        }`}
      >
        <TbFolder size={20} className={value.trim() ? 'animate-in zoom-in-50 duration-300' : ''} />
      </button>
    </div>
  </div>
);

export default LookupField;
