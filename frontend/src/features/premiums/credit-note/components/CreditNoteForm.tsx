/**
 * แบบฟอร์มบันทึกรับของคืนจากลูกค้า/ออกใบลดหนี้
 * โครงและสไตล์อิง ReturnVendorForm
 */
import React, { useState, useEffect } from 'react';
import { FormRow, InputNew } from '@/features/premiums/components';
import DatePicker from '@/components/forms/DatePicker';
import LookupModal from '@/components/forms/LookupModal';
import type { VatConfigRecord } from '@/regionAPI/vat';
import { useOgBranch } from '@/regionAPI/og/og_branch/hook';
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 relative z-10">
            <FormRow layout="vertical" label="สาขาที่รับคืน" required>
                <InputNew
                    hasBtn
                    readOnly
                    value={form.branchName || form.branch || ''}
                    placeholder={branchLoading ? 'กำลังโหลด...' : 'เลือกสาขา...'}
                    onBtnClick={() => setBranchModalOpen(true)}
                />
            </FormRow>
            <FormRow layout="vertical" label="เลขที่ใบกำกับ">
                <InputNew 
                    hasBtn 
                    value={form.invoiceNo} 
                    placeholder="ระบุเลขที่ใบกำกับ..." 
                    onChange={e => patch({ invoiceNo: e.target.value })} 
                    onBtnClick={() => {}} 
                />
            </FormRow>
            <FormRow layout="vertical" label="วันที่ Invoice">
                <DatePicker value={form.invoiceDate} onChange={val => patch({ invoiceDate: val })} />
            </FormRow>
            {/* <FormRow layout="vertical" label="รหัสพนักงาน" required>
                <InputNew
                    hasBtn
                    readOnly
                    value={form.employeeName
                        ? `${form.employeeCode} - ${form.employeeName}`
                        : form.employeeCode || ''}
                    placeholder={employeeLoading ? 'กำลังโหลด...' : 'เลือกพนักงาน...'}
                    onBtnClick={() => setEmployeeModalOpen(true)}
                />
            </FormRow> */}
            <FormRow layout="vertical" label="เลขที่ JOB">
                <InputNew 
                    hasBtn 
                    value={form.jobNo} 
                    placeholder="ระบุเลขที่ JOB..." 
                    onChange={e => patch({ jobNo: e.target.value })} 
                    onBtnClick={() => {}} 
                />
            </FormRow>
            <FormRow layout="vertical" label="วันที่คืนสินค้า">
                <DatePicker value={form.returnDate} onChange={val => patch({ returnDate: val })} />
            </FormRow>
            <FormRow layout="vertical" label="วันที่ใบกำกับ">
                <DatePicker value={form.invoiceDate} onChange={val => patch({ invoiceDate: val })} />
            </FormRow>
            <FormRow layout="vertical" label="รหัสลูกค้า" required>
                <InputNew 
                    hasBtn 
                    readOnly 
                    value={form.customerCode} 
                    placeholder="ค้นหาลูกค้า..." 
                    onBtnClick={() => {}} 
                />
            </FormRow>
            <FormRow layout="vertical" label="เลขที่ใบลดหนี้">
                <InputNew value={form.creditNoteNo} onChange={e => patch({ creditNoteNo: e.target.value })} />
            </FormRow>
            <FormRow layout="vertical" label="วันครบกำหนด">
                <DatePicker value={form.dueDate} onChange={val => patch({ dueDate: val })} />
            </FormRow>
            <FormRow layout="vertical" label="เลขที่ใบรับคืน">
                <InputNew value={form.returnNoteNo} onChange={e => patch({ returnNoteNo: e.target.value })} />
            </FormRow>
            <FormRow layout="vertical" label="เลขที่ Invoice">
                <InputNew value={form.invoiceNo} onChange={e => patch({ invoiceNo: e.target.value })} />
            </FormRow>
            <FormRow layout="vertical" label="อัตราภาษี (%)">
                <div className="flex flex-col gap-3 w-full">
                    <InputNew 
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
            </FormRow>
            <FormRow layout="vertical" label="วันที่ใบลดหนี้">
                <DatePicker value={form.creditNoteDate} onChange={val => patch({ creditNoteDate: val })} />
            </FormRow>
            <div className="md:col-span-2">
                <FormRow layout="vertical" label="สาเหตุการคืน">
                    <InputNew value={form.reason} onChange={e => patch({ reason: e.target.value })} placeholder="ระบุเหตุผลการคืนสินค้า..." />
                </FormRow>
            </div>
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
        {/* <LookupModal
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
        /> */}
        </>
    );
};

export default CreditNoteForm;
