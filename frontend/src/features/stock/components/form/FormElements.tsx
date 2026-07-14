import React, { useRef } from 'react';
import { TbFolder, TbCalendar } from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { useCanEditDate } from '@/regionAPI/auth/useCanEditDate';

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
  // ต้องมีสิทธิ์ RBAC action EDIT_DATE ของเมนูปัจจุบันถึงแก้วันที่ได้
  const canEditDate = useCanEditDate();
  if (!canEditDate) {
    disabled = true;
  }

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
        className={`w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-normal text-gray-800 outline-none bg-white shadow-sm transition-all cursor-pointer pr-10 ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary-500 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10'} ${className || ''}`}
      />
      {/* Calendar icon */}
      {!readOnly && (
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => hiddenRef.current?.showPicker?.()}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-500 transition-colors"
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
    <div className={isHorizontal ? 'flex items-center gap-4 group/field' : 'space-y-1.5 text-left'}>
      <BodyText as="label" className={isHorizontal ? `${labelWidth} shrink-0 text-right text-sm font-medium text-gray-700 tracking-tight leading-tight` : 'text-sm font-medium text-gray-700 tracking-tight block cursor-pointer'}>
        {label} {required && <BodyText as="span" className="text-rose-500 ml-1">*</BodyText>}
      </BodyText>
      <div className={`flex-1 flex flex-col ${isHorizontal ? '' : 'w-full'}`}>
        {isDate ? (
          <DateInput className={className} value={props.value} onChange={props.onChange} disabled={props.disabled} readOnly={props.readOnly} {...props} />
        ) : (
          <input 
            className={`w-full px-4 py-2.5 rounded-xl border ${error ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/10' : 'border-gray-200 hover:border-primary-500 focus:border-primary-500 focus:ring-primary-500/10'} text-sm font-normal text-gray-800 outline-none bg-white transition-all ${className || ''}`}
            onWheel={handleWheel}
            {...safeProps}
          />
        )}
        {error && <BodyText as="span" className="text-xs font-medium text-rose-500 mt-1">{error}</BodyText>}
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

  let borderClass = 'border-gray-200 focus-within:border-primary-500 transition-all';
  if (readOnlyStyle) borderClass = 'border-gray-100 bg-gray-50';
  else if (error) borderClass = 'border-rose-300 focus-within:border-rose-500';

  const textClass = readOnlyStyle ? 'text-gray-500 bg-transparent' : 'text-gray-800 bg-white';
  let inputCursorClass = 'cursor-pointer';
  if (disabled) inputCursorClass = 'opacity-50 cursor-not-allowed';
  else if (isEditable) inputCursorClass = '';

  return (
    <div className={isHorizontal ? 'flex items-center gap-4 group/field' : 'space-y-1.5 text-left'}>
      <BodyText as="label" className={isHorizontal ? `${labelWidth} shrink-0 text-right text-sm font-medium text-gray-700 tracking-tight leading-tight` : 'text-sm font-medium text-gray-700 tracking-tight block cursor-pointer'}>
        {label} {required && <BodyText as="span" className="text-rose-500 ml-1">*</BodyText>}
      </BodyText>
      <div className={`flex-1 flex flex-col ${isHorizontal ? '' : 'w-full'}`}>
        <div className={`flex rounded-xl overflow-hidden border ${borderClass} shadow-sm bg-white ${className || ''}`}>
          <input 
            readOnly={!isEditable} 
            value={value} 
            onChange={onChange}
            placeholder={placeholder}
            className={`w-full px-4 py-2.5 text-sm font-normal ${textClass} outline-none ${inputCursorClass}`} 
            onClick={(!isEditable && !disabled) ? onClick : undefined}
            disabled={disabled}
          />
          {onClick && (
            <button onClick={onClick} disabled={disabled} type="button" className={`w-12 bg-primary-500 text-white flex items-center justify-center shrink-0 transition-colors ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary-600'}`}>
              {icon || <TbFolder size={20} />}
            </button>
          )}
        </div>
        {error && <BodyText as="span" className="text-xs font-medium text-rose-500 mt-1">{error}</BodyText>}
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
    <div className={isHorizontal ? 'flex items-center gap-4 group/field' : 'space-y-1.5 text-left'}>
      <BodyText as="label" className={isHorizontal ? `${labelWidth} shrink-0 text-right text-sm font-medium text-gray-700 tracking-tight leading-tight` : 'text-sm font-medium text-gray-700 tracking-tight block cursor-pointer'}>
        {label} {required && <BodyText as="span" className="text-rose-500 ml-1">*</BodyText>}
      </BodyText>
      <div className={`flex-1 flex flex-col ${isHorizontal ? '' : 'w-full'}`}>
        <select 
          className={`w-full px-4 py-2.5 rounded-xl border ${error ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/10' : 'border-gray-200 focus:border-primary-500'} text-sm font-normal text-gray-800 outline-none bg-white shadow-sm focus:ring-4 focus:ring-primary-500/10 transition-all appearance-none cursor-pointer ${className || ''}`}
          style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2394a3b8\' stroke-width=\'2.5\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' d=\'M19.5 8.25l-7.5 7.5-7.5-7.5\' /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1rem' }}
          {...props}
        >
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        {error && <BodyText as="span" className="text-xs font-medium text-rose-500 mt-1">{error}</BodyText>}
      </div>
    </div>
  );
};

// Sidebar Components for generic Stock forms
export const SidebarSection = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-2.5 px-1">
      <div className="w-1 h-5 bg-primary-500 rounded-full" />
      <SectionTitle as="h4" className="text-xl font-medium text-slate-800 tracking-tight">{title}</SectionTitle>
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
        : 'bg-white text-slate-500 border border-slate-100 hover:border-primary-200 hover:bg-primary-50/30'}`}
  >
    {active && <div className="w-1.5 h-5 bg-primary-500 rounded-full shrink-0" />}
    <BodyText as="span" className={`text-base font-medium tracking-tight ${active ? '' : 'pl-5.5'}`}>{label}</BodyText>
  </button>
);
