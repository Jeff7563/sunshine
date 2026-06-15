/**
 * คอมโพเนนต์ฟอร์มบันทึกการขาย (Sales Form)
 * ทำหน้าที่รับข้อมูลการขาย เช่น ข้อมูลลูกค้า และรายการสินค้าที่ต้องการขาย
 */
import React from 'react';
import { TbReceipt, TbInfoCircle } from 'react-icons/tb';
import { SectionTitle, BodyText, FormRow as BaseFormRow, InputNew as BaseInputNew } from '@/features/premiums/components';
import DatePicker from '@/components/forms/DatePicker';

export const FormRow = BaseFormRow;
export const InputNew = BaseInputNew;

interface SalesFormProps {
    headerForm: any;
    setHeaderForm: (val: any) => void;
    entryForm: any;
    setEntryForm: (val: any) => void;
    handleCodeChange: (code: string) => void;
    onProductSearch: () => void;
    onCustomerSearch: () => void;
    onBranchSearch: () => void;
    onPOSearch: () => void;
    onStaffSearch: () => void;
}

const SalesForm: React.FC<SalesFormProps> = ({
    headerForm,
    setHeaderForm,
    entryForm,
    setEntryForm,
    handleCodeChange,
    onProductSearch,
    onCustomerSearch,
    onBranchSearch,
    onPOSearch,
    onStaffSearch
}) => {
    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            {/* Section 1: ข้อมูลหัวการขาย */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                    <TbReceipt size={160} />
                </div>

                <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                    <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                        <TbReceipt size={32} />
                    </div>
                    <div>
                        <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">ข้อมูลหัวการขาย</SectionTitle>
                        <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">
                            Sales Header Information & Customer Details
                        </BodyText>
                        <BodyText className="text-xs font-semibold text-slate-400 mt-2">
                            ช่องที่มี <span className="text-rose-500">*</span> จำเป็นต้องกรอกก่อนบันทึก
                        </BodyText>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                    <FormRow label="สาขาที่ขาย" required>
                        <InputNew 
                            hasBtn 
                            value={headerForm.branch} 
                            readOnly 
                            onBtnClick={onBranchSearch}
                            placeholder="เลือกสาขา..."
                        />
                    </FormRow>
                    <FormRow label="เลขที่ P/O" required>
                        <InputNew 
                            hasBtn 
                            value={headerForm.poNo} 
                            placeholder="ระบุเลขที่ P/O..." 
                            readOnly 
                            onBtnClick={onPOSearch}
                        />
                    </FormRow>
                    <FormRow label="พนักงานขาย" required>
                        <InputNew 
                            hasBtn 
                            value={headerForm.salesPerson} 
                            readOnly 
                            onBtnClick={onStaffSearch}
                            placeholder="เลือกพนักงาน..."
                        />
                    </FormRow>
                    <FormRow label="เลขที่ใบส่งของ">
                        <InputNew 
                            placeholder="ระบุเลขที่ใบส่งของ..." 
                            value={headerForm.deliveryNote}
                            onChange={e => setHeaderForm({ ...headerForm, deliveryNote: e.target.value })}
                        />
                    </FormRow>
                    <FormRow label="เลขที่ใบกำกับ" required>
                        <InputNew 
                            value={headerForm.invoiceNo} 
                            onChange={e => setHeaderForm({ ...headerForm, invoiceNo: e.target.value })} 
                            placeholder="INV-XXXXXX"
                        />
                    </FormRow>
                    <FormRow label="เครดิต (วัน)">
                        <InputNew 
                            type="number" 
                            value={headerForm.creditDays} 
                            onChange={e => setHeaderForm({ ...headerForm, creditDays: parseInt(e.target.value) || 0 })}
                        />
                    </FormRow>
                    <FormRow label="รหัสลูกค้า" required>
                        <InputNew 
                            hasBtn 
                            value={headerForm.customerId} 
                            placeholder="ค้นหาหรือระบุรหัสลูกค้า..." 
                            onChange={e => setHeaderForm({ ...headerForm, customerId: e.target.value })}
                            onBtnClick={onCustomerSearch}
                        />
                    </FormRow>
                    <FormRow label="ชื่อลูกค้า">
                        <InputNew value={headerForm.customerName} readOnly placeholder="ระบุชื่อลูกค้า..." />
                    </FormRow>
                    <FormRow label="เลขที่อ้างอิง">
                        <InputNew 
                            value={headerForm.transactionNo} 
                            placeholder="ระบุเลขที่..." 
                            onChange={e => setHeaderForm({ ...headerForm, transactionNo: e.target.value })} 
                        />
                    </FormRow>
                    <FormRow label="เงินโอน">
                        <InputNew 
                            type="number" 
                            value={headerForm.transferAmount} 
                            onChange={e => setHeaderForm({ ...headerForm, transferAmount: parseFloat(e.target.value) || 0 })} 
                            className="text-right text-blue-600"
                        />
                    </FormRow>
                    <FormRow label="เงินสด">
                        <InputNew 
                            type="number" 
                            value={headerForm.cashAmount} 
                            onChange={e => setHeaderForm({ ...headerForm, cashAmount: parseFloat(e.target.value) || 0 })} 
                            className="text-right text-emerald-600"
                        />
                    </FormRow>
                    <FormRow label="อัตราภาษี (%)">
                        <InputNew
                            type="number"
                            value={headerForm.vatRate}
                            onChange={e => setHeaderForm({ ...headerForm, vatRate: parseFloat(e.target.value) || 0 })}
                            className="text-right"
                        />
                    </FormRow>
                </div>
            </div>

            {/* Section 2: รายละเอียดสินค้า */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-10 relative overflow-hidden">
                <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                    <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500 shrink-0 shadow-inner">
                        <TbInfoCircle size={32} />
                    </div>
                    <div>
                        <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">รายละเอียดสินค้า</SectionTitle>
                        <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">
                            Product Selection & Transactional Values
                        </BodyText>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                    <FormRow label="รหัสสินค้า" required>
                        <InputNew 
                            hasBtn 
                            value={entryForm.code} 
                            placeholder="ระบุรหัสสินค้าหรือค้นหา..." 
                            onChange={e => handleCodeChange(e.target.value)} 
                            onBtnClick={onProductSearch}
                            className="text-primary-600"
                        />
                    </FormRow>
                    <FormRow label="ชื่อสินค้า">
                        <InputNew value={entryForm.name} readOnly placeholder="ชื่อสินค้าจะปรากฏที่นี่..." />
                    </FormRow>
                    <FormRow label="จำนวนที่ขาย" required>
                        <InputNew 
                            type="number" 
                            value={entryForm.qty} 
                            onChange={e => setEntryForm({ ...entryForm, qty: parseInt(e.target.value) || 0 })} 
                        />
                    </FormRow>
                    <FormRow label="ราคาขาย (บาท)" required>
                        <InputNew 
                            type="number" 
                            value={entryForm.price} 
                            onChange={e => setEntryForm({ ...entryForm, price: parseFloat(e.target.value) || 0 })} 
                        />
                    </FormRow>
                    <FormRow label="เอกสารอ้างอิง">
                        <InputNew 
                            placeholder="ระบุเอกสารอ้างอิง..." 
                            value={entryForm.refDoc}
                            onChange={e => setEntryForm({ ...entryForm, refDoc: e.target.value })}
                        />
                    </FormRow>
                    <FormRow label="วันที่ส่งของ">
                        <DatePicker value={headerForm.deliveryDate} onChange={val => setHeaderForm({ ...headerForm, deliveryDate: val })} />
                    </FormRow>
                    <FormRow label="วันที่ใบกำกับ">
                        <DatePicker value={headerForm.invoiceDate} onChange={val => setHeaderForm({ ...headerForm, invoiceDate: val })} />
                    </FormRow>
                    <FormRow label="วันครบดิว (Due)">
                        <DatePicker value={headerForm.dueDate} onChange={val => setHeaderForm({ ...headerForm, dueDate: val })} />
                    </FormRow>
                </div>

                <div className="mt-12 pt-8 border-t border-slate-50 flex items-start gap-4">
                    <TbInfoCircle className="text-primary-500 shrink-0 mt-1" size={20} />
                    <BodyText className="text-xs font-bold text-slate-400 leading-relaxed italic">
                        * ระบบจะทำการตัดสต็อกทันทีเมื่อมีการบันทึกการขาย กรุณาตรวจสอบรหัสคลังและจำนวนสินค้าให้ถูกต้อง
                    </BodyText>
                </div>
            </div>
        </div>
    );
};

export default SalesForm;
