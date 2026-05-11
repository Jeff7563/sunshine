// คอมโพเนนต์ input แบบใช้ร่วมกันภายใน feature customer-profile
// หน้าที่: แสดง field พร้อม label สำหรับ text/number/textarea โดยใช้ style และการจัดการค่ามาตรฐานของ feature นี้
// ใช้งานใน: CustomerAddressTab และอื่นๆ
const inputCls =
    'w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all duration-200';

const numCls = `${inputCls} text-right`;

interface CustomerProfileFormInputProps {
    label: string;
    placeholder?: string;
    value: string | number;
    onChange: (value: string | number) => void;
    required?: boolean;
    type?: 'text' | 'number' | 'email' | 'tel' | 'textarea';
    disabled?: boolean;
    rows?: number;
}

const CustomerProfileFormInput = ({
    label,
    placeholder,
    value,
    onChange,
    required = false,
    type = 'text',
    disabled = false,
    rows = 1,
}: CustomerProfileFormInputProps) => {
    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const nextValue = event.target.value;
        if (type === 'number') {
            onChange(nextValue === '' ? '' : Number(nextValue));
            return;
        }

        onChange(nextValue);
    };

    if (type === 'textarea') {
        return (
            <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-gray-700 leading-tight">
                    {label}
                    {required && <span className="ml-0.5 text-red-500">*</span>}
                </label>
                <textarea
                    rows={rows}
                    value={String(value)}
                    onChange={handleChange}
                    disabled={disabled}
                    className={`${inputCls} resize-none disabled:bg-gray-50 disabled:text-gray-500`}
                    placeholder={placeholder}
                />
            </div>
        );
    }

    return (
        <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700 leading-tight">
                {label}
                {required && <span className="ml-0.5 text-red-500">*</span>}
            </label>
            <input
                type={type}
                value={value}
                onChange={handleChange}
                onWheel={(event) => event.currentTarget.blur()}
                disabled={disabled}
                className={type === 'number' ? numCls : inputCls}
                placeholder={placeholder}
            />
        </div>
    );
};

export default CustomerProfileFormInput;