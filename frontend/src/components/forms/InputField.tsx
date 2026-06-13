//// Input Field Component
//// ใช้สำหรับสร้าง input field มาตรฐานของระบบ
////
//// UI Features:
//// - focus ring
//// - error state สีแดง
//// - hover effect
//// - responsive form style

import React from 'react';
import { BodyText } from '../data-display/Typography';

interface InputFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  required?: boolean;
  error?: string;
  hideLabel?: boolean;
  wrapperClass?: string;
}

const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  (
    {
      label,
      required,
      error,
      hideLabel = false,
      wrapperClass = '',
      className = '',
      type = 'text',
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <div className={`flex flex-col gap-1.5 ${wrapperClass}`.trim()}>
        {!hideLabel && label && (
          <BodyText
            as="label"
            className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-0.5"
          >
            {label}
            {required && <span className="text-rose-500 ml-1">*</span>}
          </BodyText>
        )}
        <input
          ref={ref}
          type={type}
          disabled={disabled}
          className={`
            w-full h-[42px] px-4 rounded-xl border text-sm font-normal text-gray-800 outline-none transition-all
            placeholder:text-gray-300
            [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden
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
        />
        {error && (
          <BodyText as="span" className="text-[11px] font-medium text-red-500 px-0.5 mt-0.5">
            {error}
          </BodyText>
        )}
      </div>
    );
  }
);

InputField.displayName = 'InputField';

export default InputField;
