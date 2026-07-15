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
import { useCanEditDate } from '@/regionAPI/auth/useCanEditDate';

const DATE_INPUT_TYPES = new Set(['date', 'datetime-local', 'time', 'month', 'week']);

interface InputFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  required?: boolean;
  error?: string;
  hideLabel?: boolean;
  wrapperClass?: string;
  suffix?: string;
  /**
   * ช่อง type วันที่/เวลา จะเช็คสิทธิ์ RBAC action `EDIT_DATE` ของเมนูปัจจุบันโดยอัตโนมัติ
   * ส่ง false เพื่อยกเว้น เช่น ช่องกรองที่ทุกคนต้องใช้ได้
   */
  rbacEditDate?: boolean;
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
      suffix,
      rbacEditDate = true,
      ...props
    },
    ref
  ) => {
    const canEditDate = useCanEditDate();
    if (rbacEditDate && DATE_INPUT_TYPES.has(type) && !canEditDate) {
      disabled = true;
    }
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
          <input
            ref={ref}
            type={type}
            disabled={disabled}
            className={`
              w-full h-[42px] px-4 rounded-xl border text-xs font-normal text-gray-800 outline-none transition-all
              placeholder:text-gray-300
              [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden
              ${suffix ? 'pr-10' : ''}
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
          {suffix && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">
              {suffix}
            </span>
          )}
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

InputField.displayName = 'InputField';

export default InputField;
