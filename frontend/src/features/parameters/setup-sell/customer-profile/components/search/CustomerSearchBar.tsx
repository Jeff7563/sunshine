import { TbSearch, TbRefresh } from "react-icons/tb";
<<<<<<< HEAD:frontend/src/features/parameters/setup-sell/customer-profile/components/CustomerSearchBar.tsx
import type { CompanySearchFields, PersonSearchFields } from '../types';
const INPUT_CLS = 'w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-800 placeholder-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm';
=======
import type { CompanySearchFields, PersonSearchFields } from "../../types";
import { INPUT_CLS } from "../../constants";
>>>>>>> Topper:frontend/src/features/parameters/setup-sell/customer-profile/components/search/CustomerSearchBar.tsx

// ─── Person Search ───────────────────────────────────────────────────────────

interface PersonSearchBarProps {
    search: PersonSearchFields;
    customerGroupOptions: Array<{ value: string; label: string }>;
    customerGradeOptions: Array<{ value: string; label: string }>;
    onSearchChange: <K extends keyof PersonSearchFields>(field: K, value: PersonSearchFields[K]) => void;
    onSearch: () => void;
    onReset: () => void;
}

export const PersonSearchBar = ({ search, customerGroupOptions, customerGradeOptions, onSearchChange, onSearch, onReset }: PersonSearchBarProps) => {
    const groupOptions = [{ value: '', label: 'ทั้งหมด' }, ...customerGroupOptions];
    const gradeOptions = [{ value: '', label: 'ทั้งหมด' }, ...customerGradeOptions];

    return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-primary-600">ตัวเลือกการค้นหา — บุคคล</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">เลขที่บัตร</label>
                <input
                    value={search.cardNumber}
                    onChange={(e) => onSearchChange('cardNumber', e.target.value)}
                    placeholder="ระบุเลขที่บัตร"
                    className={INPUT_CLS}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">ชื่อ</label>
                <input
                    value={search.firstName}
                    onChange={(e) => onSearchChange('firstName', e.target.value)}
                    placeholder="ระบุชื่อ"
                    className={INPUT_CLS}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">นามสกุล</label>
                <input
                    value={search.lastName}
                    onChange={(e) => onSearchChange('lastName', e.target.value)}
                    placeholder="ระบุนามสกุล"
                    className={INPUT_CLS}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">กลุ่มลูกค้า</label>
                <select
                    value={search.customerGroup}
                    onChange={(e) => onSearchChange('customerGroup', e.target.value)}
                    className={INPUT_CLS}
                >
                    {groupOptions.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
            </div>
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">เกรดลูกค้า</label>
                <select
                    value={search.customerGrade}
                    onChange={(e) => onSearchChange('customerGrade', e.target.value)}
                    className={INPUT_CLS}
                >
                    {gradeOptions.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
            </div>
        </div>
        <div className="flex justify-end gap-2">
            <button
                onClick={onReset}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
            >
                <TbRefresh size={15} /> รีเซ็ต
            </button>
            <button
                onClick={onSearch}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary-500 text-sm font-bold text-primary-text hover:bg-primary-600 transition-colors shadow-sm"
            >
                <TbSearch size={15} /> ค้นหา
            </button>
        </div>
    </div>
    );
};

// ─── Company Search ───────────────────────────────────────────────────────────

interface CompanySearchBarProps {
    search: CompanySearchFields;
    customerGroupOptions: Array<{ value: string; label: string }>;
    customerGradeOptions: Array<{ value: string; label: string }>;
    onSearchChange: <K extends keyof CompanySearchFields>(field: K, value: CompanySearchFields[K]) => void;
    onSearch: () => void;
    onReset: () => void;
}

export const CompanySearchBar = ({ search, customerGroupOptions, customerGradeOptions, onSearchChange, onSearch, onReset }: CompanySearchBarProps) => {
    const groupOptions = [{ value: '', label: 'ทั้งหมด' }, ...customerGroupOptions];
    const gradeOptions = [{ value: '', label: 'ทั้งหมด' }, ...customerGradeOptions];

    return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-primary-600">ตัวเลือกการค้นหา — นิติบุคคล</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">เลขประจำตัวผู้เสียภาษี</label>
                <input
                    value={search.taxId}
                    onChange={(e) => onSearchChange('taxId', e.target.value)}
                    placeholder="ระบุเลขผู้เสียภาษี"
                    className={INPUT_CLS}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">ชื่อบริษัท / นิติบุคคล</label>
                <input
                    value={search.companyName}
                    onChange={(e) => onSearchChange('companyName', e.target.value)}
                    placeholder="ระบุชื่อ"
                    className={INPUT_CLS}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">ชื่อกรรมการ</label>
                <input
                    value={search.directorName}
                    onChange={(e) => onSearchChange('directorName', e.target.value)}
                    placeholder="ระบุชื่อกรรมการ"
                    className={INPUT_CLS}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">กลุ่มลูกค้า</label>
                <select
                    value={search.customerGroup}
                    onChange={(e) => onSearchChange('customerGroup', e.target.value)}
                    className={INPUT_CLS}
                >
                    {groupOptions.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
            </div>
            <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">เกรดลูกค้า</label>
                <select
                    value={search.customerGrade}
                    onChange={(e) => onSearchChange('customerGrade', e.target.value)}
                    className={INPUT_CLS}
                >
                    {gradeOptions.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
            </div>
        </div>
        <div className="flex justify-end gap-2">
            <button
                onClick={onReset}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
            >
                <TbRefresh size={15} /> รีเซ็ต
            </button>
            <button
                onClick={onSearch}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary-500 text-sm font-bold text-primary-text hover:bg-primary-600 transition-colors shadow-sm"
            >
                <TbSearch size={15} /> ค้นหา
            </button>
        </div>
    </div>
    );
};
