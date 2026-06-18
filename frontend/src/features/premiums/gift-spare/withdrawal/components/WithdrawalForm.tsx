/**
 * แบบฟอร์มบันทึกใบเบิก — โครงและสไตล์อิง SalesForm / ProductSalesPage
 */
import React from 'react';
import { TbClipboardList, TbInfoCircle, TbFolder } from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/features/premiums/components';
import { FormRow, InputNew } from '@/features/premiums/sales/components/sales/SalesForm';
import DatePicker from '@/components/forms/DatePicker';
import type { VatConfigRecord } from '@/regionAPI/vat';

interface WithdrawalFormProps {
    form: any;
    setForm: (val: any) => void;
    vatConfigs?: VatConfigRecord[];
    handleContractLookup: () => void;
    onLookupSaleType: () => void;
    onLookupBranch: () => void;
    onLookupSalePerson: () => void;
    onLookupCustomer: () => void;
    onLookupVehicle: () => void;
    onLookupCampaign: () => void;
    onLookupLocation: () => void;
}

const WithdrawalForm: React.FC<WithdrawalFormProps> = ({
    form,
    setForm,
    vatConfigs,
    handleContractLookup,
    onLookupSaleType,
    onLookupBranch,
    onLookupSalePerson,
    onLookupCustomer,
    onLookupVehicle,
    onLookupCampaign,
    onLookupLocation,
}) => {
    return (
        <div className="p-0 relative">
            <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                    <TbClipboardList size={32} />
                </div>
                <div>
                    <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">
                        บันทึกข้อมูลเอกสารใบเบิก
                    </SectionTitle>
                    <BodyText className="text-xs font-medium text-slate-400 uppercase tracking-wider mt-1 italic">
                        Picking Slip & Withdrawal Header
                    </BodyText>
                    <BodyText className="text-xs font-medium text-slate-400 mt-2">
                        ช่องที่มี <span className="text-rose-500">*</span> จำเป็นต้องกรอกก่อนบันทึก
                    </BodyText>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 relative z-10">
                <FormRow label="ประเภทการขาย">
                    <div className="flex gap-2 w-full p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                        <button
                            type="button"
                            onClick={() => setForm({ ...form, saleType: 'retail' })}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${form.saleType === 'retail' ? 'bg-primary-600 text-white shadow-md shadow-primary-100' : 'text-slate-400 hover:bg-slate-100'}`}
                        >
                            ขายปลีก
                        </button>
                        <button
                            type="button"
                            onClick={() => setForm({ ...form, saleType: 'wholesale' })}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${form.saleType === 'wholesale' ? 'bg-primary-600 text-white shadow-md shadow-primary-100' : 'text-slate-400 hover:bg-slate-100'}`}
                        >
                            ขายส่ง
                        </button>
                    </div>
                </FormRow>

                <FormRow label="รหัสประเภทขาย">
                    <InputNew hasBtn value={form.saleTypeCode} onChange={e => setForm({ ...form, saleTypeCode: e.target.value })} onBtnClick={onLookupSaleType} />
                </FormRow>

                <FormRow label="สาขาที่เบิก" required>
                    <InputNew hasBtn value={form.branch} onChange={e => setForm({ ...form, branch: e.target.value })} onBtnClick={onLookupBranch} />
                </FormRow>

                <FormRow label="พนักงานขาย" required>
                    <div className="flex flex-col gap-1 w-full">
                        <InputNew hasBtn value={form.salePerson} onChange={e => setForm({ ...form, salePerson: e.target.value, salePersonName: '' })} onBtnClick={onLookupSalePerson} placeholder="รหัสพนักงาน..." />
                        {form.salePersonName && (
                            <span className="text-xs text-primary-600 font-medium pl-1 flex items-center gap-1">
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary-400"></span>
                                {form.salePersonName}
                            </span>
                        )}
                    </div>
                </FormRow>

                <FormRow label="รหัสลูกค้า" required>
                    <InputNew hasBtn value={form.customerCode} onChange={e => setForm({ ...form, customerCode: e.target.value })} onBtnClick={onLookupCustomer} />
                </FormRow>

                <FormRow label="ชื่อลูกค้า">
                    <InputNew value={form.customerName} readOnly placeholder="ชื่อลูกค้าจะปรากฏที่นี่..." />
                </FormRow>

                <FormRow label="เลขถังรถ">
                    <InputNew hasBtn value={form.tankNo} placeholder="ระบุเลขถังรถ..." onChange={e => setForm({ ...form, tankNo: e.target.value })} onBtnClick={onLookupVehicle} />
                </FormRow>

                <FormRow label="วันที่เบิก" required>
                    <DatePicker value={form.date} onChange={val => setForm({ ...form, date: val })} />
                </FormRow>

                <FormRow label="รหัสแคมเปญ">
                    <InputNew hasBtn value={form.campaignCode} onChange={e => setForm({ ...form, campaignCode: e.target.value })} onBtnClick={onLookupCampaign} />
                </FormRow>

                <FormRow label="เลขที่สัญญา">
                    <InputNew
                        hasBtn
                        value={form.contractNo}
                        placeholder="CN-XXXX-XXXX"
                        onChange={e => setForm({ ...form, contractNo: e.target.value })}
                        onBtnClick={handleContractLookup}
                    />
                </FormRow>

                <FormRow label="สถานที่ส่งสินค้า">
                    <InputNew
                        hasBtn
                        value={form.shippingLocation}
                        placeholder="ระบุสถานที่ส่ง..."
                        onChange={e => setForm({ ...form, shippingLocation: e.target.value })}
                        onBtnClick={onLookupLocation}
                    />
                </FormRow>

                <FormRow label="อัตราภาษี (%)">
                    <div className="flex flex-col gap-3 w-full">
                        <InputNew
                            type="number"
                            value={form.vatRate}
                            onChange={e => setForm({ ...form, vatRate: Number(e.target.value) })}
                            placeholder="0.00"
                            className="text-right"
                        />
                        <div className="flex flex-wrap gap-2">
                            {Array.from(new Set([
                                ...(vatConfigs && vatConfigs.length > 0 
                                    ? vatConfigs.filter(v => v.is_active).map(v => v.rate) 
                                    : [7]),
                                0, 3, 5, 10
                            ])).sort((a, b) => a - b).map(v => (
                                <button
                                    key={v}
                                    type="button"
                                    onClick={() => setForm({ ...form, vatRate: v })}
                                    className={`flex-1 min-w-[50px] py-2 rounded-xl text-[11px] font-bold transition-all ${form.vatRate === v ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                >
                                    {v}%
                                </button>
                            ))}
                        </div>
                    </div>
                </FormRow>
            </div>

            <div className="mt-10 pt-8 border-t border-slate-100 space-y-4 relative z-10">
                <div className="flex items-center gap-2">
                    <TbInfoCircle className="text-primary-500" size={18} />
                    <BodyText className="text-sm font-medium text-slate-700">เกณฑ์การให้ส่วนลด</BodyText>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {[
                        { id: 'A', label: 'ยึดตามรหัสลูกค้า' },
                        { id: 'C', label: 'ยึดตามกลุ่มลูกค้า' },
                        { id: 'B', label: 'ยึดตามประเภทขาย' },
                        { id: 'D', label: 'B+C+กลุ่มสินค้า' },
                    ].map(rule => (
                        <button
                            key={rule.id}
                            type="button"
                            onClick={() => setForm({ ...form, discountRule: rule.id })}
                            className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${form.discountRule === rule.id ? 'bg-primary-600 text-white border-primary-600 shadow-md shadow-primary-100' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-primary-300'}`}
                        >
                            {rule.id}). {rule.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default WithdrawalForm;
