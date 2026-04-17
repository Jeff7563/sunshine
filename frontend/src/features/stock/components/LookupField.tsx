import { FaMagnifyingGlass } from 'react-icons/fa6';

interface LookupFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  required?: boolean;
  onClick: () => void;
}

/** Read-only input with search button — opens LookupModal */
const LookupField = ({ label, value, placeholder, required, onClick }: LookupFieldProps) => (
  <div className="space-y-2">
    <label className="text-sm font-semibold text-gray-600">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="flex">
      <input
        type="text"
        readOnly
        value={value}
        placeholder={placeholder ?? 'คลิกเพื่อเลือก...'}
        onClick={onClick}
        className="flex-1 px-4 py-2.5 rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 text-gray-700 cursor-pointer hover:bg-gray-100 outline-none transition-all truncate"
      />
      <button
        type="button"
        onClick={onClick}
        className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-primary-500 text-white hover:bg-primary-600 transition-all flex items-center justify-center"
      >
        <FaMagnifyingGlass className="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
);

export default LookupField;
