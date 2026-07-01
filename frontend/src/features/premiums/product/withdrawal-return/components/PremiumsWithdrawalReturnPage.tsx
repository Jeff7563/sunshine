/**
 * หน้า "รับคืนสินค้าจากการเบิกอุปกรณ์+แถม"
 * โครงหน้าอิง PremiumsReceivePage + LookupModal
 */
import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import { TbArrowBackUp, TbPrinter, TbSearch } from 'react-icons/tb';
import { StepFormLayout, InquiryButton, Button, LookupModal } from '@/components';
import { StickyFormHeader } from '@/features/premiums/components';
import { BodyText } from '@/components/data-display/Typography';
import { usePresence } from '@/regionAPI/presence/hook';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';

import WithdrawalReturnList from './WithdrawalReturnList';
import WithdrawalReturnForm from './WithdrawalReturnForm';
import {
    INITIAL_FORM,
    type WithdrawalReturnForm as FormType,
    type WithdrawalReturnItem,
    type WithdrawalReturnRecord,
} from '@/regionAPI/pr/pageHooks/product_withdrawal-return/constants';

const PremiumsWithdrawalReturnPage = () => {
    const currentUser =
        localStorage.getItem('userName') || localStorage.getItem('user_name') || 'ผู้ใช้งาน';
    const { setMyStatus } = usePresence(currentUser, 'premiums-withdrawal-return');
    const { items: apiBranches } = useSetupBranch();
    const { data: employees, fetchUsers } = useSystemUsers();

    const [view, setView] = useState<'list' | 'entry'>('list');
    const [activeTab, setActiveTab] = useState<'header' | 'items'>('header');
    const [search, setSearch] = useState('');
    const [records, setRecords] = useState<WithdrawalReturnRecord[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<FormType>(INITIAL_FORM);
    const [items, setItems] = useState<WithdrawalReturnItem[]>([]);
    const [selectedItemId, setSelectedItemId] = useState<number | null>(null);

    const [showBranchModal, setShowBranchModal] = useState(false);
    const [showEmployeeModal, setShowEmployeeModal] = useState(false);
    const [showReturnNoModal, setShowReturnNoModal] = useState(false);
    const [showRefWithdrawalModal, setShowRefWithdrawalModal] = useState(false);
    const [showCustomerModal, setShowCustomerModal] = useState(false);

    useEffect(() => {
        if (view === 'entry' && !form.recordedBy) {
            setForm(prev => ({
                ...prev,
                recordedBy: currentUser,
                recordedAt: new Date().toLocaleString('th-TH'),
            }));
        }
    }, [view, currentUser, form.recordedBy]);

    useEffect(() => {
        if (showEmployeeModal) fetchUsers();
    }, [showEmployeeModal, fetchUsers]);

    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่ใบรับคืน': r.returnNo,
            'วันที่รับคืน': r.returnDate,
            'อ้างถึงใบเบิก': r.refWithdrawalNo,
            'เลขที่สัญญา': r.contractNo,
            'ลูกค้า': r.customerName,
            'สาขา': r.branchName,
            'จำนวนรายการ': r.items?.length ?? 0,
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, 'withdrawal-return-history.xlsx');
    };

    const handleNewTransaction = () => {
        setEditingId(null);
        setForm({
            ...INITIAL_FORM,
            returnDate: INITIAL_FORM.returnDate,
            returnNo: `WRT-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
            recordedBy: currentUser,
            recordedAt: new Date().toLocaleString('th-TH'),
        });
        setItems([]);
        setSelectedItemId(null);
        setActiveTab('header');
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const submitReturn = () => {
        setMyStatus('saving');

        const missing: string[] = [];
        if (!form.branchCode.trim() && !form.branchName.trim()) missing.push('สาขาที่รับคืน');
        if (!form.returnDate.trim()) missing.push('วันที่รับคืน');
        if (!form.employeeCode.trim() && !form.employeeName.trim()) missing.push('พนักงานรับคืน');

        if (missing.length > 0) {
            setMyStatus('editing');
            setActiveTab('header');
            void Swal.fire({
                title: 'กรอกข้อมูลไม่ครบ',
                html: `กรุณากรอกข้อมูลที่จำเป็นให้ครบก่อนบันทึก<br/><span class="text-slate-500 text-sm">${missing.join(', ')}</span>`,
                icon: 'warning',
                confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
                confirmButtonText: 'รับทราบ',
            });
            return;
        }

        if (items.length === 0) {
            setMyStatus('editing');
            setActiveTab('items');
            void Swal.fire('คำเตือน', 'กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ', 'warning');
            return;
        }

        setMyStatus('approving');

        if (editingId) {
            setRecords(
                records.map(r =>
                    r.id === editingId
                        ? { ...r, ...form, items, status: 'บันทึกแล้ว' }
                        : r,
                ),
            );
            void Swal.fire('สำเร็จ', 'แก้ไขรายการเรียบร้อยแล้ว', 'success').then(() =>
                setMyStatus('viewing'),
            );
        } else {
            const newRecord: WithdrawalReturnRecord = {
                id: Date.now(),
                ...form,
                items,
                status: 'บันทึกแล้ว',
            };
            setRecords([newRecord, ...records]);
            void Swal.fire('สำเร็จ', 'บันทึกรายการรับคืนเรียบร้อยแล้ว', 'success').then(() =>
                setMyStatus('viewing'),
            );
        }

        setView('list');
        setEditingId(null);
    };

    const handleDeleteRecord = (id: number, e: React.MouseEvent) => {
        e.stopPropagation();
        void Swal.fire({
            title: 'ยืนยันการลบข้อมูล',
            text: 'คุณต้องการลบข้อมูลการรับคืนนี้ใช่หรือไม่?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'ลบข้อมูล',
            cancelButtonText: 'ยกเลิก',
        }).then(res => {
            if (res.isConfirmed) {
                setRecords(records.filter(r => r.id !== id));
                void Swal.fire('ลบแล้ว', 'ลบข้อมูลเรียบร้อยแล้ว', 'success');
            }
        });
    };

    const loadRecordIntoForm = (record: WithdrawalReturnRecord) => {
        setEditingId(record.id);
        setForm({
            branchCode: record.branchCode,
            branchName: record.branchName,
            returnDate: record.returnDate,
            returnNo: record.returnNo,
            employeeCode: record.employeeCode,
            employeeName: record.employeeName,
            refWithdrawalNo: record.refWithdrawalNo,
            contractNo: record.contractNo,
            saleDate: record.saleDate,
            customerCode: record.customerCode,
            customerName: record.customerName,
            returnReason: record.returnReason,
            recordedBy: record.recordedBy || currentUser,
            recordedAt: record.recordedAt || new Date().toLocaleString('th-TH'),
        });
        setItems(record.items ?? []);
        setSelectedItemId(null);
        setActiveTab('header');
        setView('entry');
    };

    const handleChangeItem = (id: number, patch: Partial<WithdrawalReturnItem>) => {
        setMyStatus('editing');
        setItems(prev => prev.map(it => (it.id === id ? { ...it, ...patch } : it)));
    };

    const handleDeleteItem = () => {
        if (!selectedItemId) return;
        setItems(prev => prev.filter(it => it.id !== selectedItemId));
        setSelectedItemId(null);
    };

    const handleAddItem = () => {
        const newItem: WithdrawalReturnItem = {
            id: Date.now(),
            equipmentCode: '',
            equipmentName: '',
            isGiveaway: 'N',
            withdrawQty: 0,
            returnQty: 0,
        };
        setItems(prev => [...prev, newItem]);
        setSelectedItemId(newItem.id);
        setActiveTab('items');
    };

    const stepItems = [
        {
            id: 'header',
            title: 'ข้อมูลใบรับคืน',
            subtitle: 'รายละเอียดเอกสาร',
            isActive: activeTab === 'header',
            onClick: () => setActiveTab('header'),
        },
        {
            id: 'items',
            title: 'รายการสินค้า',
            subtitle: `${items.length} รายการ`,
            isActive: activeTab === 'items',
            onClick: () => setActiveTab('items'),
        },
    ];

    const inquiryColumns = [
        { key: 'returnNo', label: 'เลขที่ใบรับคืน', width: '25%' },
        { key: 'returnDate', label: 'วันที่', width: '15%' },
        { key: 'refWithdrawalNo', label: 'อ้างถึงใบเบิก', width: '20%' },
        { key: 'customerName', label: 'ลูกค้า', width: '25%' },
        { key: 'branchName', label: 'สาขา', width: '15%' },
    ];

    const tools = (
        <button
            type="button"
            onClick={() => {
                setActiveTab('items');
                window.print();
            }}
            className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
        >
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                    <TbPrinter size={18} />
                </div>
                <div>
                    <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">
                        พิมพ์ใบรับคืน
                    </BodyText>
                    <BodyText as="p" className="text-[11px] text-zinc-500">
                        พิมพ์เอกสารรับคืนสินค้า
                    </BodyText>
                </div>
            </div>
        </button>
    );

    return (
        <>
            {view === 'list' ? (
                <WithdrawalReturnList
                    records={records}
                    search={search}
                    setSearch={setSearch}
                    onNew={handleNewTransaction}
                    onEdit={loadRecordIntoForm}
                    onDelete={handleDeleteRecord}
                    onExport={exportToExcel}
                    onBack={() => window.history.back()}
                />
            ) : (
                <StepFormLayout
                    header={
                        <StickyFormHeader
                            title="รับคืนสินค้าจากการเบิกอุปกรณ์+แถม"
                            icon={TbArrowBackUp}
                            onBack={() => setView('list')}
                            onSave={submitReturn}
                            onNew={handleNewTransaction}
                            recorderName={form.recordedBy || '-'}
                            recordDate={form.recordedAt || '-'}
                            docNo={form.returnNo || '--'}
                            docLabel="เลขที่ใบรับคืน"
                            saveLabel="บันทึก"
                            leftActions={
                                <div className="flex items-center gap-2">
                                    <InquiryButton
                                        title="สอบถามใบรับคืนสินค้า"
                                        columns={inquiryColumns}
                                        data={records}
                                        onSelect={loadRecordIntoForm}
                                        lazy={false}
                                        customTrigger={onClick => (
                                            <Button variant="outline" onClick={onClick} icon={TbSearch}>
                                                สอบถาม
                                            </Button>
                                        )}
                                    />
                                </div>
                            }
                        />
                    }
                    steps={stepItems}
                    tools={tools}
                >
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                        <div className="p-6">
                            <WithdrawalReturnForm
                                form={form}
                                setForm={f => {
                                    setForm(f);
                                    setMyStatus('editing');
                                }}
                                activeTab={activeTab}
                                items={items}
                                selectedItemId={selectedItemId}
                                onSelectItem={setSelectedItemId}
                                onChangeItem={handleChangeItem}
                                onAddItem={handleAddItem}
                                onDeleteItem={handleDeleteItem}
                                onLookupBranch={() => setShowBranchModal(true)}
                                onLookupEmployee={() => setShowEmployeeModal(true)}
                                onLookupReturnNo={() => setShowReturnNoModal(true)}
                                onLookupRefWithdrawal={() => setShowRefWithdrawalModal(true)}
                                onLookupCustomer={() => setShowCustomerModal(true)}
                            />
                        </div>
                    </div>
                </StepFormLayout>
            )}

            <LookupModal
                open={showBranchModal}
                title="เลือกสาขาที่รับคืน"
                columns={[
                    { key: 'code', label: 'รหัสสาขา', width: '25%' },
                    { key: 'name', label: 'ชื่อสาขา', width: '45%' },
                    { key: 'location', label: 'จังหวัด', width: '30%' },
                ]}
                data={(apiBranches || []).map(b => ({
                    code: b.branch_code || '-',
                    name: b.branch_name || '-',
                    location: b.province_name || '-',
                }))}
                onSelect={row => {
                    setForm(prev => ({
                        ...prev,
                        branchCode: row.code,
                        branchName: row.name,
                    }));
                    setShowBranchModal(false);
                }}
                onClose={() => setShowBranchModal(false)}
            />

            <LookupModal
                open={showEmployeeModal}
                title="เลือกพนักงานรับคืน"
                columns={[
                    { key: 'code', label: 'รหัส', width: '30%' },
                    { key: 'name', label: 'ชื่อพนักงาน', width: '70%' },
                ]}
                data={(employees || [])
                    .filter(u => u.is_active !== false)
                    .map(u => ({
                        code: u.username || '-',
                        name: [u.first_name, u.last_name].filter(Boolean).join(' ') || u.username || '-',
                    }))}
                onSelect={row => {
                    setForm(prev => ({
                        ...prev,
                        employeeCode: row.code,
                        employeeName: row.name,
                    }));
                    setShowEmployeeModal(false);
                }}
                onClose={() => setShowEmployeeModal(false)}
            />

            <LookupModal
                open={showReturnNoModal}
                title="สอบถามเลขที่ใบรับคืน"
                columns={[
                    { key: 'code', label: 'เลขที่ใบรับคืน', width: '40%' },
                    { key: 'name', label: 'ลูกค้า', width: '35%' },
                    { key: 'location', label: 'วันที่', width: '25%' },
                ]}
                data={records.map(r => ({
                    code: r.returnNo || '-',
                    name: r.customerName || '-',
                    location: r.returnDate || '-',
                    _original: r,
                }))}
                onSelect={row => {
                    loadRecordIntoForm(row._original);
                    setShowReturnNoModal(false);
                }}
                onClose={() => setShowReturnNoModal(false)}
            />

            <LookupModal
                open={showRefWithdrawalModal}
                title="อ้างถึงใบเบิก"
                columns={[
                    { key: 'code', label: 'เลขที่ใบเบิก', width: '35%' },
                    { key: 'name', label: 'เลขที่สัญญา', width: '35%' },
                    { key: 'location', label: 'วันที่', width: '30%' },
                ]}
                data={[]}
                onSelect={row => {
                    setForm(prev => ({
                        ...prev,
                        refWithdrawalNo: row.code,
                        contractNo: row.name !== '-' ? row.name : prev.contractNo,
                    }));
                    setShowRefWithdrawalModal(false);
                }}
                onClose={() => setShowRefWithdrawalModal(false)}
            />

            <LookupModal
                open={showCustomerModal}
                title="เลือกลูกค้า"
                columns={[
                    { key: 'code', label: 'รหัสลูกค้า', width: '30%' },
                    { key: 'name', label: 'ชื่อลูกค้า', width: '70%' },
                ]}
                data={[]}
                onSelect={row => {
                    setForm(prev => ({
                        ...prev,
                        customerCode: row.code,
                        customerName: row.name,
                    }));
                    setShowCustomerModal(false);
                }}
                onClose={() => setShowCustomerModal(false)}
            />
        </>
    );
};

export default PremiumsWithdrawalReturnPage;
