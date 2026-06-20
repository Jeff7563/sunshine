/**
 * แบบฟอร์มบันทึก/ออกใบกำกับภาษี ค่าอื่นๆ (ไม่ตัดสต็อก)
 * ปรับปรุงตามมาตรฐาน FormRow + InputNew V4
 */
import React from 'react';
import { TbFileInvoice, TbUser, TbCalendar, TbSearch, TbPercentage, TbCash, TbFileText, TbFolder } from 'react-icons/tb';
import { SectionTitle, BodyText, FormRow, InputNew } from '@/features/premiums/components';
import DatePicker from '@/components/forms/DatePicker';
import { type ReturnFormType } from '../constants';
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
                <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                    <TbFileInvoice size={160} />
                </div>

                <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                    <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                        <TbFileInvoice size={32} />
                    </div>
                    <div>
                        <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">รายละเอียดใบกำกับภาษี</SectionTitle>
                        <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">
                            Tax Invoice Information & Customer Details (Miscellaneous)
                        </BodyText>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                    <FormRow label="รหัสสาขา" required>
                        <InputNew 
                            hasBtn 
                            readOnly 
                            value={form.branchCode} 
                            onBtnClick={onLookupBranch}
                            placeholder="เลือกสาขา..."
                        />
                    </FormRow>

                    <FormRow label="รหัสพนักงาน" required>
                        <InputNew 
                            hasBtn 
                            readOnly={readOnly}
                            value={form.staffCode} 
                            onBtnClick={onLookupStaff}
                            placeholder="เลือกพนักงาน..."
                        />
                    </FormRow>

                    <FormRow label="รหัสลูกค้า" required>
                        <InputNew 
                            hasBtn 
                            readOnly 
                            value={form.customerCode} 
                            onBtnClick={onLookupCustomer}
                            placeholder="ระบุรหัสลูกค้า..."
                        />
                    </FormRow>

                    <FormRow label="ชื่อลูกค้า">
                        <InputNew value={form.customerName} readOnly placeholder="ชื่อลูกค้าจะปรากฏที่นี่..." />
                    </FormRow>

                    <FormRow label="วันที่ใบกำกับ" required>
                        <DatePicker value={form.taxInvoiceDate} onChange={val => patch({ taxInvoiceDate: val })} />
                    </FormRow>

                    <FormRow label="เลขที่ใบกำกับ" required>
                        <InputNew 
                            hasBtn 
                            readOnly={readOnly}
                            value={form.taxInvoiceNo} 
                            onBtnClick={onLookupInvoice}
                            placeholder="INV-XXXXX"
                            className="text-primary-600 font-black"
                        />
                    </FormRow>

                    <FormRow label="วันเครดิต">
                        <InputNew 
                            type="number" 
                            value={form.creditDays} 
                            onChange={e => patch({ creditDays: parseInt(e.target.value) || 0 })}
                        />
                    </FormRow>

                    <FormRow label="วันครบดิว">
                        <DatePicker value={form.dueDate} onChange={val => patch({ dueDate: val })} />
                    </FormRow>

                    <FormRow label="ระดับการขาย">
                        <InputNew 
                            value={form.salesLevel} 
                            onChange={e => patch({ salesLevel: e.target.value })} 
                            placeholder="L:X"
                        />
                    </FormRow>

                    <FormRow label="อัตราภาษี (%)">
                        <div className="flex flex-col gap-3 w-full">
                            <InputNew 
                                type="number" 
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
                            <InputNew 
                                type="number" 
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
                        <FormRow label="หมายเหตุ">
                            <InputNew 
                                value={form.remark} 
                                onChange={e => patch({ remark: e.target.value })} 
                                placeholder="ระบุหมายเหตุเพิ่มเติม..."
                            />
                        </FormRow>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReturnForm;
