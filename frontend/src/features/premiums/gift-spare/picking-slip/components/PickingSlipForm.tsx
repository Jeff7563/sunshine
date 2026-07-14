import React from 'react';
import { TbInfoCircle } from 'react-icons/tb';
import { BodyText } from '@/features/premiums/components';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import DocDatePicker from '@/components/forms/DocDatePicker';
import { PickingSlipFormType } from '@/regionAPI/pr/pr_gift_spare_picking_slip/constants';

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
        <div className="relative z-10 pt-4">
            <FormSection title="รายละเอียดใบเบิกสินค้า" cols={3}>
                <FormField label="สาขาที่เบิก" required>
                    <LookupField
                        value={form.branch}
                        placeholder="เลือกสาขาที่เบิก..."
                        onClick={onLookupBranch}
                    />
                </FormField>

                <FormField label="พนักงานเบิก" required>
                    <LookupField
                        value={form.employee}
                        placeholder="เลือกพนักงาน..."
                        onClick={onLookupStaff}
                    />
                </FormField>

                <FormField label="รหัสลูกค้า" required>
                    <LookupField
                        readOnly={false}
                        value={form.customerCode}
                        placeholder="ระบุรหัสลูกค้า..."
                        onChange={e => patch({ customerCode: e.target.value })}
                        onClick={onLookupCustomer}
                    />
                </FormField>

                <FormField label="ชื่อลูกค้า">
                    <InputField
                        readOnly
                        value={form.customerName}
                        placeholder="ชื่อลูกค้าจะปรากฏที่นี่..."
                    />
                </FormField>

                <FormField label="% ส่วนลด">
                    <InputField
                        type="number"
                        value={form.discountPercent}
                        onChange={e => patch({ discountPercent: Number(e.target.value) })}
                    />
                </FormField>

                <FormField label="อัตราภาษี (%)">
                    <InputField
                        type="number"
                        value={form.vatRate}
                        onChange={e => patch({ vatRate: Number(e.target.value) })}
                    />
                </FormField>

                <FormField label="รหัสแคมเปญ">
                    <InputField
                        value={form.campaignCode}
                        onChange={e => patch({ campaignCode: e.target.value })}
                    />
                </FormField>

                <FormField label="วันที่เบิก" required>
                    <DocDatePicker value={form.date ?? ''} onChange={val => patch({ date: val ?? '' })} />
                </FormField>

                <FormField label="อ้างใบขอเบิก">
                    <LookupField
                        readOnly={false}
                        value={form.refRequisitionNo}
                        placeholder="ระบุเลขที่อ้างอิง..."
                        onChange={e => patch({ refRequisitionNo: e.target.value })}
                        onClick={onLookupRefReq}
                    />
                </FormField>

                <FormField label="เลขที่ใบเบิก">
                    <LookupField
                        readOnly={false}
                        value={form.requisitionNo}
                        placeholder="เลขที่ใบเบิก..."
                        onChange={e => patch({ requisitionNo: e.target.value })}
                        onClick={onLookupReq}
                    />
                </FormField>

                <FormField label="เบิกเข้า Job">
                    <LookupField
                        readOnly={false}
                        value={form.jobNo}
                        placeholder="เลือก Job..."
                        onChange={e => patch({ jobNo: e.target.value })}
                        onClick={onLookupJob}
                    />
                </FormField>

                <FormField label="เลขทะเบียน">
                    <InputField
                        value={form.licensePlate}
                        onChange={e => patch({ licensePlate: e.target.value })}
                        placeholder="กข 1234..."
                    />
                </FormField>

                <div className="md:col-span-3">
                    <FormField label="หมายเหตุ">
                        <textarea
                            value={form.remark || ''}
                            onChange={e => patch({ remark: e.target.value })}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none resize-none"
                            rows={3}
                            placeholder="ระบุหมายเหตุเพิ่มเติม..."
                        />
                    </FormField>
                </div>

                <div className="flex items-center gap-2 mt-4 ml-1 md:col-span-3">
                    <input 
                        type="checkbox" 
                        id="discountItemBaht"
                        checked={form.discountItemBaht}
                        onChange={e => patch({ discountItemBaht: e.target.checked })}
                        className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500" 
                    />
                    <label htmlFor="discountItemBaht" className="text-sm font-bold text-slate-600 cursor-pointer">ส่วนลด Items เป็นบาท</label>
                </div>
            </FormSection>

            <div className="mt-10 pt-8 border-t border-slate-100 space-y-4 relative z-10">
                <div className="flex items-center gap-2">
                    <TbInfoCircle className="text-primary-500" size={18} />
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
