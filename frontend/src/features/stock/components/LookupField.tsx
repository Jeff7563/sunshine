import { FaMagnifyingGlass } from 'react-icons/fa6';

interface LookupFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

/** Read-only input with search button — opens LookupModal */
const LookupField = ({ label, value, placeholder, required, disabled, onClick }: LookupFieldProps) => (
  <div className={`space-y-2 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
    <label className="text-sm font-semibold text-gray-600">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="flex">
      <input
        type="text"
        readOnly
        disabled={disabled}
        value={value}
        placeholder={placeholder ?? 'คลิกเพื่อเลือก...'}
        onClick={!disabled ? onClick : undefined}
        className={`flex-1 px-4 py-2.5 rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 text-gray-700 outline-none transition-all truncate ${disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-gray-100'}`}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`px-3 py-2.5 rounded-r-xl border border-gray-200 text-white transition-all flex items-center justify-center ${disabled ? 'bg-gray-400 cursor-not-allowed' : 'bg-accent-500 hover:bg-accent-600'}`}
      >
        <FaMagnifyingGlass className="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
);

export default LookupField;
