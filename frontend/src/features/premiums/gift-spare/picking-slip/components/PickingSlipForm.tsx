
import React from 'react';
import { TbFolder, TbClipboardList, TbInfoCircle } from 'react-icons/tb';
import { SectionTitle, BodyText, FormRow, InputNew } from '@/features/premiums/components';
import DatePicker from '@/components/forms/DatePicker';
import InputField from '@/components/forms/InputField';
import { PickingSlipFormType } from '../constants';

interface PickingSlipFormProps {
    form: PickingSlipFormType;
    setForm: (val: PickingSlipFormType) => void;
    onLookupBranch: () => void;
    onLookupStaff: () => void;
    onLookupCustomer: () => void;
    onLookupRefReq: () => void;
    onLookupReq: () => void;
    onLookupJob: () => void;
}

const PickingSlipForm: React.FC<PickingSlipFormProps> = ({
    form,
    setForm,
    onLookupBranch,
    onLookupStaff,
    onLookupCustomer,
    onLookupRefReq,
    onLookupReq,
    onLookupJob
}) => {
    const patch = (partial: Partial<PickingSlipFormType>) => setForm({ ...form, ...partial });

    return (
        <div className="p-0 relative">
            <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                    <TbClipboardList size={32} />
                </div>
                <div>
                    <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">
                        บันทึกข้อมูลเอกสารใบเบิกสินค้า (Picking Slip)
                    </SectionTitle>
                    <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">
                        Internal Center Distribution & Picking Slip Header
                    </BodyText>
                    <BodyText className="text-xs font-semibold text-slate-400 mt-2">
                        ช่องที่มี <span className="text-rose-500">*</span> จำเป็นต้องกรอกก่อนบันทึก
                    </BodyText>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                <FormRow label="สาขาที่เบิก" btnIcon={TbFolder} onBtnClick={onLookupBranch} required>
                    <InputNew hasBtn value={form.branch} readOnly placeholder="เลือกสาขาที่เบิก..." />
                </FormRow>

                <FormRow label="พนักงานเบิก" btnIcon={TbFolder} onBtnClick={onLookupStaff} required>
                    <InputNew hasBtn value={form.employee} readOnly placeholder="เลือกพนักงาน..." />
                </FormRow>

                <FormRow label="รหัสลูกค้า" btnIcon={TbFolder} onBtnClick={onLookupCustomer} required>
                    <InputNew hasBtn value={form.customerCode} placeholder="ระบุรหัสลูกค้า..." onChange={e => patch({ customerCode: e.target.value })} />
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

                <FormRow label="รหัสแคมเปญ">
                    <InputNew value={form.campaignCode} onChange={e => patch({ campaignCode: e.target.value })} />
                </FormRow>

                <FormRow label="วันที่เบิก" required>
                    <DatePicker value={form.date} onChange={val => patch({ date: val })} />
                </FormRow>

                <FormRow label="อ้างใบขอเบิก" btnIcon={TbFolder} onBtnClick={onLookupRefReq}>
                    <InputNew hasBtn value={form.refRequisitionNo} placeholder="ระบุเลขที่อ้างอิง..." onChange={e => patch({ refRequisitionNo: e.target.value })} />
                </FormRow>

                <FormRow label="เลขที่ใบเบิก" btnIcon={TbFolder} onBtnClick={onLookupReq}>
                    <InputNew hasBtn value={form.requisitionNo} placeholder="เลขที่ใบเบิก..." onChange={e => patch({ requisitionNo: e.target.value })} />
                </FormRow>

                <FormRow label="เบิกเข้า Job" btnIcon={TbFolder} onBtnClick={onLookupJob}>
                    <InputNew hasBtn value={form.jobNo} placeholder="เลือก Job..." onChange={e => patch({ jobNo: e.target.value })} />
                </FormRow>

                <FormRow label="เลขทะเบียน">
                    <InputNew value={form.licensePlate} onChange={e => patch({ licensePlate: e.target.value })} placeholder="กข 1234..." />
                </FormRow>

                <div className="md:col-span-2">
                    <FormRow label="หมายเหตุ">
                        <InputNew value={form.remark} onChange={e => patch({ remark: e.target.value })} placeholder="ระบุหมายเหตุเพิ่มเติม..." />
                    </FormRow>
                </div>

                <div className="flex items-center gap-2 mt-4 ml-1 md:col-span-2">
                    <input 
                        type="checkbox" 
                        id="discountItemBaht"
                        checked={form.discountItemBaht}
                        onChange={e => patch({ discountItemBaht: e.target.checked })}
                        className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500" 
                    />
                    <label htmlFor="discountItemBaht" className="text-sm font-bold text-slate-600 cursor-pointer">ส่วนลด Items เป็นบาท</label>
                </div>
            </div>

            <div className="mt-10 pt-8 border-t border-slate-100 space-y-4 relative z-10">
                <div className="flex items-center gap-2">
                    <TbInfoCircle className="text-orange-500" size={18} />
                    <BodyText className="text-sm font-bold text-slate-700">ข้อมูลเพิ่มเติมระบบ</BodyText>
                </div>
                <BodyText className="text-xs text-slate-400 leading-relaxed italic">
                    รายการนี้เป็นการเบิกจ่ายสินค้าพรีเมียมหรืออะไหล่เพื่อเข้าสู่กระบวนการซ่อมแซมหรือบริการในศูนย์ที่กำหนด 
                    ยอดเงินจะถูกบันทึกตามเงื่อนไขประเภทการชำระที่ระบุในแถบด้านข้าง
                </BodyText>
            </div>
        </div>
    );
};

export default PickingSlipForm;
