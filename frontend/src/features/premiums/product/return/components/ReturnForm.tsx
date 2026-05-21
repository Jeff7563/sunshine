/**
 * คอมโพเนนต์: แบบฟอร์มบันทึกคืนสินค้า (Return Form)
 * ทำหน้าที่ให้ผู้ใช้กรอกข้อมูลส่วนหัวของการรับคืนหรือเปลี่ยนสินค้า
 */
import React from 'react';
import { TbSearch } from 'react-icons/tb';
import { FormRow } from '../../../gift-spare/shared/components/FormRow';

interface ReturnFormProps {
    form: any;
    setForm: (val: any) => void;
    onLookupWarehouse: () => void;
    onLookupCustomer: () => void;
    onLookupInvoice: () => void;
}

const ReturnForm: React.FC<ReturnFormProps> = ({
    form,
    setForm,
    onLookupWarehouse,
    onLookupCustomer,
    onLookupInvoice
}) => {
    return (
        <div className="bg-white border border-slate-200 rounded-[2.5rem] p-12 shadow-sm space-y-10 relative overflow-hidden">
            <div className="flex items-center gap-4 mb-2">
                <div className="w-1.5 h-6 bg-orange-600 rounded-full" />
                <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">บันทึกข้อมูลส่วนหัว</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                <FormRow label="คลังสินค้า" icon={TbSearch} onIconClick={onLookupWarehouse}>
                    <input className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-orange-500 transition-all cursor-pointer" value={form.warehouse} readOnly onClick={onLookupWarehouse} />
                </FormRow>
                <FormRow label="วันที่รับคืน">
                    <input type="date" className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </FormRow>
                <FormRow label="ชื่อลูกค้า" icon={TbSearch} onIconClick={onLookupCustomer}>
                    <input className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" placeholder="พิมพ์ชื่อลูกค้าเพื่อค้นหา..." value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
                </FormRow>
                <FormRow label="อ้างอิงใบกำกับ" icon={TbSearch} onIconClick={onLookupInvoice}>
                    <input className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" placeholder="พิมพ์เลขที่ใบกำกับ..." value={form.invoiceRef} onChange={(e) => setForm({ ...form, invoiceRef: e.target.value })} />
                </FormRow>
                <FormRow label="ประเภทการคืน">
                    <select className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" value={form.returnType} onChange={(e) => setForm({ ...form, returnType: e.target.value })}>
                        <option value="normal">รับคืนปกติ (สินค้าสมบูรณ์)</option>
                        <option value="defect">รับคืนเนื่องจากชำรุด</option>
                        <option value="wrong">ส่งสินค้าผิดรายการ</option>
                    </select>
                </FormRow>
            </div>
        </div>
    );
};

export default ReturnForm;
