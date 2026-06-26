import React from 'react';
import { TbCheck } from 'react-icons/tb';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import {
    CHECK_METHOD_OPTIONS,
    type StockCountVarianceForm,
} from '../stockCountVarianceConstants';

const toggleBtnClass = (active: boolean) =>
    `flex-1 py-2 rounded-xl text-xs font-bold transition-all ${active ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`;

interface StockCountVarianceHeaderFormProps {
    form: StockCountVarianceForm;
    setForm: React.Dispatch<React.SetStateAction<StockCountVarianceForm>>;
    onLookupBranch: () => void;
    onLookupEmployee: () => void;
    onConfirmAdjustment: () => void;
    canConfirm: boolean;
}

const StockCountVarianceHeaderForm: React.FC<StockCountVarianceHeaderFormProps> = ({
    form,
    setForm,
    onLookupBranch,
    onLookupEmployee,
    onConfirmAdjustment,
    canConfirm,
}) => {
    const patch = (partial: Partial<StockCountVarianceForm>) =>
        setForm(prev => ({ ...prev, ...partial }));

    return (
        <div className="space-y-6">
            <FormSection title="เลขที่ใบเช็คสต็อก" cols={3}>
                <FormField label="รหัสสาขา" required>
                    <LookupField
                        value={form.branchName || form.branchCode}
                        placeholder="เลือกสาขา..."
                        onClick={onLookupBranch}
                    />
                </FormField>

                <FormField label="รหัสพนักงาน" required>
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

                <FormField label="วันที่เอกสาร" required>
                    <DatePicker
                        value={form.docDate}
                        onChange={val => patch({ docDate: val ?? form.docDate })}
                    />
                </FormField>

                <FormField label="เลขที่เอกสาร">
                    <InputField readOnly value={form.docNo} placeholder="เลขที่เอกสาร..." />
                </FormField>

                <div className="md:col-span-3">
                    <FormField label="หมายเหตุ">
                        <textarea
                            value={form.remark}
                            onChange={e => patch({ remark: e.target.value })}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none resize-none"
                            rows={4}
                            placeholder="ระบุหมายเหตุ..."
                        />
                    </FormField>
                </div>
            </FormSection>

            <FormSection title="การตรวจเช็ค" cols={1}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 max-w-3xl">
                    {CHECK_METHOD_OPTIONS.map(opt => (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => patch({ checkMethod: opt.value })}
                            className={toggleBtnClass(form.checkMethod === opt.value)}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                <div className="mt-6">
                    <button
                        type="button"
                        onClick={onConfirmAdjustment}
                        disabled={!canConfirm}
                        className="inline-flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-primary-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
                    >
                        <TbCheck size={18} />
                        ยืนยันปรับยอดสินค้า
                    </button>
                </div>
            </FormSection>
        </div>
    );
};

export default StockCountVarianceHeaderForm;
