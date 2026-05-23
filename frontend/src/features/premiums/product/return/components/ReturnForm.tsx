/**
 * แบบฟอร์มบันทึกคืนสินค้า — โครงอิง ReceiveForm
 */
import React from 'react';
import { TbArrowBackUp, TbFolder } from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/features/premiums/components';
import { FormRow, InputNew } from '@/features/premiums/sales/components/SalesForm';

interface ReturnFormProps {
    form: {
        warehouse: string;
        date: string;
        customerName: string;
        invoiceRef: string;
        returnType: string;
    };
    setForm: (patch: Partial<ReturnFormProps['form']>) => void;
    onLookupWarehouse: () => void;
    onLookupCustomer: () => void;
    onLookupInvoice: () => void;
}

const ReturnForm: React.FC<ReturnFormProps> = ({
    form,
    setForm,
    onLookupWarehouse,
    onLookupCustomer,
    onLookupInvoice,
}) => {
    return (
        <div className="p-0 relative">
            <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50">
                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                    <TbArrowBackUp size={32} />
                </div>
                <div>
                    <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">
                        บันทึกข้อมูลส่วนหัว
                    </SectionTitle>
                    <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">
                        Return & Exchange Header Information
                    </BodyText>
                    <BodyText className="text-xs font-semibold text-slate-400 mt-2">
                        ช่องที่มี <span className="text-rose-500">*</span> จำเป็นต้องกรอกก่อนบันทึก
                    </BodyText>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6">
                <FormRow label="คลังสินค้า" btnIcon={TbFolder} onBtnClick={onLookupWarehouse} required>
                    <InputNew hasBtn readOnly value={form.warehouse} />
                </FormRow>
                <FormRow label="วันที่รับคืน" required>
                    <InputNew type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
                </FormRow>
                <FormRow label="ชื่อลูกค้า" btnIcon={TbFolder} onBtnClick={onLookupCustomer} required>
                    <InputNew
                        hasBtn
                        value={form.customerName}
                        placeholder="ค้นหาหรือระบุชื่อลูกค้า..."
                        onChange={e => setForm({ ...form, customerName: e.target.value })}
                    />
                </FormRow>
                <FormRow label="อ้างอิงใบกำกับ" btnIcon={TbFolder} onBtnClick={onLookupInvoice}>
                    <InputNew
                        hasBtn
                        value={form.invoiceRef}
                        placeholder="ระบุเลขที่ใบกำกับ..."
                        onChange={e => setForm({ ...form, invoiceRef: e.target.value })}
                    />
                </FormRow>
                <FormRow label="ประเภทการคืน">
                    <select
                        value={form.returnType}
                        onChange={e => setForm({ ...form, returnType: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm"
                    >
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
