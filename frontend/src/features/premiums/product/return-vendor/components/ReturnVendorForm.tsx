/**
 * แบบฟอร์มบันทึกส่งคืนผู้จำหน่าย — โครงอิง ReceiveForm
 */
import React from 'react';
import { TbTruckReturn, TbFileText, TbFolder, TbPlus,
} from 'react-icons/tb';
import { StickyFormHeader, SectionTitle, BodyText, DashboardMainTable, ScrollToTop } from '@/features/premiums/components';
import { FormRow, InputNew } from '@/features/premiums/sales/components/sales/SalesForm';
import DatePicker from '@/components/forms/DatePicker';
import ReturnVendorSidebar from './ReturnVendorSidebar';

export interface ReturnVendorItem {
    id: number;
    code: string;
    name: string;
    qty: number;
    unit: string;
    price: number;
    discount: number;
    total: number;
}

interface ReturnVendorFormProps {
    form: Record<string, unknown>;
    setForm: (form: Record<string, unknown>) => void;
    activeTab: 'info' | 'items';
    setActiveTab: (tab: 'info' | 'items') => void;
    items: ReturnVendorItem[];
    subtotal: number;
    vatAmount: number;
    grandTotal: number;
    onSave: () => void;
    onBack: () => void;
    onNew: () => void;
    onInquiry: () => void;
    onLookupBranch: () => void;
    onLookupEmployee: () => void;
    onLookupSupplier: () => void;
    onLookupInvoice: () => void;
    onLookupInvoiceRef: () => void;
    onLookupPO: () => void;
    onLookupDebitNote: () => void;
    onAddItem: () => void;
    editingId: number | null;
    records: Array<{ id: number; recordedBy?: string; recordedAt?: string }>;
}

const ReturnVendorForm: React.FC<ReturnVendorFormProps> = ({
    form,
    setForm,
    activeTab,
    setActiveTab,
    items,
    subtotal,
    vatAmount,
    grandTotal,
    onSave,
    onBack,
    onNew,
    onInquiry,
    onLookupBranch,
    onLookupEmployee,
    onLookupSupplier,
    onLookupInvoice,
    onLookupInvoiceRef,
    onLookupPO,
    onLookupDebitNote,
    onAddItem,
    editingId,
    records,
}) => {
    const f = form as {
        docNo: string;
        branch: string;
        employee: string;
        supplierCode: string;
        supplierName: string;
        returnDate: string;
        invoiceNo: string;
        invoiceRef: string;
        invoiceDate: string;
        poCode: string;
        debitNoteNo: string;
        debitNoteDate: string;
        vatRate: number;
        dueDate: string;
        vatType: 'include' | 'exclude';
        remark: string;
    };

    const patch = (partial: Partial<typeof f>) => setForm({ ...form, ...partial });

    const sidebarForm = {
        docNo: f.docNo,
        vatType: f.vatType,
        vatRate: f.vatRate,
        remark: f.remark,
        supplierCode: f.supplierCode,
        supplierName: f.supplierName,
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
            <StickyFormHeader
                title="บันทึกส่งของคืนผู้จำหน่าย"
                icon={TbTruckReturn}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ส่งคืนผู้จำหน่าย', onClick: onBack },
                    { label: 'แบบฟอร์มบันทึก', active: true },
                ]}
                onBack={onBack}
                onSave={onSave}
                onExit={onBack}
                onNew={onNew}
                onInquiry={onInquiry}
                recorderName={editingId ? (records.find(r => r.id === editingId)?.recordedBy ?? 'SP137 (แอดมิน)') : 'SP137 (แอดมิน)'}
                recordDate={editingId ? (records.find(r => r.id === editingId)?.recordedAt ?? new Date().toLocaleString('th-TH')) : new Date().toLocaleString('th-TH')}
                docNo={f.docNo}
                docLabel="เลขที่ใบส่งคืน"
                newButtonClassName="px-4 py-2 bg-primary-500 hover:bg-black text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                saveButtonClassName="px-5 py-2 bg-primary-500 hover:bg-black text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
                topOffset="top-[64px]"
            />

            <div className="flex gap-8 px-10 border-b border-gray-200">
                <button
                    type="button"
                    onClick={() => { setActiveTab('info'); window.scrollTo(0, 0); }}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === 'info' ? 'text-primary-600 border-primary-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbTruckReturn size={20} /> ใบส่งคืนผู้จำหน่าย
                </button>
                <button
                    type="button"
                    onClick={() => { setActiveTab('items'); window.scrollTo(0, 0); }}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === 'items' ? 'text-primary-600 border-primary-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbFileText size={20} /> รายการสินค้า ({items.length})
                </button>
            </div>

            <main className="flex-1 p-10 overflow-auto">
                {activeTab === 'info' ? (
                    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        <div className="lg:col-span-8">
                            <div className="p-0 relative">
                                <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50">
                                    <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                                        <TbTruckReturn size={32} />
                                    </div>
                                    <div>
                                        <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">
                                            บันทึกข้อมูลเอกสารส่งคืน
                                        </SectionTitle>
                                        <BodyText className="text-xs font-medium text-slate-400 uppercase tracking-wider mt-1 italic">
                                            Return Header Information & Vendor Details
                                        </BodyText>
                                        <BodyText className="text-xs font-medium text-slate-400 mt-2">
                                            ช่องที่มี <span className="text-rose-500">*</span> จำเป็นต้องกรอกก่อนบันทึก
                                        </BodyText>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6">
                                    <FormRow label="สาขาที่ส่งคืน" required>
                                        <InputNew 
                                            hasBtn 
                                            readOnly 
                                            value={f.branch} 
                                            onBtnClick={onLookupBranch}
                                            placeholder="เลือกสาขา..."
                                        />
                                    </FormRow>
                                    <FormRow label="วันที่คืนสินค้า" required>
                                        <DatePicker value={f.returnDate} onChange={val => patch({ returnDate: val })} />
                                    </FormRow>
                                    <FormRow label="เลขที่ Invoice">
                                        <InputNew 
                                            hasBtn 
                                            value={f.invoiceNo} 
                                            placeholder="ระบุเลขที่ Invoice..." 
                                            onChange={e => patch({ invoiceNo: e.target.value })} 
                                            onBtnClick={onLookupInvoice}
                                        />
                                    </FormRow>
                                    <FormRow label="อ้างอิงใบกำกับ">
                                        <InputNew 
                                            hasBtn 
                                            value={f.invoiceRef} 
                                            placeholder="อ้างอิงใบกำกับ..." 
                                            onChange={e => patch({ invoiceRef: e.target.value })} 
                                            onBtnClick={onLookupInvoiceRef}
                                        />
                                    </FormRow>
                                    <FormRow label="วันที่ Invoice">
                                        <DatePicker value={f.invoiceDate} onChange={val => patch({ invoiceDate: val })} />
                                    </FormRow>
                                    <FormRow label="รหัสจัดซื้อ (P/O)">
                                        <InputNew 
                                            hasBtn 
                                            value={f.poCode} 
                                            placeholder="ระบุ P/O..." 
                                            onChange={e => patch({ poCode: e.target.value })} 
                                            onBtnClick={onLookupPO}
                                        />
                                    </FormRow>
                                    <FormRow label="รหัสพนักงาน" required>
                                        <InputNew 
                                            hasBtn 
                                            readOnly 
                                            value={f.employee} 
                                            onBtnClick={onLookupEmployee}
                                            placeholder="เลือกพนักงาน..."
                                        />
                                    </FormRow>
                                    <FormRow label="วันครบกำหนด">
                                        <DatePicker value={f.dueDate} onChange={val => patch({ dueDate: val })} />
                                    </FormRow>
                                    <FormRow label="เลขที่ใบลดหนี้">
                                        <InputNew 
                                            hasBtn 
                                            value={f.debitNoteNo} 
                                            onChange={e => patch({ debitNoteNo: e.target.value })} 
                                            onBtnClick={onLookupDebitNote}
                                            placeholder="ระบุใบลดหนี้..."
                                        />
                                    </FormRow>
                                    <FormRow label="วันที่ใบลดหนี้">
                                        <DatePicker value={f.debitNoteDate} onChange={val => patch({ debitNoteDate: val })} />
                                    </FormRow>
                                    <FormRow label="รหัสผู้จำหน่าย" required>
                                        <InputNew 
                                            hasBtn 
                                            readOnly 
                                            value={f.supplierCode} 
                                            onBtnClick={onLookupSupplier}
                                            placeholder="ระบุรหัสผู้จำหน่าย..." 
                                        />
                                    </FormRow>
                                    <FormRow label="ชื่อผู้จำหน่าย">
                                        <InputNew value={f.supplierName} readOnly placeholder="ชื่อผู้จำหน่ายจะปรากฏที่นี่..." />
                                    </FormRow>
                                    <FormRow label="อัตราภาษี (%)">
                                        <InputNew
                                            type="number"
                                            value={f.vatRate}
                                            onChange={e => patch({ vatRate: parseFloat(e.target.value) || 0 })}
                                        />
                                    </FormRow>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-4">
                            <ReturnVendorSidebar
                                form={sidebarForm}
                                setForm={next => patch(next)}
                                subtotal={subtotal}
                                vatAmount={vatAmount}
                                grandTotal={grandTotal}
                                onLookupSupplier={onLookupSupplier}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="w-full space-y-8">
                        <DashboardMainTable
                            title="รายการสินค้าที่ส่งคืน"
                            subtitle="RETURN ITEMS LIST"
                            icon={TbFileText}
                            data={items}
                            emptyMessage="ยังไม่มีรายการสินค้า กรุณาเพิ่มรายการ"
                            columns={[
                                {
                                    header: 'ลำดับ',
                                    render: (_item, index) => <span className="text-slate-400">{index + 1}</span>,
                                    width: '70px',
                                    align: 'center',
                                },
                                {
                                    header: 'รหัส / รายการ',
                                    render: (item: ReturnVendorItem) => (
                                        <div>
                                            <div className="text-primary-600 font-bold text-sm">{item.code}</div>
                                            <div className="text-xs text-slate-400 font-semibold mt-0.5">{item.name}</div>
                                        </div>
                                    ),
                                },
                                {
                                    header: 'จำนวน',
                                    render: (item: ReturnVendorItem) => (
                                        <span className="font-bold text-slate-900">
                                            {item.qty} <span className="text-slate-400 text-xs">{item.unit}</span>
                                        </span>
                                    ),
                                    align: 'center',
                                    width: '100px',
                                },
                                {
                                    header: 'ราคา/หน่วย',
                                    render: (item: ReturnVendorItem) => (
                                        <span className="text-slate-500">฿{item.price.toLocaleString()}</span>
                                    ),
                                    align: 'right',
                                    width: '120px',
                                },
                                {
                                    header: 'ส่วนลด',
                                    render: (item: ReturnVendorItem) => (
                                        <span className={item.discount > 0 ? 'text-rose-500 font-bold' : 'text-slate-300'}>
                                            {item.discount > 0 ? `-${item.discount.toLocaleString()}` : '-'}
                                        </span>
                                    ),
                                    align: 'right',
                                    width: '100px',
                                },
                                {
                                    header: 'ยอดรวม',
                                    render: (item: ReturnVendorItem) => (
                                        <span className="font-bold text-primary-600">฿{item.total.toLocaleString()}</span>
                                    ),
                                    align: 'right',
                                    width: '120px',
                                },
                            ]}
                            headerActions={
                                <button
                                    type="button"
                                    onClick={onAddItem}
                                    className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 text-primary-text rounded-xl text-sm font-bold hover:bg-black transition-all shadow-sm"
                                >
                                    <TbPlus size={18} /> เพิ่มรายการ
                                </button>
                            }
                            footer={
                                items.length > 0 ? (
                                    <div className="bg-slate-50/50 border-t border-slate-100 px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-end gap-4 md:gap-10">
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">ยอดรวมสินค้า</span>
                                            <span className="text-lg font-black text-slate-800">฿{subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">ยอดสุทธิ</span>
                                            <span className="text-xl font-black text-primary-600">฿{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    </div>
                                ) : null
                            }
                        />
                    </div>
                )}
            </main>

            <ScrollToTop />
        </div>
    );
};

export default ReturnVendorForm;
