/**
 * ส่วนแสดงผล: แบบฟอร์มบันทึกการรับสินค้า (Entry Form)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดเอกสาร (Header) และรายการสินค้า (Items) ในการรับเข้าสต็อก
 */
import React from 'react';
import { TbFileText, TbDownload, TbPlus, TbX, TbEdit } from 'react-icons/tb';
import { DashboardMainTable } from '@/features/premiums/components';
import { FormSection, FormField, LookupField, InputField } from '@/components';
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
    onSetupVendor?: () => void;
    onEditItem: (item: any) => void;
    onDeleteItem: (id: number) => void;
    onAddNewItem: () => void;
    onOpenProductManagement?: () => void;
    onDownloadSample: () => void;
    editingId: number | null;
    records: any[];
}

const ReceiveForm: React.FC<ReceiveFormProps> = (props) => {
    const {
        form, setForm, receiveTab, items, vatConfigs,
        onLookupSupplier, onSetupVendor, onLookupWarehouse, onLookupBranch, onLookupEmployee, onLookupPO,
        onImportExcel, onEditItem, onDeleteItem, onAddNewItem, onDownloadSample
    } = props;
    return (
        <div className="w-full h-full">
            {receiveTab === 'receive' ? (
                <div className="w-full bg-transparent flex flex-col gap-6">
                    <div className="relative z-10 pt-4">
                        <FormSection title="ข้อมูลทั่วไป" cols={3}>
                            <FormField label="สาขาที่รับสินค้า" required>
                                <LookupField 
                                    value={form.branch} 
                                    onClick={onLookupBranch}
                                    placeholder="เลือกสาขา..."
                                />
                            </FormField>
                            <FormField label="เลขที่ P/O" required>
                                <LookupField 
                                    value={form.poNo} 
                                    onClick={onLookupPO}
                                    placeholder="ระบุเลขที่ P/O..." 
                                />
                            </FormField>
                            <FormField label="เลขที่ใบรับ" required>
                                <InputField
                                    value={form.receiveNo || ''}
                                    onChange={e => setForm({ ...form, receiveNo: e.target.value })}
                                    placeholder="ระบุเลขที่ใบรับ..."
                                />
                            </FormField>
                            <FormField label="พนักงานรับ" required>
                                <LookupField 
                                    value={form.employee} 
                                    onClick={onLookupEmployee}
                                    placeholder="เลือกพนักงาน..."
                                />
                            </FormField>
                            <FormField label="รหัสคลัง" required>
                                <LookupField 
                                    value={form.warehouseCode} 
                                    onClick={onLookupWarehouse}
                                    placeholder="เลือกคลัง..."
                                />
                            </FormField>
                            <FormField label="ชื่อคลังที่เก็บ">
                                <InputField value={form.warehouseName} readOnly placeholder="ชื่อคลังจะปรากฏที่นี่..." />
                            </FormField>
                            <FormField label="วันที่รับสินค้า" required>
                                <DatePicker
                                    value={form.receiveDate}
                                    onChange={val => setForm({ ...form, receiveDate: val })}
                                />
                            </FormField>
                            <FormField label="เอกสารอ้างอิง">
                                <InputField
                                    value={form.refDoc}
                                    onChange={e => setForm({ ...form, refDoc: e.target.value })}
                                    placeholder="อ้างอิง..."
                                />
                            </FormField>
                        </FormSection>

                        <FormSection title="ข้อมูลผู้จัดจำหน่ายและเอกสารส่งมอบ" cols={3}>
                            <FormField label="รหัสเจ้าหนี้" required>
                                <div className="flex flex-col gap-2 w-full">
                                    <LookupField 
                                        value={form.supplierCode} 
                                        onClick={onLookupSupplier}
                                        placeholder="ระบุรหัสเจ้าหนี้..." 
                                    />
                                    <button
                                        type="button"
                                        onClick={onSetupVendor}
                                        className="w-full md:w-auto px-3 py-1.5 rounded-xl bg-primary-600 text-white text-[11px] font-bold uppercase tracking-wider hover:bg-primary-700 transition-all"
                                    >
                                        เจ้าหนี้
                                    </button>
                                </div>
                            </FormField>
                            <FormField label="ชื่อ">
                                <InputField value={form.supplierName} readOnly placeholder="ชื่อจะปรากฏที่นี่..." />
                            </FormField>
                            <FormField label="เลขที่ใบส่งของ" required>
                                <InputField
                                    value={form.deliveryNote}
                                    onChange={e => setForm({ ...form, deliveryNote: e.target.value })}
                                    placeholder="ระบุเลขที่ใบส่งของ..."
                                />
                            </FormField>
                            <FormField label="วันที่ส่งของ">
                                <DatePicker
                                    value={form.deliveryDate}
                                    onChange={val => setForm({ ...form, deliveryDate: val })}
                                />
                            </FormField>
                            <FormField label="เลขที่ใบกำกับ">
                                <InputField
                                    value={form.invoiceNo}
                                    onChange={e => setForm({ ...form, invoiceNo: e.target.value })}
                                    placeholder="ระบุเลขที่ใบกำกับ..."
                                />
                            </FormField>
                            <FormField label="วันที่ใบกำกับ">
                                <DatePicker
                                    value={form.invoiceDate}
                                    onChange={val => setForm({ ...form, invoiceDate: val })}
                                />
                            </FormField>
                            <FormField label="วันที่รับใบกำกับ">
                                <DatePicker
                                    value={form.invoiceReceivedDate}
                                    onChange={val => setForm({ ...form, invoiceReceivedDate: val })}
                                />
                            </FormField>
                        </FormSection>

                        <FormSection title="ข้อมูลการเงินและภาษี" cols={3}>
                            <FormField label="เครดิต (วัน)">
                                <InputField
                                    type="number"
                                    value={form.credit}
                                    onChange={e => setForm({ ...form, credit: e.target.value })}
                                />
                            </FormField>
                            <FormField label="วัน DUE">
                                <DatePicker
                                    value={form.dueDate}
                                    onChange={val => setForm({ ...form, dueDate: val })}
                                />
                            </FormField>
                            <FormField label="% ส่วนลด">
                                <InputField
                                    type="number"
                                    value={form.discountPercent}
                                    onChange={e => setForm({ ...form, discountPercent: e.target.value })}
                                />
                            </FormField>
                            <FormField label="อัตราภาษี (%)">
                                <div className="flex flex-col gap-3 w-full">
                                    <InputField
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
                            </FormField>
                            <FormField label="ประเภทการชำระ">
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
                            </FormField>
                            <FormField label="ป้อนจำนวนเงินแบบ">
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
                            </FormField>
                            <FormField label="ส่วนลด Items เป็นบาท">
                                <label className="flex items-center gap-3 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100/50 hover:border-slate-300 transition-all cursor-pointer select-none w-full min-h-[42px]">
                                    <input
                                        type="checkbox"
                                        checked={form.discountItemBaht}
                                        onChange={(e) => setForm({ ...form, discountItemBaht: e.target.checked })}
                                        className="h-4.5 w-4.5 rounded-md border-slate-300 text-primary-600 focus:ring-primary-500/20 focus:ring-2 cursor-pointer transition-all accent-primary-500"
                                    />
                                    <span className="text-xs font-bold text-slate-500">ใช้ส่วนลด Item เป็นบาท</span>
                                </label>
                            </FormField>
                            <div className="md:col-span-3">
                                <FormField label="หมายเหตุ">
                                    <textarea
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none resize-none"
                                        rows={3}
                                        value={form.remark}
                                        onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                        placeholder="ระบุหมายเหตุเพิ่มเติม (ถ้ามี)..."
                                    />
                                </FormField>
                            </div>
                        </FormSection>
                    </div>
                </div>
                    ) : (
                    <div className="w-full space-y-6">
                        {items.length > 0 && (() => {
                            const totalQty = items.reduce((sum, it) => sum + Number(it.qty || 0), 0);
                            const totalBeforeDiscount = items.reduce((sum, it) => sum + (Number(it.qty || 0) * Number(it.unitPrice || 0)), 0);
                            const totalDiscount = items.reduce((sum, it) => sum + Number(it.discountBaht || it.discount || 0), 0);
                            const netBalance = totalBeforeDiscount - totalDiscount;
                            
                            const vatRate = form.vatRate || 0;
                            let goodsValue = netBalance;
                            let vatAmount = 0;
                            let totalPriceWithTax = netBalance;
                            
                            if (form.vatType === 'include') {
                                goodsValue = netBalance * 100 / (100 + vatRate);
                                vatAmount = netBalance - goodsValue;
                                totalPriceWithTax = netBalance;
                            } else if (form.vatType === 'exclude') {
                                vatAmount = netBalance * vatRate / 100;
                                totalPriceWithTax = netBalance + vatAmount;
                                goodsValue = netBalance;
                            }

                            return (
                                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5">
                                    <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-8">
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมจำนวน</span>
                                            <span className="text-xl font-black text-slate-800">{totalQty.toLocaleString()} ชิ้น</span>
                                        </div>
                                        <div className="w-px h-10 bg-slate-200 hidden lg:block"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมก่อนลด</span>
                                            <span className="text-lg font-bold text-slate-700">฿{totalBeforeDiscount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ส่วนลดรวม</span>
                                            <span className="text-lg font-bold text-rose-500">-฿{totalDiscount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดคงเหลือ</span>
                                            <span className="text-lg font-bold text-slate-700">฿{netBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">มูลค่าสินค้า</span>
                                            <span className="text-lg font-bold text-slate-700">฿{goodsValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">VAT ({vatRate}%)</span>
                                            <span className="text-lg font-bold text-slate-700">฿{vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="w-px h-10 bg-slate-200 hidden xl:block"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ราคารวมภาษี</span>
                                            <span className="text-2xl font-black text-primary-600">฿{totalPriceWithTax.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}
                        <DashboardMainTable
                            title="รายการสินค้าในใบรับ"
                            subtitle="ITEMS MANAGEMENT & EXCEL IMPORT"
                            icon={TbFileText}
                            data={items}
                            emptyMessage="ยังไม่มีรายการสินค้าในใบรับ กรุณานำเข้าข้อมูลหรือเพิ่มด้วยตนเอง"
                            isWhiteHeader={true}
                            columns={[
                                {
                                    header: 'ลำดับ',
                                    render: (_item: any, index: number) => (
                                        <span className="text-slate-400">{index + 1}</span>
                                    ),
                                    width: '50px',
                                    align: 'center'
                                },
                                {
                                    header: 'รหัสสินค้า',
                                    key: 'productCode',
                                    className: 'text-primary-600 font-bold group-hover:underline',
                                    width: '120px'
                                },
                                {
                                    header: 'ชื่อรายการสินค้า',
                                    key: 'productName',
                                    width: 'minmax(200px, 1fr)'
                                },
                                {
                                    header: 'จำนวนสั่ง',
                                    render: (item: any) => <span className="text-right font-semibold">{Number(item.orderQty || 0).toLocaleString()}</span>,
                                    align: 'right',
                                    width: '90px'
                                },
                                {
                                    header: 'จำนวนรับ',
                                    render: (item: any) => <span className="font-black text-slate-900 text-right">{Number(item.qty || 0).toLocaleString()}</span>,
                                    align: 'right',
                                    width: '90px'
                                },
                                {
                                    header: 'ราคาทุน/หน่วย',
                                    render: (item: any) => <span className="text-slate-500 text-right">฿{Number(item.unitPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                                    align: 'right',
                                    width: '110px'
                                },
                                {
                                    header: 'ส่วนลด (บาท)',
                                    render: (item: any) => <span className="text-right">{Number(item.discountBaht || item.discount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                                    align: 'right',
                                    width: '100px'
                                },
                                {
                                    header: 'ยอดสุทธิ',
                                    render: (item: any) => {
                                        const qty = Number(item.qty || 0);
                                        const unit = Number(item.unitPrice || 0);
                                        const discount = Number(item.discountBaht || item.discount || 0);
                                        const amount = qty * unit;
                                        const net = amount - discount;
                                        return <span className="font-black text-primary-600 text-right">฿{net.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>;
                                    },
                                    align: 'right',
                                    width: '110px'
                                },
                                {
                                    header: 'จำนวนเงิน',
                                    render: (item: any) => <span className="text-right">฿{Number((item.qty || 0) * (item.unitPrice || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                                    align: 'right',
                                    width: '110px'
                                },
                                {
                                    header: 'คลัง',
                                    render: (item: any) => (
                                        <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold border border-slate-200 uppercase">
                                            {item.warehouse}
                                        </span>
                                    ),
                                    align: 'center',
                                    width: '80px'
                                },
                                {
                                    header: 'จัดการ',
                                    render: (item: any) => (
                                        <div className="flex items-center justify-center gap-2">
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); onEditItem(item); }}
                                                className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-primary-600 hover:border-primary-200 rounded-xl transition-all shadow-sm active:scale-90"
                                                aria-label="แก้ไขรายการ"
                                            >
                                                <TbEdit size={16} aria-hidden />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }}
                                                className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl transition-all shadow-sm active:scale-90"
                                                aria-label="ลบรายการ"
                                            >
                                                <TbX size={16} aria-hidden />
                                            </button>
                                        </div>
                                    ),
                                    align: 'center',
                                    width: '90px'
                                }
                            ]}
                            headerActions={
                                <div className="flex items-center gap-3">
                                    <label className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 text-primary-text rounded-xl text-sm font-medium hover:bg-gray-950 transition-all cursor-pointer active:scale-95 group">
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
                            footer={null}
                        />

                        {items.length === 0 && (
                            <div className="flex items-center justify-center gap-6 pt-2">
                                <button type="button" onClick={onDownloadSample} className="text-slate-400 text-xs font-bold uppercase tracking-widest hover:text-slate-600 transition-colors">ดาวน์โหลดไฟล์ตัวอย่าง</button>
                            </div>
                        )}
                    </div>
                )}
        </div>
    );
};

export default ReceiveForm;
