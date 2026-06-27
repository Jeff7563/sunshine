/**
 * แถบด้านขวาใบลดหนี้ — โครงอิง ReturnVendorSidebar
 */
import React from 'react';
import { BodyText } from '@/features/premiums/components';

interface CreditNoteSidebarProps {
    form: {
        docNo: string;
        paymentType: 'cash' | 'debt';
        vatType: 'inc' | 'ex';
        remark: string;
    };
    setForm: (form: any) => void;
}

const CreditNoteSidebar: React.FC<CreditNoteSidebarProps> = ({
    form,
    setForm,
}) => {
    return (
        <div className="flex flex-col space-y-8 relative overflow-hidden text-left bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] border border-slate-100 shadow-sm">
            <div className="space-y-2 pb-6 border-b border-slate-200/80">
                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">เลขที่ใบลดหนี้</BodyText>
                <BodyText className="text-3xl font-medium text-primary-600 tracking-tight leading-none">{form.docNo || '--'}</BodyText>
            </div>

            <div className="space-y-6">
                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">การจ่ายเงินคืน</BodyText>
                <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                    <button
                        type="button"
                        onClick={() => setForm({ ...form, paymentType: 'cash' })}
                        className={`py-3 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'cash' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                    >
                        จ่ายคืนเงินสด
                    </button>
                    <button
                        type="button"
                        onClick={() => setForm({ ...form, paymentType: 'debt' })}
                        className={`py-3 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'debt' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                    >
                        ลดยอดลูกหนี้
                    </button>
                </div>

                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">ป้อนจำนวนเงินแบบ</BodyText>
                <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                    <button
                        type="button"
                        onClick={() => setForm({ ...form, vatType: 'inc' })}
                        className={`py-3 rounded-xl text-xs font-bold transition-all ${form.vatType === 'inc' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                    >
                        รวม VAT
                    </button>
                    <button
                        type="button"
                        onClick={() => setForm({ ...form, vatType: 'ex' })}
                        className={`py-3 rounded-xl text-xs font-bold transition-all ${form.vatType === 'ex' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                    >
                        แยก VAT
                    </button>
                </div>

                <div className="space-y-2 pt-4">
                    <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">หมายเหตุ</label>
                    <textarea
                        value={form.remark}
                        onChange={e => setForm({ ...form, remark: e.target.value })}
                        className="w-full h-28 px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-normal text-slate-600 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-400 resize-none"
                        placeholder="ระบุหมายเหตุ..."
                    />
                </div>
            </div>
        </div>
    );
};

export default CreditNoteSidebar;
