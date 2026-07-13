/**
 * แบบฟอร์มบันทึกรับของคืนจากลูกค้า/ออกใบลดหนี้
 * โครงและสไตล์อิง ReturnVendorForm
 */
import React, { useState, useEffect } from 'react';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import DocDatePicker from '@/components/forms/DocDatePicker';
import LookupModal from '@/components/forms/LookupModal';
import type { VatConfigRecord } from '@/regionAPI/vat';
import { useOgBranch } from '@/regionAPI/og/og_branch/queries';
import { useSystemUsers } from '@/regionAPI/ac/users';

interface CreditNoteFormProps {
    form: any;
    setForm: (val: any) => void;
    vatConfigs?: VatConfigRecord[];
}

const CreditNoteForm: React.FC<CreditNoteFormProps> = ({ form, setForm, vatConfigs }) => {
    const patch = (partial: any) => setForm({ ...form, ...partial });

    // Branch lookup
    const { data: branches, loading: branchLoading } = useOgBranch();
    const [branchModalOpen, setBranchModalOpen] = useState(false);

    // Employee lookup
    const { data: employees, loading: employeeLoading, fetchUsers } = useSystemUsers();
    useEffect(() => { void fetchUsers(); }, [fetchUsers]);
    const [employeeModalOpen, setEmployeeModalOpen] = useState(false);

    return (
        <>
        <div className="relative z-10 pt-4">
            <FormSection title="รายละเอียดเอกสารใบลดหนี้" cols={3}>
                <FormField label="สาขาที่รับคืน" required>
                    <LookupField
                        value={form.branchName || form.branch || ''}
                        placeholder={branchLoading ? 'กำลังโหลด...' : 'เลือกสาขา...'}
                        onClick={() => setBranchModalOpen(true)}
                    />
                </FormField>
                <FormField label="เลขที่ใบกำกับ">
                    <LookupField 
                        readOnly={false}
                        value={form.invoiceNo} 
                        placeholder="ระบุเลขที่ใบกำกับ..." 
                        onChange={e => patch({ invoiceNo: e.target.value })} 
                        onClick={() => {}}
                    />
                </FormField>
                <FormField label="วันที่ Invoice">
                    <DatePicker value={form.invoiceDate} onChange={val => patch({ invoiceDate: val })} />
                </FormField>
                <FormField label="รหัสพนักงาน" required>
                    <LookupField
                        value={form.employeeName
                            ? `${form.employeeCode} - ${form.employeeName}`
                            : form.employeeCode || ''}
                        placeholder={employeeLoading ? 'กำลังโหลด...' : 'เลือกพนักงาน...'}
                        onClick={() => setEmployeeModalOpen(true)}
                    />
                </FormField>
                <FormField label="เลขที่ JOB">
                    <LookupField 
                        readOnly={false}
                        value={form.jobNo} 
                        placeholder="ระบุเลขที่ JOB..." 
                        onChange={e => patch({ jobNo: e.target.value })} 
                        onClick={() => {}}
                    />
                </FormField>
                <FormField label="วันที่คืนสินค้า">
                    <DatePicker value={form.returnDate} onChange={val => patch({ returnDate: val })} />
                </FormField>
                <FormField label="วันที่ใบกำกับ">
                    <DatePicker value={form.invoiceDate} onChange={val => patch({ invoiceDate: val })} />
                </FormField>
                <FormField label="รหัสลูกค้า" required>
                    <InputField 
                        value={form.customerCode} 
                        placeholder="รหัสลูกค้า..." 
                        onChange={e => patch({ customerCode: e.target.value })} 
                    />
                </FormField>
                <FormField label="เลขที่ใบลดหนี้">
                    <InputField value={form.creditNoteNo} onChange={e => patch({ creditNoteNo: e.target.value })} placeholder="เลขที่ใบลดหนี้..." />
                </FormField>
                <FormField label="วันครบกำหนด">
                    <DatePicker value={form.dueDate} onChange={val => patch({ dueDate: val })} />
                </FormField>
                <FormField label="เลขที่ใบรับคืน">
                    <InputField value={form.returnNoteNo} onChange={e => patch({ returnNoteNo: e.target.value })} placeholder="เลขที่ใบรับคืน..." />
                </FormField>
                <FormField label="เลขที่ Invoice">
                    <InputField value={form.invoiceNo} onChange={e => patch({ invoiceNo: e.target.value })} placeholder="เลขที่ Invoice..." />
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
                <FormField label="วันที่ใบลดหนี้">
                    <DocDatePicker value={form.creditNoteDate} onChange={val => patch({ creditNoteDate: val })} />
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
                    <FormField label="สาเหตุการคืน">
                        <InputField value={form.reason} onChange={e => patch({ reason: e.target.value })} placeholder="ระบุเหตุผลการคืนสินค้า..." />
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

        {/* Branch Lookup Modal */}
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

        {/* Employee Lookup Modal */}
        <LookupModal
            open={employeeModalOpen}
            title="เลือกพนักงาน"
            columns={[
                { key: 'username',    label: 'Username' },
                { key: 'first_name',  label: 'ชื่อ' },
                { key: 'last_name',   label: 'นามสกุล' },
                { key: 'branch_name', label: 'สาขา' },
                { key: 'role_names',  label: 'สิทธิ์' },
            ]}
            data={(employees || []).filter(u => u.is_active !== false)}
            onSelect={(row) => {
                patch({
                    employeeCode: row.username,
                    employeeName: [row.first_name, row.last_name].filter(Boolean).join(' ') || row.username,
                });
                setEmployeeModalOpen(false);
            }}
            onClose={() => setEmployeeModalOpen(false)}
        />
        </>
    );
};

export default CreditNoteForm;
