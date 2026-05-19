/**
 * SegmentedControl — Premium segmented control (radio-alternative) for Sunshine ERP V4
 * Features equal-width tabs, McLaren Orange active state, and smooth transitions.
 */

import React from 'react';
import { BodyText } from './Typography';

interface SegmentOption<T> {
  label: string;
  value: T;
}

interface SegmentedControlProps<T> {
  label?: string;
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  wrapperClass?: string;
}

const SegmentedControl = <T extends string | number>({
  label,
  options,
  value,
  onChange,
  required = false,
  disabled = false,
  className = '',
  wrapperClass = '',
}: SegmentedControlProps<T>) => {
  return (
    <div className={`flex flex-col gap-1.5 ${wrapperClass}`.trim()}>
      {label && (
        <BodyText
          as="label"
          className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-0.5"
        >
          {label}
          {required && <span className="text-rose-500 ml-1">*</span>}
        </BodyText>
      )}
      <div
        className={`
          flex items-center bg-gray-50 border border-gray-200/60 p-1 rounded-2xl w-full select-none
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${className}
        `.trim()}
      >
        {options.map((option) => {
          const isActive = option.value === value;
          return (
            <button
              key={String(option.value)}
              type="button"
              disabled={disabled}
              onClick={() => !disabled && onChange(option.value)}
              className={`
                flex-1 text-center py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all duration-300
                ${isActive
                  ? 'bg-orange-500 text-white shadow-sm font-extrabold active:scale-[0.97]'
                  : 'text-gray-400 hover:text-orange-500 hover:bg-orange-50/50'
                }
                ${disabled ? 'pointer-events-none' : 'active:scale-[0.98]'}
              `}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SegmentedControl;
