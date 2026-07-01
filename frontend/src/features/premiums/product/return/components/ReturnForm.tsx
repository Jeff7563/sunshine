/**
 * แบบฟอร์มบันทึก/ออกใบกำกับภาษี ค่าอื่นๆ (ไม่ตัดสต็อก)
 * ปรับปรุงตามมาตรฐาน FormRow + InputNew V4
 */
import React from 'react';
import { TbFileInvoice, TbUser, TbCalendar, TbSearch, TbPercentage, TbCash, TbFileText, TbFolder } from 'react-icons/tb';
import { SectionTitle, BodyText, FormRow } from '@/features/premiums/components';
import DatePicker from '@/components/forms/DatePicker';
import InputField from '@/components/forms/InputField';
import LookupField from '@/components/forms/LookupField';
import { type ReturnFormType } from '@/regionAPI/pr/pageHooks/product_return/constants';
import type { VatConfigRecord } from '@/regionAPI/vat';

interface ReturnFormProps {
    form: ReturnFormType;
    setForm: (patch: Partial<ReturnFormType>) => void;
    vatConfigs?: VatConfigRecord[];
    readOnly?: boolean;
    onLookupBranch: () => void;
    onLookupStaff: () => void;
    onLookupCustomer: () => void;
    onLookupInvoice: () => void;
}

const ReturnForm: React.FC<ReturnFormProps> = ({
    form,
    setForm,
    vatConfigs,
    readOnly = false,
    onLookupBranch,
    onLookupStaff,
    onLookupCustomer,
    onLookupInvoice,
}) => {
    const patch = (partial: Partial<ReturnFormType>) => setForm({ ...partial });

    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-10 relative overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                    <LookupField
                        label="รหัสสาขา"
                        required
                        value={form.branchCode}
                        onClick={onLookupBranch}
                        placeholder="เลือกสาขา..."
                    />

                    <LookupField
                        label="รหัสพนักงาน"
                        required
                        disabled={readOnly}
                        value={form.staffCode}
                        onClick={onLookupStaff}
                        placeholder="เลือกพนักงาน..."
                    />

                    <LookupField
                        label="รหัสลูกค้า"
                        required
                        value={form.customerCode}
                        onClick={onLookupCustomer}
                        placeholder="ระบุรหัสลูกค้า..."
                    />

                    <InputField
                        label="ชื่อลูกค้า"
                        value={form.customerName}
                        readOnly
                        disabled
                        placeholder="ชื่อลูกค้าจะปรากฏที่นี่..."
                    />

                    <DatePicker
                        label="วันที่ใบกำกับ"
                        required
                        value={form.taxInvoiceDate}
                        onChange={val => patch({ taxInvoiceDate: val })}
                    />

                    <LookupField
                        label="เลขที่ใบกำกับ"
                        required
                        disabled={readOnly}
                        value={form.taxInvoiceNo}
                        onClick={onLookupInvoice}
                        placeholder="INV-XXXXX"
                        customClass="text-primary-600 font-black px-4 py-2.5 text-xs outline-none truncate transition-all w-full"
                    />

                    <InputField
                        label="วันเครดิต"
                        type="number"
                        value={form.creditDays || ''}
                        onChange={e => patch({ creditDays: parseInt(e.target.value) || 0 })}
                    />

                    <DatePicker
                        label="วันครบดิว"
                        value={form.dueDate}
                        onChange={val => patch({ dueDate: val })}
                    />

                    <FormRow label="อัตราภาษี (%)">
                        <div className="flex flex-col gap-3 w-full">
                            <InputField
                                type="number"
                                hideLabel
                                value={form.taxRate}
                                onChange={e => patch({ taxRate: parseFloat(e.target.value) || 0 })}
                                placeholder="0.00"
                                className="text-right"
                            />
                            <div className="flex flex-wrap gap-2">
                                {Array.from(new Set([
                                    ...(vatConfigs && vatConfigs.length > 0 
                                        ? vatConfigs.filter(v => v.is_active).map(v => v.rate) 
                                        : [7]),
                                    0, 3, 5, 10
                                ])).sort((a, b) => a - b).map(v => (
                                    <button
                                        key={v}
                                        type="button"
                                        onClick={() => patch({ taxRate: v })}
                                        className={`flex-1 min-w-[50px] py-2 rounded-xl text-[11px] font-bold transition-all ${form.taxRate === v ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                    >
                                        {v}%
                                    </button>
                                ))}
                            </div>
                        </div>
                    </FormRow>

                    <FormRow label="ประเภทการชำระ">
                        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-50 rounded-xl border border-slate-200 w-full">
                            <button
                                type="button"
                                onClick={() => patch({ paymentType: 'cash' })}
                                className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${form.paymentType === 'cash' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
                                disabled={readOnly}
                            >
                                <TbCash size={14} /> เงินสด
                            </button>
                            <button
                                type="button"
                                onClick={() => patch({ paymentType: 'credit' })}
                                className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${form.paymentType === 'credit' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
                                disabled={readOnly}
                            >
                                <TbFileText size={14} /> เครดิต
                            </button>
                        </div>
                    </FormRow>

                    <FormRow label="ป้อนจำนวนเงินแบบ">
                        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-50 rounded-xl border border-slate-200 w-full">
                            <button
                                type="button"
                                onClick={() => patch({ vatOption: 'include' })}
                                className={`py-2 rounded-lg text-xs font-bold transition-all ${form.vatOption === 'include' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
                                disabled={readOnly}
                            >
                                รวม VAT
                            </button>
                            <button
                                type="button"
                                onClick={() => patch({ vatOption: 'exclude' })}
                                className={`py-2 rounded-lg text-xs font-bold transition-all ${form.vatOption === 'exclude' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
                                disabled={readOnly}
                            >
                                แยก VAT
                            </button>
                        </div>
                    </FormRow>

                    <FormRow label="ส่วนลด">
                        <div className="flex flex-col gap-3 w-full">
                            <InputField
                                type="number"
                                hideLabel
                                value={form.discount}
                                onChange={e => patch({ discount: parseFloat(e.target.value) || 0 })}
                                className="text-right text-rose-600"
                            />
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="discountItemsInBaht"
                                    checked={form.discountItemsInBaht}
                                    onChange={(e) => patch({ discountItemsInBaht: e.target.checked })}
                                    className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 transition-all cursor-pointer"
                                    disabled={readOnly}
                                />
                                <label htmlFor="discountItemsInBaht" className="text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer select-none">
                                    ส่วนลดเป็นบาท
                                </label>
                            </div>
                        </div>
                    </FormRow>

                    <div className="md:col-span-2">
                        <InputField
                            label="หมายเหตุ"
                            value={form.remark}
                            onChange={e => patch({ remark: e.target.value })}
                            placeholder="ระบุหมายเหตุเพิ่มเติม..."
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReturnForm;
