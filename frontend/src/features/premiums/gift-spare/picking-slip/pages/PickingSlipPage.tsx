/**\n * หน้าจัดการใบจัดสินค้า (Picking Slip) สำหรับเตรียมจัดส่ง\n */\n
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { TbClipboardList, TbFileText, TbList } from 'react-icons/tb';

// Components
import {
    StickyFormHeader, ScrollToTop, SectionTitle, BodyText, LookupModal
} from '@/features/premiums/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import PickingSlipList from '../components/PickingSlipList';
import PickingSlipForm from '../components/PickingSlipForm';
import PickingSlipItems from '../components/PickingSlipItems';
import PickingSlipSidebar from '../components/PickingSlipSidebar';

// Constants & Types
import { INITIAL_FORM, PickingSlipItem, PickingSlipFormType } from '../constants';

const PickingSlipPage: React.FC = () => {
    // View States
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');

    // Data States
    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: 'PK-26060001', date: '2026-06-12', customerName: 'นายสมชาย ร่ำรวย', centerLabel: 'ศูนย์บริการ', status: 'สำเร็จ' }
    ]);
    const [form, setForm] = useState<PickingSlipFormType>(INITIAL_FORM);
    const [items, setItems] = useState<PickingSlipItem[]>([]);

    // Modal States
    const [lookupState, setLookupState] = useState<{
        open: boolean;
        title: string;
        columns: any[];
        data: any[];
        onSelect: (row: any) => void;
    }>({
        open: false,
        title: '',
        columns: [],
        data: [],
        onSelect: () => {},
    });

    // Handlers
    const handleNew = () => {
        setForm({
            ...INITIAL_FORM,
            docNo: 'PK-' + Date.now().toString().slice(-6),
            date: new Date().toISOString().split('T')[0]
        });
        setItems([]);
        setEntryTab('info');
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEdit = (record: any) => {
        setForm({ ...INITIAL_FORM, ...record });
        setItems([]); // In real app, fetch items
        setView('entry');
        setEntryTab('info');
    };

    const handleAddItem = () => {
        const nextItem: PickingSlipItem = {
            id: Date.now().toString(),
            code: `PRD-${String(items.length + 1).padStart(3, '0')}`,
            name: 'สินค้าเบิกแบบตัวอย่าง',
            qty: 1,
            unit: 'ชิ้น',
            price: 1_500,
            discount: 0,
            total: 1_500,
        };
        setItems((prevItems) => [...prevItems, nextItem]);
    };

    const handleSave = () => {
        if (!form.branch || !form.employee || !form.customerCode) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูล สาขา พนักงาน และลูกค้า ให้ครบถ้วน', 'warning');
            setEntryTab('info');
            return;
        }

        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'คุณต้องการบันทึกใบจ่ายสินค้าเข้าศูนย์บริการใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'บันทึกข้อมูล',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                const newRecord = {
                    ...form,
                    id: Date.now(),
                    centerLabel: form.centerType === 'service' ? 'ศูนย์บริการ' : 'ศูนย์สี',
                    status: 'สำเร็จ'
                };
                setRecords([newRecord, ...records]);
                void Swal.fire('สำเร็จ', 'บันทึกใบจ่ายสินค้าเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    const openLookup = (title: string, columns: any[], data: any[], onSelect: (row: any) => void) => {
        setLookupState({ open: true, title, columns, data, onSelect });
    };

    const closeLookup = () => setLookupState(prev => ({ ...prev, open: false }));

    return (
        <>
            {view === 'list' ? (
                <PickingSlipList
                    records={records}
                    search=""
                    setSearch={() => {}}
                    onNew={handleNew}
                    onEdit={handleEdit}
                />
            ) : (
                <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans animate-in fade-in duration-700">
                    <StickyFormHeader
                        title="บันทึกใบจ่ายสินค้าเข้าศูนย์บริการ (Picking Slip)"
                        icon={TbClipboardList}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ใบจ่ายสินค้าเข้าศูนย์', onClick: () => setView('list') },
                            { label: 'แบบฟอร์มบันทึก', active: true }
                        ]}
                        onBack={() => setView('list')}
                        onSave={handleSave}
                        onExit={() => setView('list')}
                        onNew={handleNew}
                        recorderName="SP137 (แอดมิน)"
                        recordDate={new Date().toLocaleDateString('th-TH')}
                        docNo={form.docNo}
                        docLabel="เลขที่ใบจ่ายสินค้า"
                        topOffset="top-[64px]"
                    />

                    <LineTabs
                        tabs={[
                            { id: 'info', label: 'เลขที่ใบจ่ายสินค้า', icon: TbFileText },
                            { id: 'items', label: 'รายการจ่ายสินค้า', icon: TbList, badge: items.length },
                        ]}
                        activeTab={entryTab}
                        onChange={(tabId) => {
                            setEntryTab(tabId as 'info' | 'items');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                    />

                    <main className="flex-1 p-10 overflow-auto">
                        {entryTab === 'info' ? (
                            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                                <div className="lg:col-span-8 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                                    <PickingSlipForm
                                        form={form}
                                        setForm={setForm}
                                        onLookupBranch={() => openLookup('เลือกสาขา', [{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'สาขา' }], [], (row) => setForm({ ...form, branch: row.name }))}
                                        onLookupStaff={() => openLookup('เลือกพนักงาน', [{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อพนักงาน' }], [], (row) => setForm({ ...form, employee: row.name }))}
                                        onLookupCustomer={() => openLookup('เลือกลูกค้า', [{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อลูกค้า' }], [], (row) => setForm({ ...form, customerCode: row.code, customerName: row.name }))}
                                        onLookupRefReq={() => openLookup('อ้างใบขอเบิก', [{ key: 'docNo', label: 'เลขที่เอกสาร' }], [], (row) => setForm({ ...form, refRequisitionNo: row.docNo }))}
                                        onLookupReq={() => openLookup('เลขที่ใบเบิก', [{ key: 'docNo', label: 'เลขที่ใบเบิก' }], [], (row) => setForm({ ...form, requisitionNo: row.docNo }))}
                                        onLookupJob={() => openLookup('เบิกเข้า Job', [{ key: 'jobNo', label: 'เลขที่ Job' }], [], (row) => setForm({ ...form, jobNo: row.jobNo }))}
                                    />
                                </div>
                                <div className="lg:col-span-4">
                                    <PickingSlipSidebar form={form} setForm={setForm} />
                                </div>
                            </div>
                        ) : (
                            <div className="w-full bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                                <PickingSlipItems
                                    items={items}
                                    onAddItem={handleAddItem}
                                    onRemoveItem={(id) => setItems(items.filter(it => it.id !== id))}
                                />
                            </div>
                        )}
                    </main>
                </div>
            )}

            <LookupModal
                open={lookupState.open}
                title={lookupState.title}
                columns={lookupState.columns}
                data={lookupState.data}
                onSelect={(row) => { lookupState.onSelect(row); closeLookup(); }}
                onClose={closeLookup}
            />

            <ScrollToTop />
        </>
    );
};

export default PickingSlipPage;
