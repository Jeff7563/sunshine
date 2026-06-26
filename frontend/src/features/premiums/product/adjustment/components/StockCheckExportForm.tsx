import React from 'react';
import { TbInfoCircle } from 'react-icons/tb';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import {
    EXPORT_TYPE_OPTIONS,
    STOCK_FILTER_OPTIONS,
    type StockCheckExportForm,
} from '../stockCheckExportConstants';

const toggleBtnClass = (active: boolean) =>
    `flex-1 py-2 rounded-xl text-xs font-bold transition-all ${active ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`;

interface StockCheckExportFormProps {
    form: StockCheckExportForm;
    setForm: React.Dispatch<React.SetStateAction<StockCheckExportForm>>;
    progress: number;
    isExporting: boolean;
    onExportProcess: () => void;
    onLookupBranch: () => void;
    onLookupEmployee: () => void;
    onLookupProductGroup: () => void;
    onLookupBrand: () => void;
    onLookupCodeFrom: () => void;
    onLookupCodeTo: () => void;
    onLookupExcludeGroup: () => void;
}

const StockCheckExportFormComponent: React.FC<StockCheckExportFormProps> = ({
    form,
    setForm,
    progress,
    isExporting,
    onExportProcess,
    onLookupBranch,
    onLookupEmployee,
    onLookupProductGroup,
    onLookupBrand,
    onLookupCodeFrom,
    onLookupCodeTo,
    onLookupExcludeGroup,
}) => {
    const patch = (partial: Partial<StockCheckExportForm>) =>
        setForm(prev => ({ ...prev, ...partial }));

    return (
        <div className="space-y-6">
            <FormSection title="ข้อมูล Export" cols={3}>
                <FormField label="เลขที่ Export">
                    <InputField
                        value={form.exportNo}
                        onChange={e => patch({ exportNo: e.target.value })}
                        placeholder="เลขที่ Export..."
                    />
                </FormField>
                <FormField label="วันที่ Export">
                    <DatePicker
                        value={form.exportDate}
                        onChange={val => patch({ exportDate: val ?? form.exportDate })}
                    />
                </FormField>
                <FormField label="รหัสสาขา">
                    <LookupField
                        value={form.branchName || form.branchCode}
                        placeholder="เลือกสาขา..."
                        onClick={onLookupBranch}
                    />
                </FormField>
                <FormField label="รหัสพนักงาน">
                    <div className="flex gap-2 w-full">
                        <InputField
                            value={form.employeeCode}
                            onChange={e => patch({ employeeCode: e.target.value })}
                            placeholder="รหัส..."
                            className="w-28 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                            <LookupField
                                value={form.employeeName}
                                placeholder="เลือกพนักงาน..."
                                onClick={onLookupEmployee}
                            />
                        </div>
                    </div>
                </FormField>
            </FormSection>

            <FormSection title="ประเภทการ Export" cols={1}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-2">
                            {EXPORT_TYPE_OPTIONS.map(opt => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => patch({ exportType: opt.value })}
                                    className={toggleBtnClass(form.exportType === opt.value)}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-4">
                        {form.exportType === 'location' && (
                            <FormField label="ที่เก็บสินค้า">
                                <InputField
                                    value={form.storageLocation}
                                    onChange={e => patch({ storageLocation: e.target.value })}
                                    placeholder="ระบุที่เก็บสินค้า..."
                                />
                            </FormField>
                        )}
                        {form.exportType === 'group' && (
                            <FormField label="กลุ่มสินค้า">
                                <LookupField
                                    value={form.productGroup}
                                    placeholder="เลือกกลุ่มสินค้า..."
                                    onClick={onLookupProductGroup}
                                />
                            </FormField>
                        )}
                        {form.exportType === 'brand' && (
                            <FormField label="ยี่ห้อสินค้า">
                                <LookupField
                                    value={form.productBrand}
                                    placeholder="เลือกยี่ห้อ..."
                                    onClick={onLookupBrand}
                                />
                            </FormField>
                        )}
                        {form.exportType === 'productCode' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="จากรหัส">
                                    <LookupField
                                        readOnly={false}
                                        value={form.codeFrom}
                                        placeholder="จากรหัส..."
                                        onChange={e => patch({ codeFrom: e.target.value })}
                                        onClick={onLookupCodeFrom}
                                    />
                                </FormField>
                                <FormField label="ถึงรหัส">
                                    <LookupField
                                        readOnly={false}
                                        value={form.codeTo}
                                        placeholder="ถึงรหัส..."
                                        onChange={e => patch({ codeTo: e.target.value })}
                                        onClick={onLookupCodeTo}
                                    />
                                </FormField>
                                <p className="sm:col-span-2 text-xs text-slate-400 italic">
                                    (สามารถระบุเป็น Partial ได้)
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </FormSection>

            <FormSection title="ต้องการเฉพาะ" cols={1}>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {STOCK_FILTER_OPTIONS.map(opt => (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => patch({ stockFilter: opt.value })}
                            className={toggleBtnClass(form.stockFilter === opt.value)}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </FormSection>

            <FormSection title="เงื่อนไขเพิ่มเติม" cols={2}>
                <FormField label="ยกเว้นกลุ่มสินค้า">
                    <LookupField
                        value={form.excludeProductGroup}
                        placeholder="เลือกกลุ่มที่ต้องการยกเว้น..."
                        onClick={onLookupExcludeGroup}
                    />
                </FormField>
                <div className="flex flex-col justify-end gap-3">
                    <div
                        className="w-full bg-slate-100 rounded-xl h-3 overflow-hidden"
                        role="progressbar"
                        aria-label={`ความคืบหน้า Export ${progress}%`}
                    >
                        <div
                            className="h-full bg-primary-500 transition-all duration-300 w-[var(--export-progress)]"
                            style={{ '--export-progress': `${progress}%` } as React.CSSProperties}
                        />
                    </div>
                    <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-bold text-slate-500">{progress}%</span>
                        <button
                            type="button"
                            onClick={onExportProcess}
                            disabled={isExporting}
                            className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-primary-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            {isExporting ? 'กำลัง Export...' : 'Export Process'}
                        </button>
                    </div>
                </div>
            </FormSection>

            <div className="flex items-start gap-2 text-primary-600 text-xs font-medium px-1">
                <TbInfoCircle className="shrink-0 mt-0.5" size={16} />
                <span>*** ควรทำการปรับปรุงสต็อกคงเหลือก่อน Export เพื่อความถูกต้อง ***</span>
            </div>
        </div>
    );
};

export default StockCheckExportFormComponent;
