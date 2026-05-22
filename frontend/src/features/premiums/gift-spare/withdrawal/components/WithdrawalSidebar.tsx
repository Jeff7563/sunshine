import React from 'react';
import { TbFileText, TbCheck, TbLayoutGrid, TbSearch, TbPrinter } from 'react-icons/tb';

import { BodyText } from '@/features/premiums/components';


interface WithdrawalSidebarProps {
    form: any;
    setForm: (val: any) => void;
    onInquiry: () => void;
}

const WithdrawalSidebar: React.FC<WithdrawalSidebarProps> = ({
    form,
    setForm,
    onInquiry
}) => {
    return (
        <div className="flex flex-col gap-8">
            <div className="bg-[#fffbf2] border border-orange-100 shadow-xl shadow-orange-100/50 rounded-[40px] p-10 flex flex-col space-y-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 text-orange-50/50 pointer-events-none">
                    <TbFileText size={120} />
                </div>

                <div className="space-y-2 pb-6 border-b border-orange-100 relative z-10">
                    <BodyText className="text-[11px] font-semibold text-orange-400 uppercase tracking-widest">เลขที่ใบเบิกสินค้า</BodyText>
                    <BodyText className="text-3xl font-semibold text-orange-600 tracking-tight leading-none">{form.docNo}</BodyText>
                </div>

                <div className="space-y-6 relative z-10">
                    <div className="flex items-center justify-between">
                        <BodyText className="text-[11px] font-semibold text-orange-500 uppercase tracking-widest block flex items-center gap-2">
                            <TbCheck size={16} /> ออกใบกำกับอัตโนมัติ
                        </BodyText>
                        <div
                            onClick={() => setForm({ ...form, autoInvoice: !form.autoInvoice })}
                            className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-all ${form.autoInvoice ? 'bg-orange-100' : 'bg-slate-200'}`}
                        >
                            <div className={`w-4 h-4 rounded-full transition-all ${form.autoInvoice ? 'bg-orange-500 ml-6' : 'bg-white'}`} />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <BodyText className="text-[11px] font-semibold text-orange-500 uppercase tracking-widest block flex items-center gap-2">
                            <TbLayoutGrid size={16} /> ป้อนจำนวนเงินแบบ
                        </BodyText>
                        <div className="grid grid-cols-2 gap-2 p-1.5 bg-orange-50 rounded-2xl border border-orange-100">
                            <button
                                onClick={() => setForm({ ...form, vatType: 'include' })}
                                className={`py-3 rounded-xl text-xs font-semibold transition-all ${form.vatType === 'include' ? 'bg-orange-500 text-white shadow-md' : 'text-orange-600 hover:text-orange-800'}`}
                            >
                                รวม VAT
                            </button>
                            <button
                                onClick={() => setForm({ ...form, vatType: 'exclude' })}
                                className={`py-3 rounded-xl text-xs font-semibold transition-all ${form.vatType === 'exclude' ? 'bg-orange-500 text-white shadow-md' : 'text-orange-600 hover:text-orange-800'}`}
                            >
                                แยก VAT
                            </button>
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-orange-100">
                        <div className="flex justify-between items-center text-orange-600">
                            <span className="text-[11px] font-semibold uppercase tracking-widest text-orange-400">อัตราภาษี</span>
                            <span className="text-sm font-semibold">{form.vatRate.toFixed(2)} %</span>
                        </div>
                        <div className="flex justify-between items-center text-orange-600">
                            <span className="text-[11px] font-semibold uppercase tracking-widest text-orange-400">ส่วนลด</span>
                            <span className="text-sm font-semibold">{form.discountRate.toFixed(2)} %</span>
                        </div>
                        <div className="flex justify-between items-center text-orange-600">
                            <span className="text-[11px] font-semibold uppercase tracking-widest text-orange-400">ระดับการขาย</span>
                            <span className="text-sm font-semibold">{form.saleLevel}</span>
                        </div>
                    </div>

                    <div className="space-y-4 pt-6">
                        <BodyText className="text-[11px] font-semibold text-orange-500 uppercase tracking-widest block flex items-center gap-2">
                            <TbFileText size={16} /> หมายเหตุเพิ่มเติม
                        </BodyText>
                        <textarea
                            className="w-full h-32 px-6 py-5 bg-white border border-orange-200 rounded-[24px] text-sm font-bold text-slate-600 placeholder:text-slate-300 outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-50 transition-all resize-none shadow-sm"
                            placeholder="ระบุข้อความ..."
                            value={form.remark}
                            onChange={(e) => setForm({ ...form, remark: e.target.value })}
                        />
                    </div>

                    <div className="pt-6">
                        <button
                            onClick={onInquiry}
                            className="w-full py-5 bg-white text-orange-600 rounded-[24px] text-sm font-semibold uppercase tracking-widest hover:bg-orange-50 border border-orange-200 transition-all shadow-sm flex items-center justify-center gap-3"
                        >
                            <TbSearch size={20} /> ค้นหาประวัติ / ใบกำกับ
                        </button>
                    </div>
                </div>
            </div>

            {/* Invoice Ref Label */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 flex items-center justify-between shadow-sm">
                <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">ใบส่งของ / ใบกำกับเดิม</span>
                    <span className="text-lg font-semibold text-slate-800">{form.invoiceRef || '-'}</span>
                </div>
                <button className="p-4 bg-slate-50 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-2xl transition-all border border-slate-100">
                    <TbPrinter size={24} />
                </button>
            </div>
        </div>
    );
};

export default WithdrawalSidebar;
