/**
 * ส่วนแสดงผล: แบบฟอร์มบันทึกการรับสินค้า (Entry Form)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดเอกสาร (Header) และรายการสินค้า (Items) ในการรับเข้าสต็อก
 */
import React from 'react';
import { TbFileText, TbDownload, TbPlus, TbX, TbEdit } from 'react-icons/tb';
import { StickyFormHeader, DashboardMainTable, FormRow, InputNew } from '@/features/premiums/components';
import { StepFormLayout } from '@/components/layout';
import DatePicker from '@/components/forms/DatePicker';
import type { VatConfigRecord } from '@/regionAPI/vat';

interface ReceiveFormProps {
    form: any;
    setForm: (form: any) => void;
    receiveTab: 'receive' | 'items';
    setReceiveTab: (tab: 'receive' | 'items') => void;
    items: any[];
    vatConfigs?: VatConfigRecord[];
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
    form, setForm, receiveTab, setReceiveTab, items, vatConfigs, onSave, onBack, onNew, onInquiry,
    onLookupSupplier, onLookupWarehouse, onLookupBranch, onLookupEmployee, onLookupPO, onImportExcel, onEditItem, onDeleteItem,
    onAddNewItem, onLoadDemo, onDownloadSample, editingId, records
}) => {
    return (
        <div className="w-full h-full">
            {receiveTab === 'receive' ? (
                <div className="w-full">
                    <div className="p-0 relative">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 relative z-10">
                                    <FormRow label="สาขาที่รับสินค้า" required>
                                        <InputNew 
                                            hasBtn 
                                            readOnly 
                                            value={form.branch} 
                                            onBtnClick={onLookupBranch}
                                            placeholder="เลือกสาขา..."
                                        />
                                    </FormRow>
                                    <FormRow label="เลขที่ P/O" required>
                                        <InputNew 
                                            hasBtn 
                                            readOnly 
                                            value={form.poNo} 
                                            onBtnClick={onLookupPO}
                                            placeholder="ระบุเลขที่ P/O..." 
                                        />
                                    </FormRow>
                                    <FormRow label="พนักงานรับ" required>
                                        <InputNew 
                                            hasBtn 
                                            readOnly 
                                            value={form.employee} 
                                            onBtnClick={onLookupEmployee}
                                            placeholder="เลือกพนักงาน..."
                                        />
                                    </FormRow>
                                    <FormRow label="รหัสคลัง" required>
                                        <InputNew 
                                            hasBtn 
                                            readOnly 
                                            value={form.warehouseCode} 
                                            onBtnClick={onLookupWarehouse}
                                            placeholder="เลือกคลัง..."
                                        />
                                    </FormRow>
                                    <FormRow label="ชื่อคลังที่เก็บ">
                                        <InputNew value={form.warehouseName} readOnly placeholder="ชื่อคลังจะปรากฏที่นี่..." />
                                    </FormRow>
                                    <FormRow label="เลขที่ใบส่งของ" required>
                                        <InputNew
                                            value={form.deliveryNote}
                                            onChange={e => setForm({ ...form, deliveryNote: e.target.value })}
                                            placeholder="ระบุเลขที่ใบส่งของ..."
                                        />
                                    </FormRow>
                                    <FormRow label="เลขที่ใบกำกับ">
                                        <InputNew
                                            value={form.invoiceNo}
                                            onChange={e => setForm({ ...form, invoiceNo: e.target.value })}
                                            placeholder="ระบุเลขที่ใบกำกับ..."
                                        />
                                    </FormRow>
                                    <FormRow label="เครดิต (วัน)">
                                        <InputNew
                                            type="number"
                                            value={form.credit}
                                            onChange={e => setForm({ ...form, credit: e.target.value })}
                                        />
                                    </FormRow>
                                    <FormRow label="% ส่วนลด">
                                        <InputNew
                                            type="number"
                                            value={form.discountPercent}
                                            onChange={e => setForm({ ...form, discountPercent: e.target.value })}
                                        />
                                    </FormRow>
                                    <FormRow label="วันที่รับสินค้า" required>
                                        <DatePicker
                                            value={form.receiveDate}
                                            onChange={val => setForm({ ...form, receiveDate: val })}
                                        />
                                    </FormRow>
                                    <FormRow label="รหัสเจ้าหนี้" required>
                                        <div className="flex flex-col gap-2 w-full">
                                            <InputNew 
                                                hasBtn
                                                readOnly 
                                                value={form.supplierCode} 
                                                onBtnClick={onLookupSupplier}
                                                placeholder="ระบุรหัสเจ้าหนี้..." 
                                                className="w-full"
                                            />
                                            <button
                                                type="button"
                                                onClick={onLookupSupplier}
                                                className="w-full md:w-auto px-3 py-1.5 rounded-xl bg-primary-600 text-white text-[11px] font-bold uppercase tracking-wider hover:bg-primary-700 transition-all"
                                            >
                                                เจ้าหนี้
                                            </button>
                                        </div>
                                    </FormRow>
                                    <FormRow label="บริษัท">
                                        <InputNew value={form.supplierName} readOnly placeholder="ชื่อบริษัทจะปรากฏที่นี่..." />
                                    </FormRow>
                                    <FormRow label="เอกสารอ้างอิง">
                                        <InputNew
                                            value={form.refDoc}
                                            onChange={e => setForm({ ...form, refDoc: e.target.value })}
                                            placeholder="อ้างอิง..."
                                        />
                                    </FormRow>
                                    <FormRow label="วันที่ส่งของ">
                                        <DatePicker
                                            value={form.deliveryDate}
                                            onChange={val => setForm({ ...form, deliveryDate: val })}
                                        />
                                    </FormRow>
                                    <FormRow label="วันที่ใบกำกับ">
                                        <DatePicker
                                            value={form.invoiceDate}
                                            onChange={val => setForm({ ...form, invoiceDate: val })}
                                        />
                                    </FormRow>
                                    <FormRow label="วันที่รับใบกำกับ">
                                        <DatePicker
                                            value={form.invoiceReceivedDate}
                                            onChange={val => setForm({ ...form, invoiceReceivedDate: val })}
                                        />
                                    </FormRow>
                                    <FormRow label="วัน DUE">
                                        <DatePicker
                                            value={form.dueDate}
                                            onChange={val => setForm({ ...form, dueDate: val })}
                                        />
                                    </FormRow>
                                    <FormRow label="อัตราภาษี (%)">
                                        <div className="flex flex-col gap-3 w-full">
                                            <InputNew
                                                type="number"
                                                value={form.vatRate}
                                                onChange={e => setForm({ ...form, vatRate: Number(e.target.value) })}
                                                placeholder="0.00"
                                                className="text-right"
                                            />
                                            <div className="flex flex-wrap gap-2">
                                                {Array.from(new Set([
                                                    ...(vatConfigs && vatConfigs.length > 0 
                                                        ? vatConfigs.filter(v => v.is_active).map(v => v.rate) 
                                                        : [7]),
                                                    0, 3, 5, 10
                                                ])).sort((a, b) => a - b).map(v => (
                                                    <button
                                                        key={v}
                                                        type="button"
                                                        onClick={() => setForm({ ...form, vatRate: v })}
                                                        className={`flex-1 min-w-[50px] py-2 rounded-xl text-[11px] font-bold transition-all ${form.vatRate === v ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                                    >
                                                        {v}%
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </FormRow>
                                    <FormRow label="ประเภทการชำระ">
                                        <div className="flex gap-2 w-full">
                                            <button
                                                type="button"
                                                onClick={() => setForm({ ...form, paymentType: 'cash' })}
                                                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'cash' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                            >
                                                เงินสด
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setForm({ ...form, paymentType: 'credit' })}
                                                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'credit' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                            >
                                                เครดิต
                                            </button>
                                        </div>
                                    </FormRow>
                                    <FormRow label="ป้อนจำนวนเงินแบบ">
                                        <div className="flex gap-2 w-full">
                                            <button
                                                type="button"
                                                onClick={() => setForm({ ...form, vatType: 'include' })}
                                                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${form.vatType === 'include' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                            >
                                                รวม VAT
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setForm({ ...form, vatType: 'exclude' })}
                                                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${form.vatType === 'exclude' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                            >
                                                แยก VAT
                                            </button>
                                        </div>
                                    </FormRow>
                                    <FormRow label="ส่วนลด Items เป็นบาท">
                                        <div className="flex items-center gap-3 text-sm text-slate-700">
                                            <input
                                                type="checkbox"
                                                checked={form.discountItemBaht}
                                                onChange={(e) => setForm({ ...form, discountItemBaht: e.target.checked })}
                                                className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                                            />
                                            <span>ใช้ส่วนลด Item เป็นบาท</span>
                                        </div>
                                    </FormRow>
                                    <div className="md:col-span-2">
                                        <FormRow label="หมายเหตุ">
                                            <textarea
                                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none resize-none"
                                                rows={3}
                                                value={form.remark}
                                                onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                                placeholder="ระบุหมายเหตุเพิ่มเติม (ถ้ามี)..."
                                            />
                                        </FormRow>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                    <div className="w-full space-y-8">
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
                                    className: 'text-primary-600 font-bold group-hover:underline',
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
                                    render: (item: any) => <span className="font-black text-primary-600">฿{Number(item.totalPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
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
                                                className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-primary-600 hover:border-primary-200 rounded-xl transition-all shadow-sm active:scale-90"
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
                                    <label className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-gray-950 transition-all cursor-pointer active:scale-95 group">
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
                                            <span className="text-xl font-black text-primary-600">฿{items.reduce((sum, it) => sum + Number(it.totalPrice || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    </div>
                                ) : null
                            }
                        />

                        {items.length === 0 && (
                            <div className="flex items-center justify-center gap-6 pt-2">
                                <button type="button" onClick={onLoadDemo} className="text-primary-500 text-xs font-bold uppercase tracking-widest hover:underline decoration-2 underline-offset-8">ใช้ข้อมูลตัวอย่าง (Demo)</button>
                                <button type="button" onClick={onDownloadSample} className="text-slate-400 text-xs font-bold uppercase tracking-widest hover:text-slate-600 transition-colors">ดาวน์โหลดไฟล์ตัวอย่าง</button>
                            </div>
                        )}
                    </div>
                )}
        </div>
    );
};

export default ReceiveForm;
