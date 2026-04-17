interface FormInputProps {
  label: string;
  placeholder?: string;
  value: string | number;
  onChange: (value: string | number) => void;
  required?: boolean;
  type?: 'text' | 'number' | 'email' | 'tel' | 'textarea';
  disabled?: boolean;
  rows?: number;
}

const FormInput = ({
  label,
  placeholder,
  value,
  onChange,
  required = false,
  type = 'text',
  disabled = false,
  rows = 1
}: FormInputProps) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const inputValue = e.target.value;
    if (type === 'number') {
      onChange(inputValue === '' ? '' : parseFloat(inputValue));
    } else {
      onChange(inputValue);
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-gray-600">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {type === 'textarea' ? (
        <textarea
          rows={rows}
          value={value as string}
          onChange={handleChange}
          disabled={disabled}
          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all resize-none disabled:bg-gray-100 disabled:text-gray-500"
          placeholder={placeholder}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all disabled:bg-gray-100 disabled:text-gray-500"
          placeholder={placeholder}
        />
      )}
    </div>
  );
};

export default FormInput;
