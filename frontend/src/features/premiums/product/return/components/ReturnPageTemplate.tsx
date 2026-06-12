/**
 * Template สำหรับหน้า "บันทึก/ออกใบกำกับภาษี ค่าอื่นๆ (ไม่ตัดสต็อก)"
 */
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { TbFileInvoice, TbFileText, TbPlus, TbAlertTriangle } from 'react-icons/tb';

// V4 Standard Components
import { 
    ScrollToTop, 
    StickyFormHeader, 
    LookupModal, 
    PageHeader,
    DashboardMainTable,
    type LookupColumn 
} from '@/features/premiums/components';
import { FormCard } from '@/components/forms/FormLayout';
import { LineTabs } from '@/components/navigation/LineTabs';

// Sub-components
import ReturnForm from './ReturnForm';
import ReturnItemsView, { type ReturnLineItem } from './ReturnItemsView';
import ReturnInquiryModal from './ReturnInquiryModal';

// Shared
import {
    INITIAL_FORM,
    RETURN_RECORDS_UI_ONLY,
    DEMO_RETURN_ITEMS,
    type ReturnRecord,
    type ReturnFormType,
} from '../constants';
import { MOCK_BRANCHES, MOCK_EMPLOYEES } from '@/features/premiums/mockData';

const MOCK_CUSTOMERS = [
    { code: 'CUS001', name: 'บริษัท ABC จำกัด', taxId: '0123456789012', address: 'อ.เมือง จ.กรุงเทพ', level: '1' },
    { code: 'CUS002', name: 'บริษัท XYZ จำกัด', taxId: '0987654321098', address: 'อ.ดอนเมือง จ.กรุงเทพ', level: '2' },
    { code: 'CUS003', name: 'ร้านค้าทั่วไป', taxId: '1234567890123', address: 'อ.ไทรม้า จ.สมุทรสาคร', level: '0' },
];

interface ReturnPageTemplateProps {
    mode?: 'entry' | 'approve';
}

const ReturnPageTemplate: React.FC<ReturnPageTemplateProps> = ({ mode = 'entry' }) => {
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

    const isApproveMode = mode === 'approve';
    const isReadOnly = isApproveMode;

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
        const filtered = records.filter(
            r =>
                r.docNo.toLowerCase().includes(search.toLowerCase()) ||
                (r.customerName?.toLowerCase().includes(search.toLowerCase()) ?? false)
        );

        return (
            <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans p-8 animate-in fade-in duration-700">
                <div className="max-w-[1600px] mx-auto space-y-8 w-full">
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <PageHeader
                            icon={TbFileInvoice}
                            title="บันทึก/ออกใบกำกับภาษี ค่าอื่นๆ (ไม่ตัดสต็อก)"
                            onBack={() => window.history.back()}
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'ใบกำกับภาษีค่าอื่นๆ', active: true },
                            ]}
                        />
                    </div>

                    <DashboardMainTable
                        title="รายการใบกำกับภาษีค่าอื่นๆล่าสุด"
                        subtitle="RECENT TAX INVOICES (OTHER CHARGES)"
                        icon={TbFileText}
                        data={filtered}
                        searchConfig={{
                            value: search,
                            onChange: setSearch,
                            placeholder: "ค้นหาเลขที่เอกสาร, ชื่อลูกค้า..."
                        }}
                        columns={[
                            { header: 'เลขที่เอกสาร', key: 'docNo', className: 'text-orange-600 font-bold' },
                            { header: 'วันที่/เวลา', render: r => <div>{r.date} <span className="text-[10px] block text-slate-400">{r.time}</span></div> },
                            { header: 'ชื่อลูกค้า', key: 'customerName' },
                            { header: 'เลขที่ใบกำกับ', key: 'invoiceNo' },
                            { header: 'ยอดรวม', render: r => <span className="font-bold">฿{r.amount.toLocaleString()}</span>, align: 'right' },
                            { header: 'สถานะ', render: r => <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold border border-emerald-100">{r.status}</span>, align: 'center' },
                        ]}
                        onRowClick={loadRecord}
                        headerActions={
                            <button onClick={handleNew} className="flex items-center gap-2 px-6 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-black transition-all shadow-sm">
                                <TbPlus size={18} /> สร้างใบกำกับใหม่
                            </button>
                        }
                    />
                </div>
                <ScrollToTop />
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans animate-in fade-in duration-700">
            <StickyFormHeader
                title="บันทึก/ออกใบกำกับภาษี ค่าอื่นๆ (ไม่ตัดสต็อก)"
                icon={TbFileInvoice}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ใบกำกับภาษีค่าอื่นๆ', onClick: () => setView('list') },
                    { label: editingId ? 'แก้ไขเอกสาร' : 'สร้างเอกสารใหม่', active: true },
                ]}
                onBack={() => setView('list')}
                onSave={submitRecord}
                onNew={handleNew}
                onInquiry={() => setShowInquiryModal(true)}
                recorderName="แอดมิน"
                recordDate={`${form.date} ${form.time}`}
                docNo={form.docNo || 'AUTO'}
                topOffset="top-[64px]"
            />

            <LineTabs
                tabs={[
                    { id: 'info', label: 'รายละเอียดใบกำกับ', icon: TbFileText },
                    { id: 'items', label: 'รายการเบ็ดเตล็ด', icon: TbPlus, badge: items.length },
                ]}
                activeTab={entryTab}
                onChange={(id) => { setEntryTab(id as any); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            />

            <main className="flex-1 p-6 md:p-10 overflow-auto">
                <div className="w-full mx-auto space-y-6">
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
                            onLookupBranch={() => openLookup('เลือกสาขา', [{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อสาขา' }], MOCK_BRANCHES, row => setForm(f => ({ ...f, branchCode: row.code })))}
                            onLookupStaff={() => openLookup('เลือกพนักงาน', [{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อพนักงาน' }], MOCK_EMPLOYEES, row => setForm(f => ({ ...f, staffCode: row.code })))}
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
            </main>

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
        </div>
    );
};

export default ReturnPageTemplate;
