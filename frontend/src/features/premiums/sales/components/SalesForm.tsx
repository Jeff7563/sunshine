/**
 * คอมโพเนนต์ฟอร์มบันทึกการขาย (Sales Form)
 * ทำหน้าที่รับข้อมูลการขาย เช่น ข้อมูลลูกค้า และรายการสินค้าที่ต้องการขาย
 */
import React from 'react';
import { TbFolder, TbReceipt, TbChartBar } from 'react-icons/tb';
import FeatureCard from '@/components/data-display/FeatureCard';

import { BodyText, InputNew } from '@/features/premiums/components';
import { useNavigate } from 'react-router-dom';
import { FormCard, FormSection, FormField } from '@/components/forms/FormLayout';
export { FormRow, InputNew } from '@/features/premiums/components';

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
    addToCart,

}) => {
    const navigate = useNavigate();
    return (
        <FormCard
            title="บันทึกข้อมูลการขาย / บริการ"
            subtitle="Customer Information & Sales Header"
            icon={TbReceipt}
            className="relative"
        >
            <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                <TbReceipt size={160} />
            </div>

            <div className="mb-8">
                <BodyText className="text-xs font-semibold text-slate-400 mb-3">ช่องที่มี <span className="text-rose-500">*</span> จำเป็นต้องกรอกก่อนบันทึก</BodyText>
            </div>

            <div className="grid grid-cols-1 gap-8 relative z-10">
                <FormSection title="ข้อมูลหัวการขาย" cols={2}>
                    <FormField label="สาขาที่รับสินค้า" required>
                        <div className="flex">
                            <InputNew hasBtn value={headerForm.branch} readOnly />
                            <button
                                type="button"
                                onClick={onBranchSearch}
                                className="flex items-center justify-center px-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-r-xl transition-all shadow-sm active:scale-95"
                            >
                                <TbFolder size={18} />
                            </button>
                        </div>
                    </FormField>
                    <FormField label="เลขที่ P/O" required>
                        <div className="flex">
                            <InputNew hasBtn value={headerForm.poNo} placeholder="ระบุเลขที่ P/O..." readOnly />
                            <button
                                type="button"
                                onClick={onPOSearch}
                                className="flex items-center justify-center px-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-r-xl transition-all shadow-sm active:scale-95"
                            >
                                <TbFolder size={18} />
                            </button>
                        </div>
                    </FormField>
                    <FormField label="พนักงานรับ" required>
                        <div className="flex">
                            <InputNew hasBtn value={headerForm.salesPerson} readOnly />
                            <button
                                type="button"
                                onClick={onStaffSearch}
                                className="flex items-center justify-center px-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-r-xl transition-all shadow-sm active:scale-95"
                            >
                                <TbFolder size={18} />
                            </button>
                        </div>
                    </FormField>
                    <FormField label="เลขที่ใบส่งของ">
                        <InputNew placeholder="ระบุเลขที่ใบส่งของ..." />
                    </FormField>
                    <FormField label="เลขที่ใบกำกับ" required>
                        <InputNew value={headerForm.invoiceNo} onChange={e => setHeaderForm({ ...headerForm, invoiceNo: e.target.value })} />
                    </FormField>
                    <FormField label="เครดิต (วัน)">
                        <InputNew type="number" defaultValue={0} />
                    </FormField>
                    <FormField label="รหัสลูกค้า" required>
                        <div className="flex">
                            <InputNew hasBtn value={headerForm.customerId} placeholder="ค้นหาหรือระบุรหัสลูกค้า..." onChange={e => setHeaderForm({ ...headerForm, customerId: e.target.value })} />
                            <button
                                type="button"
                                onClick={onCustomerSearch}
                                className="flex items-center justify-center px-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-r-xl transition-all shadow-sm active:scale-95"
                            >
                                <TbFolder size={18} />
                            </button>
                        </div>
                    </FormField>
                    <FormField label="ชื่อลูกค้า">
                        <InputNew value={headerForm.customerName} readOnly placeholder="ระบุชื่อลูกค้า..." />
                    </FormField>
                    <FormField label="เลขที่">
                        <InputNew value={headerForm.transactionNo} placeholder="ระบุเลขที่..." onChange={e => setHeaderForm({ ...headerForm, transactionNo: e.target.value })} />
                    </FormField>
                    <FormField label="เงินโอน">
                        <InputNew type="number" value={headerForm.transferAmount} onChange={e => setHeaderForm({ ...headerForm, transferAmount: parseFloat(e.target.value) || 0 })} />
                    </FormField>
                    <FormField label="เงินสด">
                        <InputNew type="number" value={headerForm.cashAmount} onChange={e => setHeaderForm({ ...headerForm, cashAmount: parseFloat(e.target.value) || 0 })} />
                    </FormField>
                </FormSection>

                <FormSection title="รายละเอียดสินค้า" cols={2}>
                    <FormField label="รหัสสินค้า" required>
                        <div className="flex">
                            <InputNew hasBtn value={entryForm.code} placeholder="ระบุรหัสสินค้าหรือค้นหา..." onChange={e => handleCodeChange(e.target.value)} />
                            <button
                                type="button"
                                onClick={onProductSearch}
                                className="flex items-center justify-center px-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-r-xl transition-all shadow-sm active:scale-95"
                            >
                                <TbFolder size={18} />
                            </button>
                        </div>
                    </FormField>
                    <FormField label="ชื่อสินค้า">
                        <InputNew value={entryForm.name} readOnly placeholder="ชื่อสินค้าจะปรากฏที่นี่..." />
                    </FormField>
                    <FormField label="จำนวนที่ขาย" required>
                        <InputNew type="number" value={entryForm.qty} onChange={e => setEntryForm({ ...entryForm, qty: parseInt(e.target.value) || 0 })} />
                    </FormField>
                    <FormField label="ราคาขาย (บาท)" required>
                        <InputNew type="number" value={entryForm.price} onChange={e => setEntryForm({ ...entryForm, price: parseFloat(e.target.value) || 0 })} />
                    </FormField>
                    <FormField label="เอกสารอ้างอิง">
                        <InputNew placeholder="ระบุเอกสารอ้างอิง..." />
                    </FormField>
                    <FormField label="วันที่ส่งของ">
                        <InputNew type="date" />
                    </FormField>
                    <FormField label="วันที่ใบกำกับ">
                        <InputNew type="date" />
                    </FormField>
                    <FormField label="วันที่รับใบกำกับ">
                        <InputNew type="date" />
                    </FormField>
                    <FormField label="วัน DUE">
                        <InputNew type="date" />
                    </FormField>
                    <FormField label="อัตราภาษี (%)">
                        <InputNew
                            type="number"
                            min={0}
                            max={100}
                            step={0.01}
                            value={headerForm.vatRate}
                            onChange={e => setHeaderForm({ ...headerForm, vatRate: parseFloat(e.target.value) || 0 })}
                        />
                    </FormField>
                </FormSection>
            </div>

            <div className="mt-14 pt-10 border-t border-slate-50 flex justify-end relative z-10">
                <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                    <FeatureCard
                        icon={TbChartBar}
                        title="รายงานการขาย"
                        description="ตรวจสอบรายงานการขายและประวัติ"
                        variant="default"
                        onClick={() => navigate('/premiums/sales/report')}
                        className="w-full sm:w-64"
                    />
                    <FeatureCard
                        icon={TbReceipt}
                        title="บันทึกการขาย"
                        description="ยืนยันและบันทึกข้อมูลการขาย"
                        variant="accent"
                        onClick={() => {
                            // TODO: Add save handler
                            console.log('Save Sale');
                        }}
                        className="w-full sm:w-64"
                    />
                </div>
            </div>
        </FormCard>
    );
};

export default SalesForm;
