/**
 * หน้า "บันทึกรับของคืนจากลูกค้า/ออกใบลดหนี้" (Credit Note Page)
 * ทำหน้าที่จัดการการบันทึกรับคืนสินค้าและออกใบลดหนี้
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { TbList, TbTruckReturn, TbPrinter } from 'react-icons/tb';

// Components
import {
    PageTitle, BodyText
} from '@/features/premiums/components';
import { ScrollToTop, StepFormLayout } from '@/components/layout';
import { StickyFormHeader } from '@/features/premiums/components';
// Removed usePresence and ActiveUserPresence imports
import CreditNoteList from '../components/CreditNoteList';
import CreditNoteForm from '../components/CreditNoteForm';
import CreditNoteSidebar from '../components/CreditNoteSidebar';
import { useVatConfig } from '@/regionAPI/vat';

import CreditNoteItemsTable, { CreditNoteItem } from '../components/CreditNoteItemsTable';

const INITIAL_FORM = {
    docNo: 'CN-' + Date.now().toString().slice(-6),
    branch: '',        // og_branch_code
    branchName: '',    // og_branch_name (display)
    branchId: null as number | null,  // og_branch_id
    invoiceNo: '',
    invoiceDate: '',
    employeeCode: '',
    employeeName: '',  // first_name + last_name (display)
    jobNo: '',
    returnDate: new Date().toISOString().split('T')[0],
    customerCode: '',
    creditNoteNo: '',
    dueDate: '',
    returnNoteNo: '',
    vatRate: 7,
    creditNoteDate: '',
    reason: '',
    paymentType: 'cash',
    vatType: 'inc' as 'inc' | 'ex',
    remark: '',
    specialDiscount: 0
};

export default function CreditNotePage() {
    const currentUser = (localStorage.getItem('userName') || localStorage.getItem('user_name') || 'ผู้ใช้งาน');
    // API Data
    const { data: vatConfigs } = useVatConfig();

    // View States
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');

    // Data States
    const [records] = useState<any[]>([
        { id: 1, docNo: 'CN-26050001', returnDate: '2026-05-15', customerName: 'นายสมชาย ใจดี', reason: 'สินค้าชำรุด' }
    ]);
    const [form, setForm] = useState(INITIAL_FORM);
    const [items, setItems] = useState<CreditNoteItem[]>([]);

    // Handlers
    const handleSave = () => {
        Swal.fire('บันทึก', 'บันทึกข้อมูลใบลดหนี้สำเร็จ', 'success');
        setView('list');
    };

    const handleNew = () => {
        setForm(INITIAL_FORM);
        setItems([]);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEdit = (record: any) => {
        setForm({ ...INITIAL_FORM, ...record });
        setItems([]); // In real app, fetch items from API
        setView('entry');
    };

    const stepItems = [
        { id: 'info', title: 'ข้อมูลเอกสารใบลดหนี้', subtitle: 'บันทึกรายละเอียดเอกสาร', isActive: entryTab === 'info', onClick: () => setEntryTab('info') },
        { id: 'items', title: 'รายการรับคืน', subtitle: `${items.length} รายการ`, isActive: entryTab === 'items', onClick: () => setEntryTab('items') }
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
                        <p className="text-[13px] font-medium text-zinc-700 group-hover:text-blue-700 leading-none">พิมพ์ใบส่งสินค้าคืน</p>
                        <p className="text-[11px] text-zinc-500 mt-1.5 leading-none">พิมพ์เอกสารใบส่งสินค้าคืน</p>
                    </div>
                </div>
            </button>
        </div>
    );

    return (
        <>
            {view === 'list' ? (
                <CreditNoteList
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
                            title="บันทึกรับของคืนจากลูกค้า/ออกใบลดหนี้"
                            icon={TbTruckReturn}
                            onBack={() => setView('list')}
                            onSave={handleSave}
                            recorderName="User"
                            recordDate={new Date().toLocaleString('th-TH')}
                            docNo={form.docNo}
                            docLabel="เลขที่ใบลดหนี้"
                            leftActions={null}
                        />
                    }
                    steps={stepItems}
                    tools={tools}
                >
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                        <div className="p-6">
                            {entryTab === 'info' ? (
                                <CreditNoteForm form={form} setForm={setForm} vatConfigs={vatConfigs} />
                            ) : (
                                <div className="max-w-full">
                                    <CreditNoteItemsTable 
                                        items={items}
                                        specialDiscount={form.specialDiscount}
                                        onSpecialDiscountChange={(val) => setForm({ ...form, specialDiscount: val })}
                                        onAddItem={() => {}}
                                        onEditItem={() => {}}
                                        onRemoveItem={(id) => setItems(items.filter(it => it.id !== id))}
                                        vatRate={form.vatRate}
                                        vatType={form.vatType}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </StepFormLayout>
            )}
            <ScrollToTop />
        </>
    );
}
