interface FormInputProps {
  label: string;
  placeholder?: string;
  value: string | number | '';
  onChange: (value: string | number) => void;
  required?: boolean;
  type?: 'text' | 'number' | 'email' | 'tel' | 'textarea' | 'date' | 'time' | 'password' | 'select';
  disabled?: boolean;
  readOnly?: boolean;
  rows?: number;
  options?: Array<{ value: string | number; label: string }>;
}

const FormInput = ({
  label,
  placeholder,
  value,
  onChange,
  required = false,
  type = 'text',
  disabled = false,
  readOnly = false,
  rows = 1,
  options = [],
}: FormInputProps) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const inputValue = e.target.value;
    if (type === 'number') {
      onChange(inputValue === '' ? '' : parseFloat(inputValue));
    } else {
      onChange(inputValue);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold text-gray-700 leading-tight">
        {label} {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {type === 'textarea' ? (
        <textarea
          rows={rows}
          value={value as string}
          onChange={handleChange}
          disabled={disabled}
          readOnly={readOnly}
          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all resize-none disabled:bg-gray-50 disabled:text-gray-500 text-sm"
          placeholder={placeholder}
        />
      ) : type === 'select' ? (
        <select
          value={value}
          onChange={handleChange}
          disabled={disabled}
          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500 text-sm bg-white"
        >
          {options.map((option) => (
            <option key={String(option.value)} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={value}
          onChange={handleChange}
          onWheel={(e) => e.currentTarget.blur()} // ป้องกันไม่ให้ค่าเปลี่ยนเมื่อเลื่อนเมาส์
          disabled={disabled}
          readOnly={readOnly}
          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all disabled:bg-gray-50 disabled:text-gray-500 text-sm"
          placeholder={placeholder}
        />
      )}
    </div>
  );
};

export default FormInput;
