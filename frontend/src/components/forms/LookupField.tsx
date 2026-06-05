//// Lookup Field Component
//// ใช้สำหรับเลือกข้อมูลผ่าน Lookup Modal
//// โดยจะแสดงเป็น input แบบ readonly พร้อมปุ่มค้นหา/เลือกข้อมูล

import { TbFolder } from 'react-icons/tb';

interface LookupFieldProps {
  label?: string;
  value?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClick: () => void;
  hideLabel?: boolean;
  customClass?: string;
  id?: string;
}

/** Input with search button — opens LookupModal */
const LookupField = ({
  label,
  value,
  placeholder,
  required,
  disabled = false,
  readOnly = true,
  onChange,
  onClick,
  hideLabel = false,
  customClass,
  id,
}: LookupFieldProps) => (
  <div className={hideLabel ? '' : 'flex flex-col gap-2'}>
    {!hideLabel && !!label && (
      <label htmlFor={id} className="text-sm font-semibold text-gray-800 px-0.5 leading-tight">
        {label}
        {required && <span className="text-rose-500 ml-1">*</span>}
      </label>
    )}
    <div className={`flex h-[42px] rounded-xl overflow-hidden border transition-all shadow-sm ${disabled
      ? 'border-gray-100 bg-gray-50'
      : 'border-gray-200 focus-within:border-orange-500 bg-white'
      }`}>
      {/* Text input */}
      <input
        id={id}
        type="text"
        readOnly={readOnly}
        value={value ?? ''}
        placeholder={placeholder ?? 'คลิกเพื่อเลือก...'}
        onClick={readOnly && !disabled ? onClick : undefined}
        onChange={onChange}
        className={customClass ?? `
          w-full px-4 py-2.5 text-sm font-semibold outline-none truncate transition-all
          ${disabled
            ? 'bg-transparent cursor-not-allowed text-gray-400'
            : 'bg-transparent text-gray-800'
          }
        `}
      />
      {/* Lookup button */}
      <button
        type="button"
        onClick={disabled ? undefined : onClick}
        disabled={disabled}
        className={`
          w-12 flex items-center justify-center shrink-0 transition-colors
          ${disabled
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-orange-500 text-white hover:bg-orange-600 active:bg-orange-700 cursor-pointer'
          }
        `}
      >
        <TbFolder size={20} />
      </button>
    </div>
  </div>
);

export default LookupField;
