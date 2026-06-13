import { BodyText } from '../data-display/Typography';

export interface SegmentOption<T> {
  label: string;
  value: T;
  description?: string;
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
  layout?: 'horizontal' | 'vertical';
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
  layout = 'horizontal',
}: SegmentedControlProps<T>) => {
  return (
    <div className={`flex flex-col gap-2 ${wrapperClass}`.trim()}>
      {/* Group Label */}
      {label && (
        <BodyText
          as="label"
          className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-0.5"
        >
          {label}
          {required && <span className="text-rose-500 ml-1">*</span>}
        </BodyText>
      )}

      {/* Options */}
      <div 
        className={`flex ${layout === 'vertical' ? 'flex-col gap-3' : 'flex-row flex-wrap gap-x-6 gap-y-3'} ${className}`.trim()}
      >
        {options.map((option) => {
          const isActive = option.value === value;

          return (
            <label
              key={String(option.value)}
              className={`
                group relative flex items-start gap-2.5 select-none
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              <div className="relative flex items-center justify-center mt-0.5 shrink-0">
                {/* 
                  Hidden Native Input for Accessibility
                */}
                <input
                  type="radio"
                  disabled={disabled}
                  checked={isActive}
                  onChange={() => {
                    if (!disabled) onChange(option.value);
                  }}
                  className="peer absolute opacity-0 w-full h-full cursor-pointer z-10"
                />

                {/* 
                  Custom Radio Circle 
                  Active: Orange Border, Orange Fill inside
                  Inactive: Gray Border
                */}
                <div 
                  className={`
                    w-5 h-5 rounded-full border-2 transition-all duration-200 flex items-center justify-center
                    ${isActive 
                      ? 'border-primary-500 bg-primary-50' 
                      : 'border-gray-300 bg-white group-hover:border-primary-400'
                    }
                  `}
                >
                  <div 
                    className={`
                      w-2.5 h-2.5 rounded-full bg-primary-500 transition-all duration-200
                      ${isActive ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}
                    `}
                  />
                </div>
              </div>

              {/* Label & Description */}
              <div className="flex flex-col">
                <span 
                  className={`
                    text-sm font-semibold transition-colors
                    ${isActive ? 'text-gray-900' : 'text-gray-600 group-hover:text-gray-800'}
                  `}
                >
                  {option.label}
                </span>
                {option.description && (
                  <span className="text-xs text-gray-400 mt-0.5">
                    {option.description}
                  </span>
                )}
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default SegmentedControl;
