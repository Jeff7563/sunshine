/**
 * หน้า "บันทึกใบเสนอราคา" (Quotation Page)
 * ใช้ StepFormLayout ตามมาตรฐาน PremiumsReceivePage
 */
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import {
    TbFileDescription,
    TbList,
    TbFolder,
    TbPlus,
    TbTrash,
    TbEdit,
    TbSearch,
} from 'react-icons/tb';
import { StepFormLayout } from '@/components/layout';
import { StickyFormHeader, ScrollToTop } from '@/components/layout';
import { BodyText, PageTitle } from '@/components/data-display/Typography';
import QuotationHistory from './components/QuotationHistory';

// ─── types ───────────────────────────────────────────────────────────────────
export interface QuotationItem {
    id: number;
    productCode: string;
    productName: string;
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

const MOCK_BRANCHES = ['สาขาหลัก (HQ)', 'สาขาเชียงใหม่', 'สาขาขอนแก่น', 'สาขาภูเก็ต'];
const MOCK_STAFF = [
    { code: 'SP001', name: 'นายสมชาย ใจดี' },
    { code: 'SP002', name: 'นางสาวมานี มีทรัพย์' },
    { code: 'SP137', name: 'นายวิชัย รักงาน' },
];
const MOCK_CUSTOMERS = [
    { code: 'CUS001', name: 'บริษัท ABC จำกัด' },
    { code: 'CUS002', name: 'บริษัท XYZ จำกัด' },
    { code: 'CUS003', name: 'ห้างหุ้นส่วนจำกัด สยามเทรด' },
];
const SALES_LEVELS = ['A', 'B', 'C', 'D', 'E'];
const MOCK_PRODUCTS: Record<string, string> = {
    'PRD001': 'ผ้าเบรคหน้า HONDA CITY',
    'PRD002': 'น้ำมันเครื่อง 10W-30 1L',
    'PRD003': 'กรองอากาศ TOYOTA VIOS',
    'PRD004': 'หัวเทียน BOSCH NGK',
};

export default function QuotationPage() {
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [activeStep, setActiveStep] = useState<'header' | 'items'>('header');

    const [records, setRecords] = useState<any[]>([]);
    const [form, setForm] = useState(INITIAL_FORM);
    const [items, setItems] = useState<QuotationItem[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);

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

    // ─── handlers ─────────────────────────────────────────────────────────────
    const handleNew = () => {
        setForm({ ...INITIAL_FORM, docNo: `QT-${Date.now().toString().slice(-6)}` });
        setItems([]);
        setEditingId(null);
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
        return (
            <>
                <QuotationHistory records={records} onNew={handleNew} onEdit={handleEdit} />
                <ScrollToTop />
            </>
        );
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
                    {/* content header bar */}
                    <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-zinc-800">
                            {activeStep === 'header' ? (
                                <><TbFileDescription className="text-primary-500 w-6 h-6" /><PageTitle>เลขที่ใบเสนอราคา</PageTitle></>
                            ) : (
                                <><TbList className="text-primary-500 w-6 h-6" /><PageTitle>รายการใบเสนอราคา</PageTitle></>
                            )}
                        </div>
                        <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
                            {editingId ? `แก้ไข / ${form.docNo}` : 'รายการใหม่'}
                        </BodyText>
                    </div>

                    <div className="p-6 md:p-8">
                        {activeStep === 'header' ? (
                            <HeaderTab
                                form={form}
                                setForm={setForm}
                                onLookupBranch={lookupBranch}
                                onLookupStaff={lookupStaff}
                                onLookupCustomer={lookupCustomer}
                                SALES_LEVELS={SALES_LEVELS}
                            />
                        ) : (
                            <ItemsTab
                                items={items}
                                form={form}
                                subTotal={subTotal}
                                vatAmount={vatAmount}
                                totalBeforeDisc={totalBeforeDisc}
                                discAmount={discAmount}
                                remaining={remaining}
                                totalWithVat={totalWithVat}
                                onAddItem={openAddItem}
                                onEditItem={openEditItem}
                                onDeleteItem={deleteItem}
                            />
                        )}
                    </div>
                </div>
            </StepFormLayout>

            {/* Item Modal */}
            {showItemModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 p-8 animate-in fade-in zoom-in duration-200">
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
                                        <button className="px-3 bg-primary-500 text-white rounded-r-xl hover:bg-primary-600">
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
                                    <label className="text-xs font-medium text-slate-500 mb-1 block">{field.label}</label>
                                    <input
                                        type={field.type}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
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
                                className="px-5 py-2 bg-primary-500 text-white rounded-xl text-sm font-bold hover:bg-primary-600"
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
function HeaderTab({ form, setForm, onLookupBranch, onLookupStaff, onLookupCustomer, SALES_LEVELS }: any) {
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
                            <button onClick={onLookupBranch} className="px-3 bg-primary-500 text-white rounded-r-xl hover:bg-primary-600 transition-colors">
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
                                <button onClick={onLookupStaff} className="px-3 bg-primary-500 text-white rounded-r-xl hover:bg-primary-600 transition-colors">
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
                                <button onClick={onLookupCustomer} className="px-3 bg-primary-500 text-white rounded-r-xl hover:bg-primary-600 transition-colors">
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
                        <FieldRow label="วันที่เสนอ" required>
                            <input
                                type="date"
                                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                                value={form.quoteDate}
                                onChange={e => setForm((f: any) => ({ ...f, quoteDate: e.target.value }))}
                            />
                        </FieldRow>

                        <FieldRow label="เลขที่ใบเสนอ">
                            <input
                                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                                value={form.quoteNo}
                                onChange={e => setForm((f: any) => ({ ...f, quoteNo: e.target.value }))}
                                placeholder="สร้างอัตโนมัติ"
                            />
                        </FieldRow>

                        <FieldRow label="% ส่วนลด">
                            <input
                                type="number"
                                min={0} max={100} step={0.01}
                                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                                value={form.discountPercent}
                                onChange={e => setForm((f: any) => ({ ...f, discountPercent: parseFloat(e.target.value) || 0 }))}
                            />
                        </FieldRow>

                        <FieldRow label="ระดับการขาย">
                            <select
                                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 bg-white"
                                value={form.salesLevel}
                                onChange={e => setForm((f: any) => ({ ...f, salesLevel: e.target.value }))}
                            >
                                <option value="">-- เลือกระดับ --</option>
                                {SALES_LEVELS.map((l: string) => (
                                    <option key={l} value={l}>ระดับ {l}</option>
                                ))}
                            </select>
                        </FieldRow>

                        <FieldRow label="อัตราภาษี">
                            <div className="flex flex-1 items-center gap-2">
                                <input
                                    type="number"
                                    min={0} max={100}
                                    className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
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

// ─── ItemsTab ─────────────────────────────────────────────────────────────────
function ItemsTab({ items, form, subTotal, vatAmount, totalBeforeDisc, discAmount, remaining, totalWithVat, onAddItem, onEditItem, onDeleteItem }: any) {
    return (
        <div className="space-y-6">
            <div className="flex justify-end">
                <button
                    onClick={onAddItem}
                    className="flex items-center gap-2 px-5 py-2.5 bg-primary-500 text-white rounded-xl text-sm font-bold hover:bg-primary-600 transition-all shadow-sm active:scale-95"
                >
                    <TbPlus size={16} /> เพิ่มรายการสินค้า
                </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-sm min-w-[1100px]">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                            {['ลำดับ', 'รหัสสินค้า', 'ยอดสั่ง', 'ยอดรับ', 'Net', 'ราคา/หน่วย', '% ลด1', '% ลด2', '% ลด3', '0.00', 'ราคาสุทธิ/หน่วย', 'รวมราคา', 'จัดการ'].map(h => (
                                <th key={h} className="px-3 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {items.length === 0 ? (
                            <tr>
                                <td colSpan={13} className="py-16 text-center text-slate-400 text-sm">
                                    ยังไม่มีรายการสินค้า กรุณากดปุ่ม "เพิ่มรายการสินค้า"
                                </td>
                            </tr>
                        ) : items.map((item: QuotationItem, idx: number) => (
                            <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                <td className="px-3 py-3 text-center text-slate-400 text-xs">{idx + 1}</td>
                                <td className="px-3 py-3 text-center font-bold text-primary-600 text-xs">{item.productCode}</td>
                                <td className="px-3 py-3 text-right font-medium text-slate-700">{item.qtyOrder.toLocaleString()}</td>
                                <td className="px-3 py-3 text-right text-slate-500">{item.qtyReceive.toLocaleString()}</td>
                                <td className="px-3 py-3 text-right text-slate-500">{item.net.toFixed(2)}</td>
                                <td className="px-3 py-3 text-right text-slate-700">{item.pricePerUnit.toFixed(2)}</td>
                                <td className="px-3 py-3 text-right text-slate-500">{item.disc1.toFixed(2)}</td>
                                <td className="px-3 py-3 text-right text-slate-500">{item.disc2.toFixed(2)}</td>
                                <td className="px-3 py-3 text-right text-slate-500">{item.disc3.toFixed(2)}</td>
                                <td className="px-3 py-3 text-right text-slate-500">{item.otherDisc.toFixed(2)}</td>
                                <td className="px-3 py-3 text-right font-bold text-slate-800">{item.netPricePerUnit.toFixed(2)}</td>
                                <td className="px-3 py-3 text-right font-bold text-primary-600">฿{item.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                <td className="px-3 py-3">
                                    <div className="flex items-center justify-center gap-1.5">
                                        <button onClick={() => onEditItem(item)} className="p-1.5 bg-white border border-slate-200 text-slate-400 hover:text-primary-600 rounded-lg transition-all">
                                            <TbEdit size={15} />
                                        </button>
                                        <button onClick={() => onDeleteItem(item.id)} className="p-1.5 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 rounded-lg transition-all">
                                            <TbTrash size={15} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Summary */}
            <div className="mt-10 pt-10 border-t border-slate-100 flex justify-end">
                <div className="w-full max-w-2xl bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                    {/* Decorative glow */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500 rounded-full blur-[100px] opacity-10 -translate-y-1/2 translate-x-1/2 transition-opacity group-hover:opacity-20" />
                    
                    <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6">
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">มูลค่าสินค้า</span>
                            <span className="text-xl font-black">฿{subTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">ภาษีมูลค่าเพิ่ม ({form.vatRate}%)</span>
                            <span className="text-xl font-black text-primary-400">฿{vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">ยอดรวมก่อนลด</span>
                            <span className="text-xl font-black">฿{totalBeforeDisc.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">ส่วนลด ({form.discountPercent}%)</span>
                            <span className="text-xl font-black text-rose-400">฿{discAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">คงเหลือ</span>
                            <span className="text-xl font-black">฿{remaining.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="md:col-span-2 pt-6 flex justify-between items-end">
                            <div className="flex flex-col gap-1">
                                <span className="text-xs font-black text-primary-400 uppercase tracking-[0.2em]">ราคารวมภาษี</span>
                                <BodyText className="text-5xl font-black tracking-tighter leading-none text-white">
                                    {totalWithVat.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </BodyText>
                            </div>
                            <span className="text-lg font-black text-slate-500 uppercase tracking-widest mb-1">THB</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── FieldRow helper ──────────────────────────────────────────────────────────
function FieldRow({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
    return (
        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
            <label className="text-sm font-medium text-slate-600 md:w-36 lg:w-40 shrink-0">
                {label}{required && <span className="text-rose-500 ml-1">*</span>}
            </label>
            <div className="flex-1 flex">
                {children}
            </div>
        </div>
    );
}
