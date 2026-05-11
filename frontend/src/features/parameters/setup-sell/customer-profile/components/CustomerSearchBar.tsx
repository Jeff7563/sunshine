import { TbSearch, TbRefresh } from 'react-icons/tb';
import type { CompanySearchFields, PersonSearchFields } from '../types';
import {
    CUSTOMER_GRADE_LOOKUP_DATA,
    CUSTOMER_GROUP_LOOKUP_DATA,
} from '../mocks/lookupData';

const inputCls =
    'w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all duration-200';

// ─── Person Search ───────────────────────────────────────────────────────────

interface PersonSearchBarProps {
    search: PersonSearchFields;
    onSearchChange: <K extends keyof PersonSearchFields>(field: K, value: PersonSearchFields[K]) => void;
    onSearch: () => void;
    onReset: () => void;
}

export const PersonSearchBar = ({ search, onSearchChange, onSearch, onReset }: PersonSearchBarProps) => (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-orange-600">ตัวเลือกการค้นหา — บุคคล</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">เลขที่บัตร</label>
                <input
                    value={search.cardNumber}
                    onChange={(e) => onSearchChange('cardNumber', e.target.value)}
                    placeholder="ระบุเลขที่บัตร"
                    className={inputCls}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">ชื่อ</label>
                <input
                    value={search.firstName}
                    onChange={(e) => onSearchChange('firstName', e.target.value)}
                    placeholder="ระบุชื่อ"
                    className={inputCls}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">นามสกุล</label>
                <input
                    value={search.lastName}
                    onChange={(e) => onSearchChange('lastName', e.target.value)}
                    placeholder="ระบุนามสกุล"
                    className={inputCls}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">กลุ่มลูกค้า</label>
                <select
                    value={search.customerGroup}
                    onChange={(e) => onSearchChange('customerGroup', e.target.value)}
                    className={inputCls}
                >
                    <option value="">-- ทั้งหมด --</option>
                    {CUSTOMER_GROUP_LOOKUP_DATA.map((g) => (
                        <option key={String(g.group_code)} value={String(g.group_code)}>
                            {String(g.group_name)}
                        </option>
                    ))}
                </select>
            </div>
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">เกรดลูกค้า</label>
                <select
                    value={search.customerGrade}
                    onChange={(e) => onSearchChange('customerGrade', e.target.value)}
                    className={inputCls}
                >
                    <option value="">-- ทั้งหมด --</option>
                    {CUSTOMER_GRADE_LOOKUP_DATA.map((g) => (
                        <option key={String(g.grade_code)} value={String(g.grade_code)}>
                            {String(g.grade_name)}
                        </option>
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
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-orange-500 text-sm font-bold text-white hover:bg-orange-600 transition-colors shadow-sm"
            >
                <TbSearch size={15} /> ค้นหา
            </button>
        </div>
    </div>
);

// ─── Company Search ───────────────────────────────────────────────────────────

interface CompanySearchBarProps {
    search: CompanySearchFields;
    onSearchChange: <K extends keyof CompanySearchFields>(field: K, value: CompanySearchFields[K]) => void;
    onSearch: () => void;
    onReset: () => void;
}

export const CompanySearchBar = ({ search, onSearchChange, onSearch, onReset }: CompanySearchBarProps) => (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-orange-600">ตัวเลือกการค้นหา — นิติบุคคล</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">เลขประจำตัวผู้เสียภาษี</label>
                <input
                    value={search.taxId}
                    onChange={(e) => onSearchChange('taxId', e.target.value)}
                    placeholder="ระบุเลขผู้เสียภาษี"
                    className={inputCls}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">ชื่อบริษัท / นิติบุคคล</label>
                <input
                    value={search.companyName}
                    onChange={(e) => onSearchChange('companyName', e.target.value)}
                    placeholder="ระบุชื่อ"
                    className={inputCls}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">ชื่อกรรมการ</label>
                <input
                    value={search.directorName}
                    onChange={(e) => onSearchChange('directorName', e.target.value)}
                    placeholder="ระบุชื่อกรรมการ"
                    className={inputCls}
                    onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">กลุ่มลูกค้า</label>
                <select
                    value={search.customerGroup}
                    onChange={(e) => onSearchChange('customerGroup', e.target.value)}
                    className={inputCls}
                >
                    <option value="">-- ทั้งหมด --</option>
                    {CUSTOMER_GROUP_LOOKUP_DATA.map((g) => (
                        <option key={String(g.group_code)} value={String(g.group_code)}>
                            {String(g.group_name)}
                        </option>
                    ))}
                </select>
            </div>
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">เกรดลูกค้า</label>
                <select
                    value={search.customerGrade}
                    onChange={(e) => onSearchChange('customerGrade', e.target.value)}
                    className={inputCls}
                >
                    <option value="">-- ทั้งหมด --</option>
                    {CUSTOMER_GRADE_LOOKUP_DATA.map((g) => (
                        <option key={String(g.grade_code)} value={String(g.grade_code)}>
                            {String(g.grade_name)}
                        </option>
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
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-orange-500 text-sm font-bold text-white hover:bg-orange-600 transition-colors shadow-sm"
            >
                <TbSearch size={15} /> ค้นหา
            </button>
        </div>
    </div>
);
