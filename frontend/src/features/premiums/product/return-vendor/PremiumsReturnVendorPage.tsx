/**
 * หน้า "บันทึกส่งของคืนผู้จำหน่าย" (Return to Vendor)
 * โครงอิง PremiumsReceivePage + LookupModal จาก components
 */
import React, { useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { LookupModal, type LookupColumn } from '@/features/premiums/components';
// Mock data removed - use API instead


import { ReturnVendorSummary } from './components/ReturnVendorSummary';
import ReturnVendorForm, { type ReturnVendorItem } from './components/ReturnVendorForm';
import { InquiryModal } from './components/InquiryModal';
import { INITIAL_FORM, INQUIRY_RECORDS_UI_ONLY, type ReturnVendorInquiryRecord } from '@/regionAPI/pr/pr_product_return_vendor/constants';
import { useOgBranch } from '@/regionAPI/og/og_branch';
import { useVendorCompany } from '@/regionAPI/og/og_vendor_company';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

const PremiumsReturnVendorPage: React.FC = () => {
    // ตารางเลือกสาขา/พนักงาน/ผู้จำหน่ายเคยเป็น array ว่าง — เปิดขึ้นมาแล้วไม่มีอะไรให้เลือก
    const { data: branches } = useOgBranch();
    const { data: vendors } = useVendorCompany();
    const { data: systemUsers, fetchUsers } = useSystemUsers();

    useEffect(() => { void fetchUsers(); }, [fetchUsers]);

    const branchRows = useMemo(
        () => (branches ?? []).map((b: any) => ({ code: b.og_branch_code, name: b.og_branch_name })),
        [branches],
    );

    const employeeRows = useMemo(
        () =>
            (systemUsers ?? []).map((u: any) => ({
                code: u.username,
                name: `${u.first_name ?? ''} ${u.last_name ?? ''}`.trim() || u.username,
            })),
        [systemUsers],
    );

    const supplierRows = useMemo(
        () => (vendors ?? []).map((v: any) => ({ code: v.vendor_code ?? v.id, name: v.vendor_name })),
        [vendors],
    );

    const [view, setView] = useState<'list' | 'entry'>('list');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    const [search, setSearch] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);

    const [lookup, setLookup] = useState<LookupState>({
        open: false,
        title: '',
        columns: [],
        data: [],
        onSelect: () => {},
    });

    const [form, setForm] = useState({ ...INITIAL_FORM });
    const [items, setItems] = useState<ReturnVendorItem[]>([]);

    const openLookup = (
        title: string,
        columns: LookupColumn[],
        data: Record<string, unknown>[],
        onSelect: (row: Record<string, unknown>) => void
    ) => {
        setLookup({ open: true, title, columns, data, onSelect });
    };

    const subtotal = useMemo(() => items.reduce((s, it) => s + it.total, 0), [items]);
    const vatRate = Number(form.vatRate) || 0;
    const vatAmount = useMemo(() => subtotal * (vatRate / 100), [subtotal, vatRate]);
    const grandTotal = useMemo(
        () => (form.vatType === 'include' ? subtotal : subtotal + vatAmount),
        [subtotal, vatAmount, form.vatType]
    );

    const handleNew = () => {
        setEditingId(null);
        setForm({
            ...INITIAL_FORM,
            docNo: `01R2-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
            returnDate: new Date().toISOString().split('T')[0] ?? '',
        });
        setItems([]);
        setActiveTab('info');
        setShowInquiryModal(false);
        setView('entry');
        window.scrollTo(0, 0);
    };

    const loadRecord = (record: ReturnVendorInquiryRecord) => {
        setEditingId(record.id);
        setForm({
            ...form,
            docNo: record.docNo,
            branch: record.branch,
            employee: record.employee,
            supplierCode: record.supplierCode,
            supplierName: record.supplierName,
            returnDate: record.date,
        });
        setItems([]);
        setActiveTab('info');
        setShowInquiryModal(false);
        setView('entry');
        window.scrollTo(0, 0);
    };

    const handleSave = () => {
        if (!form.branch || !form.employee || !form.supplierCode) {
            void Swal.fire('กรอกข้อมูลไม่ครบ', 'กรุณาระบุสาขา พนักงาน และผู้จำหน่าย', 'warning');
            setActiveTab('info');
            return;
        }
        if (items.length === 0) {
            void Swal.fire('คำเตือน', 'กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ', 'warning');
            setActiveTab('items');
            return;
        }
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'คุณต้องการบันทึกใบส่งคืนผู้จำหน่ายใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            cancelButtonText: 'ยกเลิก',
            confirmButtonText: 'ยืนยันการบันทึก',
        }).then(result => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    return (
        <>
            {view === 'list' ? (
                <ReturnVendorSummary
                    onNew={handleNew}
                    onEdit={loadRecord}
                    records={INQUIRY_RECORDS_UI_ONLY}
                    search={search}
                    setSearch={setSearch}
                />
            ) : (
                <ReturnVendorForm
                    form={form}
                    setForm={setForm}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    items={items}
                    subtotal={subtotal}
                    vatAmount={vatAmount}
                    grandTotal={grandTotal}
                    onSave={handleSave}
                    onBack={() => setView('list')}
                    onNew={handleNew}
                    onInquiry={() => setShowInquiryModal(true)}
                    onLookupBranch={() =>
                        openLookup(
                            'เลือกสาขาที่ส่งคืน',
                            [
                                { key: 'code', label: 'รหัส' },
                                { key: 'name', label: 'สาขา' },
                            ],
                            branchRows,
                            row => {
                                setForm(f => ({ ...f, branch: String(row.code) }));
                                setLookup(l => ({ ...l, open: false }));
                            }
                        )
                    }
                    onLookupEmployee={() =>
                        openLookup(
                            'เลือกพนักงานผู้ส่งคืน',
                            [
                                { key: 'code', label: 'รหัส' },
                                { key: 'name', label: 'ชื่อพนักงาน' },
                            ],
                            employeeRows,
                            row => {
                                setForm(f => ({ ...f, employee: String(row.code) }));
                                setLookup(l => ({ ...l, open: false }));
                            }
                        )
                    }
                    onLookupSupplier={() =>
                        openLookup(
                            'เลือกผู้จำหน่าย',
                            [
                                { key: 'code', label: 'รหัสเจ้าหนี้' },
                                { key: 'name', label: 'ชื่อผู้จำหน่าย' },
                            ],
                            supplierRows,
                            row => {
                                setForm(f => ({
                                    ...f,
                                    supplierCode: String(row.code),
                                    supplierName: String(row.name),
                                }));
                                setLookup(l => ({ ...l, open: false }));
                            }
                        )
                    }
                    onLookupInvoice={() => setLookup(l => ({ ...l, open: false }))}
                    onLookupInvoiceRef={() => setLookup(l => ({ ...l, open: false }))}
                    onLookupPO={() => setLookup(l => ({ ...l, open: false }))}
                    onLookupDebitNote={() => setLookup(l => ({ ...l, open: false }))}
                    onAddItem={() => {
                        void Swal.fire('เพิ่มรายการ', 'ฟังก์ชันเพิ่มรายการสินค้า (UI)', 'info');
                    }}
                    editingId={editingId}
                    records={INQUIRY_RECORDS_UI_ONLY.map(r => ({
                        id: r.id,
                        recordedBy: 'SP137 (แอดมิน)',
                        recordedAt: r.date,
                    }))}
                />
            )}

            {showInquiryModal && (
                <InquiryModal
                    onClose={() => setShowInquiryModal(false)}
                    inquirySearchType={inquirySearchType}
                    setInquirySearchType={setInquirySearchType}
                    inquirySearch={inquirySearch}
                    setInquirySearch={setInquirySearch}
                    onEdit={loadRecord}
                    onNew={handleNew}
                    records={INQUIRY_RECORDS_UI_ONLY}
                />
            )}

            <LookupModal
                open={lookup.open}
                title={lookup.title}
                columns={lookup.columns}
                data={lookup.data}
                onSelect={lookup.onSelect}
                onClose={() => setLookup(l => ({ ...l, open: false }))}
                selectOnRowClick
            />
        </>
    );
};

export default PremiumsReturnVendorPage;
