/**
 * LookupField — Read-only input field with lookup button
 * Opens LookupModal when clicked
 *
 * Button behavior:
 *  - Empty:  border-gray-200, text-gray-400, hover → text-orange-500
 *  - Filled: bg-orange-500 hover:bg-orange-700 text-white (solid, ชัด)
 */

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
  customClass,
}: LookupFieldProps) => (
  <div className={hideLabel ? '' : 'flex flex-col gap-1.5'}>
    {!hideLabel && (
      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide px-0.5">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
    )}
    <div className="flex group">
      {/* Text input — read only */}
      <input
        type="text"
        readOnly
        value={value}
        placeholder={placeholder ?? 'คลิกเพื่อเลือก...'}
        onClick={disabled ? undefined : onClick}
        className={customClass ?? `
          flex-1 px-3 py-2.5 rounded-l-lg border border-r-0 border-gray-200
          text-sm font-normal text-gray-800 outline-none transition-all truncate
          ${disabled
            ? 'bg-gray-50 cursor-not-allowed text-gray-400'
            : 'bg-white cursor-pointer hover:bg-gray-50 focus:border-orange-400 focus:ring-2 focus:ring-orange-500/10'
          }
        `}
      />
      {/* Lookup button */}
      <button
        type="button"
        onClick={disabled ? undefined : onClick}
        disabled={disabled}
        className={`
          px-3 py-2.5 rounded-r-lg border transition-all flex items-center justify-center
          disabled:opacity-30 disabled:cursor-not-allowed active:scale-95
          ${value.trim()
            ? 'bg-orange-500 border-orange-500 text-white hover:bg-orange-700'
            : 'bg-white border-gray-200 text-gray-400 hover:text-orange-500 hover:border-orange-300'
          }
        `}
      >
        <TbFolder size={17} />
      </button>
    </div>
  </div>
);

export default LookupField;
