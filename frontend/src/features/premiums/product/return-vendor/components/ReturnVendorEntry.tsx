/**
 * ส่วนหน้าจอสำหรับบันทึกข้อมูล (Entry/Form View) - หน้าบันทึกส่งของคืนผู้จำหน่าย
 * ใช้คอมโพเนนต์มาตรฐานจาก @/features/premiums/components
 */
import React, { useState } from 'react';
import { TbTruckReturn, TbFileText, TbPackage, TbReceipt, TbPlus } from 'react-icons/tb';
import { StickyFormHeader, ScrollToTop, LookupField, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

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
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === tab.id ? 'text-primary-600 border-primary-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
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
                                        <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shadow-inner">
                                            <TbFileText size={28} />
                                        </div>
                                        <div>
                                            <SectionTitle className="text-xl font-bold text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารส่งคืน</SectionTitle>
                                            <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-0.5 italic">Return Header Information & Vendor Details</BodyText>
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
                                            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1">วันที่คืนสินค้า</label>
                                            <input
                                                type="date"
                                                value={form.returnDate}
                                                onChange={(e) => setForm({ ...form, returnDate: e.target.value })}
                                                className="w-full px-5 py-3 rounded-2xl border border-gray-200 text-sm font-normal text-gray-700 bg-white outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all shadow-sm"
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
                                            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1">วันที่ Invoice</label>
                                            <input
                                                type="date"
                                                value={form.invoiceDate}
                                                onChange={(e) => setForm({ ...form, invoiceDate: e.target.value })}
                                                className="w-full px-5 py-3 rounded-2xl border border-gray-200 text-sm font-normal text-gray-700 bg-white outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all shadow-sm"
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
                                            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1">วันครบดำ</label>
                                            <input
                                                type="date"
                                                value={form.dueDate}
                                                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                                                className="w-full px-5 py-3 rounded-2xl border border-gray-200 text-sm font-normal text-gray-700 bg-white outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all shadow-sm"
                                            />
                                        </div>

                                        {/* วันที่โปสแดง */}
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1">วันที่โปสแดง</label>
                                            <input
                                                type="date"
                                                value={form.debitNoteDate}
                                                onChange={(e) => setForm({ ...form, debitNoteDate: e.target.value })}
                                                className="w-full px-5 py-3 rounded-2xl border border-gray-200 text-sm font-normal text-gray-700 bg-white outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all shadow-sm"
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

                                    {/* ─── Textarea: สาเหตุการส่งคืน ─── */}
                                    <div className="mt-5 relative z-10">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1">สาเหตุการส่งคืน</label>
                                            <textarea
                                                value={form.remark}
                                                onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                                rows={4}
                                                className="w-full px-5 py-4 bg-slate-50/50 border border-slate-100 rounded-2xl text-sm font-normal text-slate-600 placeholder:text-slate-300 outline-none focus:bg-white focus:border-primary-500 transition-all resize-none shadow-inner"
                                                placeholder="ระบุสาเหตุการส่งคืนสินค้า..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ─── Sidebar (ขวา 4 คอลัมน์) ─── */}
                            <div className="lg:col-span-4 flex flex-col gap-8">
                                <div className="bg-[#fffbf2] border border-primary-200 shadow-xl shadow-primary-100/50 rounded-[32px] p-10 flex flex-col space-y-10 relative overflow-hidden">
                                    {/* Background Glow */}
                                    <div className="absolute top-0 right-0 p-6 text-primary-200/40 pointer-events-none">
                                        <TbFileText size={100} />
                                    </div>

                                    {/* Section 1: Doc Info */}
                                    <div className="space-y-2 pb-8 border-b border-primary-200/60 relative z-10">
                                        <BodyText className="text-sm font-medium text-primary-400 uppercase tracking-widest opacity-80">เลขที่ใบส่งคืน</BodyText>
                                        <BodyText className="text-3xl font-medium text-primary-600 tracking-tight leading-none mb-6">01R2-150300002</BodyText>
                                        <div className="bg-white/50 rounded-2xl p-1 border border-primary-100">
                                            <LookupField
                                                label="รหัสผู้จำหน่าย (Vendor)"
                                                value={selectedSupplier}
                                                onClick={() => setShowSupplierModal(true)}
                                                placeholder="เลือกผู้จำหน่าย..."
                                                hideLabel
                                            />
                                        </div>
                                    </div>

                                    {/* Section 2: VAT Configuration */}
                                    <div className="space-y-8 relative z-10">
                                        <div className="flex flex-col gap-3">
                                            <label className="text-sm font-medium text-primary-400 uppercase tracking-widest opacity-80 px-1">อัตราภาษี (%)</label>
                                            <div className="flex items-center gap-3 bg-white rounded-2xl border border-primary-200 p-1 pl-4 shadow-sm">
                                                <input
                                                    type="number"
                                                    value={form.vatRate}
                                                    onChange={(e) => setForm({ ...form, vatRate: parseFloat(e.target.value) })}
                                                    className="flex-1 bg-transparent text-lg font-normal text-gray-700 outline-none text-right"
                                                />
                                                <div className="px-4 py-2 bg-primary-50 text-primary-500 font-black rounded-xl border-l border-primary-100">%</div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <BodyText className="text-sm font-medium text-primary-400 uppercase tracking-widest opacity-80 px-1 flex items-center gap-2">
                                                <TbReceipt size={16} /> บันทึกจำนวนเงินแบบ
                                            </BodyText>
                                            <div className="grid grid-cols-2 gap-2 p-1.5 bg-primary-100/40 rounded-2xl border border-primary-200/60">
                                                {[
                                                    { val: 'include', label: 'รวม VAT' },
                                                    { val: 'exclude', label: 'แยก VAT' }
                                                ].map(opt => (
                                                    <button
                                                        key={opt.val}
                                                        type="button"
                                                        onClick={() => setVatMode(opt.val as any)}
                                                        className={`py-3 rounded-xl text-sm font-bold transition-all ${vatMode === opt.val ? 'bg-primary-500 text-white shadow-lg shadow-primary-200/50' : 'text-primary-400 hover:text-primary-600'}`}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Section 3: Summary Card */}
                                    <div className="bg-gray-950 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden border border-gray-800">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500 rounded-full blur-[80px] opacity-10 -translate-y-1/2 translate-x-1/2" />
                                        <div className="relative z-10 space-y-5">
                                            <div className="flex justify-between items-center border-b border-white/10 pb-4">
                                                <SectionTitle as="h3" className="font-bold uppercase tracking-widest text-xs text-gray-400">สรุปยอดเงิน</SectionTitle>
                                                <span className="px-3 py-1 bg-primary-500/10 text-primary-400 rounded-full text-[10px] font-bold border border-primary-500/20">TAX SUMMARY</span>
                                            </div>
                                            <div className="space-y-3">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-400">ยอดรวมสินค้า</span>
                                                    <span className="font-bold">1,920.00</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-400">ภาษีมูลค่าเพิ่ม ({form.vatRate}%)</span>
                                                    <span className="font-bold text-primary-400">134.40</span>
                                                </div>
                                            </div>
                                            <div className="pt-5 border-t border-white/10 flex justify-between items-end">
                                                <div>
                                                    <BodyText className="text-[10px] font-medium text-primary-400 uppercase tracking-widest mb-1">ยอดสุทธิ</BodyText>
                                                    <BodyText className="text-4xl font-medium tracking-tighter text-white">2,054.40</BodyText>
                                                </div>
                                                <span className="text-xs text-gray-500 font-bold mb-1">THB</span>
                                            </div>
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
                                    <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-500">
                                        <TbPackage size={24} />
                                    </div>
                                    <div>
                                        <SectionTitle as="h3" className="text-lg font-bold text-slate-800">รายการสินค้าที่ส่งคืน</SectionTitle>
                                        <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider italic">Return Items List</BodyText>
                                    </div>
                                </div>
                                <button className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-2xl font-bold text-sm hover:bg-primary-700 transition-all shadow-lg shadow-primary-100 active:scale-95">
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
                                                    <div className="text-primary-600 font-bold">{item.code}</div>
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