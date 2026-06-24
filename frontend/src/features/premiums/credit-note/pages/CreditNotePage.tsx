/**
 * หน้า "บันทึกรับของคืนจากลูกค้า/ออกใบลดหนี้" (Credit Note Page)
 * ทำหน้าที่จัดการการบันทึกรับคืนสินค้าและออกใบลดหนี้
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { TbList, TbTruckReturn } from 'react-icons/tb';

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
                    tools={<></>}
                >
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-zinc-800">
                                {entryTab === 'info' ? (
                                    <><TbTruckReturn className="text-primary-500 w-6 h-6" /> <PageTitle>ข้อมูลเอกสารใบลดหนี้</PageTitle></>
                                ) : (
                                    <><TbList className="text-primary-500 w-6 h-6" /> <PageTitle>รายการรับคืน</PageTitle></>
                                )}
                            </div>
                            <div className="flex items-center gap-3">
                                <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
                                    รายการใหม่
                                </BodyText>
                            </div>
                        </div>
                        <div className="p-6">
                            {entryTab === 'info' ? (
                                <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                                    <div className="lg:col-span-9 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                                        <CreditNoteForm form={form} setForm={setForm} vatConfigs={vatConfigs} />
                                    </div>
                                    <div className="lg:col-span-3">
                                        <CreditNoteSidebar form={form} setForm={setForm} />
                                    </div>
                                </div>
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
