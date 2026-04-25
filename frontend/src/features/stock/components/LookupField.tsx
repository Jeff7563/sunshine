import { FaMagnifyingGlass } from 'react-icons/fa6';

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
  <div className={hideLabel ? '' : 'space-y-2'}>
    {!hideLabel && (
      <label className="text-sm font-semibold text-gray-600">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    <div className="flex">
      <input
        type="text"
        readOnly
        value={value}
        placeholder={placeholder ?? 'คลิกเพื่อเลือก...'}
        onClick={disabled ? undefined : onClick}
        className={customClass ?? `flex-1 px-4 py-2.5 rounded-l-xl border border-r-0 border-gray-200 text-gray-700 outline-none transition-all truncate ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-gray-50 cursor-pointer hover:bg-gray-100'}`}
      />
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-accent-500 text-white hover:bg-accent-600 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-accent-500"
      >
        <FaMagnifyingGlass className="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
);

export default LookupField;
