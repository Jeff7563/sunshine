/**
 * หน้า "บันทึกรับของคืนจากลูกค้า/ออกใบลดหนี้" (Credit Note Page)
 * ทำหน้าที่จัดการการบันทึกรับคืนสินค้าและออกใบลดหนี้
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { TbFileText, TbFileInvoice, TbList, TbTruckReturn } from 'react-icons/tb';

// Components
import {
    StickyFormHeader, ScrollToTop, PageTitle, SectionTitle, BodyText
} from '@/features/premiums/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import CreditNoteList from '../components/CreditNoteList';
import CreditNoteForm from '../components/CreditNoteForm';
import CreditNoteSidebar from '../components/CreditNoteSidebar';

import CreditNoteItemsTable, { CreditNoteItem } from '../components/CreditNoteItemsTable';

const INITIAL_FORM = {
    docNo: 'CN-' + Date.now().toString().slice(-6),
    branch: '',
    invoiceNo: '',
    invoiceDate: '',
    employeeCode: '',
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
    // View States
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');

    // Data States
    const [records, setRecords] = useState<any[]>([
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
                <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans animate-in fade-in duration-700">
                    <StickyFormHeader
                        title="บันทึกรับของคืนจากลูกค้า/ออกใบลดหนี้"
                        icon={TbTruckReturn}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ใบลดหนี้', onClick: () => setView('list') },
                            { label: 'แบบฟอร์มบันทึก', active: true }
                        ]}
                        onBack={() => setView('list')}
                        onSave={handleSave}
                        onExit={() => setView('list')}
                        recorderName="User"
                        recordDate={new Date().toLocaleString('th-TH')}
                        docNo={form.docNo}
                        docLabel="เลขที่ใบลดหนี้"
                        topOffset="top-[64px]"
                    />

                    <LineTabs
                        tabs={[
                            { id: 'info', label: 'ข้อมูลเอกสาร', icon: TbFileText },
                            { id: 'items', label: 'รายการรับคืน', icon: TbList, badge: items.length },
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
                                    <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50">
                                        <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                                            <TbTruckReturn size={32} />
                                        </div>
                                        <div>
                                            <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">
                                                ข้อมูลเอกสารใบลดหนี้
                                            </SectionTitle>
                                            <BodyText className="text-xs font-medium text-slate-400 uppercase tracking-wider mt-1 italic">
                                                Credit Note Header Information
                                            </BodyText>
                                        </div>
                                    </div>
                                    <CreditNoteForm form={form} setForm={setForm} />
                                </div>
                                <div className="lg:col-span-4">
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
                    </main>
                </div>
            )}
            <ScrollToTop />
        </>
    );
}
