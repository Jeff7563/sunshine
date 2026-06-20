import React from 'react';
import { BodyText } from '../data-display/Typography';

export interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectFieldProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  options: SelectOption[];
  required?: boolean;
  error?: string;
  hideLabel?: boolean;
  wrapperClass?: string;
  icon?: React.ComponentType<{ className?: string; size?: number | string }>;
}

const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  (
    {
      label,
      options,
      required,
      error,
      hideLabel = false,
      wrapperClass = '',
      className = '',
      disabled,
      icon: Icon,
      ...props
    },
    ref
  ) => {
    return (
      <div className={`flex flex-col gap-1.5 ${wrapperClass}`.trim()}>
        {!hideLabel && label && (
          <BodyText
            as="label"
            className="text-[13px] font-medium text-slate-700 block cursor-pointer px-0.5"
          >
            {label}
            {required && <span className="text-rose-500 ml-1">*</span>}
          </BodyText>
        )}
        <div className="relative">
          {Icon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <Icon size={18} />
            </div>
          )}
          <select
            ref={ref}
            disabled={disabled}
            className={`
              w-full h-[42px] rounded-xl border text-xs font-normal outline-none transition-all appearance-none
              ${Icon ? 'pl-10 pr-10' : 'px-4 pr-10'}
              ${!props.value ? 'text-gray-400' : 'text-gray-800'}
              ${error
                ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/10'
                : 'border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10'
              }
              ${disabled
                ? 'bg-gray-50 text-gray-400 cursor-not-allowed border-gray-100'
                : 'bg-white hover:bg-gray-50/30'
              }
              ${className}
            `.trim()}
            {...props}
          >
            <option value="" disabled hidden>-- กรุณาเลือก --</option>
            {options.map((opt, i) => (
              <option key={i} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {/* Custom Dropdown Arrow */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </div>
        </div>
        {error && (
          <BodyText as="span" className="text-[11px] font-medium text-red-500 px-0.5 mt-0.5">
            {error}
          </BodyText>
        )}
      </div>
    );
  }
);

SelectField.displayName = 'SelectField';

export default SelectField;
