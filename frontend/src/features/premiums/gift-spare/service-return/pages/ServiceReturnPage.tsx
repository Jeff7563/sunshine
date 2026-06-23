/**\n * หน้าการจัดการคืนสินค้าจากการบริการ (Service Return)\n */\nimport React, { useState } from 'react';
import Swal from 'sweetalert2';
import { TbArrowBackUp, TbFileText, TbList } from 'react-icons/tb';

// Components
import {
    StickyFormHeader, ScrollToTop, LookupModal
} from '@/features/premiums/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import ServiceReturnList from '../components/ServiceReturnList';
import ServiceReturnForm from '../components/ServiceReturnForm';
import ServiceReturnItems from '../components/ServiceReturnItems';
import ServiceReturnSidebar from '../components/ServiceReturnSidebar';

// Constants & Types
import { INITIAL_FORM, ServiceReturnItem, ServiceReturnFormType } from '../constants';

const ServiceReturnPage: React.FC = () => {
    // View States
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');

    // Data States
    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: 'RT-26060001', date: '2026-06-12', customerName: 'นายมั่งมี มหาศาล', returnReason: 'สินค้าชำรุด', status: 'สำเร็จ' }
    ]);
    const [form, setForm] = useState<ServiceReturnFormType>(INITIAL_FORM);
    const [items, setItems] = useState<ServiceReturnItem[]>([]);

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
            docNo: 'RT-' + Date.now().toString().slice(-6),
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
        const nextItem: ServiceReturnItem = {
            id: Date.now().toString(),
            code: `PRD-${String(items.length + 1).padStart(3, '0')}`,
            name: 'สินค้าคืนแบบตัวอย่าง',
            reqQty: 5,
            returnQty: 2,
            net: 3,
            unitPrice: 1_200,
            discountPercent: 10,
            netPrice: 1_080,
            totalAmount: 2_160,
        };
        setItems((prevItems) => [...prevItems, nextItem]);
    };

    const handleSave = () => {
        if (!form.branch || !form.employee || !form.customerCode) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูล สาขา พนักงาน และรหัสลูกค้า ให้ครบถ้วน', 'warning');
            setEntryTab('info');
            return;
        }

        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'คุณต้องการบันทึกใบรับคืนสินค้าจากศูนย์บริการใช่หรือไม่?',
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
                    status: 'สำเร็จ'
                };
                setRecords([newRecord, ...records]);
                void Swal.fire('สำเร็จ', 'บันทึกใบรับคืนสินค้าเรียบร้อยแล้ว', 'success');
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
                <ServiceReturnList
                    records={records}
                    search=""
                    setSearch={() => {}}
                    onNew={handleNew}
                    onEdit={handleEdit}
                />
            ) : (
                <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans animate-in fade-in duration-700">
                    <StickyFormHeader
                        title="บันทึกใบรับคืนสินค้าจากศูนย์บริการ"
                        icon={TbArrowBackUp}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'คืนสินค้าจากศูนย์', onClick: () => setView('list') },
                            { label: 'แบบฟอร์มบันทึก', active: true }
                        ]}
                        onBack={() => setView('list')}
                        onSave={handleSave}
                        onExit={() => setView('list')}
                        onNew={handleNew}
                        recorderName="SP137 (แอดมิน)"
                        recordDate={new Date().toLocaleDateString('th-TH')}
                        docNo={form.docNo}
                        docLabel="เลขที่ใบรับคืน"
                        topOffset="top-[64px]"
                    />

                    <LineTabs
                        tabs={[
                            { id: 'info', label: 'เลขที่ใบรับคืนสินค้า', icon: TbFileText },
                            { id: 'items', label: 'รายการคืนสินค้า', icon: TbList, badge: items.length },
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
                                    <ServiceReturnForm
                                        form={form}
                                        setForm={setForm}
                                        onLookupBranch={() => openLookup('เลือกสาขา', [{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'สาขา' }], [], (row) => setForm({ ...form, branch: row.name }))}
                                        onLookupStaff={() => openLookup('เลือกพนักงาน', [{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อพนักงาน' }], [], (row) => setForm({ ...form, employee: row.name }))}
                                        onLookupRefReq={() => openLookup('อ้างถึงใบเบิก', [{ key: 'docNo', label: 'เลขที่เอกสาร' }], [], (row) => setForm({ ...form, refRequisitionNo: row.docNo }))}
                                        onLookupReturnNo={() => openLookup('เลขที่ใบคืน', [{ key: 'docNo', label: 'เลขที่ใบคืน' }], [], (row) => setForm({ ...form, returnNo: row.docNo }))}
                                        onLookupJob={() => openLookup('เลือก Job', [{ key: 'jobNo', label: 'เลขที่ Job' }], [], (row) => setForm({ ...form, jobNo: row.jobNo }))}
                                    />
                                </div>
                                <div className="lg:col-span-4">
                                    <ServiceReturnSidebar form={form} setForm={setForm} />
                                </div>
                            </div>
                        ) : (
                            <div className="w-full bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                                <ServiceReturnItems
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

export default ServiceReturnPage;
