/**
 * คอมโพเนนต์ช่องกรอกข้อมูลส่วนกลาง (Shared Input Field)
 * แบบฟอร์มกรอกข้อมูลแบบใช้ซ้ำได้พร้อมรองรับไอคอน
 */
import { type ComponentType } from 'react';
import { TbFolder } from 'react-icons/tb';

export type InputFieldProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    icon?: ComponentType<{ size?: number }>;
};

const InputField = ({
    label,
    value,
    onChange,
    placeholder,
    icon: Icon = TbFolder,
}: InputFieldProps) => (
    <div className="space-y-1.5 flex-1">
        <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider ml-1">
            {label}
        </label>
        <div className="relative group">
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full pl-4 pr-10 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-normal text-gray-700 shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
            />
            <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-300 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
            >
                <Icon size={18} />
            </button>
        </div>
    </div>
);

export default InputField;