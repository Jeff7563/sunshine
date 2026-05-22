/**
 * คอมโพเนนต์ฟอร์มบันทึกการขาย (Sales Form)
 * ทำหน้าที่รับข้อมูลการขาย เช่น ข้อมูลลูกค้า และรายการสินค้าที่ต้องการขาย
 */
import React from 'react';
import { TbFolder, TbReceipt, TbUser, TbPlus } from 'react-icons/tb';

import { SectionTitle, BodyText } from '@/features/premiums/components';


export const FormRow = ({ label, children, btnIcon: BtnIcon, onBtnClick, required = false }: any) => (
    <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 group">
        <label className="text-sm font-bold text-slate-600 md:w-36 lg:w-44 shrink-0">
            {label}
            {required && <span className="text-rose-500 ml-1">*</span>}
        </label>
        <div className="flex-1 flex">
            {children}
            {BtnIcon && (
                <button
                    onClick={onBtnClick}
                    className="flex items-center justify-center px-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-r-xl transition-all shadow-sm active:scale-95 shrink-0"
                >
                    <BtnIcon size={18} />
                </button>
            )}
        </div>
    </div>
);

export const InputNew = ({ hasBtn, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { hasBtn?: boolean }) => (
    <input
        {...props}
        className={`w-full px-4 py-2.5 text-sm font-black text-slate-700 outline-none transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden ${hasBtn
            ? (props.readOnly ? 'rounded-l-xl border border-r-0 bg-slate-50 text-slate-500 border-slate-100 border-dashed' : 'rounded-l-xl border border-r-0 border-slate-200 bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm')
            : (props.readOnly ? 'rounded-xl bg-slate-50 text-slate-500 border border-slate-100 border-dashed' : 'rounded-xl border border-slate-200 bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm')
            }`}
    />
);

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
    addToCart: () => void;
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
    onStaffSearch,
    addToCart
}) => {
    return (
        <div className="p-0 relative">
            <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                <TbReceipt size={160} />
            </div>

            <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                    <TbUser size={32} />
                </div>
                <div>
                    <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">บันทึกข้อมูลการขาย / บริการ</SectionTitle>
                    <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Customer Information & Sales Header</BodyText>
                    <BodyText className="text-xs font-semibold text-slate-400 mt-2">ช่องที่มี <span className="text-rose-500">*</span> จำเป็นต้องกรอกก่อนบันทึก</BodyText>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                <FormRow label="สาขาที่รับสินค้า" btnIcon={TbFolder} onBtnClick={onBranchSearch} required>
                    <InputNew hasBtn value={headerForm.branch} readOnly />
                </FormRow>
                <FormRow label="เลขที่ P/O" btnIcon={TbFolder} onBtnClick={onPOSearch} required>
                    <InputNew hasBtn value={headerForm.poNo} placeholder="ระบุเลขที่ P/O..." readOnly />
                </FormRow>
                <FormRow label="พนักงานรับ" btnIcon={TbFolder} onBtnClick={onStaffSearch} required>
                    <InputNew hasBtn value={headerForm.salesPerson} readOnly />
                </FormRow>
                <FormRow label="เลขที่ใบส่งของ" required>
                    <InputNew placeholder="" />
                </FormRow>
                <FormRow label="เลขที่ใบกำกับ" required>
                    <InputNew value={headerForm.invoiceNo} onChange={e => setHeaderForm({ ...headerForm, invoiceNo: e.target.value })} />
                </FormRow>
                <FormRow label="เครดิต (วัน)">
                    <InputNew type="number" defaultValue={0} />
                </FormRow>
                <FormRow label="รหัสสินค้า" btnIcon={TbFolder} onBtnClick={onProductSearch} required>
                    <InputNew hasBtn value={entryForm.code} placeholder="ระบุรหัสสินค้าหรือค้นหา..." onChange={e => handleCodeChange(e.target.value)} />
                </FormRow>
                <FormRow label="ชื่อสินค้า">
                    <InputNew value={entryForm.name} readOnly placeholder="ชื่อสินค้าจะปรากฏที่นี่..." />
                </FormRow>
                <FormRow label="จำนวนที่ขาย" required>
                    <InputNew type="number" value={entryForm.qty} onChange={e => setEntryForm({ ...entryForm, qty: parseInt(e.target.value) || 0 })} />
                </FormRow>
                <FormRow label="ราคาขาย (บาท)" required>
                    <InputNew type="number" value={entryForm.price} onChange={e => setEntryForm({ ...entryForm, price: parseFloat(e.target.value) || 0 })} />
                </FormRow>
                <FormRow label="รหัสลูกค้า" btnIcon={TbFolder} onBtnClick={onCustomerSearch} required>
                    <InputNew hasBtn value={headerForm.customerId} placeholder="ค้นหาหรือระบุรหัสลูกค้า..." onChange={e => setHeaderForm({ ...headerForm, customerId: e.target.value })} />
                </FormRow>
                <FormRow label="ชื่อลูกค้า">
                    <InputNew value={headerForm.customerName} readOnly placeholder="ระบุชื่อลูกค้า..." />
                </FormRow>
                <FormRow label="เอกสารอ้างอิง">
                    <InputNew placeholder="" />
                </FormRow>
                <FormRow label="วันที่ส่งของ">
                    <InputNew type="date" />
                </FormRow>
                <FormRow label="วันที่ใบกำกับ">
                    <InputNew type="date" />
                </FormRow>
                <FormRow label="วันที่รับใบกำกับ">
                    <InputNew type="date" />
                </FormRow>
                <FormRow label="วัน DUE">
                    <InputNew type="date" />
                </FormRow>
                <FormRow label="อัตราภาษี (%)">
                    <div className="flex gap-2 w-full">
                        {[0, 3, 5, 7].map(v => (
                            <button
                                key={v}
                                type="button"
                                onClick={() => setHeaderForm({ ...headerForm, vatRate: v })}
                                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${headerForm.vatRate === v ? 'bg-orange-600 text-white shadow-lg shadow-orange-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                            >
                                {v}%
                            </button>
                        ))}
                    </div>
                </FormRow>
            </div>

            <div className="mt-14 pt-10 border-t border-slate-50 flex justify-end relative z-10">
                <button
                    type="button"
                    onClick={addToCart}
                    className="px-12 py-4 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center gap-3 active:scale-95"
                >
                    <TbPlus size={22} /> เพิ่มรายการลงในตะกร้า
                </button>
            </div>
        </div>
    );
};

export default SalesForm;
