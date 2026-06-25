/**
 * Template สำหรับหน้า "บันทึก/ออกใบกำกับภาษี ค่าอื่นๆ (ไม่ตัดสต็อก)"
 */
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { TbFileInvoice, TbFileText, TbPlus, TbAlertTriangle, TbPrinter, TbEdit } from 'react-icons/tb';

// V4 Standard Components
import { 
    LookupModal, 
    BodyText,
    PageTitle,
    type LookupColumn 
} from '@/features/premiums/components';
import { ScrollToTop, StepFormLayout } from '@/components/layout';
import { StickyFormHeader } from '@/features/premiums/components';

// Sub-components
import ReturnHistory from './ReturnHistory';
import ReturnForm from './ReturnForm';
import ReturnItemsView, { type ReturnLineItem } from './ReturnItemsView';
import ReturnInquiryModal from './ReturnInquiryModal';
import { useVatConfig } from '@/regionAPI/vat';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';

// Shared
import {
    INITIAL_FORM,
    RETURN_RECORDS_UI_ONLY,
    DEMO_RETURN_ITEMS,
    type ReturnRecord,
    type ReturnFormType,
} from '../constants';
// Mock data removed - use API instead

const MOCK_BRANCHES: any[] = [];

const MOCK_CUSTOMERS = [
    { code: 'CUS001', name: 'บริษัท ABC จำกัด', taxId: '0123456789012', address: 'อ.เมือง จ.กรุงเทพ', level: '1' },
    { code: 'CUS002', name: 'บริษัท XYZ จำกัด', taxId: '0987654321098', address: 'อ.ดอนเมือง จ.กรุงเทพ', level: '2' },
    { code: 'CUS003', name: 'ร้านค้าทั่วไป', taxId: '1234567890123', address: 'อ.ไทรม้า จ.สมุทรสาคร', level: '0' },
];

interface ReturnPageTemplateProps {
    mode?: 'entry' | 'approve';
}

const ReturnPageTemplate: React.FC<ReturnPageTemplateProps> = ({ mode = 'entry' }) => {
    // API Data
    const { data: vatConfigs } = useVatConfig();
    const { data: systemUsers, fetchUsers } = useSystemUsers();

    // Load users on mount
    useState(() => { fetchUsers(); });

    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    const [records] = useState<ReturnRecord[]>(RETURN_RECORDS_UI_ONLY);
    const [form, setForm] = useState<ReturnFormType>({ ...INITIAL_FORM });
    const [items, setItems] = useState<ReturnLineItem[]>(DEMO_RETURN_ITEMS);

    // Lookup Modal States
    const [lookupState, setLookupState] = useState<{
        open: boolean;
        title: string;
        columns: LookupColumn[];
        data: any[];
        onSelect: (row: any) => void;
    }>({
        open: false,
        title: '',
        columns: [],
        data: [],
        onSelect: () => {},
    });

    const openLookup = (title: string, columns: LookupColumn[], data: any[], onSelect: (row: any) => void) => {
        setLookupState({ open: true, title, columns, data, onSelect });
    };

    const handleNew = () => {
        setEditingId(null);
        setForm({
            ...INITIAL_FORM,
            docNo: `RTN-${Date.now().toString().slice(-8)}`,
            taxInvoiceNo: `INV-${Date.now().toString().slice(-6)}`,
        });
        setItems([]);
        setEntryTab('info');
        setShowInquiryModal(false);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const loadRecord = (record: ReturnRecord) => {
        setEditingId(record.id);
        setForm({
            ...INITIAL_FORM,
            docNo: record.docNo,
            date: record.date,
            time: record.time,
            customerName: record.customerName ?? '',
            taxInvoiceNo: record.invoiceNo,
            status: record.status,
        });
        setItems(DEMO_RETURN_ITEMS);
        setEntryTab('info');
        setShowInquiryModal(false);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const submitRecord = () => {
        if (!form.branchCode || !form.customerName || !form.taxInvoiceNo) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน', 'warning');
            setEntryTab('info');
            return;
        }
        if (items.length === 0) {
            void Swal.fire('คำเตือน', 'กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ', 'warning');
            setEntryTab('items');
            return;
        }
        void Swal.fire({
            title: 'ยืนยันการบันทึกรายการ?',
            text: `คุณต้องการบันทึกใบกำกับภาษีเลขที่ ${form.taxInvoiceNo} ใช่หรือไม่?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยันการบันทึก',
            cancelButtonText: 'ยกเลิก',
        }).then(result => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    if (view === 'list') {
        return (
            <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
                <main className="flex-1">
                    <ReturnHistory
                        mode={mode}
                        records={records}
                        search={search}
                        setSearch={setSearch}
                        onNew={handleNew}
                        onRowClick={loadRecord}
                    />
                </main>
                <ScrollToTop />
            </div>
        );
    }

    const stepItems = [
        { id: 'info', title: 'รายละเอียดใบกำกับ', subtitle: 'บันทึกรายละเอียดเอกสาร', isActive: entryTab === 'info', onClick: () => { setEntryTab('info'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
        { id: 'items', title: 'รายการเบ็ดเตล็ด', subtitle: `${items.length} รายการ`, isActive: entryTab === 'items', onClick: () => { setEntryTab('items'); window.scrollTo({ top: 0, behavior: 'smooth' }); } }
    ];

    return (
        <>
            <StepFormLayout
                header={
                <StickyFormHeader
                    title="บันทึก/ออกใบกำกับภาษี ค่าอื่นๆ (ไม่ตัดสต็อก)"
                    icon={TbFileInvoice}
                    onBack={() => setView('list')}
                    onSave={submitRecord}
                    onNew={handleNew}
                    onInquiry={() => setShowInquiryModal(true)}
                    recorderName="แอดมิน"
                    recordDate={`${form.date} ${form.time}`}
                    docNo={form.docNo || 'AUTO'}
                    leftActions={null}
                />
            }
            steps={stepItems}
            tools={
                <div className="space-y-3">
                    <button
                        type="button"
                        onClick={() => {
                            setEntryTab('items');
                            setTimeout(() => window.print(), 100);
                        }}
                        className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                                <TbPrinter size={18} />
                            </div>
                            <div>
                                <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">พิมพ์กำกับ</BodyText>
                                <BodyText as="p" className="text-[11px] text-zinc-500">พิมพ์ใบกำกับภาษี</BodyText>
                            </div>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setEntryTab(entryTab === 'info' ? 'items' : 'info')}
                        className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                                <TbEdit size={18} />
                            </div>
                            <div>
                                <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">ปรับฟอร์ม</BodyText>
                                <BodyText as="p" className="text-[11px] text-zinc-500">สลับโหมดข้อมูล / รายการ</BodyText>
                            </div>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={handleNew}
                        className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                                <TbPlus size={18} />
                            </div>
                            <div>
                                <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">สร้างฟอร์ม</BodyText>
                                <BodyText as="p" className="text-[11px] text-zinc-500">สร้างเอกสารใหม่</BodyText>
                            </div>
                        </div>
                    </button>
                </div>
            }
        >
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">

                <div className="p-6 md:p-10">
                <div className="max-w-[1600px] mx-auto space-y-6">
                    {/* Warning Banner */}
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
                        <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 shrink-0">
                            <TbAlertTriangle size={24} />
                        </div>
                        <p className="text-sm font-bold text-amber-800">
                            ** รายการต่างๆที่บันทึกในหัวข้อนี้จะไม่มีการตัดสต็อก **
                        </p>
                    </div>

                    {entryTab === 'info' ? (
                        <ReturnForm
                            form={form}
                            setForm={patch => setForm(f => ({ ...f, ...patch }))}
                            vatConfigs={vatConfigs}
                            onLookupBranch={() => openLookup('เลือกสาขา', [{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อสาขา' }], MOCK_BRANCHES, row => setForm(f => ({ ...f, branchCode: row.code })))}
                            onLookupStaff={() => { fetchUsers(); openLookup('เลือกพนักงาน', [{ key: 'username', label: 'รหัสพนักงาน' }, { key: 'first_name', label: 'ชื่อ' }, { key: 'last_name', label: 'นามสกุล' }, { key: 'branch_name', label: 'สาขา' }], systemUsers, row => setForm(f => ({ ...f, staffCode: row.username }))); }}
                            onLookupCustomer={() => openLookup('เลือกลูกค้า', [{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อลูกค้า' }], MOCK_CUSTOMERS, row => setForm(f => ({ ...f, customerCode: row.code, customerName: row.name, salesLevel: row.level || '0' })))}
                            onLookupInvoice={() => openLookup('เลือกใบกำกับเดิม', [{ key: 'invoiceNo', label: 'เลขที่ใบกำกับ' }], [], row => setForm(f => ({ ...f, taxInvoiceNo: row.invoiceNo })))}
                        />
                    ) : (
                        <ReturnItemsView
                            items={items}
                            onAddItem={() => { setEntryTab('info'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        />
                    )}
                </div>
                </div>
            </div>
        </StepFormLayout>

            <LookupModal
                open={lookupState.open}
                title={lookupState.title}
                columns={lookupState.columns}
                data={lookupState.data}
                onSelect={(row) => { lookupState.onSelect(row); setLookupState(prev => ({ ...prev, open: false })); }}
                onClose={() => setLookupState(prev => ({ ...prev, open: false }))}
            />

            <ReturnInquiryModal
                isOpen={showInquiryModal}
                onClose={() => setShowInquiryModal(false)}
                records={records}
                onSelect={loadRecord}
                searchQuery="" setSearchQuery={() => {}} searchType="docNo" setSearchType={() => {}}
            />

            <ScrollToTop />
        </>
    );
};

export default ReturnPageTemplate;
