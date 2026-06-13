/**
 * ส่วนหน้าจอสำหรับบันทึกข้อมูล (Entry/Form View)
 * ประกอบด้วย Sticky Header, ข้อมูลพื้นฐานการปรับปรุง และ ตารางรายการสินค้า
 */
import React from 'react';
import {
    TbAdjustments, TbSearch, TbCalendar, TbFileText,
    TbAlertCircle, TbTrendingUp, TbDeviceFloppy, TbPackage,
    TbPlus, TbTrash, TbReceipt, TbInfoCircle, TbArrowUp, TbArrowDown
} from 'react-icons/tb';
import { StickyFormHeader, ScrollToTop, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';
import { FormRow } from '../../../gift-spare/shared/components/FormRow';
import DatePicker from '@/components/forms/DatePicker';

interface AdjustmentEntryProps {
    onBack: () => void;           // กลับไปหน้า List
    onSave: () => void;           // บันทึกข้อมูล
    items: any[];                 // รายการสินค้าในตาราง
}

export const AdjustmentEntry: React.FC<AdjustmentEntryProps> = ({
    onBack,
    onSave,
    items
}) => {
    // เพิ่ม State จำลองสำหรับประเภทการปรับปรุง และ แท็บนำทาง
    const [adjType, setAdjType] = React.useState<'inc' | 'dec'>('inc');
    const [isProductModalOpen, setIsProductModalOpen] = React.useState(false);
    const [activeTab, setActiveTab] = React.useState<'header' | 'items'>('header');

    // State สำหรับเก็บข้อมูลที่เลือกจาก Lookup
    const [branch, setBranch] = React.useState('01 (สำนักงานใหญ่)');
    const [employee, setEmployee] = React.useState('C0151 (สาวิตรี มาลจบ)');

    // State สำหรับควบคุมการเปิด/ปิด Modal
    const [showBranchModal, setShowBranchModal] = React.useState(false);
    const [showEmployeeModal, setShowEmployeeModal] = React.useState(false);

    return (
        <div className="bg-white min-h-screen font-sans">
            <ProductLookupModal
                isOpen={isProductModalOpen}
                onClose={() => setIsProductModalOpen(false)}
            />
            {showBranchModal && (
                <BranchLookupModal
                    onClose={() => setShowBranchModal(false)}
                    onSelect={(val) => { setBranch(val); setShowBranchModal(false); }}
                />
            )}
            {showEmployeeModal && (
                <EmployeeLookupModal
                    onClose={() => setShowEmployeeModal(false)}
                    onSelect={(val) => { setEmployee(val); setShowEmployeeModal(false); }}
                />
            )}

            {/* Header ควบคุมการบันทึกและสถานะเอกสาร */}
            <StickyFormHeader
                title="บันทึกการปรับปรุงสินค้า (Stock Adjustment)"
                icon={TbAdjustments}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ปรับปรุงสต๊อกสินค้า', onClick: onBack },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={onBack}
                onSave={onSave}
                onInquiry={() => setIsProductModalOpen(true)}
                onExit={onBack}
                onNew={() => { }}
                recorderName="SP137 (แอดมิน)"
                recordDate="24 เม.ย. 2569"
                docNo="AJ-2404XXXX"
                docLabel="เลขที่ใบปรับปรุง"
                topOffset="top-[64px]"
            />

            <main className="max-w-[1600px] mx-auto p-10 pt-6 space-y-10">
                {/* Navigation Tabs - เพื่อความสม่ำเสมอตามหน้า Receive */}
                <div className="flex gap-10 px-16 bg-white border-b border-slate-100 rounded-t-[3rem] shadow-sm">
                    <button
                        onClick={() => { setActiveTab('header'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        className={`flex items-center gap-3 py-6 text-[11px] font-semibold uppercase tracking-widest border-b-4 transition-all ${activeTab === 'header' ? 'text-primary-600 border-primary-500' : 'text-slate-400 border-transparent hover:text-slate-500'}`}
                    >
                        <TbAdjustments size={20} /> เลขที่ใบปรับปรุง
                    </button>
                    <button
                        onClick={() => { setActiveTab('items'); document.getElementById('items-table-section')?.scrollIntoView({ behavior: 'smooth' }); }}
                        className={`flex items-center gap-3 py-6 text-[11px] font-semibold uppercase tracking-widest border-b-4 transition-all ${activeTab === 'items' ? 'text-primary-600 border-primary-500' : 'text-slate-400 border-transparent hover:text-slate-500'}`}
                    >
                        <TbPackage size={20} /> รายการสินค้า
                    </button>
                </div>

                {/* ส่วนข้อมูลพื้นฐาน (Header Info) และสรุปมูลค่า (Cockpit) */}
                {/* ส่วนข้อมูลพื้นฐาน (Header Info) และสรุปมูลค่า (Cockpit) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-8">
                        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 p-12 relative overflow-hidden h-full">
                            <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-50 relative z-10">
                                <div className="w-1.5 h-8 bg-primary-500 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.4)]" />
                                <div className="flex flex-col">
                                    <SectionTitle as="h3" className="text-xl font-semibold text-slate-800 tracking-tight uppercase">ข้อมูลพื้นฐานการปรับปรุง</SectionTitle>
                                    <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mt-0.5">Legacy Core Data • System Sync</BodyText>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 relative z-10">
                                <LookupField
                                    label="สาขาที่ทำรายการ (Branch)"
                                    value={branch}
                                    onClick={() => setShowBranchModal(true)}
                                    labelClassName="font-medium"
                                />
                                <LookupField
                                    label="พนักงานผู้รับผิดชอบ (Employee)"
                                    value={employee}
                                    onClick={() => setShowEmployeeModal(true)}
                                    labelClassName="font-medium"
                                />
                                <div className="flex flex-col gap-2">
                                    <label className="text-[11px] font-medium text-slate-400 uppercase tracking-widest px-1">วันที่ปรับปรุง (Adjustment Date)</label>
                                    <div className="relative group">
                                        <TbCalendar className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                                        <input type="date" className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-normal text-slate-700 outline-none focus:bg-white focus:ring-8 focus:ring-primary-500/5 focus:border-primary-500 transition-all shadow-inner" defaultValue="2026-04-24" />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-[11px] font-medium text-slate-400 uppercase tracking-widest px-1">อ้างอิงเลขที่ปรับปรุงเดิม (Legacy Doc No)</label>
                                    <div className="relative group">
                                        <TbFileText className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                                        <input className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-normal text-slate-700 outline-none focus:bg-white focus:ring-8 focus:ring-primary-500/5 focus:border-primary-500 transition-all shadow-inner placeholder:text-slate-300" placeholder="เช่น 01AJ-151100008..." />
                                    </div>
                                </div>
                            </div>

                            {/* แถบแจ้งเตือนความปลอดภัยข้อมูล */}
                            <div className="mt-12 p-8 bg-[#fffbf2] border border-primary-100 rounded-[2.5rem] flex items-start gap-5 shadow-sm relative z-10">
                                <div className="p-3 bg-white rounded-2xl text-primary-500 shadow-lg shadow-primary-100 border border-primary-50 shrink-0">
                                    <TbAlertCircle size={24} />
                                </div>
                                <div className="space-y-1">
                                    <SectionTitle as="h4" className="text-xs font-semibold text-primary-800 uppercase tracking-widest">คำเตือนการปรับปรุงยอด (Security Notice)</SectionTitle>
                                    <BodyText className="text-[11px] font-medium text-primary-600/80 leading-relaxed italic">
                                        การปรับปรุงยอดสต๊อกด้วยมือ (Manual Adjustment) จะมีผลต่อมูลค่าสต๊อกและการคำนวณยอดคงเหลือทันที กรุณาระบุเหตุผลในการปรับปรุงให้ชัดเจนเพื่อการตรวจสอบย้อนหลังตามมาตรฐานระบบ V4
                                    </BodyText>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ส่วนแสดงสรุปยอดสุทธิ (Cockpit Dashboard) */}
                    <div className="lg:col-span-4">
                        <div className="bg-[#fffbf2] rounded-[3rem] p-10 border border-primary-100 shadow-xl shadow-primary-100/30 relative overflow-hidden h-full group flex flex-col justify-between">
                            {/* Background Decoration */}
                            <div className="absolute top-0 right-0 p-10 text-primary-100 group-hover:scale-125 transition-transform duration-1000 opacity-40 pointer-events-none">
                                <TbAdjustments size={160} />
                            </div>

                            <div className="relative z-10 space-y-10">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary-500 shadow-lg shadow-primary-100 border border-primary-50">
                                        <TbTrendingUp size={24} />
                                    </div>
                                    <SectionTitle as="h4" className="text-lg font-semibold tracking-tight uppercase text-primary-800">สรุปมูลค่าปรับยอด</SectionTitle>
                                </div>

                                {/* ประเภทการปรับปรุง (Increment / Decrement) - ส้มอ่อน และ ขาว ตามโจทย์ */}
                                <div className="space-y-4">
                                    <BodyText className="text-[10px] font-medium text-primary-400 uppercase tracking-widest px-1">ประเภทการทำรายการ</BodyText>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-white rounded-[2rem] border border-primary-100 shadow-inner">
                                        <button
                                            onClick={() => setAdjType('inc')}
                                            className={`flex items-center justify-center gap-2 py-4 rounded-[1.5rem] text-xs font-semibold uppercase tracking-widest transition-all ${adjType === 'inc' ? 'bg-primary-500 text-white shadow-lg shadow-primary-200 scale-105 z-10' : 'text-primary-300 hover:text-primary-400'}`}
                                        >
                                            <TbArrowUp size={16} /> ปรับเพิ่ม
                                        </button>
                                        <button
                                            onClick={() => setAdjType('dec')}
                                            className={`flex items-center justify-center gap-2 py-4 rounded-[1.5rem] text-xs font-semibold uppercase tracking-widest transition-all ${adjType === 'dec' ? 'bg-primary-500 text-white shadow-lg shadow-primary-200 scale-105 z-10' : 'text-primary-300 hover:text-primary-400'}`}
                                        >
                                            <TbArrowDown size={16} /> ปรับลด
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-6 pt-6 border-t border-primary-100">
                                    <div className="flex justify-between items-end">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-medium text-primary-400 uppercase tracking-widest mb-1">ยอดมูลค่าสุทธิ</span>
                                            <span className="text-4xl font-bold text-primary-600 tracking-tighter">฿542.03</span>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-medium text-primary-400 uppercase tracking-widest mb-1">จำนวนรายการ</span>
                                            <span className="text-xl font-semibold text-primary-800">{items.length} รายการ</span>
                                        </div>
                                    </div>

                                    <div className="space-y-4 pt-4">
                                        <div className="flex items-center justify-between text-[11px] font-bold">
                                            <span className="text-primary-400 uppercase tracking-wider">พนักงานบันทึก:</span>
                                            <span className="text-primary-800">SP137 (สมพร)</span>
                                        </div>
                                        <div className="flex items-center justify-between text-[11px] font-bold">
                                            <span className="text-primary-400 uppercase tracking-wider">สถานะเอกสาร:</span>
                                            <span className="px-4 py-1.5 bg-white text-primary-500 border border-primary-100 rounded-full text-[9px] font-semibold uppercase tracking-widest shadow-sm">รอดำเนินการ</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-8 relative z-10">
                                <div className="bg-primary-500/5 p-5 rounded-[2rem] border border-primary-100/50 flex items-center gap-3 shadow-inner">
                                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary-500 shadow-sm border border-primary-50">
                                        <TbDeviceFloppy size={20} />
                                    </div>
                                    <span className="text-[10px] font-medium text-primary-400 uppercase tracking-widest">Auto-Save Protocol Active</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ส่วนตารางรายการสินค้า (Items Table) */}
                <div id="items-table-section" className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-slate-900 p-8 flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <div className="w-14 h-14 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center text-primary-500 shadow-inner">
                                <TbPackage size={32} />
                            </div>
                            <div>
                                <SectionTitle as="h4" className="text-xl font-semibold text-white uppercase tracking-tight">รายการสินค้าที่ปรับยอด</SectionTitle>
                                <BodyText className="text-slate-500 text-[10px] font-medium uppercase tracking-widest mt-1 italic">Stock Increment/Decrement List & Cost Calculation</BodyText>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="relative group hidden md:block">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary-500 transition-colors" />
                                <input type="text" placeholder="ค้นหา Part No / ชื่อสินค้า..." className="pl-12 pr-6 py-3 bg-white/5 border border-white/10 rounded-2xl text-white text-sm font-normal outline-none focus:border-primary-500/50 w-72 transition-all" />
                            </div>
                            <button className="flex items-center gap-3 px-8 py-3.5 bg-primary-600 text-white rounded-2xl text-sm font-semibold hover:bg-primary-700 transition-all active:scale-95 shadow-xl shadow-primary-900/20 group">
                                <TbPlus size={20} className="group-hover:rotate-90 transition-transform" /> เพิ่มรายการ (F2)
                            </button>
                        </div>
                    </div>

                    <div className="p-10">
                        <div className="overflow-x-auto border border-slate-100 rounded-[2.5rem] shadow-inner bg-slate-50/20">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-slate-800 text-white text-[10px] font-semibold uppercase tracking-[0.2em] border-b border-white/5">
                                        <th className="px-8 py-6 w-24 text-center">ลำดับ</th>
                                        <th className="px-8 py-6 text-left border-r border-white/5">รหัสสินค้า / รายการ</th>
                                        <th className="px-8 py-6 text-center border-r border-white/5">จำนวนปรับ (+/-)</th>
                                        <th className="px-8 py-6 text-right border-r border-white/5">ต้นทุน/หน่วย</th>
                                        <th className="px-8 py-6 text-right border-r border-white/5">มูลค่ารวม</th>
                                        <th className="px-8 py-6 w-28 text-center">จัดการ</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white/50">
                                    {items.map((item, idx) => (
                                        <tr key={item.id} className="border-b border-slate-100 group hover:bg-primary-50/40 transition-all">
                                            <td className="px-8 py-10 text-center text-slate-300 font-semibold">{idx + 1}</td>
                                            <td className="px-8 py-10 border-r border-slate-100">
                                                <div className="flex gap-2 items-center">
                                                    <span className="text-primary-600 font-semibold tracking-tight text-base">{item.code}</span>
                                                    <TbSearch className="text-slate-300 group-hover:text-primary-400 cursor-pointer" />
                                                </div>
                                                <BodyText className="text-[11px] font-medium text-slate-400 mt-1 uppercase tracking-tight">{item.name}</BodyText>
                                            </td>
                                            <td className="px-8 py-10 text-center border-r border-slate-100">
                                                <div className="flex items-center justify-center gap-3">
                                                    <input type="text" defaultValue={item.qty.toFixed(2)} className="w-24 px-4 py-3 bg-primary-50/50 border border-primary-100 rounded-xl text-center text-primary-600 font-normal text-lg outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all shadow-inner" />
                                                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">{item.unit}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-10 text-right border-r border-slate-100 text-slate-400 font-semibold">{item.cost.toLocaleString()}</td>
                                            <td className="px-8 py-10 text-right border-r border-slate-100 text-slate-900 font-semibold text-lg">{item.total.toLocaleString()}</td>
                                            <td className="px-8 py-10 text-center">
                                                <button className="w-12 h-12 flex items-center justify-center text-slate-200 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all active:scale-90 mx-auto">
                                                    <TbTrash size={24} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {[...Array(2)].map((_, i) => (
                                        <tr key={i} className="border-b border-slate-50 h-28">
                                            <td className="px-8 text-center text-slate-100 font-semibold">{items.length + i + 1}</td>
                                            <td className="px-8 border-r border-slate-50"></td>
                                            <td className="px-8 border-r border-slate-50"></td>
                                            <td className="px-8 border-r border-slate-50"></td>
                                            <td className="px-8 border-r border-slate-50"></td>
                                            <td className="px-8 text-center"></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* ช่องระบุเหตุผลการปรับปรุง (Reasoning Section) - ปรับธีมส้มอ่อนให้เข้ากับส่วนสรุป */}
                        <div className="mt-12">
                            <div className="bg-[#fffbf2] rounded-[3rem] p-12 border border-primary-100 shadow-xl shadow-primary-100/20 relative overflow-hidden group">
                                <TbFileText className="absolute -right-8 -bottom-8 text-primary-200/20 group-hover:scale-110 transition-transform duration-1000" size={240} />

                                <div className="relative z-10 space-y-10">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                        <div className="flex items-center gap-5">
                                            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-primary-500 shadow-lg shadow-primary-100 border border-primary-50">
                                                <TbReceipt size={28} />
                                            </div>
                                            <div>
                                                <SectionTitle as="h4" className="text-xl font-semibold text-primary-800 uppercase tracking-tight">เหตุผลการปรับปรุงยอด</SectionTitle>
                                                <BodyText className="text-[10px] font-medium text-primary-400 uppercase tracking-[0.2em] mt-1">Adjustment Reason & Audit Trail Details</BodyText>
                                            </div>
                                        </div>

                                        {/* Quick Select Reasons */}
                                        <div className="flex flex-wrap gap-3">
                                            {[
                                                'ปรับยอดจากการตรวจนับ',
                                                'แก้ไขข้อมูลผิดพลาด',
                                                'สินค้าชำรุด/สูญหาย',
                                                'ปรับปรุงตามรอบบัญชี'
                                            ].map(reason => (
                                                <button
                                                    key={reason}
                                                    onClick={() => {
                                                        const el = document.getElementById('adj-reason-area') as HTMLTextAreaElement;
                                                        if (el) el.value = reason;
                                                    }}
                                                    className="px-6 py-2.5 bg-white border border-primary-100 rounded-full text-[11px] font-semibold text-primary-600 hover:bg-primary-500 hover:text-white hover:border-primary-500 hover:shadow-lg hover:shadow-primary-200 transition-all active:scale-95"
                                                >
                                                    {reason}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="relative group">
                                        <textarea
                                            id="adj-reason-area"
                                            className="w-full h-32 px-8 py-6 bg-white/80 border border-primary-100 rounded-[2rem] text-sm font-normal text-primary-900 placeholder:text-primary-200 outline-none focus:ring-8 focus:ring-primary-500/5 focus:border-primary-500 transition-all resize-none shadow-inner"
                                            placeholder="ระบุสาเหตุหรือรายละเอียดการปรับปรุงยอดสต๊อกในครั้งนี้เพิ่มเติมเพื่อใช้ประกอบการตรวจสอบย้อนหลัง..."
                                        />
                                        <div className="absolute right-6 bottom-6 text-primary-100 group-focus-within:text-primary-300 transition-colors pointer-events-none">
                                            <TbInfoCircle size={32} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-4 opacity-30 py-8">
                    <TbInfoCircle className="text-slate-400" size={20} />
                    <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em]">Premium Stock Adjustment Module • Sunshine System V4</BodyText>
                </div>
            </main>
            <ScrollToTop />
        </div>
    );
};