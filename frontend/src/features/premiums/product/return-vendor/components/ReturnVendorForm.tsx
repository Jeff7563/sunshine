import React from 'react';
import { TbTruckReturn, TbFileText, TbPlus, TbPrinter, TbEdit } from 'react-icons/tb';
import { StickyFormHeader, BodyText, DashboardMainTable, ScrollToTop } from '@/features/premiums/components';
import { FormSection, FormField, LookupField, InputField, StepFormLayout } from '@/components';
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

    const tools = (
        <div className="flex flex-col gap-3">
            <button
                type="button"
                onClick={() => {
                    setActiveTab('items');
                    window.print();
                }}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">พิมพ์ใบส่งคืนสินค้า</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">พิมพ์เอกสารใบส่งคืนผู้จำหน่าย</BodyText>
                    </div>
                </div>
            </button>

            <button
                type="button"
                onClick={() => {
                    setActiveTab(activeTab === 'info' ? 'items' : 'info');
                }}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group mt-2"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbEdit size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">ปรับฟอร์ม</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">สลับโหมดฟอร์มข้อมูล / รายการสินค้า</BodyText>
                    </div>
                </div>
            </button>
        </div>
    );

    return (
        <StepFormLayout
            header={
                <StickyFormHeader
                    title="บันทึกส่งของคืนผู้จำหน่าย"
                    icon={TbTruckReturn}
                    onBack={onBack}
                    onSave={onSave}
                    onExit={onBack}
                    onNew={onNew}
                    onInquiry={onInquiry}
                    recorderName={editingId ? (records.find(r => r.id === editingId)?.recordedBy ?? 'SP137 (แอดมิน)') : 'SP137 (แอดมิน)'}
                    recordDate={editingId ? (records.find(r => r.id === editingId)?.recordedAt ?? new Date().toLocaleString('th-TH')) : new Date().toLocaleString('th-TH')}
                    docNo={f.docNo}
                    docLabel="เลขที่ใบส่งคืน"
                    leftActions={null}
                />
            }
            steps={[
                { id: 'info', title: 'ใบส่งคืนผู้จำหน่าย', subtitle: 'ข้อมูลใบส่งคืน', isActive: activeTab === 'info', onClick: () => setActiveTab('info') },
                { id: 'items', title: 'รายการสินค้า', subtitle: `${items.length} รายการ`, isActive: activeTab === 'items', onClick: () => setActiveTab('items') },
            ]}
            tools={tools}
        >
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                <main className="flex-1 p-6 md:p-10 overflow-auto">
                    {activeTab === 'info' ? (
                        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                            <div className="lg:col-span-3">
                                <ReturnVendorSidebar
                                    form={sidebarForm}
                                    setForm={next => patch(next)}
                                    subtotal={subtotal}
                                    vatAmount={vatAmount}
                                    grandTotal={grandTotal}
                                    onLookupSupplier={onLookupSupplier}
                                />
                            </div>
                            <div className="lg:col-span-9 relative z-10 pt-4">
                                <FormSection title="รายละเอียดใบส่งคืนสินค้า" cols={3}>
                                    <FormField label="สาขาที่ส่งคืน" required>
                                        <LookupField
                                            value={f.branch}
                                            placeholder="เลือกสาขา..."
                                            onClick={onLookupBranch}
                                        />
                                    </FormField>

                                    <FormField label="วันที่คืนสินค้า" required>
                                        <DatePicker value={f.returnDate} onChange={val => patch({ returnDate: val })} />
                                    </FormField>

                                    <FormField label="เลขที่ Invoice">
                                        <LookupField
                                            readOnly={false}
                                            value={f.invoiceNo}
                                            placeholder="ระบุเลขที่ Invoice..."
                                            onChange={e => patch({ invoiceNo: e.target.value })}
                                            onClick={onLookupInvoice}
                                        />
                                    </FormField>

                                    <FormField label="อ้างอิงใบกำกับ">
                                        <LookupField
                                            readOnly={false}
                                            value={f.invoiceRef}
                                            placeholder="อ้างอิงใบกำกับ..."
                                            onChange={e => patch({ invoiceRef: e.target.value })}
                                            onClick={onLookupInvoiceRef}
                                        />
                                    </FormField>

                                    <FormField label="วันที่ Invoice">
                                        <DatePicker value={f.invoiceDate} onChange={val => patch({ invoiceDate: val })} />
                                    </FormField>

                                    <FormField label="รหัสจัดซื้อ (P/O)">
                                        <LookupField
                                            readOnly={false}
                                            value={f.poCode}
                                            placeholder="ระบุ P/O..."
                                            onChange={e => patch({ poCode: e.target.value })}
                                            onClick={onLookupPO}
                                        />
                                    </FormField>

                                    <FormField label="รหัสพนักงาน" required>
                                        <LookupField
                                            value={f.employee}
                                            placeholder="เลือกพนักงาน..."
                                            onClick={onLookupEmployee}
                                        />
                                    </FormField>

                                    <FormField label="วันครบกำหนด">
                                        <DatePicker value={f.dueDate} onChange={val => patch({ dueDate: val })} />
                                    </FormField>

                                    <FormField label="เลขที่ใบลดหนี้">
                                        <LookupField
                                            readOnly={false}
                                            value={f.debitNoteNo}
                                            placeholder="ระบุใบลดหนี้..."
                                            onChange={e => patch({ debitNoteNo: e.target.value })}
                                            onClick={onLookupDebitNote}
                                        />
                                    </FormField>

                                    <FormField label="วันที่ใบลดหนี้">
                                        <DatePicker value={f.debitNoteDate} onChange={val => patch({ debitNoteDate: val })} />
                                    </FormField>

                                    <FormField label="รหัสผู้จำหน่าย" required>
                                        <LookupField
                                            value={f.supplierCode}
                                            placeholder="ระบุรหัสผู้จำหน่าย..."
                                            onClick={onLookupSupplier}
                                        />
                                    </FormField>

                                    <FormField label="ชื่อผู้จำหน่าย">
                                        <InputField
                                            readOnly
                                            value={f.supplierName}
                                            placeholder="ชื่อผู้จำหน่ายจะปรากฏที่นี่..."
                                        />
                                    </FormField>

                                    <FormField label="อัตราภาษี (%)">
                                        <InputField
                                            type="number"
                                            value={f.vatRate}
                                            onChange={e => patch({ vatRate: parseFloat(e.target.value) || 0 })}
                                        />
                                    </FormField>
                                </FormSection>
                            </div>
                        </div>
                    ) : (
                        <div className="w-full space-y-8">
                            <DashboardMainTable
                                title="รายการสินค้าที่ส่งคืน"
                                subtitle="RETURN ITEMS LIST"
                                icon={TbFileText}
                                isWhiteHeader={true}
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
                                        <div className="bg-slate-50/50 border-t border-slate-100 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5 flex flex-col md:flex-row md:items-center md:justify-end gap-4 md:gap-10">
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
            </div>
            <ScrollToTop />
        </StepFormLayout>
    );
};

export default ReturnVendorForm;
