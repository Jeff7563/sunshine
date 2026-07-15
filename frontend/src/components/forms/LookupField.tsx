//// LookupField — ช่องบนฟอร์มสำหรับเปิดหน้าต่าง lookup (ไม่รวม modal)
//// หน้าที่: แสดงค่าที่เลือกไว้ + ปุ่มโฟลเดอร์ → parent รับ onClick แล้วเปิด LookupModal เอง
//// โหมดปกติ: input readonly + ปุ่ม lookup
//// โหมด combobox: พิมพ์ค้นหาใน field + dropdown + ปุ่ม lookup (ส่ง prop options)
//// ต่างจาก LookupInput: LookupInput รวม LookupModal ในตัว / ต่างจาก LookupModal: นี่ไม่ใช่ popup

import { TbFolder } from 'react-icons/tb';
import { BodyText } from '../data-display/Typography';
import InlineCreateSelect, { type SelectOption } from './InlineCreateSelect';

export type { SelectOption };

const COMBOBOX_TRIGGER_CLASS =
  '!border-none !rounded-none !bg-transparent !shadow-none !ring-0 !min-h-[38px] !h-[38px] !py-0 !text-sm !truncate';

interface LookupFieldCommon {
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  hideLabel?: boolean;
  customClass?: string;
  id?: string;
  onClick: () => void;
  compact?: boolean;
}

/** โหมดเดิม — readonly + เปิด lookup modal */
export interface LookupFieldReadonlyProps extends LookupFieldCommon {
  options?: undefined;
  value?: string;
  readOnly?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

/** โหมด combobox — พิมพ์ค้นหา + dropdown + lookup modal */
export interface LookupFieldComboboxProps extends LookupFieldCommon {
  options: SelectOption[];
  value: string | number | null | undefined;
  onChange: (value: string | number) => void;
  noCreate?: boolean;
  onTriggerCreate?: (searchTerm: string) => void;
  onCreate?: (name: string) => Promise<{ id: string | number; name: string }>;
  triggerClassName?: string;
  compact?: boolean;
}

export type LookupFieldProps = LookupFieldReadonlyProps | LookupFieldComboboxProps;

const isComboboxMode = (props: LookupFieldProps): props is LookupFieldComboboxProps =>
  Array.isArray(props.options);

const LookupField = (props: LookupFieldProps) => {
  const {
    label,
    placeholder,
    required,
    disabled = false,
    hideLabel = false,
    onClick,
    id,
    compact = false,
  } = props;

  const labelNode = !hideLabel && !!label && (
    <BodyText
      as="label"
      htmlFor={id}
      className="text-[13px] font-medium text-slate-700 block cursor-pointer px-0.5"
    >
      {label}
      {required && <span className="text-rose-500 ml-1">*</span>}
    </BodyText>
  );

  if (isComboboxMode(props)) {
    const {
      options,
      value,
      onChange,
      noCreate = true,
      onTriggerCreate,
      onCreate,
      triggerClassName = COMBOBOX_TRIGGER_CLASS,
      compact = true,
      customClass,
    } = props;

    const wrapperClass = compact
      ? `flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm h-[38px] ${disabled ? 'opacity-50' : ''}`
      : `flex h-[42px] rounded-xl overflow-hidden border transition-all shadow-sm ${disabled ? 'border-gray-100 bg-gray-50' : 'border-gray-200 focus-within:border-primary-500 bg-white'}`;

    const buttonClass = compact
      ? 'w-10 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors disabled:cursor-not-allowed'
      : `w-12 flex items-center justify-center shrink-0 transition-colors ${disabled ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700 cursor-pointer'}`;

    return (
      <div className={hideLabel ? '' : 'flex flex-col gap-1.5'}>
        {labelNode}
        <div className={`${wrapperClass} ${customClass ?? ''}`}>
          <div className="flex-1 w-0 min-w-0">
            <InlineCreateSelect
              options={options}
              value={value}
              onChange={onChange}
              placeholder={placeholder ?? 'ค้นหา...'}
              disabled={disabled}
              noCreate={noCreate}
              onTriggerCreate={onTriggerCreate}
              onCreate={onCreate}
              className="w-full"
              triggerClassName={triggerClassName}
            />
          </div>
          <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={buttonClass}
            aria-label="เปิดหน้าต่างค้นหา"
          >
            <TbFolder size={compact ? 16 : 20} />
          </button>
        </div>
      </div>
    );
  }

  const { value, readOnly = true, onChange, customClass } = props;

  const wrapperClass = compact
    ? `flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm h-[38px] ${disabled ? 'opacity-50' : ''}`
    : `flex h-[42px] rounded-xl overflow-hidden border transition-all shadow-sm ${disabled
      ? 'border-gray-100 bg-gray-50'
      : 'border-gray-200 focus-within:border-primary-500 bg-white'
    }`;

  const buttonClass = compact
    ? 'w-9 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors disabled:cursor-not-allowed'
    : `w-12 flex items-center justify-center shrink-0 transition-colors ${disabled
      ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
      : 'bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700 cursor-pointer'
    }`;

  const inputClass = compact
    ? 'w-full h-[38px] px-3 py-2 text-sm font-normal outline-none truncate transition-all'
    : 'w-full px-4 py-2.5 text-xs font-normal outline-none truncate transition-all';

  return (
    <div className={hideLabel ? '' : 'flex flex-col gap-1'}>
      {labelNode}
      <div className={`${wrapperClass} ${customClass ?? ''}`}>
        <input
          id={id}
          type="text"
          readOnly={readOnly}
          value={value ?? ''}
          placeholder={placeholder ?? 'คลิกเพื่อเลือก...'}
          onClick={readOnly && !disabled ? onClick : undefined}
          onChange={onChange}
          disabled={disabled}
          className={`
            ${inputClass}
            ${disabled
              ? 'bg-transparent cursor-not-allowed text-gray-400'
              : 'bg-transparent text-gray-800'
            }
          `}
        />
        <button
          type="button"
          onClick={disabled ? undefined : onClick}
          disabled={disabled}
          className={buttonClass}
          aria-label="เปิดหน้าต่างค้นหา"
        >
          <TbFolder size={compact ? 16 : 20} />
        </button>
      </div>
    </div>
  );
};

export default LookupField;
