/**
 * แถบด้านขวาใบส่งคืน — โครงอิง ReceiveForm sidebar
 */
import React from 'react';
import { BodyText } from '@/features/premiums/components';

interface ReturnVendorSidebarProps {
    form: {
        docNo: string;
        vatType: 'include' | 'exclude';
        vatRate: number;
        remark: string;
        supplierCode: string;
        supplierName: string;
    };
    setForm: (form: ReturnVendorSidebarProps['form']) => void;
    subtotal: number;
    vatAmount: number;
    grandTotal: number;
    onLookupSupplier: () => void;
}

const ReturnVendorSidebar: React.FC<ReturnVendorSidebarProps> = ({
    form,
    setForm,
    subtotal,
    vatAmount,
    grandTotal,
    onLookupSupplier,
}) => {
    return (
        <div className="flex flex-col space-y-8 relative overflow-hidden text-left">
            <div className="space-y-2 pb-6 border-b border-slate-200/80">
                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">เลขที่ใบส่งคืน</BodyText>
                <BodyText className="text-3xl font-medium text-primary-600 tracking-tight leading-none">{form.docNo}</BodyText>
            </div>

            <div className="space-y-4">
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
                        className={`py-3 rounded-xl text-[11px] font-bold transition-all ${form.vatType === 'exclude' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                    >
                        แยก VAT
                    </button>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 text-sm">
                    <div className="flex justify-between">
                        <span className="text-slate-400 font-bold text-[10px] uppercase">ยอดรวมสินค้า</span>
                        <span className="font-bold text-slate-800">฿{subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-400 font-bold text-[10px] uppercase">ภาษี ({form.vatRate}%)</span>
                        <span className="font-bold text-primary-600">฿{vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-primary-100">
                        <span className="text-slate-600 font-bold text-xs uppercase">ยอดสุทธิ</span>
                        <span className="text-xl font-bold text-primary-600">฿{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                </div>

                <div className="space-y-2 pt-4">
                    <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">สาเหตุ / หมายเหตุ</label>
                    <textarea
                        value={form.remark}
                        onChange={e => setForm({ ...form, remark: e.target.value })}
                        className="w-full h-28 px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-normal text-slate-600 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-400 resize-none"
                        placeholder="ระบุสาเหตุการส่งคืน..."
                    />
                </div>

                <button
                    type="button"
                    onClick={onLookupSupplier}
                    className="w-full py-4 bg-primary-500 text-primary-text border border-primary-500 rounded-2xl text-sm font-bold hover:bg-black hover:border-black shadow-sm flex items-center justify-center gap-3"
                >
                    ค้นหาเจ้าหนี้ / ผู้จำหน่าย
                </button>
                {(form.supplierCode || form.supplierName) && (
                    <BodyText className="text-xs font-medium text-slate-600 text-center">
                        {form.supplierCode} {form.supplierName ? `— ${form.supplierName}` : ''}
                    </BodyText>
                )}
            </div>
        </div>
    );
};

export default ReturnVendorSidebar;
