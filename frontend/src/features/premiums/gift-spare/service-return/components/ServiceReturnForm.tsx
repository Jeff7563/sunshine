/**
 * แบบฟอร์มบันทึกใบรับคืนสินค้าจากศูนย์บริการ
 * โครงและสไตล์อิง CreditNoteForm
 */
import React, { useState } from 'react';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import DocDatePicker from '@/components/forms/DocDatePicker';
import LookupModal from '@/components/forms/LookupModal';
import type { VatConfigRecord } from '@/regionAPI/vat';
import { useOgBranch } from '@/regionAPI/og/og_branch/queries';
import { ServiceReturnFormType } from '@/regionAPI/pr/pr_gift_spare_service_return/constants';

interface ServiceReturnFormProps {
    form: ServiceReturnFormType;
    setForm: (val: ServiceReturnFormType) => void;
    vatConfigs?: VatConfigRecord[];
}

const ServiceReturnForm: React.FC<ServiceReturnFormProps> = ({ form, setForm, vatConfigs }) => {
    const patch = (partial: Partial<ServiceReturnFormType>) => setForm({ ...form, ...partial });

    const { data: branches, loading: branchLoading } = useOgBranch();
    const [branchModalOpen, setBranchModalOpen] = useState(false);

    return (
        <>
            <div className="relative z-10 pt-4">
                <FormSection title="รายละเอียดใบรับคืนสินค้า" cols={3}>
                    <FormField label="สาขาที่คืน" required>
                        <LookupField
                            value={form.branchName || form.branch || ''}
                            placeholder={branchLoading ? 'กำลังโหลด...' : 'เลือกสาขา...'}
                            onClick={() => setBranchModalOpen(true)}
                        />
                    </FormField>
                    <FormField label="รหัสพนักงาน" required>
                        <InputField
                            value={form.employeeCode}
                            placeholder="รหัสพนักงาน..."
                            onChange={e => patch({ employeeCode: e.target.value })}
                        />
                    </FormField>
                    <FormField label="ชื่อพนักงาน">
                        <InputField
                            value={form.employeeName}
                            placeholder="ชื่อพนักงาน..."
                            onChange={e => patch({ employeeName: e.target.value })}
                        />
                    </FormField>
                    <FormField label="รหัสลูกค้า" required>
                        <InputField
                            value={form.customerCode}
                            placeholder="รหัสลูกค้า..."
                            onChange={e => patch({ customerCode: e.target.value })}
                        />
                    </FormField>
                    <FormField label="ชื่อลูกค้า">
                        <InputField
                            value={form.customerName}
                            placeholder="ชื่อลูกค้า..."
                            onChange={e => patch({ customerName: e.target.value })}
                        />
                    </FormField>
                    <FormField label="วันที่คืน" required>
                        <DocDatePicker value={form.date ?? ''} onChange={val => patch({ date: val ?? '' })} />
                    </FormField>
                    <FormField label="อ้างถึงใบเบิก">
                        <LookupField
                            readOnly={false}
                            value={form.refRequisitionNo}
                            placeholder="ระบุเลขที่ใบเบิก..."
                            onChange={e => patch({ refRequisitionNo: e.target.value })}
                            onClick={() => {}}
                        />
                    </FormField>
                    <FormField label="เลขที่ใบคืน">
                        <LookupField
                            readOnly={false}
                            value={form.returnNo}
                            placeholder="ระบุเลขที่ใบคืน..."
                            onChange={e => patch({ returnNo: e.target.value })}
                            onClick={() => {}}
                        />
                    </FormField>
                    <FormField label="เลขที่ Job">
                        <LookupField
                            readOnly={false}
                            value={form.jobNo}
                            placeholder="ระบุเลขที่ Job..."
                            onChange={e => patch({ jobNo: e.target.value })}
                            onClick={() => {}}
                        />
                    </FormField>
                    <FormField label="เลขทะเบียน">
                        <InputField
                            value={form.licensePlate}
                            placeholder="กข 1234..."
                            onChange={e => patch({ licensePlate: e.target.value })}
                        />
                    </FormField>
                    <FormField label="% ส่วนลด">
                        <InputField
                            type="number"
                            value={form.discountPercent}
                            onChange={e => patch({ discountPercent: Number(e.target.value) })}
                            className="text-right"
                        />
                    </FormField>
                    <FormField label="อัตราภาษี (%)">
                        <div className="flex flex-col gap-3 w-full">
                            <InputField
                                type="number"
                                value={form.vatRate}
                                onChange={e => patch({ vatRate: Number(e.target.value) })}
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
                                        onClick={() => patch({ vatRate: v })}
                                        className={`flex-1 min-w-[50px] py-2 rounded-xl text-[11px] font-bold transition-all ${form.vatRate === v ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                    >
                                        {v}%
                                    </button>
                                ))}
                            </div>
                        </div>
                    </FormField>
                    <FormField label="แหล่งรับคืน">
                        <div className="flex gap-2 w-full">
                            <button
                                type="button"
                                onClick={() => patch({ centerType: 'service' })}
                                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${form.centerType === 'service' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                            >
                                ศูนย์บริการ
                            </button>
                            <button
                                type="button"
                                onClick={() => patch({ centerType: 'paint' })}
                                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${form.centerType === 'paint' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                            >
                                ศูนย์สี
                            </button>
                        </div>
                    </FormField>
                    <FormField label="การจ่ายเงินคืน">
                        <div className="flex gap-2 w-full">
                            <button
                                type="button"
                                onClick={() => patch({ paymentType: 'cash' })}
                                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'cash' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                            >
                                จ่ายคืนเงินสด
                            </button>
                            <button
                                type="button"
                                onClick={() => patch({ paymentType: 'debt' })}
                                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'debt' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                            >
                                ลดยอดลูกหนี้
                            </button>
                        </div>
                    </FormField>
                    <FormField label="ป้อนจำนวนเงินแบบ">
                        <div className="flex gap-2 w-full">
                            <button
                                type="button"
                                onClick={() => patch({ vatType: 'inc' })}
                                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${form.vatType === 'inc' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                            >
                                รวม VAT
                            </button>
                            <button
                                type="button"
                                onClick={() => patch({ vatType: 'ex' })}
                                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${form.vatType === 'ex' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                            >
                                แยก VAT
                            </button>
                        </div>
                    </FormField>
                    <div className="hidden lg:block" />
                    <div className="md:col-span-3">
                        <FormField label="สาเหตุที่คืน">
                            <InputField
                                value={form.returnReason}
                                onChange={e => patch({ returnReason: e.target.value })}
                                placeholder="ระบุสาเหตุที่คืนสินค้า..."
                            />
                        </FormField>
                    </div>
                    <div className="md:col-span-3">
                        <FormField label="หมายเหตุ">
                            <textarea
                                value={form.remark || ''}
                                onChange={e => patch({ remark: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none resize-none"
                                rows={3}
                                placeholder="ระบุหมายเหตุเพิ่มเติม (ถ้ามี)..."
                            />
                        </FormField>
                    </div>
                </FormSection>
            </div>

            <LookupModal
                open={branchModalOpen}
                title="เลือกสาขา"
                columns={[
                    { key: 'og_branch_code', label: 'รหัสสาขา' },
                    { key: 'og_branch_name', label: 'ชื่อสาขา' },
                ]}
                data={(branches || []).filter(b => b.og_branch_status !== false)}
                onSelect={(row) => {
                    patch({
                        branch: row.og_branch_code,
                        branchName: row.og_branch_name,
                        branchId: row.og_branch_id,
                    });
                    setBranchModalOpen(false);
                }}
                onClose={() => setBranchModalOpen(false)}
            />
        </>
    );
};

export default ServiceReturnForm;
