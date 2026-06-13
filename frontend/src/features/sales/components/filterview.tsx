import { SectionTitle } from '@/components';
// ไฟล์: filterview.tsx
// คำอธิบาย: มุมมองสำหรับกรองและค้นหาข้อมูล (Filter/Search)
// - ประกอบด้วยฟิลด์ค้นหา เช่น สาขา เดือน ปี และตัวเลือกอื่นๆ
// - ใช้ร่วมกับตาราง MRR เพื่อจำกัดผลลัพธ์ที่แสดง


import { TbReportMoney, TbSearch } from 'react-icons/tb';
import { MrrFilter, CONTRACT_OPTIONS, CHASSIS_OPTIONS, MONTHS, MONTH_NAMES } from './mrr_types';
import { Field } from './SalesUI';
import { LookupField } from './lookupfield';
import { inputCls } from './mrr_styles.ts';

const DEFAULT_MONTH = new Date().getMonth() + 1;

interface FilterViewProps {
    filter: MrrFilter;
    loading: boolean;
    onFilterChange: (key: keyof MrrFilter, value: string) => void;
    onSearch: () => void;
    onReset: () => void;
    onViewChange: (view: 'filter' | 'form') => void;
}

export function FilterView({
    filter,
    loading,
    onFilterChange,
    onSearch,
    onReset,
    onViewChange,
}: Readonly<FilterViewProps>) {
    return (
        <div className="space-y-6">
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
                            <TbReportMoney size={28} />
                        </div>
                        <div>
                            <SectionTitle className="text-2xl font-black text-gray-800">รายงานรายได้ประจำเดือน (MRR)</SectionTitle>
                            <p className="mt-1 text-sm font-medium text-gray-500">
                                Monthly Revenue Report (MRR) – รายงานสรุปยอดรายได้ประจำเดือนและแนวโน้มการขาย
                            </p>
                        </div>
                    </div>

                    <div className="bg-white-100 border border-white-200 rounded-2xl p-6">
                        <SectionTitle as="h3" className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-5">ตัวกรอง</SectionTitle>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                            <Field label="สาขาที่ขาย *">
                                <LookupField
                                    value={filter.branch_code || ''}
                                    placeholder="คลิกเพื่อเลือกสาขา"
                                    options={['BKK001', 'BKK002', 'CNX001', 'HKT001']}
                                    onSelect={(v) => onFilterChange('branch_code', v || '')}
                                />
                            </Field>

                            <Field label="เดือนที่ขาย">
                                <select
                                    className={inputCls}
                                    value={String(filter.month ?? DEFAULT_MONTH)}
                                    onChange={e => onFilterChange('month', e.target.value)}
                                >
                                    {MONTHS.map((m: number) => (
                                        <option key={m} value={m}>{MONTH_NAMES[m]}</option>
                                    ))}
                                </select>
                            </Field>

                            <Field label="ปีที่ขาย">
                                <input
                                    className={inputCls}
                                    value={filter.year ?? ''}
                                    onChange={e => onFilterChange('year', e.target.value)}
                                    placeholder="ปี ค.ศ."
                                    maxLength={4}
                                />
                            </Field>

                            <Field label="เลขที่เอกสาร">
                                <LookupField
                                    value={filter.contract_no || ''}
                                    placeholder="คลิกเพื่อเลือกเอกสาร"
                                    options={CONTRACT_OPTIONS}
                                    onSelect={(v) => onFilterChange('contract_no', v || '')}
                                />
                            </Field>

                            <Field label="เลขตัวถัง">
                                <LookupField
                                    value={filter.chassis_no || ''}
                                    placeholder="คลิกเพื่อเลือกเลขตัวถัง"
                                    options={CHASSIS_OPTIONS}
                                    onSelect={(v) => onFilterChange('chassis_no', v || '')}
                                />
                            </Field>
                        </div>

                        <div className="flex items-center justify-between mt-6 pt-5 border-t border-gray-200">
                            <button
                                onClick={() => onViewChange('form')}
                                className="px-5 py-2 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all active:scale-95"
                            >
                                แสดงฟอร์ม
                            </button>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={onSearch}
                                    disabled={loading}
                                    className="px-5 py-2 border-2 border-primary-200 rounded-xl bg-primary-50 hover:bg-primary-100 text-sm font-bold text-primary-600 flex items-center gap-2 transition-all active:scale-95"
                                >
                                    {loading
                                        ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        : <TbSearch size={16} />
                                    }
                                    ค้นหา
                                </button>
                                <button
                                    type="button"
                                    onClick={onReset}
                                    className="px-5 py-2 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all active:scale-95"
                                >
                                    <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-semibold text-[10px] text-indigo-500">R</div>
                                    รีเซ็ต
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
