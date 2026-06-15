/**
 * ส่วนหน้าจอสำหรับบันทึกข้อมูล (Entry/Form View)
 * ประกอบด้วย Sticky Header, ข้อมูลพื้นฐานการปรับปรุง และ ตารางรายการสินค้า
 */
import React from 'react';
import {
    TbAdjustments, TbPackage, TbPlus, TbTrash, TbInfoCircle, TbArrowUp, TbArrowDown, TbSearch
} from 'react-icons/tb';
import { 
    StickyFormHeader, ScrollToTop, SectionTitle, BodyText, FormRow, InputNew, DashboardMainTable 
} from '@/features/premiums/components';
import { BranchLookupModal, EmployeeLookupModal } from './LookupModals';
import { ProductLookupModal } from './ProductLookupModal';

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
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans animate-in fade-in duration-700">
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

            <StickyFormHeader
                title="บันทึกการปรับปรุงสินค้า (Adjustment)"
                icon={TbAdjustments}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ปรับปรุงสต๊อกสินค้า', onClick: onBack },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={onBack}
                onSave={onSave}
                onInquiry={() => {}}
                onExit={onBack}
                recorderName="SP137 (แอดมิน)"
                recordDate={new Date().toLocaleDateString('th-TH')}
                docNo="AJ-2404XXXX"
                docLabel="เลขที่ใบปรับปรุง"
                topOffset="top-[64px]"
            />

            <div className="flex gap-8 px-10 border-b border-gray-200 bg-white shrink-0">
                <button
                    type="button"
                    onClick={() => { setActiveTab('header'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${activeTab === 'header' ? 'text-primary-600 border-primary-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbAdjustments size={20} /> ข้อมูลใบปรับปรุง
                </button>
                <button
                    type="button"
                    onClick={() => { setActiveTab('items'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${activeTab === 'items' ? 'text-primary-600 border-primary-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbPackage size={20} /> รายการสินค้า ({items.length})
                </button>
            </div>

            <main className="flex-1 p-10 overflow-auto">
                <div className="max-w-[1600px] mx-auto">
                    {activeTab === 'header' ? (
                        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                            <div className="lg:col-span-8">
                                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-10 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                        <TbAdjustments size={160} />
                                    </div>

                                    <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                                        <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                                            <TbAdjustments size={32} />
                                        </div>
                                        <div>
                                            <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">ข้อมูลพื้นฐานการปรับปรุง</SectionTitle>
                                            <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">
                                                Adjustment Header Information & Audit Data
                                            </BodyText>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                                        <FormRow label="สาขาที่ทำรายการ" required>
                                            <InputNew 
                                                hasBtn 
                                                readOnly 
                                                value={branch} 
                                                onBtnClick={() => setShowBranchModal(true)}
                                                placeholder="เลือกสาขา..."
                                            />
                                        </FormRow>
                                        <FormRow label="พนักงานรับผิดชอบ" required>
                                            <InputNew 
                                                hasBtn 
                                                readOnly 
                                                value={employee} 
                                                onBtnClick={() => setShowEmployeeModal(true)}
                                                placeholder="เลือกพนักงาน..."
                                            />
                                        </FormRow>
                                        <FormRow label="วันที่ปรับปรุง" required>
                                            <InputNew type="date" defaultValue="2026-04-24" />
                                        </FormRow>
                                        <FormRow label="อ้างอิงเลขที่ปรับปรุง">
                                            <InputNew placeholder="ระบุเลขที่อ้างอิง..." />
                                        </FormRow>

                                        <div className="md:col-span-2 space-y-4 mt-4">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">เหตุผลการปรับปรุงยอด</label>
                                            <textarea
                                                className="w-full h-32 px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all resize-none shadow-inner"
                                                placeholder="ระบุสาเหตุหรือรายละเอียดการปรับปรุงยอดสต๊อก..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-4 flex flex-col space-y-8 relative overflow-hidden text-left">
                                <div className="bg-[primary-50] border border-primary-100 rounded-[2.5rem] p-10 flex flex-col items-center gap-6 shadow-sm relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-8 text-primary-200/20 group-hover:scale-110 transition-transform duration-700">
                                        <TbAdjustments size={120} />
                                    </div>
                                    <span className="text-[10px] font-black text-primary-400 uppercase tracking-[0.3em] relative z-10">Adjustment Type</span>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-white rounded-2xl border border-primary-100 shadow-inner w-full relative z-10">
                                        <button
                                            onClick={() => setAdjType('inc')}
                                            className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${adjType === 'inc' ? 'bg-primary-500 text-white shadow-md' : 'text-primary-300 hover:text-primary-400'}`}
                                        >
                                            <TbArrowUp size={16} /> ปรับเพิ่ม
                                        </button>
                                        <button
                                            onClick={() => setAdjType('dec')}
                                            className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${adjType === 'dec' ? 'bg-primary-500 text-white shadow-md' : 'text-primary-300 hover:text-primary-400'}`}
                                        >
                                            <TbArrowDown size={16} /> ปรับลด
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-48 h-48 bg-primary-500/10 rounded-full blur-[60px] opacity-10 -translate-y-1/2 translate-x-1/2 transition-opacity group-hover:opacity-20" />
                                    <div className="relative z-10 space-y-6">
                                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">จำนวนรายการ</span>
                                            <span className="text-xl font-black">{items.length} รายการ</span>
                                        </div>
                                        <div className="pt-4">
                                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-2 block">มูลค่ารวมปรับปรุง</span>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-5xl font-black text-white tracking-tighter">542.03</span>
                                                <span className="text-xl font-bold text-primary-500 uppercase tracking-widest">THB</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="w-full space-y-10">
                            <DashboardMainTable
                                title="รายการสินค้าที่ปรับยอด"
                                subtitle="ADJUSTMENT ITEMS LIST"
                                icon={TbPackage}
                                data={items}
                                columns={[
                                    {
                                        header: 'ลำดับ',
                                        render: (_item, index) => <span className="text-slate-300 font-bold">{index + 1}</span>,
                                        width: '70px',
                                        align: 'center',
                                    },
                                    {
                                        header: 'รหัสสินค้า / รายการ',
                                        render: (item: any) => (
                                            <div className="flex flex-col">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-primary-600 font-bold">{item.code}</span>
                                                    <TbSearch className="text-slate-300 cursor-pointer hover:text-primary-500" size={14} />
                                                </div>
                                                <span className="text-slate-400 text-xs font-bold mt-0.5">{item.name}</span>
                                            </div>
                                        ),
                                    },
                                    {
                                        header: 'จำนวนปรับ (+/-)',
                                        render: (item: any) => (
                                            <div className="flex items-center justify-center gap-2">
                                                <input 
                                                    type="number" 
                                                    defaultValue={item.qty} 
                                                    className="w-20 px-3 py-1.5 bg-primary-50/50 border border-primary-100 rounded-xl text-center text-primary-600 font-black text-sm outline-none focus:bg-white focus:ring-2 focus:ring-primary-500/10 transition-all shadow-inner" 
                                                />
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">{item.unit}</span>
                                            </div>
                                        ),
                                        align: 'center',
                                        width: '160px',
                                    },
                                    {
                                        header: 'ต้นทุน/หน่วย',
                                        render: (item: any) => <span className="text-slate-500 font-bold">฿{item.cost.toLocaleString()}</span>,
                                        align: 'right',
                                        width: '140px',
                                    },
                                    {
                                        header: 'มูลค่ารวม',
                                        render: (item: any) => <span className="font-black text-slate-900">฿{item.total.toLocaleString()}</span>,
                                        align: 'right',
                                        width: '140px',
                                    },
                                    {
                                        header: 'จัดการ',
                                        render: () => (
                                            <button className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl transition-all shadow-sm active:scale-90">
                                                <TbTrash size={18} />
                                            </button>
                                        ),
                                        align: 'center',
                                        width: '80px',
                                    }
                                ]}
                                headerActions={
                                    <button 
                                        onClick={() => setIsProductModalOpen(true)}
                                        className="px-6 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-bold hover:bg-primary-700 transition-all active:scale-95 shadow-lg shadow-primary-100 flex items-center gap-2"
                                    >
                                        <TbPlus size={18} /> เพิ่มรายการ (F2)
                                    </button>
                                }
                            />
                        </div>
                    )}

                    <div className="flex items-center justify-center gap-4 opacity-30 py-10">
                        <TbInfoCircle className="text-slate-400" size={18} />
                        <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em]">Premium Stock Adjustment Module • Sunshine System V4</BodyText>
                    </div>
                </div>
            </main>
            <ScrollToTop />
        </div>
    );
};
