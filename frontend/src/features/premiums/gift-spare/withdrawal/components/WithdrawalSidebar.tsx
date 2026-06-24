/**
 * แถบด้านขวาใบเบิก — โครงอิง SalesSummary
 */
import React from 'react';
import { TbSearch, TbPrinter } from 'react-icons/tb';
import { BodyText } from '@/features/premiums/components';
import { InputField } from '@/components';

interface WithdrawalSidebarProps {
    form: any;
    setForm: (val: any) => void;
    onInquiry: () => void;
}

const WithdrawalSidebar: React.FC<WithdrawalSidebarProps> = ({ form, setForm, onInquiry }) => {
    return (
        <div className="flex flex-col space-y-8 relative overflow-hidden text-left">
            <div className="pb-6 border-b border-slate-200/80 relative z-10">
                <InputField
                    label="เลขที่ใบเบิกสินค้า"
                    value={form.docNo}
                    onChange={e => setForm({ ...form, docNo: e.target.value })}
                    placeholder="ระบุเลขที่ใบเบิก..."
                />
            </div>

            <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                    <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">ออกใบกำกับอัตโนมัติ</BodyText>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={form.autoInvoice}
                        onClick={() => setForm({ ...form, autoInvoice: !form.autoInvoice })}
                        className={`w-12 h-6 rounded-full p-1 ${form.autoInvoice ? 'bg-primary-500' : 'bg-slate-200'}`}
                    >
                        <span
                            className={`block w-4 h-4 rounded-full bg-white ${form.autoInvoice ? 'ml-6' : 'ml-0'}`}
                        />
                    </button>
                </div>

                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">ป้อนจำนวนเงินแบบ</BodyText>
                <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                    <button
                        type="button"
                        onClick={() => setForm({ ...form, vatType: 'include' })}
                        className={`py-3 rounded-xl text-xs font-bold transition-all ${form.vatType === 'include' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                    >
                        รวม VAT
                    </button>
                    <button
                        type="button"
                        onClick={() => setForm({ ...form, vatType: 'exclude' })}
                        className={`py-3 rounded-xl text-xs font-bold transition-all ${form.vatType === 'exclude' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                    >
                        แยก VAT
                    </button>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-400 font-bold text-[10px] uppercase">ส่วนลด</span>
                        <span className="font-bold text-slate-700">{form.discountRate.toFixed(2)} %</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-400 font-bold text-[10px] uppercase">ระดับการขาย</span>
                        <span className="font-bold text-slate-700">{form.saleLevel}</span>
                    </div>
                </div>

                <div className="space-y-2 pt-4">
                    <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">หมายเหตุเพิ่มเติม</label>
                    <textarea
                        value={form.remark}
                        onChange={e => setForm({ ...form, remark: e.target.value })}
                        className="w-full h-28 px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-normal text-slate-600 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-400 resize-none"
                        placeholder="ระบุข้อความ..."
                    />
                </div>

                <button
                    type="button"
                    onClick={onInquiry}
                    className="w-full py-4 bg-primary-500 text-white border border-primary-500 rounded-2xl text-sm font-bold hover:bg-black hover:border-black shadow-sm flex items-center justify-center gap-3"
                >
                    <TbSearch size={20} /> รหัสลูกค้า
                </button>
            </div>

            <div className="border border-slate-200 rounded-2xl p-6 flex items-center justify-between bg-white shadow-sm relative z-10">
                <div>
                    <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">ใบส่งของ / ใบกำกับเดิม</BodyText>
                    <BodyText className="text-lg font-medium text-slate-800 mt-1">{form.invoiceRef || '-'}</BodyText>
                </div>
                <button
                    type="button"
                    className="p-3 bg-slate-50 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl border border-slate-100"
                    aria-label="พิมพ์"
                >
                    <TbPrinter size={22} />
                </button>
            </div>
        </div>
    );
};

export default WithdrawalSidebar;
