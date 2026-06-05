/**
 * SegmentedControl — Premium segmented control (radio-alternative) for Sunshine ERP V4
 * Features equal-width tabs, McLaren Orange active state, and smooth transitions.
 */


import { BodyText } from '../data-display/Typography';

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
  size?: 'sm' | 'md' | 'lg';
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
  size = 'md',
}: SegmentedControlProps<T>) => {
  const sizeConfig = {
    sm: { outer: 'p-0.5 rounded-lg h-8', inner: 'text-[11px] rounded-md' },
    md: { outer: 'p-1 rounded-xl h-10', inner: 'text-xs rounded-lg' },
    lg: { outer: 'p-1 rounded-2xl h-12', inner: 'text-sm rounded-xl' },
  };

  const currentSize = sizeConfig[size] || sizeConfig.md;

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
          flex items-center bg-gray-50 border border-gray-200/60 w-full select-none
          ${currentSize.outer}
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
                flex-1 h-full flex items-center justify-center text-center font-bold transition-all duration-300
                ${currentSize.inner}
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
