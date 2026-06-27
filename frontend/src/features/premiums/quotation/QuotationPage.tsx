/**
 * หน้า "บันทึกใบเสนอราคา" (Quotation Page)
 * ใช้ StepFormLayout ตามมาตรฐาน PremiumsReceivePage
 */
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import {
    TbFileDescription,
    TbFolder,
    TbSearch,
} from 'react-icons/tb';
import { StepFormLayout, ScrollToTop } from '@/components/layout';
import { StickyFormHeader } from '@/features/premiums/components';
import QuotationHistory from './components/QuotationHistory';
import QuotationItemsTable from './components/QuotationItemsTable';

// ─── types ───────────────────────────────────────────────────────────────────
export interface QuotationItem {
    id: number;
    productCode: string;
    productName: string;
    stock?: number;
    qtyOrder: number;
    qtyReceive: number;
    net: number;
    pricePerUnit: number;
    disc1: number;
    disc2: number;
    disc3: number;
    otherDisc: number;
    netPricePerUnit: number;
    totalPrice: number;
}

const INITIAL_FORM = {
    docNo: `QT-${Date.now().toString().slice(-6)}`,
    branch: '',
    staffCode: '',
    staffName: '',
    customerCode: '',
    customerName: '',
    quoteDate: new Date().toISOString().split('T')[0],
    quoteNo: '',
    discountPercent: 0,
    salesLevel: '',
    vatRate: 7,
    remark: '',
    vatType: 'include' as 'include' | 'exclude',
};

const MOCK_BRANCHES: string[] = [];
const MOCK_STAFF: Array<{ code: string; name: string }> = [];
const MOCK_CUSTOMERS: Array<{ code: string; name: string }> = [];
const MOCK_PRODUCTS: Record<string, string> = {};

export default function QuotationPage() {
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [activeStep, setActiveStep] = useState<'header' | 'items'>('header');

    const [records, setRecords] = useState<any[]>([]);
    const [form, setForm] = useState(INITIAL_FORM);
    const [items, setItems] = useState<QuotationItem[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [showAddItem, setShowAddItem] = useState(false);

    // item modal state
    const [showItemModal, setShowItemModal] = useState(false);
    const [editingItem, setEditingItem] = useState<QuotationItem | null>(null);
    const [itemForm, setItemForm] = useState({
        productCode: '',
        productName: '',
        qtyOrder: 1,
        qtyReceive: 0,
        net: 0,
        pricePerUnit: 0,
        disc1: 0,
        disc2: 0,
        disc3: 0,
        otherDisc: 0,
    });

    // ─── lookup helpers ───────────────────────────────────────────────────────
    const lookupBranch = () => {
        void Swal.fire({
            title: 'เลือกสาขา',
            html: MOCK_BRANCHES.map((b, i) => `<button class="swal2-confirm swal2-styled" style="margin:4px;font-size:13px" onclick="Swal.clickConfirm()" data-idx="${i}">${b}</button>`).join(''),
            showConfirmButton: false,
            showCancelButton: true,
            cancelButtonText: 'ยกเลิก',
        }).then(() => {});
        // simplified — just pick first for demo
        setForm(prev => ({ ...prev, branch: MOCK_BRANCHES[0] || '' }));
    };

    const lookupStaff = () => {
        const staff = MOCK_STAFF[0];
        if (!staff) return;
        setForm(prev => ({ ...prev, staffCode: staff.code, staffName: staff.name }));
    };

    const lookupCustomer = () => {
        const cust = MOCK_CUSTOMERS[0];
        if (!cust) return;
        setForm(prev => ({ ...prev, customerCode: cust.code, customerName: cust.name }));
    };

    // ─── computed totals ──────────────────────────────────────────────────────
    const subTotal = items.reduce((s, i) => s + i.totalPrice, 0);
    const vatAmount = form.vatType === 'include'
        ? subTotal * form.vatRate / (100 + form.vatRate)
        : subTotal * form.vatRate / 100;
    const totalBeforeDisc = subTotal;
    const discAmount = totalBeforeDisc * form.discountPercent / 100;
    const remaining = totalBeforeDisc - discAmount;
    const totalWithVat = form.vatType === 'include' ? remaining : remaining + vatAmount;

    const calcNetPricePerUnit = (p: typeof itemForm) => {
        let price = p.pricePerUnit;
        price = price * (1 - p.disc1 / 100);
        price = price * (1 - p.disc2 / 100);
        price = price * (1 - p.disc3 / 100);
        price = price - p.otherDisc;
        return Math.max(0, price);
    };

    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่ใบเสนอ': r.docNo,
            'วันที่เสนอ': r.quoteDate,
            'รหัสลูกค้า': r.customerCode,
            'ชื่อลูกค้า': r.customerName,
            'ยอดรวม': r.totalPrice ?? 0,
            'สถานะ': r.status || 'บันทึกแล้ว',
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, 'quotation-history.xlsx');
    };

    // ─── handlers ─────────────────────────────────────────────────────────────
    const handleNew = () => {
        setForm({ ...INITIAL_FORM, docNo: `QT-${Date.now().toString().slice(-6)}` });
        setItems([]);
        setEditingId(null);
        setShowAddItem(false);
        setActiveStep('header');
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEdit = (record: any) => {
        setEditingId(record.id);
        setForm({ ...INITIAL_FORM, ...record });
        setItems(record.items || []);
        setActiveStep('header');
        setView('entry');
    };

    const handleSave = () => {
        if (!form.branch || !form.customerCode) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกสาขาและรหัสลูกค้า', 'warning');
            setActiveStep('header');
            return;
        }
        void Swal.fire({
            title: 'ยืนยันการบันทึก',
            text: 'บันทึกใบเสนอราคาใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'บันทึก',
            cancelButtonText: 'ยกเลิก',
            confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
        }).then(res => {
            if (res.isConfirmed) {
                const newRec = {
                    ...form,
                    id: editingId || Date.now(),
                    items,
                    totalPrice: totalWithVat,
                    total: totalWithVat,
                    status: 'บันทึกแล้ว',
                };
                if (editingId) {
                    setRecords(rs => rs.map(r => r.id === editingId ? newRec : r));
                } else {
                    setRecords(rs => [newRec, ...rs]);
                }
                void Swal.fire('สำเร็จ', 'บันทึกใบเสนอราคาเรียบร้อย', 'success');
                setView('list');
            }
        });
    };

    const openAddItem = () => {
        setEditingItem(null);
        setItemForm({ productCode: '', productName: '', qtyOrder: 1, qtyReceive: 0, net: 0, pricePerUnit: 0, disc1: 0, disc2: 0, disc3: 0, otherDisc: 0 });
        setShowItemModal(true);
    };

    const openEditItem = (item: QuotationItem) => {
        setEditingItem(item);
        setItemForm({
            productCode: item.productCode,
            productName: item.productName,
            qtyOrder: item.qtyOrder,
            qtyReceive: item.qtyReceive,
            net: item.net,
            pricePerUnit: item.pricePerUnit,
            disc1: item.disc1,
            disc2: item.disc2,
            disc3: item.disc3,
            otherDisc: item.otherDisc,
        });
        setShowItemModal(true);
    };

    const saveItem = () => {
        const netPU = calcNetPricePerUnit(itemForm);
        const totalPrice = netPU * itemForm.qtyOrder;
        if (editingItem) {
            setItems(its => its.map(i => i.id === editingItem.id ? { ...editingItem, ...itemForm, netPricePerUnit: netPU, totalPrice } : i));
        } else {
            setItems(its => [...its, { id: Date.now(), ...itemForm, netPricePerUnit: netPU, totalPrice }]);
        }
        setShowItemModal(false);
    };

    const deleteItem = (id: number) => {
        setItems(its => its.filter(i => i.id !== id));
    };

    const handleProductCodeChange = (code: string) => {
        const name = MOCK_PRODUCTS[code] || '';
        setItemForm(f => ({ ...f, productCode: code, productName: name }));
    };

    // ─── step items ───────────────────────────────────────────────────────────
    const steps = [
        {
            id: 'header',
            title: 'เลขที่ใบเสนอราคา',
            subtitle: 'กรอกข้อมูลหัวเอกสาร',
            isActive: activeStep === 'header',
            onClick: () => { setActiveStep('header'); window.scrollTo({ top: 0, behavior: 'smooth' }); },
        },
        {
            id: 'items',
            title: 'รายการใบเสนอราคา',
            subtitle: `${items.length} รายการ`,
            isActive: activeStep === 'items',
            onClick: () => { setActiveStep('items'); window.scrollTo({ top: 0, behavior: 'smooth' }); },
        },
    ];

    // ─── render list ──────────────────────────────────────────────────────────
    if (view === 'list') {
        return <QuotationHistory records={records} onNew={handleNew} onEdit={handleEdit} onExport={exportToExcel} />;
    }

    // ─── render entry ─────────────────────────────────────────────────────────
    return (
        <>
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title="บันทึกใบเสนอราคา"
                        icon={TbFileDescription}
                        onBack={() => setView('list')}
                        onSave={handleSave}
                        onNew={handleNew}
                        docNo={form.docNo}
                        docLabel="เลขที่ใบเสนอ"
                        leftActions={null}
                    />
                }
                steps={steps}
                tools={<></>}
            >
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                    <div className="p-6">
                        {activeStep === 'header' ? (
                            <HeaderTab
                                form={form}
                                setForm={setForm}
                                onLookupBranch={lookupBranch}
                                onLookupStaff={lookupStaff}
                                onLookupCustomer={lookupCustomer}
                            />
                        ) : (
                            <div className="space-y-10">
                                <QuotationItemsTable
                                    items={items}
                                    showAddItem={showAddItem}
                                    setShowAddItem={setShowAddItem}
                                    onConfirmAddItem={openAddItem}
                                    onEditItem={openEditItem}
                                    onDeleteItem={deleteItem}
                                    subTotal={subTotal}
                                    vatAmount={vatAmount}
                                    discAmount={discAmount}
                                    totalWithVat={totalWithVat}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </StepFormLayout>

            {/* Item Modal */}
            {showItemModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-2 sm:mx-4 p-4 sm:p-6 lg:p-8 animate-in fade-in zoom-in duration-200">
                        <h2 className="text-lg font-bold text-slate-800 mb-6">
                            {editingItem ? 'แก้ไขรายการสินค้า' : 'เพิ่มรายการสินค้า'}
                        </h2>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2 flex gap-3">
                                <div className="flex-1">
                                    <label className="text-xs font-medium text-slate-500 mb-1 block">รหัสสินค้า</label>
                                    <div className="flex">
                                        <input
                                            className="flex-1 px-3 py-2 border border-slate-200 rounded-l-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                                            value={itemForm.productCode}
                                            onChange={e => handleProductCodeChange(e.target.value)}
                                            placeholder="PRD001"
                                        />
                                        <button type="button" className="px-3 bg-primary-500 text-primary-text rounded-r-xl hover:bg-primary-600" aria-label="ค้นหาสินค้า">
                                            <TbSearch size={16} />
                                        </button>
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <label className="text-xs font-medium text-slate-500 mb-1 block">ชื่อสินค้า</label>
                                    <input
                                        className="w-full px-3 py-2 border border-slate-100 bg-slate-50 rounded-xl text-sm text-slate-600"
                                        value={itemForm.productName}
                                        readOnly
                                        placeholder="(ชื่อสินค้าอัตโนมัติ)"
                                    />
                                </div>
                            </div>

                            {[
                                { label: 'ยอดสั่ง', key: 'qtyOrder', type: 'number' },
                                { label: 'ยอดรับ', key: 'qtyReceive', type: 'number' },
                                { label: 'Net', key: 'net', type: 'number' },
                                { label: 'ราคา/หน่วย', key: 'pricePerUnit', type: 'number' },
                                { label: '% ลด 1', key: 'disc1', type: 'number' },
                                { label: '% ลด 2', key: 'disc2', type: 'number' },
                                { label: '% ลด 3', key: 'disc3', type: 'number' },
                                { label: '0.00 (อื่นๆ)', key: 'otherDisc', type: 'number' },
                            ].map(field => (
                                <div key={field.key}>
                                    <label htmlFor={`item-${field.key}`} className="text-xs font-medium text-slate-500 mb-1 block">{field.label}</label>
                                    <input
                                        id={`item-${field.key}`}
                                        type={field.type}
                                        className="no-spinner w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                                        value={(itemForm as any)[field.key]}
                                        onChange={e => setItemForm(f => ({ ...f, [field.key]: parseFloat(e.target.value) || 0 }))}
                                    />
                                </div>
                            ))}

                            <div className="col-span-2 bg-slate-50 rounded-xl p-3 flex justify-between items-center">
                                <span className="text-xs font-medium text-slate-500">ราคาสุทธิ/หน่วย</span>
                                <span className="text-lg font-bold text-primary-600">
                                    ฿{calcNetPricePerUnit(itemForm).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setShowItemModal(false)}
                                className="px-5 py-2 border border-slate-200 rounded-xl text-sm text-slate-600 hover:bg-slate-50"
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={saveItem}
                                className="px-5 py-2 bg-primary-500 text-primary-text rounded-xl text-sm font-bold hover:bg-primary-600"
                            >
                                {editingItem ? 'บันทึกการแก้ไข' : 'เพิ่มรายการ'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ScrollToTop />
        </>
    );
}

// ─── HeaderTab ────────────────────────────────────────────────────────────────
function HeaderTab({ form, setForm, onLookupBranch, onLookupStaff, onLookupCustomer }: any) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* left: main fields */}
            <div className="lg:col-span-8 space-y-6">
                <div className="space-y-4">
                    <FieldRow label="สาขาที่เสนอ" required>
                        <div className="flex flex-1">
                            <input
                                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-l-xl text-sm bg-slate-50 text-slate-600"
                                value={form.branch}
                                readOnly
                                placeholder="เลือกสาขาที่เสนอ..."
                            />
                            <button type="button" onClick={onLookupBranch} className="px-3 bg-primary-500 text-primary-text rounded-r-xl hover:bg-primary-600 transition-colors" aria-label="เลือกสาขา">
                                <TbFolder size={18} />
                            </button>
                        </div>
                    </FieldRow>

                    <FieldRow label="รหัสพนักงาน" required>
                        <div className="flex flex-1 gap-3">
                            <div className="flex flex-1">
                                <input
                                    className="flex-1 px-4 py-2.5 border border-slate-200 rounded-l-xl text-sm bg-slate-50 text-slate-600"
                                    value={form.staffCode}
                                    readOnly
                                    placeholder="รหัสพนักงาน..."
                                />
                                <button type="button" onClick={onLookupStaff} className="px-3 bg-primary-500 text-primary-text rounded-r-xl hover:bg-primary-600 transition-colors" aria-label="เลือกพนักงาน">
                                    <TbFolder size={18} />
                                </button>
                            </div>
                            <input
                                className="flex-1 px-4 py-2.5 border border-slate-100 bg-slate-50 rounded-xl text-sm text-slate-500"
                                value={form.staffName}
                                readOnly
                                placeholder="ชื่อพนักงาน..."
                            />
                        </div>
                    </FieldRow>

                    <FieldRow label="รหัสลูกค้า" required>
                        <div className="flex flex-1 gap-3">
                            <div className="flex flex-1">
                                <input
                                    className="flex-1 px-4 py-2.5 border border-slate-200 rounded-l-xl text-sm bg-slate-50 text-slate-600"
                                    value={form.customerCode}
                                    readOnly
                                    placeholder="รหัสลูกค้า..."
                                />
                                <button type="button" onClick={onLookupCustomer} className="px-3 bg-primary-500 text-primary-text rounded-r-xl hover:bg-primary-600 transition-colors" aria-label="เลือกลูกค้า">
                                    <TbFolder size={18} />
                                </button>
                            </div>
                            <input
                                className="flex-1 px-4 py-2.5 border border-slate-100 bg-slate-50 rounded-xl text-sm text-slate-500"
                                value={form.customerName}
                                readOnly
                                placeholder="ชื่อบริษัทที่เสนอราคา..."
                            />
                        </div>
                    </FieldRow>

                    <div className="grid grid-cols-2 gap-5">
                        <FieldRow label="วันที่เสนอ" required htmlFor="quote-date">
                            <input
                                id="quote-date"
                                type="date"
                                aria-label="วันที่เสนอ"
                                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                                value={form.quoteDate}
                                onChange={e => setForm((f: any) => ({ ...f, quoteDate: e.target.value }))}
                            />
                        </FieldRow>

                        <FieldRow label="เลขที่ใบเสนอ" htmlFor="quote-no">
                            <input
                                id="quote-no"
                                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                                value={form.quoteNo}
                                onChange={e => setForm((f: any) => ({ ...f, quoteNo: e.target.value }))}
                                placeholder="สร้างอัตโนมัติ"
                            />
                        </FieldRow>

                        <FieldRow label="% ส่วนลด" htmlFor="quote-discount">
                            <input
                                id="quote-discount"
                                type="number"
                                min={0} max={100} step={0.01}
                                aria-label="เปอร์เซ็นต์ส่วนลด"
                                className="no-spinner flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                                value={form.discountPercent}
                                onChange={e => setForm((f: any) => ({ ...f, discountPercent: parseFloat(e.target.value) || 0 }))}
                            />
                        </FieldRow>

                        <FieldRow label="อัตราภาษี" htmlFor="quote-vat-rate">
                            <div className="flex flex-1 items-center gap-2">
                                <input
                                    id="quote-vat-rate"
                                    type="number"
                                    min={0} max={100}
                                    aria-label="อัตราภาษี"
                                    className="no-spinner flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                                    value={form.vatRate}
                                    onChange={e => setForm((f: any) => ({ ...f, vatRate: parseFloat(e.target.value) || 0 }))}
                                />
                                <span className="text-sm text-slate-400 font-bold">%</span>
                            </div>
                        </FieldRow>
                    </div>

                    <FieldRow label="หมายเหตุ">
                        <textarea
                            className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none h-24"
                            value={form.remark}
                            onChange={e => setForm((f: any) => ({ ...f, remark: e.target.value }))}
                            placeholder="ระบุหมายเหตุ..."
                        />
                    </FieldRow>
                </div>
            </div>

            {/* right: VAT type + summary */}
            <div className="lg:col-span-4 space-y-5">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ป้อนจำนวนเงินแบบ</p>
                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                        <button
                            type="button"
                            onClick={() => setForm((f: any) => ({ ...f, vatType: 'include' }))}
                            className={`py-3 rounded-xl text-xs font-bold transition-all ${form.vatType === 'include' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                        >
                            รวม VAT
                        </button>
                        <button
                            type="button"
                            onClick={() => setForm((f: any) => ({ ...f, vatType: 'exclude' }))}
                            className={`py-3 rounded-xl text-xs font-bold transition-all ${form.vatType === 'exclude' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                        >
                            แยก VAT
                        </button>
                    </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">เลขที่ใบเสนอราคา</p>
                    <p className="text-2xl font-bold text-primary-600 tracking-tight">{form.docNo}</p>
                </div>
            </div>
        </div>
    );
}

// ─── FieldRow helper ──────────────────────────────────────────────────────────
function FieldRow({ label, children, required, htmlFor }: { label: string; children: React.ReactNode; required?: boolean; htmlFor?: string }) {
    return (
        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
            <label htmlFor={htmlFor} className="text-sm font-medium text-slate-600 md:w-36 lg:w-40 shrink-0">
                {label}{required && <span className="text-rose-500 ml-1">*</span>}
            </label>
            <div className="flex-1 flex">
                {children}
            </div>
        </div>
    );
}
