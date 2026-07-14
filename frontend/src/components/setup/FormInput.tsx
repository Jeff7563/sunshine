import React from 'react';
import DatePicker from '@/components/forms/DatePicker';
import { BodyText } from '@/components';

interface FormInputProps {
  label: string;
  placeholder?: string;
  value: string | number | '' | undefined;
  onChange: (value: string | number | '') => void;
  error?: string;
  required?: boolean;
  type?: 'text' | 'number' | 'email' | 'tel' | 'textarea' | 'date' | 'time' | 'password' | 'select';
  disabled?: boolean;
  readOnly?: boolean;
  rows?: number;
  options?: Array<{ value: string | number; label: string }>;
  allowDigitsOnly?: boolean; // อนุญาตให้กรอกแค่ตัวเลขเท่านั้น
  maxLength?: number; // จำกัดจำนวนตัวอักษร
  allowNoThai?: boolean; // ห้ามกรอกอักษรไทย (สำหรับ email)
  dateYearMode?: 'be' | 'ce';
  onAdd?: () => void; // callback สำหรับปุ่ม + เพิ่ม
}

const FormInput = ({
  label,
  placeholder,
  value,
  onChange,
  error,
  required = false,
  type = 'text',
  disabled = false,
  readOnly = false,
  rows = 1,
  options = [],
  allowDigitsOnly = false,
  maxLength,
  allowNoThai = false,
  dateYearMode = 'be',
  onAdd,
}: FormInputProps) => {
  const displayValue =
    type === 'number' && (value === 0 || value === '0') ? '' : (value ?? '');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    let inputValue = e.target.value;

    // Filter input for digits only
    if (allowDigitsOnly) {
      inputValue = inputValue.replace(/\D/g, '');
    }

    // Filter Thai characters
    if (allowNoThai) {
      inputValue = inputValue.replace(/[ก-ฺเ-๏]/g, '');
    }

    // Apply maxLength
    if (maxLength !== undefined && inputValue.length > maxLength) {
      inputValue = inputValue.slice(0, maxLength);
    }

    onChange(inputValue);
  };

  return (
    <div className="space-y-1.5">
      <BodyText as="label" className="block text-sm font-medium text-gray-600 leading-tight">
        {label} {required && <span className="text-red-500 ml-0.5">*</span>}
      </BodyText>
      {type === 'textarea' ? (
        <textarea
          rows={rows}
          value={value as string}
          onChange={handleChange}
          disabled={disabled}
          readOnly={readOnly}
          className={`w-full px-4 py-2.5 rounded-xl border outline-none transition-all resize-none disabled:bg-gray-50 disabled:text-gray-500 text-sm ${error ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'}`}
          placeholder={placeholder}
        />
      ) : type === 'select' ? (
        <div className="flex gap-2 w-full">
          <select
            value={value}
            onChange={handleChange}
            disabled={disabled}
            className={`flex-1 px-4 py-2.5 rounded-xl border outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500 text-sm bg-white ${error ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'}`}
          >
            {/* ต้องมี option ค่าว่างเสมอ ไม่งั้นตอนยังไม่เลือก (value="") เบราว์เซอร์จะโชว์
                option แรกให้ดูเหมือนเลือกแล้ว ทั้งที่ค่าจริงยังว่างและไม่เคยมี onChange
                — แต่ถ้า caller ส่ง option ค่าว่างมาเองแล้ว (เช่น "-- เลือกคำนำหน้า --") ห้ามเติมซ้ำ */}
            {!options.some((o) => o.value === '') && (
              <option value="">{placeholder ?? '-- เลือก --'}</option>
            )}
            {options.map((option) => (
              <option key={String(option.value)} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {onAdd && (
            <button
              type="button"
              onClick={onAdd}
              className="shrink-0 bg-white hover:bg-primary-50 text-primary-500 border border-primary-200 hover:border-primary-500 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 active:scale-95 shadow-sm flex items-center gap-1"
            >
              <span>+ เพิ่ม</span>
            </button>
          )}
        </div>
      ) : type === 'date' ? (
        <DatePicker
          value={String(value)}
          onChange={(val) => onChange(val)}
          required={required}
          disabled={disabled || readOnly}
          yearMode={dateYearMode as 'be' | 'ce'}
        />
      ) : (
        <input
          type={type}
          step={type === 'number' ? 'any' : undefined}
          value={displayValue}
          onChange={handleChange}
          onWheel={(e) => e.currentTarget.blur()} // ป้องกันไม่ให้ค่าเปลี่ยนเมื่อเลื่อนเมาส์
          onInput={(e) => {
            const input = e.target as HTMLInputElement;
            // Block non-digit input on paste
            if (allowDigitsOnly) {
              input.value = input.value.replace(/\D/g, '');
            }
            // Block Thai characters on paste
            if (allowNoThai) {
              input.value = input.value.replace(/[ก-ฺเ-๏]/g, '');
            }
          }}
          onPaste={(e) => {
            if (allowNoThai || allowDigitsOnly) {
              e.preventDefault();
              const text = e.clipboardData.getData('text');
              let filteredText = text;

              if (allowNoThai) {
                filteredText = filteredText.replace(/[ก-ฺเ-๏]/g, '');
              }

              if (allowDigitsOnly) {
                filteredText = filteredText.replace(/\D/g, '');
              }

              const input = e.target as HTMLInputElement;
              const start = input.selectionStart ?? 0;
              const end = input.selectionEnd ?? 0;
              const newValue = input.value.slice(0, start) + filteredText + input.value.slice(end);
              input.value = newValue;
              input.selectionStart = input.selectionEnd = start + filteredText.length;
            }
          }}
          inputMode={allowDigitsOnly ? 'numeric' : type === 'number' ? 'numeric' : type === 'email' ? 'email' : 'text'}
          pattern={allowDigitsOnly ? '[0-9]*' : undefined}
          maxLength={maxLength}
          disabled={disabled}
          readOnly={readOnly}
          className={`w-full px-4 py-2.5 rounded-xl border outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500 text-sm ${error ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'}`}
          placeholder={placeholder}
        />
      )}
      {error ? <BodyText as="p" className="text-xs text-red-600">{error}</BodyText> : null}
    </div>
  );
};

export default FormInput;
