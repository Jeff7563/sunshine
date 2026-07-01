/**
 * หน้า "บันทึกเบิกของแถม+อุปกรณ์"
 * โครงหน้าอิง PremiumsReceivePage + LookupModal
 */
import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import { TbClipboardList, TbPrinter, TbSearch } from 'react-icons/tb';
import { StepFormLayout, InquiryButton, Button, LookupModal } from '@/components';
import { StickyFormHeader } from '@/features/premiums/components';
import { BodyText } from '@/components/data-display/Typography';
import { usePresence } from '@/regionAPI/presence/hook';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';

import EquipmentGiftWithdrawalList from './EquipmentGiftWithdrawalList';
import EquipmentGiftWithdrawalForm from './EquipmentGiftWithdrawalForm';
import {
    INITIAL_FORM,
    type EquipmentGiftWithdrawalForm as FormType,
    type EquipmentGiftWithdrawalItem,
    type EquipmentGiftWithdrawalRecord,
} from '@/regionAPI/pr/pageHooks/product_equipment-gift-withdrawal/constants';

const PremiumsEquipmentGiftWithdrawalPage = () => {
    const currentUser =
        localStorage.getItem('userName') || localStorage.getItem('user_name') || 'ผู้ใช้งาน';
    const { setMyStatus } = usePresence(currentUser, 'premiums-equipment-gift-withdrawal');
    const { items: apiBranches } = useSetupBranch();

    const [view, setView] = useState<'list' | 'entry'>('list');
    const [activeTab, setActiveTab] = useState<'header' | 'items'>('header');
    const [search, setSearch] = useState('');
    const [records, setRecords] = useState<EquipmentGiftWithdrawalRecord[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<FormType>(INITIAL_FORM);
    const [items, setItems] = useState<EquipmentGiftWithdrawalItem[]>([]);
    const [selectedItemId, setSelectedItemId] = useState<number | null>(null);

    const [showChassisModal, setShowChassisModal] = useState(false);
    const [showBranchModal, setShowBranchModal] = useState(false);
    const [showInquiryModal, setShowInquiryModal] = useState(false);

    useEffect(() => {
        if (view === 'entry' && !form.recordedBy) {
            setForm(prev => ({
                ...prev,
                recordedBy: currentUser,
                recordedAt: new Date().toLocaleString('th-TH'),
            }));
        }
    }, [view, currentUser, form.recordedBy]);

    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่เอกสาร': r.docNo,
            'วันที่': r.docDate,
            'เลขตัวถัง': r.chassisNo,
            'เลขที่สัญญา': r.contractNo,
            'สาขา': r.branchName,
            'จำนวนรายการ': r.items?.length ?? 0,
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, 'equipment-gift-withdrawal-history.xlsx');
    };

    const handleNewTransaction = () => {
        setEditingId(null);
        setForm({
            ...INITIAL_FORM,
            docDate: INITIAL_FORM.docDate,
            docNo: `EGW-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
            recordedBy: currentUser,
            recordedAt: new Date().toLocaleString('th-TH'),
        });
        setItems([]);
        setSelectedItemId(null);
        setActiveTab('header');
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const submitWithdrawal = () => {
        setMyStatus('saving');

        const missing: string[] = [];
        if (!form.chassisNo.trim()) missing.push('เลขตัวถัง');
        if (!form.branchCode.trim() && !form.branchName.trim()) missing.push('รหัสสาขาที่เบิกของแถม');
        if (!form.docDate.trim()) missing.push('วันที่');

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
            void Swal.fire('คำเตือน', 'กรุณาเพิ่มรายการอุปกรณ์/ของแถมอย่างน้อย 1 รายการ', 'warning');
            return;
        }

        setMyStatus('approving');

        if (editingId) {
            setRecords(
                records.map(r =>
                    r.id === editingId
                        ? {
                              ...r,
                              ...form,
                              items,
                              status: 'บันทึกแล้ว',
                          }
                        : r,
                ),
            );
            void Swal.fire('สำเร็จ', 'แก้ไขรายการเรียบร้อยแล้ว', 'success').then(() =>
                setMyStatus('viewing'),
            );
        } else {
            const newRecord: EquipmentGiftWithdrawalRecord = {
                id: Date.now(),
                ...form,
                items,
                status: 'บันทึกแล้ว',
            };
            setRecords([newRecord, ...records]);
            void Swal.fire('สำเร็จ', 'บันทึกรายการเรียบร้อยแล้ว', 'success').then(() =>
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
            text: 'คุณต้องการลบข้อมูลการเบิกนี้ใช่หรือไม่?',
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

    const loadRecordIntoForm = (record: EquipmentGiftWithdrawalRecord) => {
        setEditingId(record.id);
        setForm({
            chassisNo: record.chassisNo,
            contractNo: record.contractNo,
            branchCode: record.branchCode,
            branchName: record.branchName,
            docDate: record.docDate,
            docNo: record.docNo,
            recordedBy: record.recordedBy || currentUser,
            recordedAt: record.recordedAt || new Date().toLocaleString('th-TH'),
        });
        setItems(record.items ?? []);
        setSelectedItemId(null);
        setActiveTab('header');
        setView('entry');
        setShowInquiryModal(false);
    };

    const handleLoadGiveaways = () => {
        if (!form.chassisNo.trim() && !form.contractNo.trim()) {
            void Swal.fire(
                'คำเตือน',
                'กรุณาระบุเลขตัวถังหรือเลขที่สัญญาก่อน Load ของแถม',
                'warning',
            );
            return;
        }
        void Swal.fire(
            'รอเชื่อมต่อ API',
            'ฟังก์ชัน Load ของแถมจะดึงรายการจากสัญญาเมื่อเชื่อมต่อ API แล้ว',
            'info',
        );
    };

    const handleChangeItem = (id: number, patch: Partial<EquipmentGiftWithdrawalItem>) => {
        setMyStatus('editing');
        setItems(prev => prev.map(it => (it.id === id ? { ...it, ...patch } : it)));
    };

    const handleDeleteItem = () => {
        if (!selectedItemId) return;
        setItems(prev => prev.filter(it => it.id !== selectedItemId));
        setSelectedItemId(null);
    };

    const stepItems = [
        {
            id: 'header',
            title: 'ข้อมูลเอกสาร',
            subtitle: 'เลขตัวถัง / สัญญา / สาขา',
            isActive: activeTab === 'header',
            onClick: () => setActiveTab('header'),
        },
        {
            id: 'items',
            title: 'อุปกรณ์ + ของแถม',
            subtitle: `${items.length} รายการ`,
            isActive: activeTab === 'items',
            onClick: () => setActiveTab('items'),
        },
    ];

    const inquiryColumns = [
        { key: 'docNo', label: 'เลขที่เอกสาร', width: '25%' },
        { key: 'docDate', label: 'วันที่', width: '15%' },
        { key: 'chassisNo', label: 'เลขตัวถัง', width: '25%' },
        { key: 'contractNo', label: 'เลขที่สัญญา', width: '20%' },
        { key: 'branchName', label: 'สาขา', width: '15%' },
    ];

    const tools = (
        <>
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
                            ใบเบิกอุปกรณ์
                        </BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">
                            พิมพ์ใบเบิกอุปกรณ์+ของแถม
                        </BodyText>
                    </div>
                </div>
            </button>
        </>
    );

    return (
        <>
            {view === 'list' ? (
                <EquipmentGiftWithdrawalList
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
                            title="บันทึกเบิกของแถม+อุปกรณ์"
                            icon={TbClipboardList}
                            onBack={() => setView('list')}
                            onSave={submitWithdrawal}
                            onNew={handleNewTransaction}
                            recorderName={form.recordedBy || '-'}
                            recordDate={form.recordedAt || '-'}
                            docNo={form.docNo || '--'}
                            docLabel="เลขที่เอกสาร"
                            saveLabel="บันทึก"
                            leftActions={
                                <div className="flex items-center gap-2">
                                    <InquiryButton
                                        title="สอบถามการเบิกของแถม+อุปกรณ์"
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
                            <EquipmentGiftWithdrawalForm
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
                                onDeleteItem={handleDeleteItem}
                                onLoadGiveaways={handleLoadGiveaways}
                                onLookupChassis={() => setShowChassisModal(true)}
                                onLookupBranch={() => setShowBranchModal(true)}
                            />
                        </div>
                    </div>
                </StepFormLayout>
            )}

            <LookupModal
                open={showChassisModal}
                title="เลือกเลขตัวถัง"
                columns={[
                    { key: 'code', label: 'เลขตัวถัง', width: '35%' },
                    { key: 'name', label: 'รุ่น / รายละเอียด', width: '40%' },
                    { key: 'location', label: 'เลขที่สัญญา', width: '25%' },
                ]}
                data={[]}
                onSelect={row => {
                    setForm(prev => ({
                        ...prev,
                        chassisNo: row.code,
                        contractNo: row.location !== '-' ? row.location : prev.contractNo,
                    }));
                    setShowChassisModal(false);
                }}
                onClose={() => setShowChassisModal(false)}
            />

            <LookupModal
                open={showBranchModal}
                title="เลือกสาขาที่เบิกของแถม"
                columns={[
                    { key: 'code', label: 'รหัสสาขา', width: '25%' },
                    { key: 'name', label: 'ชื่อสาขา', width: '45%' },
                    { key: 'location', label: 'จังหวัด', width: '30%' },
                ]}
                data={(apiBranches || []).map(b => ({
                    code: b.branch_code || '-',
                    name: b.branch_name || '-',
                    location: b.province_name || '-',
                    _original: b,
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
                open={showInquiryModal}
                title="สอบถามการเบิกของแถม+อุปกรณ์"
                columns={[
                    { key: 'code', label: 'เลขที่เอกสาร', width: '30%' },
                    { key: 'name', label: 'เลขตัวถัง / สัญญา', width: '40%' },
                    { key: 'location', label: 'วันที่', width: '30%' },
                ]}
                data={records.map(r => ({
                    code: r.docNo || '-',
                    name: `${r.chassisNo || '-'} | ${r.contractNo || '-'}`,
                    location: r.docDate || '-',
                    _original: r,
                }))}
                onSelect={row => loadRecordIntoForm(row._original)}
                onClose={() => setShowInquiryModal(false)}
            />
        </>
    );
};

export default PremiumsEquipmentGiftWithdrawalPage;
