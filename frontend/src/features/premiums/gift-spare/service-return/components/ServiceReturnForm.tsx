import React from 'react';
import { TbFolder, TbArrowBackUp } from 'react-icons/tb';
import { SectionTitle, BodyText, FormRow, InputNew } from '@/features/premiums/components';
import DatePicker from '@/components/forms/DatePicker';
import { ServiceReturnFormType } from '../constants';

interface ServiceReturnFormProps {
    form: ServiceReturnFormType;
    setForm: (val: ServiceReturnFormType) => void;
    onLookupBranch: () => void;
    onLookupStaff: () => void;
    onLookupRefReq: () => void;
    onLookupReturnNo: () => void;
    onLookupJob: () => void;
}

const ServiceReturnForm: React.FC<ServiceReturnFormProps> = ({
    form,
    setForm,
    onLookupBranch,
    onLookupStaff,
    onLookupRefReq,
    onLookupReturnNo,
    onLookupJob
}) => {
    const patch = (partial: Partial<ServiceReturnFormType>) => setForm({ ...form, ...partial });

    return (
        <div className="p-0 relative">
            <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                    <TbArrowBackUp size={32} />
                </div>
                <div>
                    <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">
                        บันทึกข้อมูลเอกสารรับคืนสินค้า (Service Return)
                    </SectionTitle>
                    <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">
                        Return from Service Center Header Information
                    </BodyText>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                <FormRow label="สาขาที่คืน" btnIcon={TbFolder} onBtnClick={onLookupBranch} required>
                    <InputNew hasBtn value={form.branch} readOnly placeholder="เลือกสาขาที่คืน..." />
                </FormRow>

                <FormRow label="พนักงานเบิก" btnIcon={TbFolder} onBtnClick={onLookupStaff} required>
                    <InputNew hasBtn value={form.employee} readOnly placeholder="เลือกพนักงาน..." />
                </FormRow>

                <FormRow label="รหัสลูกค้า" required>
                    <InputNew value={form.customerCode} placeholder="ระบุรหัสลูกค้า..." onChange={e => patch({ customerCode: e.target.value })} />
                </FormRow>

                <FormRow label="ชื่อลูกค้า">
                    <InputNew value={form.customerName} readOnly placeholder="ชื่อลูกค้าจะปรากฏที่นี่..." />
                </FormRow>

                <FormRow label="% ส่วนลด">
                    <InputNew type="number" value={form.discountPercent} onChange={e => patch({ discountPercent: Number(e.target.value) })} />
                </FormRow>

                <FormRow label="อัตราภาษี (%)">
                    <InputNew type="number" value={form.vatRate} onChange={e => patch({ vatRate: Number(e.target.value) })} />
                </FormRow>

                <FormRow label="ระดับการขาย">
                    <InputNew value={form.salesLevel} onChange={e => patch({ salesLevel: e.target.value })} placeholder="เช่น เกรด A, B..." />
                </FormRow>

                <FormRow label="วันที่คืน" required>
                    <DatePicker value={form.date} onChange={val => patch({ date: val })} />
                </FormRow>

                <FormRow label="อ้างถึงใบเบิก" btnIcon={TbFolder} onBtnClick={onLookupRefReq}>
                    <InputNew hasBtn value={form.refRequisitionNo} placeholder="ระบุเลขที่ใบเบิก..." onChange={e => patch({ refRequisitionNo: e.target.value })} />
                </FormRow>

                <FormRow label="เลขที่ใบคืน" btnIcon={TbFolder} onBtnClick={onLookupReturnNo}>
                    <InputNew hasBtn value={form.returnNo} placeholder="ระบุเลขที่ใบคืน..." onChange={e => patch({ returnNo: e.target.value })} />
                </FormRow>

                <FormRow label="เลขที่ Job" btnIcon={TbFolder} onBtnClick={onLookupJob}>
                    <InputNew hasBtn value={form.jobNo} placeholder="เลือก Job..." onChange={e => patch({ jobNo: e.target.value })} />
                </FormRow>

                <FormRow label="เลขทะเบียน">
                    <InputNew value={form.licensePlate} onChange={e => patch({ licensePlate: e.target.value })} placeholder="กข 1234..." />
                </FormRow>

                <div className="md:col-span-2">
                    <FormRow label="สาเหตุที่คืน">
                        <InputNew value={form.returnReason} onChange={e => patch({ returnReason: e.target.value })} placeholder="ระบุสาเหตุที่คืนสินค้า..." />
                    </FormRow>
                </div>

                <div className="md:col-span-2">
                    <FormRow label="หมายเหตุ">
                        <InputNew value={form.remark} onChange={e => patch({ remark: e.target.value })} placeholder="ระบุหมายเหตุเพิ่มเติม..." />
                    </FormRow>
                </div>
            </div>
        </div>
    );
};

export default ServiceReturnForm;
