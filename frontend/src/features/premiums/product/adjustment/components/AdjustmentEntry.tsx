/**
 * ส่วนหน้าจอสำหรับบันทึกข้อมูล (Entry/Form View)
 * ประกอบด้วย Sticky Header, ข้อมูลพื้นฐานการปรับปรุง และ ตารางรายการสินค้า
 */
import React from 'react';
import {
    TbAdjustments, TbPackage, TbPlus, TbTrash, TbInfoCircle, TbArrowUp, TbArrowDown, TbSearch
} from 'react-icons/tb';
import { 
    StickyFormHeader, ScrollToTop, SectionTitle, BodyText, FormRow, InputNew, DashboardMainTable, StepFormLayout, FeatureCard 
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

    // State สำหรับเก็บข้อมูลที่เลือกจาก Lookup
    const [branch, setBranch] = React.useState('01 (สำนักงานใหญ่)');
    const [employee, setEmployee] = React.useState('C0151 (สาวิตรี มาลจบ)');

    // State สำหรับควบคุมการเปิด/ปิด Modal
    const [showBranchModal, setShowBranchModal] = React.useState(false);
    const [showEmployeeModal, setShowEmployeeModal] = React.useState(false);

    const steps = [
        {
            id: 'header',
            title: 'ข้อมูลใบปรับปรุง',
            subtitle: 'ข้อมูลพื้นฐานการปรับปรุง',
            isActive: true,
            onClick: () => document.getElementById('section-header')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        },
        {
            id: 'items',
            title: 'รายการสินค้า',
            subtitle: `${items.length} รายการ`,
            isActive: false,
            onClick: () => document.getElementById('section-items')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        }
    ];

    const tools = (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-zinc-200 p-5">
                <div className="flex items-start gap-4 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center text-lg">
                        <TbAdjustments />
                    </div>
                    <div className="min-w-0">
                        <BodyText className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-500">ประเภทการปรับปรุง</BodyText>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-2 p-1.5 bg-zinc-50 rounded-2xl border border-zinc-100 w-full">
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

            <div className="bg-slate-900 rounded-xl p-6 text-white shadow-lg">
                <div className="space-y-4">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">จำนวนรายการ</span>
                        <span className="text-sm font-black">{items.length} รายการ</span>
                    </div>
                    <div className="pt-2">
                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-1 block">มูลค่ารวมปรับปรุง</span>
                        <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-black text-white tracking-tighter">542.03</span>
                            <span className="text-xs font-bold text-primary-500 uppercase tracking-widest">THB</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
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

            <StepFormLayout
                header={
                    <StickyFormHeader
                        title="บันทึกการปรับปรุงสินค้า (Adjustment)"
                        icon={TbAdjustments}
                        onBack={onBack}
                        onSave={onSave}
                        onInquiry={() => {}}
                        recorderName="SP137 (แอดมิน)"
                        recordDate={new Date().toLocaleDateString('th-TH')}
                        docNo="AJ-2404XXXX"
                        docLabel="เลขที่ใบปรับปรุง"
                        topOffset="top-[64px]"
                    />
                }
                steps={steps}
                tools={tools}
            >
                <div className="w-full flex flex-col gap-8">
                    <div id="section-header" className="bg-white rounded-[2.5rem] border border-zinc-200 shadow-sm p-10 relative overflow-hidden animate-in fade-in duration-500">
                        <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                            <TbAdjustments size={160} />
                        </div>

                        <div className="flex items-start gap-5 mb-12 pb-8 border-b border-zinc-100 relative z-10">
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
                                        className="w-full h-32 px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all resize-none shadow-inner"
                                        placeholder="ระบุสาเหตุหรือรายละเอียดการปรับปรุงยอดสต๊อก..."
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div id="section-items" className="animate-in fade-in duration-500">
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
                                        className="px-6 py-2.5 bg-primary-600 text-primary-text rounded-xl text-sm font-bold hover:bg-primary-700 transition-all active:scale-95 shadow-lg shadow-primary-100 flex items-center gap-2"
                                    >
                                        <TbPlus size={18} /> เพิ่มรายการ (F2)
                                    </button>
                                }
                    />
                </div>
            </StepFormLayout>
            <ScrollToTop />
        </div>
    );
};
