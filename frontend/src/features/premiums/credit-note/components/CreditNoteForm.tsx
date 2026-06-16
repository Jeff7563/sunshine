/**
 * แบบฟอร์มบันทึกรับของคืนจากลูกค้า/ออกใบลดหนี้
 * โครงและสไตล์อิง ReturnVendorForm
 */
import React from 'react';
import { TbFolder } from 'react-icons/tb';
import { FormRow, InputNew } from '@/features/premiums/components';
import DatePicker from '@/components/forms/DatePicker';

interface CreditNoteFormProps {
    form: any;
    setForm: (val: any) => void;
}

const CreditNoteForm: React.FC<CreditNoteFormProps> = ({ form, setForm }) => {
    const patch = (partial: any) => setForm({ ...form, ...partial });

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
            <FormRow label="สาขาที่รับคืน" required>
                <InputNew 
                    hasBtn 
                    readOnly 
                    value={form.branch} 
                    placeholder="เลือกสาขา..." 
                    onBtnClick={() => {}} 
                />
            </FormRow>
            <FormRow label="เลขที่ใบกำกับ">
                <InputNew 
                    hasBtn 
                    value={form.invoiceNo} 
                    placeholder="ระบุเลขที่ใบกำกับ..." 
                    onChange={e => patch({ invoiceNo: e.target.value })} 
                    onBtnClick={() => {}} 
                />
            </FormRow>
            <FormRow label="วันที่ Invoice">
                <DatePicker value={form.invoiceDate} onChange={val => patch({ invoiceDate: val })} />
            </FormRow>
            <FormRow label="รหัสพนักงาน" required>
                <InputNew 
                    hasBtn 
                    readOnly 
                    value={form.employeeCode} 
                    placeholder="เลือกพนักงาน..." 
                    onBtnClick={() => {}} 
                />
            </FormRow>
            <FormRow label="เลขที่ JOB">
                <InputNew 
                    hasBtn 
                    value={form.jobNo} 
                    placeholder="ระบุเลขที่ JOB..." 
                    onChange={e => patch({ jobNo: e.target.value })} 
                    onBtnClick={() => {}} 
                />
            </FormRow>
            <FormRow label="วันที่คืนสินค้า">
                <DatePicker value={form.returnDate} onChange={val => patch({ returnDate: val })} />
            </FormRow>
            <FormRow label="วันที่ใบกำกับ">
                <DatePicker value={form.invoiceDate} onChange={val => patch({ invoiceDate: val })} />
            </FormRow>
            <FormRow label="รหัสลูกค้า" required>
                <InputNew 
                    hasBtn 
                    readOnly 
                    value={form.customerCode} 
                    placeholder="ค้นหาลูกค้า..." 
                    onBtnClick={() => {}} 
                />
            </FormRow>
            <FormRow label="เลขที่ใบลดหนี้">
                <InputNew value={form.creditNoteNo} onChange={e => patch({ creditNoteNo: e.target.value })} />
            </FormRow>
            <FormRow label="วันครบกำหนด">
                <DatePicker value={form.dueDate} onChange={val => patch({ dueDate: val })} />
            </FormRow>
            <FormRow label="เลขที่ใบรับคืน">
                <InputNew value={form.returnNoteNo} onChange={e => patch({ returnNoteNo: e.target.value })} />
            </FormRow>
            <FormRow label="เลขที่ Invoice">
                <InputNew value={form.invoiceNo} onChange={e => patch({ invoiceNo: e.target.value })} />
            </FormRow>
            <FormRow label="อัตราภาษี (%)">
                <InputNew type="number" value={form.vatRate} onChange={e => patch({ vatRate: e.target.value })} />
            </FormRow>
            <FormRow label="วันที่ใบลดหนี้">
                <DatePicker value={form.creditNoteDate} onChange={val => patch({ creditNoteDate: val })} />
            </FormRow>
            <FormRow label="สาเหตุการคืน" className="md:col-span-2">
                <InputNew value={form.reason} onChange={e => patch({ reason: e.target.value })} placeholder="ระบุเหตุผลการคืนสินค้า..." />
            </FormRow>
        </div>
    );
};

export default CreditNoteForm;
