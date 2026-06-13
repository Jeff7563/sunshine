/**
 * แบบฟอร์มบันทึก/ออกใบกำกับภาษี ค่าอื่นๆ (ไม่ตัดสต็อก)
 * ปรับปรุงตามมาตรฐาน FormLayout V4
 */
import React from 'react';
import { TbFileInvoice, TbUser, TbCalendar, TbSearch, TbPercentage, TbCash, TbFileText } from 'react-icons/tb';
import { FormCard, FormSection, FormField } from '@/components/forms/FormLayout';
import InputField from '@/components/forms/InputField';
import LookupField from '@/components/forms/LookupField';
import { type ReturnFormType } from '../constants';

interface ReturnFormProps {
    form: ReturnFormType;
    setForm: (patch: Partial<ReturnFormType>) => void;
    readOnly?: boolean;
    onLookupBranch: () => void;
    onLookupStaff: () => void;
    onLookupCustomer: () => void;
    onLookupInvoice: () => void;
}

const ReturnForm: React.FC<ReturnFormProps> = ({
    form,
    setForm,
    readOnly = false,
    onLookupBranch,
    onLookupStaff,
    onLookupCustomer,
    onLookupInvoice,
}) => {
    const handleFieldChange = (field: keyof ReturnFormType, value: any) => {
        setForm({ [field]: value });
    };

    return (
        <FormCard
            icon={TbFileInvoice}
            title="รายละเอียดใบกำกับภาษี"
            subtitle="ระบุข้อมูลสาขา พนักงาน ลูกค้า และรายละเอียดการคำนวณภาษี"
        >
            {/* ─── ข้อมูลหลัก ────────────────────────────────────────────────── */}
            <FormSection title="ข้อมูลพื้นฐาน" showDivider={false} cols={4}>
                <FormField label="รหัสสาขา" required>
                    <LookupField
                        hideLabel
                        value={form.branchCode}
                        placeholder="เลือกสาขา..."
                        onClick={onLookupBranch}
                        readOnly
                        customClass="w-full px-4 py-2.5 text-sm font-bold bg-transparent outline-none"
                    />
                </FormField>

                <FormField label="รหัสพนักงาน" required>
                    <LookupField
                        hideLabel
                        value={form.staffCode}
                        onChange={(e) => handleFieldChange('staffCode', e.target.value)}
                        placeholder="เลือกพนักงาน..."
                        onClick={onLookupStaff}
                        readOnly={false}
                        customClass="w-full px-4 py-2.5 text-sm font-bold bg-transparent outline-none"
                    />
                </FormField>

                <FormField label="รหัสลูกค้า" required colSpan={2}>
                    <div className="flex gap-2">
                        <div className="w-[30%]">
                            <LookupField
                                hideLabel
                                value={form.customerCode}
                                placeholder="รหัส"
                                onClick={onLookupCustomer}
                                readOnly
                                customClass="w-full px-4 py-2.5 text-sm font-bold bg-transparent outline-none"
                            />
                        </div>
                        <div className="w-[70%]">
                            <InputField
                                readOnly
                                value={form.customerName}
                                placeholder="ชื่อ-นามสกุลลูกค้า"
                                className="font-normal bg-slate-50 border-slate-200"
                            />
                        </div>
                    </div>
                </FormField>

                <FormField label="วันที่ใบกำกับ" required>
                    <InputField
                        type="date"
                        value={form.taxInvoiceDate}
                        onChange={(e) => handleFieldChange('taxInvoiceDate', e.target.value)}
                        readOnly={readOnly}
                        className="font-normal"
                    />
                </FormField>

                <FormField label="วันเครดิต">
                    <InputField
                        type="number"
                        value={form.creditDays}
                        onChange={(e) => handleFieldChange('creditDays', parseInt(e.target.value))}
                        readOnly={readOnly}
                        className="font-normal"
                    />
                </FormField>

                <FormField label="วันครบดิว">
                    <InputField
                        type="date"
                        value={form.dueDate}
                        onChange={(e) => handleFieldChange('dueDate', e.target.value)}
                        readOnly={readOnly}
                        className="font-normal"
                    />
                </FormField>

                <FormField label="ระดับการขาย">
                    <InputField
                        value={form.salesLevel}
                        onChange={(e) => handleFieldChange('salesLevel', e.target.value)}
                        placeholder="L:X"
                        readOnly={readOnly}
                        className="font-normal"
                    />
                </FormField>
            </FormSection>

            {/* ─── ข้อมูลภาษีและหมายเหตุ ─────────────────────────────────────── */}
            <FormSection title="ข้อมูลภาษีและหมายเหตุ" cols={4}>
                <FormField label="เลขที่ใบกำกับภาษี" required>
                    <LookupField
                        hideLabel
                        value={form.taxInvoiceNo}
                        onChange={(e) => handleFieldChange('taxInvoiceNo', e.target.value)}
                        placeholder="INV-XXXXX"
                        onClick={onLookupInvoice}
                        readOnly={false}
                        customClass="w-full px-4 py-2.5 text-sm font-bold bg-transparent outline-none text-primary-600"
                    />
                </FormField>

                <FormField label="อัตราภาษี">
                    <div className="relative">
                        <InputField
                            type="number"
                            value={form.taxRate}
                            onChange={(e) => handleFieldChange('taxRate', parseFloat(e.target.value))}
                            readOnly={readOnly}
                            className="font-normal pr-10"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">%</span>
                    </div>
                </FormField>

                <FormField label="ประเภทการชำระ">
                    <div className="grid grid-cols-2 gap-1 p-1 bg-slate-50 rounded-xl border border-slate-200">
                        <button
                            type="button"
                            onClick={() => handleFieldChange('paymentType', 'cash')}
                            className={`py-1.5 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 ${form.paymentType === 'cash' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
                            disabled={readOnly}
                        >
                            เงินสด
                        </button>
                        <button
                            type="button"
                            onClick={() => handleFieldChange('paymentType', 'credit')}
                            className={`py-1.5 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 ${form.paymentType === 'credit' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
                            disabled={readOnly}
                        >
                            เครดิต
                        </button>
                    </div>
                </FormField>

                <FormField label="ป้อนจำนวนเงินแบบ">
                    <div className="grid grid-cols-2 gap-1 p-1 bg-slate-50 rounded-xl border border-slate-200">
                        <button
                            type="button"
                            onClick={() => handleFieldChange('vatOption', 'include')}
                            className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${form.vatOption === 'include' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
                            disabled={readOnly}
                        >
                            รวม VAT
                        </button>
                        <button
                            type="button"
                            onClick={() => handleFieldChange('vatOption', 'exclude')}
                            className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${form.vatOption === 'exclude' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
                            disabled={readOnly}
                        >
                            แยก VAT
                        </button>
                    </div>
                </FormField>

                <FormField label="ส่วนลด">
                    <div className="space-y-2">
                        <InputField
                            type="number"
                            value={form.discount}
                            onChange={(e) => handleFieldChange('discount', parseFloat(e.target.value))}
                            readOnly={readOnly}
                            className="font-normal"
                        />
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="discountItemsInBaht"
                                checked={form.discountItemsInBaht}
                                onChange={(e) => handleFieldChange('discountItemsInBaht', e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 transition-all cursor-pointer"
                                disabled={readOnly}
                            />
                            <label htmlFor="discountItemsInBaht" className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider cursor-pointer select-none">
                                ส่วนลดเป็นบาท
                            </label>
                        </div>
                    </div>
                </FormField>

                <FormField label="หมายเหตุ" colSpan={3}>
                    <InputField
                        value={form.remark}
                        onChange={(e) => handleFieldChange('remark', e.target.value)}
                        placeholder="ระบุหมายเหตุเพิ่มเติม..."
                        readOnly={readOnly}
                        className="font-normal"
                    />
                </FormField>
            </FormSection>
        </FormCard>
    );
};

export default ReturnForm;
