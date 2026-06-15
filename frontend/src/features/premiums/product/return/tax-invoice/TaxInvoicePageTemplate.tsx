/**
 * หน้า "ออกใบกำกับภาษี (ตัดสต็อก)" (Tax Invoice Page)
 * ทำหน้าที่จัดการการออกใบกำกับภาษีและตัดสต็อกสินค้า
 */
import { useState, useCallback } from 'react';
import Swal from 'sweetalert2';
import { TbFileText, TbPlus, TbDownload, TbFileInvoice } from 'react-icons/tb';

// Components
import {
    StickyFormHeader, SectionTitle, BodyText, ScrollToTop
} from '@/features/premiums/components';
import { FormCard } from '@/components/forms/FormLayout';
import { LineTabs } from '@/components/navigation/LineTabs';
import TaxInvoiceList from './components/TaxInvoiceList';
import {
    TaxInvoiceForm,
    TaxInvoiceItemsView,
    TaxInvoiceAddItemModal,
    LookupModal,
} from './components';

// Types & Constants
import {
    TaxInvoiceForm as TaxInvoiceFormType,
    TaxInvoiceLineItem,
    TaxInvoiceDocument,
    TaxInvoiceView,
    TaxInvoiceTab,
} from './types';
import { INITIAL_TAX_INVOICE_FORM, REQUIRED_FIELDS } from './constants';

// Mock data for demo
const MOCK_WAREHOUSES = [
    { id: 1, name: 'คลังเก็บสินค้าหลัก', code: 'WH001' },
    { id: 2, name: 'คลังเก็บสินค้ากิจกรรม', code: 'WH002' },
    { id: 3, name: 'คลังเก็บสินค้าออนไลน์', code: 'WH003' },
];

const MOCK_CUSTOMERS = [
    { id: 1, code: 'CUS001', name: 'บริษัท ABC จำกัด', taxId: '0123456789012', address: 'อ.เมือง จ.กรุงเทพ', level: '1' },
    { id: 2, code: 'CUS002', name: 'บริษัท XYZ จำกัด', taxId: '0987654321098', address: 'อ.ดอนเมือง จ.กรุงเทพ', level: '2' },
    { id: 3, code: 'CUS003', name: 'ร้านค้าทั่วไป', taxId: '1234567890123', address: 'อ.ไทรม้า จ.สมุทรสาคร', level: '0' },
];

export default function TaxInvoicePageTemplate() {
    // View States
    const [view, setView] = useState<TaxInvoiceView>('list');
    const [entryTab, setEntryTab] = useState<TaxInvoiceTab>('info');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [search, setSearch] = useState('');

    // Data States
    const [form, setForm] = useState<TaxInvoiceFormType>(INITIAL_TAX_INVOICE_FORM);
    const [items, setItems] = useState<TaxInvoiceLineItem[]>([]);
    const [documents, setDocuments] = useState<TaxInvoiceDocument[]>([]);

    // Modal states
    const [showAddItemModal, setShowAddItemModal] = useState(false);
    const [showWarehouseLookup, setShowWarehouseLookup] = useState(false);
    const [showCustomerLookup, setShowCustomerLookup] = useState(false);
    const [editingItem, setEditingItem] = useState<TaxInvoiceLineItem | null>(null);

    // Form state setter
    const updateForm = (updates: Partial<TaxInvoiceFormType>) => {
        setForm(prev => ({ ...prev, ...updates }));
    };

    // Validation
    const validateForm = (): boolean => {
        const emptyFields = REQUIRED_FIELDS.filter(
            (field) => !form[field as keyof TaxInvoiceFormType]
        );

        if (emptyFields.length > 0) {
            setEntryTab('info');
            Swal.fire({
                icon: 'warning',
                title: 'ข้อมูลไม่ครบ',
                html: `กรุณากรอกข้อมูลที่จำเป็นให้ครบก่อนบันทึก<br/><span class="text-slate-500 text-sm">${emptyFields.join(', ')}</span>`,
                confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316'
            });
            return false;
        }

        if (items.length === 0) {
            Swal.fire('คำเตือน', 'กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ', 'warning');
            return false;
        }

        return true;
    };

    // Handlers
    const handleCreateNew = () => {
        setForm({
            ...INITIAL_TAX_INVOICE_FORM,
            docNo: `INV-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
        });
        setItems([]);
        setEditingId(null);
        setEntryTab('info');
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEditDocument = (doc: TaxInvoiceDocument) => {
        setEditingId(doc.id);
        // Map back to form structure - keeping existing data as requested
        setForm({
            docNo: doc.docNo,
            date: doc.date,
            time: '08:00', // Mock time as it's not in doc
            warehouse: doc.warehouse,
            customerName: doc.customerName,
            customerAddress: '', // doc doesn't have address
            customerTaxId: '', // doc doesn't have taxId
            invoiceRefNo: '',
            invoiceRefDate: '',
            documentType: 'tax-invoice',
            vatOption: doc.vatAmount > 0 ? 'include' : 'exclude',
            remarkHeader: '',
        });
        setItems(doc.invoiceItems);
        setEntryTab('info');
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSaveDocument = async () => {
        if (!validateForm()) return;

        const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
        const vatAmount = form.vatOption === 'include' ? totalAmount * 0.07 : 0;

        Swal.fire({
            title: 'ยืนยันการบันทึก',
            text: 'คุณต้องการบันทึกใบกำกับภาษีนี้ใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
            confirmButtonText: 'บันทึกรายการ',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                const newDoc: TaxInvoiceDocument = {
                    id: editingId || Date.now(),
                    docNo: form.docNo,
                    date: form.date,
                    customerName: form.customerName,
                    warehouse: form.warehouse,
                    totalAmount,
                    vatAmount,
                    status: 'draft',
                    createdDate: new Date().toISOString().split('T')[0],
                    createdBy: 'User',
                    invoiceItems: items,
                };

                if (editingId) {
                    setDocuments(documents.map((d) => (d.id === editingId ? newDoc : d)));
                } else {
                    setDocuments([newDoc, ...documents]);
                }

                Swal.fire('สำเร็จ', 'บันทึกใบกำกับภาษีเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    const handleDeleteDocument = (id: number) => {
        Swal.fire({
            title: 'ยืนยันการลบ',
            text: 'คุณต้องการลบใบกำกับภาษีนี้ใช่หรือไม่?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'ลบข้อมูล'
        }).then((res) => {
            if (res.isConfirmed) {
                setDocuments(documents.filter(d => d.id !== id));
                Swal.fire('ลบแล้ว', 'ลบข้อมูลเรียบร้อยแล้ว', 'success');
            }
        });
    };

    const handleCancelEntry = () => {
        Swal.fire({
            title: 'ยืนยันการยกเลิก',
            text: 'ข้อมูลที่ยังไม่บันทึกจะหายไป',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
            confirmButtonText: 'ยกเลิก',
            cancelButtonText: 'กลับ',
        }).then((result) => {
            if (result.isConfirmed) {
                setView('list');
            }
        });
    };

    const handleAddItem = (newItem: Omit<TaxInvoiceLineItem, 'id'>) => {
        if (editingItem) {
            setItems(items.map(it => it.id === editingItem.id ? { ...newItem, id: editingItem.id } : it));
            setEditingItem(null);
        } else {
            const item: TaxInvoiceLineItem = {
                ...newItem,
                id: Date.now(),
            };
            setItems([...items, item]);
        }
    };

    const handleRemoveItem = (id: number) => {
        setItems(items.filter((item) => item.id !== id));
    };

    const handleSelectWarehouse = (warehouse: any) => {
        updateForm({ warehouse: warehouse.name });
        setShowWarehouseLookup(false);
    };

    const handleSelectCustomer = (customer: any) => {
        updateForm({
            customerCode: customer.code,
            customerName: customer.name,
            customerTaxId: customer.taxId,
            customerAddress: customer.address,
            salesLevel: customer.level,
        });
        setShowCustomerLookup(false);
    };

    const handleImportExcel = () => {
        Swal.fire('สำเร็จ', 'นำเข้าข้อมูลจาก Excel เรียบร้อยแล้ว (Mock)', 'success');
    };

    return (
        <>
            {view === 'list' ? (
                <TaxInvoiceList
                    records={documents}
                    search={search}
                    setSearch={setSearch}
                    setView={setView}
                    onEdit={handleEditDocument}
                    onDelete={handleDeleteDocument}
                    onBack={() => window.history.back()}
                />
            ) : (
                <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans animate-in fade-in duration-700">
                    <StickyFormHeader
                        title={editingId ? 'แก้ไขใบกำกับภาษี' : 'สร้างใบกำกับภาษีใหม่'}
                        icon={TbFileInvoice}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ออกใบกำกับภาษี', onClick: () => setView('list') },
                            { label: 'แบบฟอร์มบันทึก', active: true }
                        ]}
                        onBack={() => setView('list')}
                        onSave={handleSaveDocument}
                        onExit={() => setView('list')}
                        onNew={handleCreateNew}
                        onInquiry={() => Swal.fire('Inquiry', 'ฟังก์ชันสอบถามข้อมูล (Mock)', 'info')}
                        onReceivePayment={() => Swal.fire('รับชำระ', 'ฟังก์ชันรับชำระเงิน (Mock)', 'success')}
                        onPrintTaxInvoice={() => Swal.fire('พิมพ์ใบกำกับ', 'กำลังเตรียมไฟล์พิมพ์... (Mock)', 'info')}
                        recorderName="User"
                        recordDate={editingId ? (documents.find(d => d.id === editingId)?.createdDate || '') : new Date().toLocaleString('th-TH')}
                        docNo={form.invoiceNo || 'Auto Generated'}
                        docLabel="เลขที่เอกสาร"
                        topOffset="top-[64px]"
                    />

                    <LineTabs
                        tabs={[
                            { id: 'info', label: 'ข้อมูลใบกำกับภาษี', icon: TbFileText },
                            { id: 'items', label: 'รายการสินค้า', icon: TbPlus, badge: items.length },
                        ]}
                        activeTab={entryTab}
                        onChange={(tabId) => {
                            setEntryTab(tabId as TaxInvoiceTab);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                    />

                    <main className="flex-1 p-6 md:p-10 overflow-auto">
                        {entryTab === 'info' ? (
                            <div className="w-full mx-auto space-y-8">
                                <TaxInvoiceForm
                                    form={form}
                                    setForm={updateForm}
                                    onLookupWarehouse={() => setShowWarehouseLookup(true)}
                                    onLookupCustomer={() => setShowCustomerLookup(true)}
                                />

                                <div className="flex flex-col gap-3 pt-8 border-t border-slate-100 mt-8 relative z-10">
                                    <label className="w-full max-w-xs py-4 bg-primary-500 text-white rounded-2xl text-sm font-medium hover:bg-black transition-all shadow-sm flex items-center justify-center gap-3 cursor-pointer active:scale-95">
                                        <TbDownload size={20} /> นำเข้าข้อมูลจาก Excel
                                        <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleImportExcel} />
                                    </label>
                                </div>
                            </div>
                        ) : (
                            <TaxInvoiceItemsView
                                items={items}
                                onAddItem={() => { setEditingItem(null); setShowAddItemModal(true); }}
                                onRemoveItem={handleRemoveItem}
                                onEditItem={(item) => { setEditingItem(item); setShowAddItemModal(true); }}
                            />
                        )}
                    </main>
                </div>
            )}

            <TaxInvoiceAddItemModal
                isOpen={showAddItemModal}
                onClose={() => setShowAddItemModal(false)}
                onAdd={handleAddItem}
                editingItem={editingItem || undefined}
            />

            <LookupModal
                open={showWarehouseLookup}
                title="เลือกที่เก็บ"
                columns={[
                    { key: 'code', label: 'รหัส' },
                    { key: 'name', label: 'ชื่อ' },
                ]}
                data={MOCK_WAREHOUSES}
                onSelect={handleSelectWarehouse}
                onClose={() => setShowWarehouseLookup(false)}
            />

            <LookupModal
                open={showCustomerLookup}
                title="เลือกลูกค้า"
                columns={[
                    { key: 'code', label: 'รหัสลูกค้า' },
                    { key: 'name', label: 'ชื่อลูกค้า' },
                    { key: 'taxId', label: 'เลขประจำตัวผู้เสียภาษี' },
                    { key: 'address', label: 'ที่อยู่' },
                ]}
                data={MOCK_CUSTOMERS}
                onSelect={handleSelectCustomer}
                onClose={() => setShowCustomerLookup(false)}
            />

            <ScrollToTop />
        </>
    );
}
