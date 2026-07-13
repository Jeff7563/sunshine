/**
 * หน้า "ออกใบกำกับภาษี (ตัดสต็อก)" (Tax Invoice Page)
 * ทำหน้าที่จัดการการออกใบกำกับภาษีและตัดสต็อกสินค้า
 */
import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { TbPlus, TbDownload, TbFileInvoice, TbPrinter } from 'react-icons/tb';

// Components
import {
    BodyText, PageTitle
} from '@/features/premiums/components';
import { ScrollToTop, StepFormLayout } from '@/components/layout';
import { StickyFormHeader } from '@/features/premiums/components';
import TaxInvoiceList from './components/TaxInvoiceList';
import {
    TaxInvoiceForm,
    TaxInvoiceItemsView,
    TaxInvoiceAddItemModal,
    LookupModal,
} from './components';
import { useVatConfig } from '@/regionAPI/vat';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';

// Types & Constants
import {
    TaxInvoiceForm as TaxInvoiceFormType,
    TaxInvoiceLineItem,
    TaxInvoiceDocument,
    TaxInvoiceView,
    TaxInvoiceTab,
} from '@/regionAPI/pr/pr_product_return_tax_invoice/types';
import { INITIAL_TAX_INVOICE_FORM, REQUIRED_FIELDS } from '@/regionAPI/pr/pr_product_return_tax_invoice/constants';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses';
import { useCtmCustomers } from '@/regionAPI/ctm';

export default function TaxInvoicePageTemplate() {
    // API Data
    const { data: vatConfigs } = useVatConfig();
    const { data: systemUsers, fetchUsers } = useSystemUsers();

    // ตารางเลือกคลัง/ลูกค้าเคยเป็น array ว่าง — เปิดขึ้นมาแล้วไม่มีอะไรให้เลือก ต่อกับข้อมูลจริงแทน
    const { data: warehouses } = useStWarehouses();
    const { data: customers } = useCtmCustomers();

    const warehouseRows = useMemo(
        () =>
            (warehouses ?? []).map((w: any) => ({
                id: w.st_warehouses_id,
                code: w.warehouse_code,
                name: w.warehouse_name,
            })),
        [warehouses],
    );

    // backend ส่งคีย์เป็น camelCase (customer_to_json)
    const customerRows = useMemo(
        () =>
            (customers ?? []).map((c: any) => ({
                id: c.id,
                code: c.customerCode,
                name: `${c.namePrefix ?? ''}${c.firstName ?? ''} ${c.lastName ?? ''}`.trim() || c.fullName,
                taxId: c.taxId ?? '',
                address: '',
                level: c.customerGrade ?? '',
            })),
        [customers],
    );

    // Load users on mount
    useState(() => { fetchUsers(); });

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
    const [showSalesPersonLookup, setShowSalesPersonLookup] = useState(false);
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
            ...INITIAL_TAX_INVOICE_FORM,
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
                    createdDate: new Date().toISOString().split('T')[0] ?? '',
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

    const handleSelectSalesPerson = (user: any) => {
        updateForm({
            salesPerson: `${user.username}${user.first_name ? ' - ' + user.first_name : ''}${user.last_name ? ' ' + user.last_name : ''}`.trim(),
        });
        setShowSalesPersonLookup(false);
    };

    const handleImportExcel = () => {
        Swal.fire('แจ้งเตือน', 'การนำเข้าข้อมูลจาก Excel ยังไม่พร้อมใช้งาน', 'info');
    };

    const stepItems = [
        { id: 'info', title: 'ข้อมูลใบกำกับภาษี', subtitle: 'บันทึกรายละเอียดเอกสาร', isActive: entryTab === 'info', onClick: () => { setEntryTab('info'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
        { id: 'items', title: 'รายการสินค้า', subtitle: `${items.length} รายการ`, isActive: entryTab === 'items', onClick: () => { setEntryTab('items'); window.scrollTo({ top: 0, behavior: 'smooth' }); } }
    ];

    const tools = (
        <div className="flex flex-col gap-3">
            <input type="file" id="tax-excel-import" className="hidden" accept=".xlsx, .xls" onChange={handleImportExcel} />
            <button
                type="button"
                onClick={() => document.getElementById('tax-excel-import')?.click()}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-primary-text transition-colors">
                        <TbDownload size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">นำเข้าจาก Excel</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">อัปโหลดไฟล์ (.xlsx)</BodyText>
                    </div>
                </div>
            </button>
            <button
                type="button"
                onClick={() => Swal.fire('พิมพ์กำกับ', 'กำลังเตรียมไฟล์พิมพ์...', 'info')}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                        <TbPrinter size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-indigo-700">พิมพ์กำกับ</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">ออกเอกสารฉบับพิมพ์</BodyText>
                    </div>
                </div>
            </button>
        </div>
    );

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
                <StepFormLayout
                    header={
                        <StickyFormHeader
                            title={editingId ? 'แก้ไขใบกำกับภาษี' : 'สร้างใบกำกับภาษีใหม่'}
                            icon={TbFileInvoice}
                            onBack={() => setView('list')}
                            onSave={handleSaveDocument}
                            onNew={handleCreateNew}
                            onInquiry={() => Swal.fire('Inquiry', 'ฟังก์ชันสอบถามข้อมูลยังไม่พร้อมใช้งาน', 'info')}
                            onPrintTaxInvoice={() => Swal.fire('พิมพ์ใบกำกับ', 'กำลังเตรียมไฟล์พิมพ์...', 'info')}
                            recorderName="User"
                            recordDate={editingId ? (documents.find(d => d.id === editingId)?.createdDate || '') : new Date().toLocaleString('th-TH')}
                            docNo={form.invoiceNo || 'Auto Generated'}
                            docLabel="เลขที่เอกสาร"
                            leftActions={null}
                        />
                    }
                    steps={stepItems}
                    tools={tools}
                >
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                        {entryTab === 'items' && (
                            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
                                <div className="flex items-center gap-2 text-zinc-800">
                                    <TbPlus className="text-primary-500 w-6 h-6" /> <PageTitle>รายการสินค้า</PageTitle>
                                </div>
                                <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
                                    {editingId ? `View Mode / ${form.invoiceNo}` : 'รายการใหม่'}
                                </BodyText>
                            </div>
                        )}
                        <div className="p-6 md:p-10">
                        {entryTab === 'info' ? (
                            <div className="w-full mx-auto space-y-8">
                                <TaxInvoiceForm
                                    form={form}
                                    setForm={updateForm}
                                    vatConfigs={vatConfigs}
                                    onLookupWarehouse={() => setShowWarehouseLookup(true)}
                                    onLookupCustomer={() => setShowCustomerLookup(true)}
                                    onLookupSalesPerson={() => { fetchUsers(); setShowSalesPersonLookup(true); }}
                                />

                            </div>
                        ) : (
                            <TaxInvoiceItemsView
                                items={items}
                                onAddItem={() => { setEditingItem(null); setShowAddItemModal(true); }}
                                onRemoveItem={handleRemoveItem}
                                onEditItem={(item) => { setEditingItem(item); setShowAddItemModal(true); }}
                            />
                        )}
                        </div>
                    </div>
                </StepFormLayout>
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
                data={warehouseRows}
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
                data={customerRows}
                onSelect={handleSelectCustomer}
                onClose={() => setShowCustomerLookup(false)}
            />

            <LookupModal
                open={showSalesPersonLookup}
                title="เลือกพนักงานขาย"
                columns={[
                    { key: 'username', label: 'รหัสพนักงาน' },
                    { key: 'first_name', label: 'ชื่อ' },
                    { key: 'last_name', label: 'นามสกุล' },
                    { key: 'branch_name', label: 'สาขา' },
                ]}
                data={systemUsers}
                onSelect={handleSelectSalesPerson}
                onClose={() => setShowSalesPersonLookup(false)}
            />

            <ScrollToTop />
        </>
    );
}
