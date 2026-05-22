import React, { useRef } from 'react';
import { TbFolder, TbCalendar } from 'react-icons/tb';

interface BaseFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  orientation?: 'vertical' | 'horizontal';
  labelWidth?: string;
}

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement>, BaseFieldProps {}

// Converts yyyy-mm-dd → dd/mm/yyyy for display
const toDisplayDate = (val: string | number | readonly string[] | undefined): string => {
  if (!val || typeof val !== 'string') return '';
  const parts = val.split('-');
  if (parts.length === 3 && parts[0]!.length === 4) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return String(val);
};

// Custom date input that shows dd/mm/yyyy but keeps yyyy-mm-dd value
export const DateInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, onChange, value, readOnly, disabled, ...rest }) => {
  const hiddenRef = useRef<HTMLInputElement>(null);
  const displayValue = toDisplayDate(value);

  return (
    <div className="relative">
      {/* Visible display input */}
      <input
        type="text"
        readOnly
        value={displayValue}
        disabled={disabled}
        placeholder="วว/ดด/ปปปป"
        onClick={() => !readOnly && !disabled && hiddenRef.current?.showPicker?.()}
        className={`w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm font-normal text-slate-800 outline-none bg-white shadow-sm transition-all cursor-pointer pr-10 ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className || ''}`}
      />
      {/* Calendar icon */}
      {!readOnly && (
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => hiddenRef.current?.showPicker?.()}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-500 transition-colors"
        >
          <TbCalendar size={20} />
        </button>
      )}
      {/* Hidden native date input for picker */}
      <input
        ref={hiddenRef}
        type="date"
        value={value}
        onChange={readOnly ? undefined : onChange}
        readOnly={readOnly}
        disabled={disabled}
        tabIndex={-1}
        className="sr-only"
        {...rest}
      />
    </div>
  );
};

export const FormInput: React.FC<FormInputProps> = ({ 
  label, error, required, orientation = 'vertical', labelWidth = 'w-[140px]', className, ...props 
}) => {
  const isHorizontal = orientation === 'horizontal';
  const isDate = props.type === 'date';
  
  // Prevent scrolling from changing number values (Human Error prevention)
  const isNumber = props.type === 'number';
  const safeProps = { ...props };
  if (isNumber) {
    safeProps.type = 'text';
    safeProps.inputMode = 'numeric';
  }

  const handleWheel = (e: React.WheelEvent<HTMLInputElement>) => {
    // Disable scroll behavior for number inputs specifically
    if (isNumber) {
      (e.target as HTMLInputElement).blur();
    }
  };

  return (
    <div className={isHorizontal ? 'flex items-center gap-4 group/field' : 'space-y-2'}>
      <label className={isHorizontal ? `${labelWidth} shrink-0 text-right text-sm font-medium text-slate-600 leading-tight` : 'text-sm font-medium text-slate-500 ml-0.5'}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className={`flex-1 flex flex-col ${isHorizontal ? '' : 'w-full'}`}>
        {isDate ? (
          <DateInput className={className} value={props.value} onChange={props.onChange} disabled={props.disabled} readOnly={props.readOnly} {...props} />
        ) : (
          <input 
            className={`w-full px-3 py-2.5 rounded-lg border ${error ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-orange-500'} text-sm font-normal text-slate-800 outline-none bg-white shadow-sm focus:ring-2 focus:ring-orange-500/10 transition-all ${className || ''}`}
            onWheel={handleWheel}
            {...safeProps}
          />
        )}
        {error && <span className="text-sm text-red-500 mt-1 font-semibold uppercase tracking-widest">{error}</span>}
      </div>
    </div>
  );
};

interface LookupInputProps extends BaseFieldProps {
  value: string;
  onClick?: () => void;
  readOnlyStyle?: boolean;
  disabled?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const LookupInput: React.FC<LookupInputProps> = ({ 
  label, value, onClick, required, readOnlyStyle, disabled, error, onChange, placeholder, orientation = 'vertical', labelWidth = 'w-[140px]', icon, className
}) => {
  const isHorizontal = orientation === 'horizontal';
  const isEditable = !!onChange;
  
  let borderClass = 'border-slate-200 focus-within:border-orange-500 transition-all';
  if (readOnlyStyle) borderClass = 'border-slate-100 bg-slate-50/30';
  else if (error) borderClass = 'border-red-300 focus-within:border-red-500';

  const textClass = readOnlyStyle ? 'text-slate-500 bg-transparent' : 'text-slate-800 bg-white';
  let inputCursorClass = 'cursor-pointer';
  if (disabled) inputCursorClass = 'opacity-50';
  else if (isEditable) inputCursorClass = '';

  return (
    <div className={isHorizontal ? 'flex items-center gap-4 group/field' : 'space-y-2'}>
      <label className={isHorizontal ? `${labelWidth} shrink-0 text-right text-sm font-medium text-slate-600 leading-tight` : 'text-sm font-medium text-slate-500 ml-0.5'}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className={`flex-1 flex flex-col ${isHorizontal ? '' : 'w-full'}`}>
        <div className={`flex group shadow-sm rounded-lg overflow-hidden border ${borderClass} ${className || ''}`}>
          <input 
            readOnly={!isEditable} 
            value={value} 
            onChange={onChange}
            placeholder={placeholder}
            className={`w-full px-3 py-2.5 text-sm font-normal ${textClass} outline-none ${inputCursorClass}`} 
            onClick={(!isEditable && !disabled) ? onClick : undefined}
            disabled={disabled}
          />
          {onClick && (
            <button onClick={onClick} disabled={disabled} type="button" className={`w-12 bg-orange-500 text-white flex items-center justify-center shrink-0 transition-colors ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-orange-700'}`}>
              {icon || <TbFolder size={22} />}
            </button>
          )}
        </div>
        {error && <span className="text-sm text-red-500 mt-1 font-semibold uppercase tracking-widest">{error}</span>}
      </div>
    </div>
  );
};

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement>, BaseFieldProps {
  options: { value: string; label: string }[];
}

export const FormSelect: React.FC<FormSelectProps> = ({ 
  label, options, error, required, orientation = 'vertical', labelWidth = 'w-[140px]', className, ...props 
}) => {
  const isHorizontal = orientation === 'horizontal';

  return (
    <div className={isHorizontal ? 'flex items-center gap-4 group/field' : 'space-y-2'}>
      <label className={isHorizontal ? `${labelWidth} shrink-0 text-right text-sm font-medium text-slate-600 leading-tight` : 'text-sm font-medium text-slate-500 ml-0.5'}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className={`flex-1 flex flex-col ${isHorizontal ? '' : 'w-full'}`}>
        <select 
          className={`w-full px-3 py-2.5 rounded-lg border ${error ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-orange-500'} text-sm font-normal text-slate-800 outline-none bg-white shadow-sm focus:ring-2 focus:ring-orange-500/10 transition-all appearance-none cursor-pointer ${className || ''}`}
          style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2394a3b8\' stroke-width=\'2.5\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' d=\'M19.5 8.25l-7.5 7.5-7.5-7.5\' /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1.25rem center', backgroundSize: '1.2rem' }}
          {...props}
        >
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        {error && <span className="text-sm text-red-500 mt-1 font-semibold uppercase tracking-widest">{error}</span>}
      </div>
    </div>
  );
};

// Sidebar Components for generic Stock forms
export const SidebarSection = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-2.5 px-1">
      <div className="w-1 h-5 bg-orange-500 rounded-full" />
      <h4 className="text-xl font-semibold text-slate-800 tracking-tight">{title}</h4>
    </div>
    <div className="space-y-3">
      {children}
    </div>
  </div>
);

export const SidebarButton = ({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-6 py-4 rounded-3xl transition-all duration-300 relative overflow-hidden
      ${active
        ? 'bg-slate-950 text-white shadow-xl shadow-slate-200'
        : 'bg-white text-slate-500 border border-slate-100 hover:border-orange-200 hover:bg-orange-50/30'}`}
  >
    {active && <div className="w-1.5 h-5 bg-orange-500 rounded-full shrink-0" />}
    <span className={`text-base font-semibold tracking-tight ${active ? '' : 'pl-5.5'}`}>{label}</span>
  </button>
);
