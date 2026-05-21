/**
 * ส่วนแสดงผล: แบบฟอร์มบันทึกการรับสินค้า (Entry Form)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดเอกสาร (Header) และรายการสินค้า (Items) ในการรับเข้าสต็อก
 */
import React from 'react';
import { 
    TbTruckDelivery, TbFileText, TbFolder, TbDownload, TbCalendar, TbUser, TbPlus, TbX 
} from 'react-icons/tb';
import { StickyFormHeader } from '@/features/premiums/components';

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
                topOffset="top-[64px]"
            />

            <div className="max-w-[1600px] mx-auto p-10 space-y-10">
                {/* Navigation Tabs */}
                <div className="flex gap-8 px-14 border-b border-gray-100 bg-white shadow-sm rounded-t-[32px]">
                    <button 
                        type="button"
                        onClick={() => { setReceiveTab('receive'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${receiveTab === 'receive' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                    >
                        <TbTruckDelivery size={20} /> รับสินค้าเข้าสต็อก
                    </button>
                    <button 
                        type="button"
                        onClick={() => { setReceiveTab('items'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${receiveTab === 'items' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                    >
                        <TbFileText size={20} /> รายการสินค้า
                    </button>
                </div>

                <div className="px-10 mt-10">
                    {receiveTab === 'receive' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                            <div className="lg:col-span-8 bg-white border border-slate-200 shadow-sm rounded-[32px] p-12 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                    <TbTruckDelivery size={140} />
                                </div>
                                <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                                    <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                                        <TbTruckDelivery size={32} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-950 tracking-tight">บันทึกข้อมูลเอกสารรับสินค้า</h2>
                                        <p className="text-sm font-semibold text-gray-400 uppercase tracking-widest mt-1 opacity-80">HEADER INFORMATION & VENDOR DATA</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                                    {[
                                        { label: 'สาขาที่รับสินค้า', val: form.branch, key: 'branch', icon: TbFolder, readonly: false, action: 'branch' },
                                        { label: 'เลขที่ P/O', val: form.poNo, key: 'poNo', icon: TbFolder, readonly: false, action: 'po' },
                                        { label: 'พนักงานรับ', val: form.employee, key: 'employee', icon: TbFolder, readonly: false, action: 'employee' },
                                        { label: 'รหัสคลัง', val: form.warehouseCode, key: 'warehouseCode', icon: TbFolder, readonly: false, action: 'warehouse' },
                                        { label: 'ชื่อคลังที่เก็บ', val: form.warehouseName, key: 'warehouseName', icon: null, readonly: true },
                                        { label: 'เลขที่ใบส่งของ', val: form.deliveryNote, key: 'deliveryNote', icon: null, readonly: false },
                                        { label: 'เลขที่ใบกำกับ', val: form.invoiceNo, key: 'invoiceNo', icon: null, readonly: false },
                                        { label: 'เครดิต (วัน)', val: form.credit, key: 'credit', icon: null, readonly: false, type: 'number' },
                                        { label: '% ส่วนลด', val: form.discountPercent, key: 'discountPercent', icon: null, readonly: false, type: 'number' },
                                        { label: 'วันที่รับสินค้า', val: form.receiveDate, key: 'receiveDate', icon: null, readonly: false, type: 'date' },
                                        { label: 'รหัสเจ้าหนี้', val: form.supplierCode, key: 'supplierCode', icon: TbFolder, readonly: false, action: 'supplier' },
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
                                            <label id={labelId} htmlFor={field.options ? undefined : fieldId} className="text-sm font-bold text-slate-600 md:w-36 shrink-0">{field.label}</label>
                                            <div className="flex-1 flex gap-2">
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
                                                    <>
                                                        <input 
                                                            id={fieldId}
                                                            type={field.type || 'text'}
                                                            value={field.val} 
                                                            readOnly={field.readonly}
                                                            onChange={(e) => setForm({...form, [field.key]: e.target.value})} 
                                                            className={`w-full px-4 py-2.5 text-sm font-bold outline-none transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden ${field.icon ? (field.readonly ? 'rounded-l-xl border border-r-0 bg-slate-50 text-slate-500 border-slate-100 border-dashed' : 'rounded-l-xl border border-r-0 border-slate-200 bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-slate-800 shadow-sm') : (field.readonly ? 'rounded-xl bg-slate-50 text-slate-500 border border-slate-100 border-dashed' : 'rounded-xl border border-slate-200 bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-slate-800 shadow-sm')}`}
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
                                                                className="flex items-center justify-center px-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-r-xl transition-all shadow-lg shadow-orange-200/30 active:scale-95 shrink-0"
                                                                aria-label={field.action === 'warehouse' ? 'ค้นหาคลังสินค้า' : 'ค้นหาเจ้าหนี้'}
                                                            >
                                                                <field.icon size={18} aria-hidden />
                                                            </button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="lg:col-span-4 flex flex-col gap-8">
                                <div className="bg-[#fffbf2] border border-orange-200 shadow-xl shadow-orange-100/50 rounded-[32px] p-10 flex flex-col space-y-10 relative">
                                    <div className="absolute top-0 right-0 p-6 text-orange-200/40 pointer-events-none">
                                        <TbFileText size={100} />
                                    </div>
                                    <div className="space-y-2 pb-6 border-b border-orange-200/60 relative z-10">
                                        <p className="text-sm font-semibold text-orange-400 uppercase tracking-widest opacity-80">เลขที่เอกสารรับ</p>
                                        <p className="text-3xl font-bold text-orange-600 tracking-tight leading-none">{form.receiveNo}</p>
                                    </div>
                                    <div className="space-y-4 relative z-10">
                                        <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider block flex items-center gap-2">
                                            <TbUser size={14} /> ประเภทการชำระ
                                        </p>
                                        <div className="grid grid-cols-2 gap-2 p-1.5 bg-orange-100/60 rounded-2xl border border-orange-200/60">
                                            <button 
                                                type="button"
                                                onClick={() => setForm({...form, paymentType: 'cash'})}
                                                className={`py-3 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'cash' ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                                            >
                                                เงินสด
                                            </button>
                                            <button 
                                                type="button"
                                                onClick={() => setForm({...form, paymentType: 'credit'})}
                                                className={`py-3 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'credit' ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                                            >
                                                เครดิต
                                            </button>
                                        </div>
                                    </div>
                                    <div className="space-y-4 relative z-10">
                                        <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider block flex items-center gap-2">
                                            <TbCalendar size={14} /> ป้อนจำนวนเงินแบบ
                                        </p>
                                        <div className="grid grid-cols-2 gap-2 p-1.5 bg-orange-100/60 rounded-2xl border border-orange-200/60">
                                            <button 
                                                type="button"
                                                onClick={() => setForm({...form, vatType: 'include'})}
                                                className={`py-3 rounded-xl text-[11px] font-bold transition-all ${form.vatType === 'include' ? 'bg-orange-600 text-white shadow-md shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                                            >
                                                รวม VAT
                                            </button>
                                            <button 
                                                type="button"
                                                onClick={() => setForm({...form, vatType: 'exclude'})}
                                                className={`py-3 rounded-xl text-[11px] font-bold transition-all ${form.vatType === 'exclude' ? 'bg-orange-600 text-white shadow-md shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                                            >
                                                แยก VAT
                                            </button>
                                        </div>
                                    </div>
                                    <div className="space-y-3 relative z-10">
                                        <label className="text-[10px] font-bold text-orange-400 uppercase tracking-wider block flex items-center gap-2">
                                            <TbFileText size={14} /> หมายเหตุเพิ่มเติม
                                        </label>
                                        <textarea 
                                            value={form.remark} 
                                            onChange={(e) => setForm({...form, remark: e.target.value})} 
                                            className="w-full h-36 px-5 py-4 bg-white border border-orange-200 rounded-3xl text-sm font-bold text-slate-600 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-400 transition-all resize-none shadow-inner"
                                            placeholder="ระบุข้อความ..."
                                        />
                                    </div>
                                    <div className="space-y-4 pt-4 border-t border-orange-200/60">
                                        <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider block flex items-center gap-2">
                                            <TbDownload size={14} /> ขั้นตอนด่วน
                                        </p>
                                        <label className="w-full py-4 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-200/50 flex items-center justify-center gap-3 cursor-pointer active:scale-95 relative z-10">
                                            <TbDownload size={22} /> นำเข้าข้อมูลจาก Excel
                                            <input type="file" className="hidden" accept=".xlsx, .xls" onChange={onImportExcel} />
                                        </label>
                                    </div>
                                    <button type="button" onClick={onLookupSupplier} className="w-full py-4 bg-orange-50 text-orange-600 border-2 border-orange-200 rounded-xl text-sm font-bold hover:bg-orange-100 transition-all shadow-sm flex items-center justify-center gap-3 active:scale-95 relative z-10">
                                        <TbFolder size={20} /> ค้นหาเจ้าหนี้ / ผู้จำหน่าย
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shadow-inner">
                                        <TbFileText size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-950 tracking-tight">รายการสินค้าในใบรับ</h3>
                                        <p className="text-sm font-semibold text-gray-400 uppercase tracking-widest mt-1 opacity-80">ITEMS MANAGEMENT & EXCEL IMPORT</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <label className="flex items-center gap-2 px-8 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-200/50 cursor-pointer active:scale-95 group">
                                        <TbDownload size={20} className="group-hover:bounce" />
                                        <span>Import Excel (แนะนำ)</span>
                                        <input type="file" className="hidden" accept=".xlsx, .xls" onChange={onImportExcel} />
                                    </label>
                                    <div className="h-8 w-[1px] bg-slate-200 mx-2" />
                                    <button 
                                        type="button"
                                        onClick={onAddNewItem}
                                        className="flex items-center gap-2 px-8 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                                    >
                                        <TbPlus size={18} /> เพิ่มด้วยตนเอง
                                    </button>
                                </div>
                            </div>

                            <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-950 text-white text-[10px] font-bold uppercase tracking-wider border-b border-orange-500">
                                        <tr>
                                            <th className="px-8 py-6 w-20">ลำดับ</th>
                                            <th className="px-6 py-6">รหัสสินค้า</th>
                                            <th className="px-6 py-6">ชื่อรายการสินค้า</th>
                                            <th className="px-6 py-6 text-right">จำนวน</th>
                                            <th className="px-6 py-6 text-right">ราคาต่อหน่วย</th>
                                            <th className="px-6 py-6 text-right">รวมเงิน</th>
                                            <th className="px-6 py-6 text-center">คลัง</th>
                                            <th className="px-8 py-6 text-center">จัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                        {items.length === 0 ? (
                                            <tr>
                                                <td colSpan={8} className="px-8 py-32 text-center bg-slate-50/30">
                                                    <div className="flex flex-col items-center gap-6 max-w-md mx-auto">
                                                        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-orange-500 shadow-xl border border-slate-100">
                                                            <TbDownload size={40} />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <p className="text-xl font-bold text-slate-800">เริ่มนำเข้าข้อมูลจาก Excel</p>
                                                            <p className="text-sm text-slate-400 font-medium leading-relaxed">เพื่อความรวดเร็วและถูกต้อง แนะนำให้เริ่มจากการนำเข้าไฟล์ Excel ก่อนการบันทึกข้อมูลแบบแมนนวล</p>
                                                        </div>
                                                        <label className="flex items-center gap-3 px-10 py-4 bg-orange-600 text-white rounded-[2rem] text-sm font-bold hover:bg-orange-700 transition-all shadow-2xl shadow-orange-200 cursor-pointer active:scale-95">
                                                            <TbDownload size={24} />
                                                            <span>คลิกเพื่อเลือกไฟล์ Excel</span>
                                                            <input type="file" className="hidden" accept=".xlsx, .xls" onChange={onImportExcel} />
                                                        </label>
                                                        <div className="flex items-center gap-6">
                                                            <button type="button" onClick={onLoadDemo} className="text-orange-500 text-xs font-bold uppercase tracking-widest hover:underline decoration-2 underline-offset-8">ใช้ข้อมูลตัวอย่าง (Demo)</button>
                                                            <button type="button" onClick={onDownloadSample} className="text-slate-400 text-xs font-bold uppercase tracking-widest hover:text-slate-600 transition-colors">ดาวน์โหลดไฟล์ตัวอย่าง</button>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            items.map((item, idx) => (
                                                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                                                    <td className="px-8 py-5 text-slate-400">{idx + 1}</td>
                                                    <td className="px-6 py-5 text-orange-600 font-bold">{item.productCode}</td>
                                                    <td className="px-6 py-5 text-slate-800">{item.productName}</td>
                                                    <td className="px-6 py-5 text-right font-black text-slate-900">{item.qty.toLocaleString()}</td>
                                                    <td className="px-6 py-5 text-right text-slate-500">฿{item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                    <td className="px-6 py-5 text-right font-black text-orange-600">฿{item.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                    <td className="px-6 py-5 text-center">
                                                        <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold border border-slate-200">{item.warehouse}</span>
                                                    </td>
                                                    <td className="px-8 py-5 text-center">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <button type="button" onClick={() => onEditItem(item)} className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-orange-600 hover:border-orange-200 rounded-xl transition-all shadow-sm active:scale-90" aria-label="แก้ไขรายการ"><TbFileText size={18} aria-hidden /></button>
                                                            <button type="button" onClick={() => onDeleteItem(item.id)} className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl transition-all shadow-sm active:scale-90" aria-label="ลบรายการ"><TbX size={18} aria-hidden /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                    {items.length > 0 && (
                                        <tfoot className="bg-slate-50/50 border-t border-slate-100">
                                            <tr className="font-black text-slate-800">
                                                <td colSpan={3} className="px-8 py-6 text-right uppercase tracking-widest text-xs text-slate-400">ยอดรวมทั้งสิ้น</td>
                                                <td className="px-6 py-6 text-right text-lg">{items.reduce((sum, it) => sum + it.qty, 0).toLocaleString()}</td>
                                                <td className="px-6 py-6"></td>
                                                <td className="px-6 py-6 text-right text-xl text-orange-600">฿{items.reduce((sum, it) => sum + it.totalPrice, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                <td colSpan={2}></td>
                                            </tr>
                                        </tfoot>
                                    )}
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ReceiveForm;
