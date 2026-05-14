/**
 * ส่วนหน้าจอสำหรับบันทึกข้อมูล (Entry/Form View) - หน้าบันทึกส่งของคืนผู้จำหน่าย
 * ใช้ LookupField จาก stock/components เพื่อให้ได้รูปแบบเดียวกันกับระบบหลัก
 */
import React, { useState } from 'react';
import { TbTruckReturn, TbFileText, TbPackage, TbReceipt, TbPlus } from 'react-icons/tb';
import { StickyFormHeader, ScrollToTop, LookupField } from '../../../../../stock/components';

// ─── ชนิดข้อมูล Props ───────────────────────────────────────────────────────
interface ReturnVendorEntryProps {
    onBack: () => void;
    onSave: () => void;
    onNew: () => void;
    onInquiry: () => void;
    activeTab: 'info' | 'items';
    setActiveTab: (val: 'info' | 'items') => void;
    selectedBranch: string;
    setShowBranchModal: (val: boolean) => void;
    selectedEmployee: string;
    setSelectedEmployee: (val: string) => void;
    setShowEmployeeModal: (val: boolean) => void;
    selectedSupplier: string;
    setSelectedSupplier: (val: string) => void;
    setShowSupplierModal: (val: boolean) => void;
    vatMode: 'include' | 'exclude';
    setVatMode: (val: 'include' | 'exclude') => void;
    items: any[];
}

// ─── คอมโพเนนต์หลัก ─────────────────────────────────────────────────────────
export const ReturnVendorEntry: React.FC<ReturnVendorEntryProps> = ({
    onBack, onSave, onNew, onInquiry,
    activeTab, setActiveTab,
    selectedBranch, setShowBranchModal,
    selectedEmployee, setShowEmployeeModal,
    selectedSupplier, setShowSupplierModal,
    vatMode, setVatMode,
    items
}) => {
    // ── State ภายใน ────────────────────────────────────────────────────────
    const [form, setForm] = useState({
        returnDate: '2015-03-25',
        invoiceNo: '9714853N',
        invoiceRef: '9714853N',
        invoiceDate: '2015-02-03',
        poCode: 'P001',
        creditNoteNo: '',
        debitNoteNo: '5035513',
        debitNoteDate: '2015-03-25',
        vatRate: 7.00,
        dueDate: '2015-04-17',
        dealItem: '',
        remark: '',
    });

    const branchLabel = selectedBranch === '01' ? '01 - สำนักงานใหญ่'
        : selectedBranch === '02' ? '02 - สาขาบางแค' : '03 - สาขารังสิต';

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans text-slate-800">

            {/* ─── Sticky Header ─── */}
            <StickyFormHeader
                title="บันทึกส่งของคืนผู้จำหน่าย"
                icon={TbTruckReturn}
                onBack={onBack}
                onSave={onSave}
                onExit={onBack}
                onNew={onNew}
                onInquiry={onInquiry}
                recorderName="SP137 (แอดมิน)"
                recordDate="30 เม.ย. 2569 07:00"
                docNo="01R2-150300002"
                docLabel="เลขที่ใบส่งคืน"
                topOffset="top-[64px]"
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ส่งคืนผู้จำหน่าย', onClick: onBack },
                    { label: 'ส่งคืนผู้จำหน่าย', active: true }
                ]}
            />

            {/* ─── Tab Navigation ─── */}
            <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm">
                {[
                    { id: 'info', label: 'ใบส่งคืนผู้จำหน่าย', icon: TbFileText },
                    { id: 'items', label: 'รายการสินค้าที่ส่งคืน', icon: TbPackage }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id as any); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === tab.id ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                    >
                        <tab.icon size={20} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ─── Main Content ─── */}
            <main className="flex-1 p-8 overflow-auto">
                <div className="max-w-[1600px] mx-auto">
                    {activeTab === 'info' ? (

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                            {/* ─── ฟอร์มหลัก (ซ้าย 8 คอลัมน์) ─── */}
                            <div className="lg:col-span-8 space-y-6">
                                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 text-slate-50 opacity-10 pointer-events-none">
                                        <TbTruckReturn size={160} />
                                    </div>

                                    {/* Card Header */}
                                    <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-100 relative z-10">
                                        <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shadow-inner">
                                            <TbFileText size={28} />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารส่งคืน</h2>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5 italic">Return Header Information & Vendor Details</p>
                                        </div>
                                    </div>

                                    {/* ─── Grid ฟิลด์ 2 คอลัมน์ ─── */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 relative z-10">

                                        {/* สาขาที่ส่งคืน */}
                                        <LookupField
                                            label="สาขาที่ส่งคืน"
                                            value={branchLabel}
                                            onClick={() => setShowBranchModal(true)}
                                        />

                                        {/* วันที่คืนสินค้า */}
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">วันที่คืนสินค้า</label>
                                            <input
                                                type="date"
                                                value={form.returnDate}
                                                onChange={(e) => setForm({ ...form, returnDate: e.target.value })}
                                                className="w-full px-5 py-3 rounded-2xl border border-gray-200 text-sm font-bold text-gray-700 bg-white outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all shadow-sm"
                                            />
                                        </div>

                                        {/* เลขที่ Invoice */}
                                        <LookupField
                                            label="เลขที่ Invoice"
                                            value={form.invoiceNo}
                                            onClick={() => setForm({ ...form, invoiceNo: form.invoiceNo })}
                                            placeholder="คลิกเพื่อเลือก Invoice..."
                                        />

                                        {/* อ้างถึงใบกำกับ */}
                                        <LookupField
                                            label="อ้างถึงใบกำกับ"
                                            value={form.invoiceRef}
                                            onClick={() => {}}
                                            placeholder="คลิกเพื่อเลือก..."
                                        />

                                        {/* วันที่ Invoice */}
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">วันที่ Invoice</label>
                                            <input
                                                type="date"
                                                value={form.invoiceDate}
                                                onChange={(e) => setForm({ ...form, invoiceDate: e.target.value })}
                                                className="w-full px-5 py-3 rounded-2xl border border-gray-200 text-sm font-bold text-gray-700 bg-white outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all shadow-sm"
                                            />
                                        </div>

                                        {/* รหัสจัดซื้อ */}
                                        <LookupField
                                            label="รหัสจัดซื้อ"
                                            value={form.poCode}
                                            onClick={() => {}}
                                            placeholder="คลิกเพื่อเลือก P/O..."
                                        />

                                        {/* รหัสพนักงาน */}
                                        <LookupField
                                            label="รหัสพนักงาน"
                                            value={selectedEmployee}
                                            onClick={() => setShowEmployeeModal(true)}
                                            placeholder="คลิกเพื่อเลือกพนักงาน..."
                                        />

                                        {/* เลขที่โปสแดง */}
                                        <LookupField
                                            label="เลขที่โปสแดง"
                                            value={form.debitNoteNo}
                                            onClick={() => {}}
                                            placeholder="คลิกเพื่อเลือก..."
                                        />

                                        {/* วันครบดำ */}
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">วันครบดำ</label>
                                            <input
                                                type="date"
                                                value={form.dueDate}
                                                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                                                className="w-full px-5 py-3 rounded-2xl border border-gray-200 text-sm font-bold text-gray-700 bg-white outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all shadow-sm"
                                            />
                                        </div>

                                        {/* วันที่โปสแดง */}
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">วันที่โปสแดง</label>
                                            <input
                                                type="date"
                                                value={form.debitNoteDate}
                                                onChange={(e) => setForm({ ...form, debitNoteDate: e.target.value })}
                                                className="w-full px-5 py-3 rounded-2xl border border-gray-200 text-sm font-bold text-gray-700 bg-white outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all shadow-sm"
                                            />
                                        </div>
                                    </div>

                                    {/* ─── รหัสผู้จำหน่าย (แถวล่าง) ─── */}
                                    <div className="mt-6 pt-6 border-t border-slate-100 relative z-10">
                                        <LookupField
                                            label="รหัสผู้จำหน่าย"
                                            value={selectedSupplier}
                                            onClick={() => setShowSupplierModal(true)}
                                            placeholder="คลิกเพื่อเลือกผู้จำหน่าย..."
                                        />
                                    </div>

                                    {/* ─── Textareas ─── */}
                                    <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5 relative z-10">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">ดีลสั่งรหัสสินค้า</label>
                                            <textarea
                                                value={form.dealItem}
                                                onChange={(e) => setForm({ ...form, dealItem: e.target.value })}
                                                rows={4}
                                                className="w-full px-5 py-4 bg-slate-50/50 border border-slate-100 rounded-2xl text-sm font-medium text-slate-600 placeholder:text-slate-300 outline-none focus:bg-white focus:border-orange-500 transition-all resize-none shadow-inner"
                                                placeholder="ระบุรหัสสินค้าที่ดีลส่งคืน..."
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">สาเหตุการส่งคืน</label>
                                            <textarea
                                                value={form.remark}
                                                onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                                rows={4}
                                                className="w-full px-5 py-4 bg-slate-50/50 border border-slate-100 rounded-2xl text-sm font-medium text-slate-600 placeholder:text-slate-300 outline-none focus:bg-white focus:border-orange-500 transition-all resize-none shadow-inner"
                                                placeholder="ระบุสาเหตุการส่งคืนสินค้า..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ─── Sidebar (ขวา 4 คอลัมน์) ─── */}
                            <div className="lg:col-span-4 space-y-6">

                                {/* เลขที่ใบส่งคืน */}
                                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-6">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">เลขที่ใบส่งคืน</p>
                                    <p className="text-2xl font-black text-orange-600 tracking-tight mb-4">01R2-150300002</p>
                                    <LookupField
                                        label="รหัสผู้จำหน่าย (Vendor)"
                                        value={selectedSupplier}
                                        onClick={() => setShowSupplierModal(true)}
                                        placeholder="เลือกผู้จำหน่าย..."
                                        hideLabel
                                    />
                                </div>

                                {/* อัตราภาษี + VAT Mode */}
                                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-6 space-y-5">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">อัตราภาษี (%)</label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="number"
                                                value={form.vatRate}
                                                onChange={(e) => setForm({ ...form, vatRate: parseFloat(e.target.value) })}
                                                className="flex-1 px-5 py-3 rounded-2xl border border-gray-200 text-sm font-bold text-gray-700 bg-white outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all shadow-sm text-right"
                                            />
                                            <span className="text-sm font-black text-slate-400">%</span>
                                        </div>
                                    </div>

                                    {/* บันทึกจำนวนเงินแบบ */}
                                    <div>
                                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1 mb-3 flex items-center gap-2">
                                            <TbReceipt size={14} /> บันทึกจำนวนเงินแบบ
                                        </p>
                                        <div className="flex gap-3">
                                            {[
                                                { val: 'include', label: 'รวม VAT' },
                                                { val: 'exclude', label: 'แยก VAT' }
                                            ].map(opt => (
                                                <button
                                                    key={opt.val}
                                                    type="button"
                                                    onClick={() => setVatMode(opt.val as any)}
                                                    className={`flex-1 py-3 rounded-2xl text-sm font-bold border-2 transition-all ${vatMode === opt.val ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-100' : 'bg-white border-slate-200 text-slate-500 hover:border-orange-300'}`}
                                                >
                                                    {opt.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* สรุปยอดเงิน */}
                                <div className="bg-slate-900 rounded-[2rem] p-6 text-white shadow-2xl relative overflow-hidden">
                                    <TbReceipt className="absolute -right-6 -bottom-6 text-white/5" size={160} />
                                    <div className="relative z-10 space-y-4">
                                        <div className="flex justify-between items-center border-b border-white/10 pb-4">
                                            <h3 className="font-bold uppercase tracking-wider text-sm">สรุปยอดเงิน</h3>
                                            <span className="px-3 py-1 bg-orange-500/10 text-orange-400 rounded-full text-[10px] font-bold border border-orange-500/20">TAX SUMMARY</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-400">ยอดรวมสินค้า</span>
                                            <span className="font-bold">1,920.00</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-400">ภาษีมูลค่าเพิ่ม ({form.vatRate}%)</span>
                                            <span className="font-bold text-orange-400">134.40</span>
                                        </div>
                                        <div className="pt-4 border-t border-white/10 flex justify-between items-end">
                                            <div>
                                                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">ยอดสุทธิ</p>
                                                <p className="text-3xl font-black tracking-tighter">2,054.40</p>
                                            </div>
                                            <span className="text-[10px] text-slate-500 font-bold">บาท (THB)</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    ) : (
                        /* ─── Tab: รายการสินค้า ─── */
                        <div className="bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500">
                                        <TbPackage size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800">รายการสินค้าที่ส่งคืน</h3>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider italic">Return Items List</p>
                                    </div>
                                </div>
                                <button className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-lg shadow-orange-100 active:scale-95">
                                    <TbPlus size={18} /> เพิ่มรายการ
                                </button>
                            </div>

                            <div className="overflow-hidden border border-slate-100 rounded-[1.5rem] shadow-inner bg-slate-50/20">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest">
                                        <tr>
                                            <th className="px-6 py-5 text-center w-16">#</th>
                                            <th className="px-6 py-5">รหัส / รายการสินค้า</th>
                                            <th className="px-6 py-5 text-center">จำนวน</th>
                                            <th className="px-6 py-5 text-right">ราคา/หน่วย</th>
                                            <th className="px-6 py-5 text-right">ส่วนลด</th>
                                            <th className="px-6 py-5 text-right">ยอดรวม</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                        {items.map((item, idx) => (
                                            <tr key={item.id} className="hover:bg-white transition-colors">
                                                <td className="px-6 py-5 text-center text-slate-300">{idx + 1}</td>
                                                <td className="px-6 py-5">
                                                    <div className="text-orange-600 font-bold">{item.code}</div>
                                                    <div className="text-xs text-slate-400 mt-0.5 font-medium">{item.name}</div>
                                                </td>
                                                <td className="px-6 py-5 text-center">
                                                    <span className="text-lg font-black">{item.qty}</span>
                                                    <span className="text-[10px] text-slate-400 ml-1">{item.unit}</span>
                                                </td>
                                                <td className="px-6 py-5 text-right">{item.price.toLocaleString()}</td>
                                                <td className="px-6 py-5 text-right text-rose-500">{item.discount > 0 ? `-${item.discount.toLocaleString()}` : '-'}</td>
                                                <td className="px-6 py-5 text-right font-black text-slate-900">{item.total.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <ScrollToTop />
        </div>
    );
};
