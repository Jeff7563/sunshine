/**
 * ส่วนแสดงผล: แบบฟอร์มบันทึกการรับสินค้า (Entry Form)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดเอกสาร (Header) และรายการสินค้า (Items) ในการรับเข้าสต็อก
 */
import React from 'react';
import {
    TbTruckDelivery, TbFileText, TbFolder, TbDownload, TbPlus, TbX, TbEdit
} from 'react-icons/tb';
import { StickyFormHeader, SectionTitle, BodyText, DashboardMainTable, FormRow, InputNew } from '@/features/premiums/components';
import InputField from '@/components/forms/InputField';

interface ReceiveFormProps {
    form: any;
    setForm: (form: any) => void;
    receiveTab: 'receive' | 'items';
    setReceiveTab: (tab: 'receive' | 'items') => void;
    items: any[];
    vatConfigs?: any[];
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
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans animate-in fade-in duration-700">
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
                newButtonClassName="px-4 py-2 bg-primary-500 hover:bg-black text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                saveButtonClassName="px-5 py-2 bg-primary-500 hover:bg-black text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
                topOffset="top-[64px]"
            />

            <div className="flex gap-8 px-10 border-b border-gray-200 bg-white shrink-0">
                <button
                    type="button"
                    onClick={() => { setReceiveTab('receive'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${receiveTab === 'receive' ? 'text-primary-600 border-primary-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbTruckDelivery size={20} /> รับสินค้าเข้าสต็อก
                </button>
                <button
                    type="button"
                    onClick={() => { setReceiveTab('items'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${receiveTab === 'items' ? 'text-primary-600 border-primary-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbFileText size={20} /> รายการสินค้า
                </button>
            </div>

            <main className="flex-1 p-10 overflow-auto">
                {receiveTab === 'receive' ? (
                    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        <div className="lg:col-span-8">
                            <div className="p-0 relative">
                                <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                                    <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                                        <TbTruckDelivery size={32} />
                                    </div>
                                    <div>
                                        <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารรับสินค้า</SectionTitle>
                                        <BodyText className="text-xs font-medium text-slate-400 uppercase tracking-wider mt-1 italic">Header Information & Vendor Data</BodyText>
                                        <BodyText className="text-xs font-medium text-slate-400 mt-2">ช่องที่มี <span className="text-rose-500">*</span> จำเป็นต้องกรอกก่อนบันทึก</BodyText>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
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
                                        <InputNew
                                            type="date"
                                            value={form.receiveDate}
                                            onChange={e => setForm({ ...form, receiveDate: e.target.value })}
                                        />
                                    </FormRow>
                                    <FormRow label="รหัสเจ้าหนี้" required>
                                        <InputNew 
                                            hasBtn 
                                            readOnly 
                                            value={form.supplierCode} 
                                            onBtnClick={onLookupSupplier}
                                            placeholder="ระบุรหัสเจ้าหนี้..." 
                                        />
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
                                        <InputNew
                                            type="date"
                                            value={form.deliveryDate}
                                            onChange={e => setForm({ ...form, deliveryDate: e.target.value })}
                                        />
                                    </FormRow>
                                    <FormRow label="วันที่ใบกำกับ">
                                        <InputNew
                                            type="date"
                                            value={form.invoiceDate}
                                            onChange={e => setForm({ ...form, invoiceDate: e.target.value })}
                                        />
                                    </FormRow>
                                    <FormRow label="วันที่รับใบกำกับ">
                                        <InputNew
                                            type="date"
                                            value={form.invoiceReceivedDate}
                                            onChange={e => setForm({ ...form, invoiceReceivedDate: e.target.value })}
                                        />
                                    </FormRow>
                                    <FormRow label="วัน DUE">
                                        <InputNew
                                            type="date"
                                            value={form.dueDate}
                                            onChange={e => setForm({ ...form, dueDate: e.target.value })}
                                        />
                                    </FormRow>
                                    <FormRow label="อัตราภาษี (%)">
                                        <div className="flex gap-2 w-full">
                                            {(vatConfigs && vatConfigs.length > 0 
                                                ? vatConfigs.filter(v => v.is_active).map(v => v.rate) 
                                                : [0, 3, 5, 7]
                                            ).map(v => (
                                                <button
                                                    key={v}
                                                    type="button"
                                                    onClick={() => setForm({ ...form, vatRate: v })}
                                                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${form.vatRate === v ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                                >
                                                    {v}%
                                                </button>
                                            ))}
                                        </div>
                                    </FormRow>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-4 flex flex-col space-y-8 relative overflow-hidden text-left">
                            <div className="space-y-2 pb-6 border-b border-slate-200/80 relative z-10">
                                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">เลขที่เอกสารรับ</BodyText>
                                <BodyText className="text-3xl font-medium text-primary-600 tracking-tight leading-none">{form.receiveNo}</BodyText>
                            </div>

                            <div className="space-y-3 relative z-10">
                                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">ประเภทการชำระ</BodyText>
                                <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, paymentType: 'cash' })}
                                        className={`py-3 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'cash' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                                    >
                                        เงินสด
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, paymentType: 'credit' })}
                                        className={`py-3 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'credit' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                                    >
                                        เครดิต
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3 relative z-10">
                                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">ป้อนจำนวนเงินแบบ</BodyText>
                                <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, vatType: 'include' })}
                                        className={`py-3 rounded-xl text-[11px] font-bold transition-all ${form.vatType === 'include' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                                    >
                                        รวม VAT
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, vatType: 'exclude' })}
                                        className={`py-3 rounded-xl text-[11px] font-bold transition-all ${form.vatType === 'exclude' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                                    >
                                        แยก VAT
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3 relative z-10">
                                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">
                                    หมายเหตุเพิ่มเติม
                                </label>
                                <textarea
                                    value={form.remark}
                                    onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                    className="w-full h-32 px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-normal text-slate-600 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-400 transition-all resize-none"
                                    placeholder="ระบุข้อความ..."
                                />
                            </div>

                            <div className="flex flex-col gap-3 pt-2 relative z-10">
                                <label className="w-full py-4 bg-primary-500 text-white rounded-2xl text-sm font-medium hover:bg-black transition-all shadow-sm flex items-center justify-center gap-3 cursor-pointer active:scale-95">
                                    <TbDownload size={20} /> นำเข้าข้อมูลจาก Excel
                                    <input type="file" className="hidden" accept=".xlsx, .xls" onChange={onImportExcel} />
                                </label>
                                <button
                                    type="button"
                                    onClick={onLookupSupplier}
                                    className="w-full py-4 bg-primary-500 text-white border border-primary-500 rounded-2xl text-sm font-bold hover:bg-black hover:border-black transition-all shadow-sm flex items-center justify-center gap-3 active:scale-95"
                                >
                                    <TbFolder size={20} /> ค้นหาเจ้าหนี้ / ผู้จำหน่าย
                                </button>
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
            </main>
        </div>
    );
};

export default ReceiveForm;
