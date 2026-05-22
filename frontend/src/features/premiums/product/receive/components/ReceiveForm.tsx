/**
 * ส่วนแสดงผล: แบบฟอร์มบันทึกการรับสินค้า (Entry Form)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดเอกสาร (Header) และรายการสินค้า (Items) ในการรับเข้าสต็อก
 */
import React from 'react';
import {
    TbTruckDelivery, TbFileText, TbFolder, TbDownload, TbPlus, TbX, TbEdit
} from 'react-icons/tb';
import { StickyFormHeader, SectionTitle, BodyText, DashboardMainTable } from '@/features/premiums/components';

interface ReceiveFormProps {
    form: any;
    setForm: (form: any) => void;
    receiveTab: 'receive' | 'items';
    setReceiveTab: (tab: 'receive' | 'items') => void;
    items: any[];
    onSave: () => void;
    onBack: () => void;
    onNew: () => void;
    onInquiry: () => void;
    onLookupSupplier: () => void;
    onLookupWarehouse: () => void;
    onLookupBranch: () => void;
    onLookupEmployee: () => void;
    onLookupPO: () => void;
    onImportExcel: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onEditItem: (item: any) => void;
    onDeleteItem: (id: number) => void;
    onAddNewItem: () => void;
    onLoadDemo: () => void;
    onDownloadSample: () => void;
    editingId: number | null;
    records: any[];
}

const ReceiveForm: React.FC<ReceiveFormProps> = ({
    form, setForm, receiveTab, setReceiveTab, items, onSave, onBack, onNew, onInquiry,
    onLookupSupplier, onLookupWarehouse, onLookupBranch, onLookupEmployee, onLookupPO, onImportExcel, onEditItem, onDeleteItem,
    onAddNewItem, onLoadDemo, onDownloadSample, editingId, records
}) => {
    return (
        <div className="bg-slate-50/50 min-h-screen pb-20 font-sans animate-in fade-in duration-700">
            <StickyFormHeader
                title="บันทึกรับสินค้าเข้าสต็อก"
                icon={TbTruckDelivery}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'รับสินค้าเข้าสต็อก', onClick: onBack },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={onBack}
                onSave={onSave}
                onExit={onBack}
                onNew={onNew}
                onInquiry={onInquiry}
                recorderName={editingId ? (records.find(r => r.id === editingId)?.recordedBy || 'SP137 (แอดมิน)') : 'SP137 (แอดมิน)'}
                recordDate={editingId ? (records.find(r => r.id === editingId)?.recordedAt || '30 เม.ย. 2569 07:00') : new Date().toLocaleString('th-TH')}
                docNo={form.receiveNo}
                docLabel="เลขที่เอกสารรับ"
                newButtonClassName="px-4 py-2 bg-gray-950 hover:bg-orange-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                saveButtonClassName="px-5 py-2 bg-gray-950 hover:bg-orange-500 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
                topOffset="top-[64px]"
            />

            <div className="w-full px-10 py-10 space-y-8">
                {/* Navigation Tabs */}
                <div className="flex gap-8 border-b border-gray-200">
                    <button
                        type="button"
                        onClick={() => { setReceiveTab('receive'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${receiveTab === 'receive' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                    >
                        <TbTruckDelivery size={20} className="text-orange-500" /> รับสินค้าเข้าสต็อก
                    </button>
                    <button
                        type="button"
                        onClick={() => { setReceiveTab('items'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${receiveTab === 'items' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                    >
                        <TbFileText size={20} className="text-orange-500" /> รายการสินค้า
                    </button>
                </div>

                <div className="mt-8">
                    {receiveTab === 'receive' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                            <div className="lg:col-span-8 space-y-8">
                                <div className="pb-6 border-b border-slate-100">
                                    <SectionTitle className="text-2xl font-bold text-gray-950 tracking-tight">บันทึกข้อมูลเอกสารรับสินค้า</SectionTitle>
                                    <BodyText className="text-sm font-semibold text-gray-400 uppercase tracking-widest mt-1 opacity-80">HEADER INFORMATION & VENDOR DATA</BodyText>
                                    <BodyText className="text-xs font-semibold text-slate-400 mt-2">ช่องที่มี <span className="text-rose-500">*</span> จำเป็นต้องกรอกก่อนบันทึก</BodyText>
                                </div>

                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-6">
                                    {[
                                        { label: 'สาขาที่รับสินค้า', val: form.branch, key: 'branch', icon: TbFolder, readonly: false, action: 'branch', required: true },
                                        { label: 'เลขที่ P/O', val: form.poNo, key: 'poNo', icon: TbFolder, readonly: false, action: 'po', required: true },
                                        { label: 'พนักงานรับ', val: form.employee, key: 'employee', icon: TbFolder, readonly: false, action: 'employee', required: true },
                                        { label: 'รหัสคลัง', val: form.warehouseCode, key: 'warehouseCode', icon: TbFolder, readonly: false, action: 'warehouse', required: true },
                                        { label: 'ชื่อคลังที่เก็บ', val: form.warehouseName, key: 'warehouseName', icon: null, readonly: true },
                                        { label: 'เลขที่ใบส่งของ', val: form.deliveryNote, key: 'deliveryNote', icon: null, readonly: false, required: true },
                                        { label: 'เลขที่ใบกำกับ', val: form.invoiceNo, key: 'invoiceNo', icon: null, readonly: false },
                                        { label: 'เครดิต (วัน)', val: form.credit, key: 'credit', icon: null, readonly: false, type: 'number' },
                                        { label: '% ส่วนลด', val: form.discountPercent, key: 'discountPercent', icon: null, readonly: false, type: 'number' },
                                        { label: 'วันที่รับสินค้า', val: form.receiveDate, key: 'receiveDate', icon: null, readonly: false, type: 'date', required: true },
                                        { label: 'รหัสเจ้าหนี้', val: form.supplierCode, key: 'supplierCode', icon: TbFolder, readonly: false, action: 'supplier', required: true },
                                        { label: 'บริษัท', val: form.supplierName, key: 'supplierName', icon: null, readonly: true },
                                        { label: 'เอกสารอ้างอิง', val: form.refDoc, key: 'refDoc', icon: null, readonly: false },
                                        { label: 'วันที่ส่งของ', val: form.deliveryDate, key: 'deliveryDate', icon: null, readonly: false, type: 'date' },
                                        { label: 'วันที่ใบกำกับ', val: form.invoiceDate, key: 'invoiceDate', icon: null, readonly: false, type: 'date' },
                                        { label: 'วันที่รับใบกำกับ', val: form.invoiceReceivedDate, key: 'invoiceReceivedDate', icon: null, readonly: false, type: 'date' },
                                        { label: 'วัน DUE', val: form.dueDate, key: 'dueDate', icon: null, readonly: false, type: 'date' },
                                        { label: 'อัตราภาษี (%)', val: form.vatRate, key: 'vatRate', options: [0, 3, 5, 7] },
                                    ].map((field: any, i) => {
                                        const fieldId = `receive-field-${String(field.key)}`;
                                        const labelId = `receive-label-${String(field.key)}`;
                                        return (
                                            <div key={i} className="flex flex-col md:flex-row md:items-center gap-3 group">
                                                <label id={labelId} htmlFor={field.options ? undefined : fieldId} className="text-sm font-bold text-slate-600 md:w-36 shrink-0">
                                                    {field.label}
                                                    {field.required && <span className="text-rose-500 ml-1">*</span>}
                                                </label>
                                                <div className="flex-1">
                                                    {field.options ? (
                                                        <div className="flex-1 grid grid-cols-4 gap-2" role="group" aria-labelledby={labelId}>
                                                            {field.options.map((opt: number) => (
                                                                <button
                                                                    type="button"
                                                                    key={opt}
                                                                    onClick={() => setForm({ ...form, [field.key]: opt })}
                                                                    className={`py-2.5 rounded-xl text-sm font-bold transition-all border ${form.vatRate === opt ? 'bg-orange-500 text-white border-orange-500 shadow-lg shadow-orange-200/50' : 'bg-white text-gray-400 border-gray-200 hover:border-orange-300 hover:text-orange-500'}`}
                                                                >
                                                                    {opt}%
                                                                </button>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="relative">
                                                            <input
                                                                id={fieldId}
                                                                type={field.type || 'text'}
                                                                value={field.val}
                                                                readOnly={field.readonly}
                                                                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                                                                className={`w-full px-4 py-2.5 text-sm font-bold outline-none transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden ${field.icon ? (field.readonly ? 'pr-12 rounded-xl border border-slate-100 border-dashed bg-slate-50 text-slate-500' : 'pr-12 rounded-xl border border-slate-200 bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-slate-800 shadow-sm') : (field.readonly ? 'rounded-xl bg-slate-50 text-slate-500 border border-slate-100 border-dashed' : 'rounded-xl border border-slate-200 bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-slate-800 shadow-sm')}`}
                                                            />
                                                            {field.icon && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        if (field.action === 'warehouse') onLookupWarehouse();
                                                                        else if (field.action === 'supplier') onLookupSupplier();
                                                                        else if (field.action === 'branch') onLookupBranch();
                                                                        else if (field.action === 'employee') onLookupEmployee();
                                                                        else if (field.action === 'po') onLookupPO();
                                                                    }}
                                                                    className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center justify-center w-8 h-8 bg-orange-50 hover:bg-orange-100 text-orange-500 border border-orange-200 rounded-lg transition-all active:scale-95"
                                                                    aria-label={field.action === 'warehouse' ? 'ค้นหาคลังสินค้า' : 'ค้นหาเจ้าหนี้'}
                                                                >
                                                                    <field.icon size={18} aria-hidden />
                                                                </button>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="lg:col-span-4 space-y-8 lg:pt-2">
                                <div className="space-y-2 pb-4 border-b border-slate-200">
                                    <BodyText className="text-xs font-semibold text-slate-400 uppercase tracking-widest">เลขที่เอกสารรับ</BodyText>
                                    <BodyText className="text-3xl font-bold text-orange-600 tracking-tight leading-none">{form.receiveNo}</BodyText>
                                </div>

                                <div className="space-y-3">
                                    <BodyText className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ประเภทการชำระ</BodyText>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                                        <button
                                            type="button"
                                            onClick={() => setForm({ ...form, paymentType: 'cash' })}
                                            className={`py-3 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'cash' ? 'bg-orange-500 text-white shadow-md shadow-orange-200' : 'text-slate-500 hover:text-orange-600'}`}
                                        >
                                            เงินสด
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setForm({ ...form, paymentType: 'credit' })}
                                            className={`py-3 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'credit' ? 'bg-orange-500 text-white shadow-md shadow-orange-200' : 'text-slate-500 hover:text-orange-600'}`}
                                        >
                                            เครดิต
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <BodyText className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ป้อนจำนวนเงินแบบ</BodyText>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                                        <button
                                            type="button"
                                            onClick={() => setForm({ ...form, vatType: 'include' })}
                                            className={`py-3 rounded-xl text-[11px] font-bold transition-all ${form.vatType === 'include' ? 'bg-orange-500 text-white shadow-md shadow-orange-200' : 'text-slate-500 hover:text-orange-600'}`}
                                        >
                                            รวม VAT
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setForm({ ...form, vatType: 'exclude' })}
                                            className={`py-3 rounded-xl text-[11px] font-bold transition-all ${form.vatType === 'exclude' ? 'bg-orange-500 text-white shadow-md shadow-orange-200' : 'text-slate-500 hover:text-orange-600'}`}
                                        >
                                            แยก VAT
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                        หมายเหตุเพิ่มเติม
                                    </label>
                                    <textarea
                                        value={form.remark}
                                        onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                        className="w-full h-32 px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-400 transition-all resize-none"
                                        placeholder="ระบุข้อความ..."
                                    />
                                </div>

                                <div className="flex flex-col gap-3 pt-2">
                                    <label className="w-full py-3.5 px-6 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-gray-950 transition-all shadow-sm flex items-center justify-center gap-3 cursor-pointer active:scale-95">
                                        <TbDownload size={20} /> นำเข้าข้อมูลจาก Excel
                                        <input type="file" className="hidden" accept=".xlsx, .xls" onChange={onImportExcel} />
                                    </label>
                                    <button
                                        type="button"
                                        onClick={onLookupSupplier}
                                        className="w-full py-3.5 px-6 border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 rounded-xl text-sm font-semibold transition-colors shadow-sm flex items-center justify-center gap-3 active:scale-95"
                                    >
                                        <TbFolder size={20} className="text-orange-500" /> ค้นหาเจ้าหนี้ / ผู้จำหน่าย
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            <DashboardMainTable
                                title="รายการสินค้าในใบรับ"
                                subtitle="ITEMS MANAGEMENT & EXCEL IMPORT"
                                icon={TbFileText}
                                data={items}
                                emptyMessage="ยังไม่มีรายการสินค้าในใบรับ กรุณานำเข้าข้อมูลหรือเพิ่มด้วยตนเอง"
                                columns={[
                                    {
                                        header: 'ลำดับ',
                                        render: (_item: any, index: number) => (
                                            <span className="text-slate-400">{index + 1}</span>
                                        ),
                                        width: '80px',
                                        align: 'center'
                                    },
                                    {
                                        header: 'รหัสสินค้า',
                                        key: 'productCode',
                                        className: 'text-orange-600 font-bold group-hover:underline',
                                        width: '180px'
                                    },
                                    {
                                        header: 'ชื่อรายการสินค้า',
                                        key: 'productName'
                                    },
                                    {
                                        header: 'จำนวน',
                                        render: (item: any) => <span className="font-black text-slate-900">{Number(item.qty || 0).toLocaleString()}</span>,
                                        align: 'right',
                                        width: '120px'
                                    },
                                    {
                                        header: 'ราคาต่อหน่วย',
                                        render: (item: any) => <span className="text-slate-500">฿{Number(item.unitPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                                        align: 'right',
                                        width: '180px'
                                    },
                                    {
                                        header: 'รวมเงิน',
                                        render: (item: any) => <span className="font-black text-orange-600">฿{Number(item.totalPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                                        align: 'right',
                                        width: '180px'
                                    },
                                    {
                                        header: 'คลัง',
                                        render: (item: any) => (
                                            <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold border border-slate-200 uppercase">
                                                {item.warehouse}
                                            </span>
                                        ),
                                        align: 'center',
                                        width: '120px'
                                    },
                                    {
                                        header: 'จัดการ',
                                        render: (item: any) => (
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); onEditItem(item); }}
                                                    className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-orange-600 hover:border-orange-200 rounded-xl transition-all shadow-sm active:scale-90"
                                                    aria-label="แก้ไขรายการ"
                                                >
                                                    <TbEdit size={18} aria-hidden />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }}
                                                    className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl transition-all shadow-sm active:scale-90"
                                                    aria-label="ลบรายการ"
                                                >
                                                    <TbX size={18} aria-hidden />
                                                </button>
                                            </div>
                                        ),
                                        align: 'center',
                                        width: '120px'
                                    }
                                ]}
                                headerActions={
                                    <div className="flex items-center gap-3">
                                        <label className="flex items-center gap-2 px-6 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-gray-950 transition-all cursor-pointer active:scale-95 group">
                                            <TbDownload size={18} className="group-hover:bounce" />
                                            <span>Import Excel</span>
                                            <input type="file" className="hidden" accept=".xlsx, .xls" onChange={onImportExcel} />
                                        </label>
                                        <button
                                            type="button"
                                            onClick={onAddNewItem}
                                            className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                                        >
                                            <TbPlus size={16} /> เพิ่มด้วยตนเอง
                                        </button>
                                    </div>
                                }
                                onRowClick={(item: any) => onEditItem(item)}
                                footer={
                                    items.length > 0 ? (
                                        <div className="bg-slate-50/50 border-t border-slate-100 px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-end gap-4 md:gap-10">
                                            <div className="flex items-center gap-3">
                                                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">ยอดรวมจำนวน</span>
                                                <span className="text-lg font-black text-slate-800">{items.reduce((sum, it) => sum + Number(it.qty || 0), 0).toLocaleString()}</span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">มูลค่ารวม</span>
                                                <span className="text-xl font-black text-orange-600">฿{items.reduce((sum, it) => sum + Number(it.totalPrice || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                            </div>
                                        </div>
                                    ) : null
                                }
                            />

                            {items.length === 0 && (
                                <div className="flex items-center justify-center gap-6 pt-2">
                                    <button type="button" onClick={onLoadDemo} className="text-orange-500 text-xs font-bold uppercase tracking-widest hover:underline decoration-2 underline-offset-8">ใช้ข้อมูลตัวอย่าง (Demo)</button>
                                    <button type="button" onClick={onDownloadSample} className="text-slate-400 text-xs font-bold uppercase tracking-widest hover:text-slate-600 transition-colors">ดาวน์โหลดไฟล์ตัวอย่าง</button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ReceiveForm;
