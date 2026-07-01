/**
 * หน้าจัดการใบจัดสินค้า (Picking Slip) สำหรับเตรียมจัดส่ง
 */

import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { TbClipboardList, TbFileText, TbList, TbPrinter } from 'react-icons/tb';

// Components
import {
    StickyFormHeader, SectionTitle, BodyText, LookupModal
} from '@/features/premiums/components';
import { ScrollToTop, StepFormLayout } from '@/components/layout';
import PickingSlipList from '../components/PickingSlipList';
import PickingSlipForm from '../components/PickingSlipForm';
import PickingSlipItems from '../components/PickingSlipItems';

// Constants & Types
import { INITIAL_FORM, PickingSlipItem, PickingSlipFormType } from '@/regionAPI/pr/pageHooks/gift-spare_picking-slip/constants';

const PickingSlipPage: React.FC = () => {
    const currentUser = localStorage.getItem('userName') || localStorage.getItem('user_name') || 'ผู้ใช้งาน';

    // View States
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');

    // Data States
    const [records, setRecords] = useState<any[]>([]);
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
            code: '',
            name: '',
            orderQty: 0,
            receiveQty: 0,
            net: 1,
            bo: 'N',
            free: 'N',
            price: 0,
            total: 0,
            stock: 0,
        };
        setItems((prevItems) => [...prevItems, nextItem]);
    };

    const handleSwapItem = (index: number) => {
        void Swal.fire({
            title: 'เปลี่ยนรายการสินค้า',
            text: 'กรุณาเลือกว่าจะเปลี่ยนเป็นสินค้าใด หรือจะรอกดรับสินค้าเดิมเมื่อมีของ',
            icon: 'question',
            input: 'select',
            inputOptions: {
                'GF-9999': 'ของแถมทดแทน (Premium A)',
                'GF-8888': 'ของแถมทดแทน (Premium B)',
            },
            inputPlaceholder: 'เลือกสินค้าทดแทน',
            showCancelButton: true,
            confirmButtonText: 'ยืนยันการเปลี่ยน',
            cancelButtonText: 'รอกดรับของเดิม',
            confirmButtonColor: '#ea580c',
        }).then(res => {
            if (res.isConfirmed && res.value) {
                const newItems = [...items];
                const targetItem = newItems[index];
                if (targetItem) {
                    newItems[index] = {
                        ...targetItem,
                        code: String(res.value),
                        name: res.value === 'GF-9999' ? 'ของแถมทดแทน (Premium A)' : 'ของแถมทดแทน (Premium B)',
                        bo: 'N',
                        receiveQty: targetItem.orderQty,
                        stock: 99,
                    };
                    setItems(newItems);
                    void Swal.fire('สำเร็จ', 'เปลี่ยนรายการสินค้าเรียบร้อยแล้ว', 'success');
                }
            } else if (res.dismiss === Swal.DismissReason.cancel) {
                void Swal.fire('บันทึก', 'รอกดรับสินค้าเดิม (Back-Order)', 'info');
            }
        });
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
                    status: 'สำเร็จ',
                    total: items.reduce((sum, item) => sum + item.total, 0),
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

    const stepItems = [
        { id: 'info', title: 'ข้อมูลใบจัดสินค้า', subtitle: 'บันทึกรายละเอียดเอกสาร', isActive: entryTab === 'info', onClick: () => setEntryTab('info') },
        { id: 'items', title: 'รายการจ่ายสินค้า', subtitle: `${items.length} รายการ`, isActive: entryTab === 'items', onClick: () => setEntryTab('items') }
    ];

    const tools = (
        <div className="flex flex-col gap-3">
            <button 
                type="button"
                onClick={() => {
                    window.print();
                }}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-blue-500 hover:bg-blue-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors">
                        <TbPrinter size={18} />
                    </div>
                    <div>
                        <p className="text-[13px] font-medium text-zinc-700 group-hover:text-blue-700 leading-none">พิมพ์ใบจัดสินค้า</p>
                        <p className="text-[11px] text-zinc-500 mt-1.5 leading-none">พิมพ์เอกสารใบจัดสินค้า</p>
                    </div>
                </div>
            </button>
        </div>
    );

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
                <StepFormLayout
                    header={
                        <StickyFormHeader
                            title="บันทึกใบจ่ายสินค้าเข้าศูนย์บริการ (Picking Slip)"
                            icon={TbClipboardList}
                            onBack={() => setView('list')}
                            onSave={handleSave}
                            recorderName={currentUser}
                            recordDate={new Date().toLocaleString('th-TH')}
                            docNo={form.docNo}
                            docLabel="เลขที่ใบจ่ายสินค้า"
                            leftActions={null}
                        />
                    }
                    steps={stepItems}
                    tools={tools}
                >
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                        <div className="p-6">
                            {entryTab === 'info' ? (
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
                            ) : (
                                <div className="max-w-full">
                                    <PickingSlipItems
                                        items={items}
                                        onAddItem={handleAddItem}
                                        onRemoveItem={(id) => setItems(items.filter(it => it.id !== id))}
                                        handleSwapItem={handleSwapItem}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </StepFormLayout>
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
