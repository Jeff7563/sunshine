/**
 * หน้า "บันทึกส่งของคืนผู้จำหน่าย" (Premiums Return to Vendor)
 * ทำหน้าที่:
 * 1. บันทึกการส่งคืนสินค้าพรีเมียมหรืออะไหล่ให้กับผู้จำหน่าย (Vendor)
 * 2. อ้างอิงจากใบกำกับภาษี หรือ Invoice เดิม
 * 3. จัดการใบลดหนี้ (Credit Note) และคำนวณภาษีมูลค่าเพิ่ม (VAT)
 */
import React, { useState } from 'react';
import { 
    TbSearch, TbPlus, TbCalendar,
    TbUser, TbFileText, TbTruckReturn, TbPackage,
    TbReceipt, TbNote, TbBuildingStore, TbBox
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader } from '../../../stock/components';

const PremiumsReturnVendorPage: React.FC = () => {
    // Navigation & State
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');
    const [vatMode, setVatMode] = useState<'include' | 'exclude'>('exclude');

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก',
            text: 'คุณต้องการบันทึกใบส่งคืนผู้จำหน่ายฉบับนี้ใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกข้อมูลเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: '#ea580c',
                });
            }
        });
    };

    // Helper Components
    const FormRow = ({ label, children, icon: Icon }: any) => (
        <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 group">
            <label className="text-sm font-bold text-slate-600 md:w-36 lg:w-44 shrink-0">{label}</label>
            <div className="flex-1 relative">
                {children}
                {Icon && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-300 group-focus-within:text-orange-500 transition-colors pointer-events-none">
                        <Icon size={16} />
                    </div>
                )}
            </div>
        </div>
    );

    const InputNew = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
        <input 
            {...props}
            className={`w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm ${props.readOnly ? 'bg-slate-50 text-slate-500 cursor-not-allowed border-dashed' : ''} ${props.className || ''}`}
        />
    );

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans text-slate-800">
            <StickyFormHeader 
                title="บันทึกส่งของคืนผู้จำหน่าย"
                icon={TbTruckReturn}
                onBack={() => {}}
                onSave={handleSave}
                onExit={() => {}}
                onNew={() => {}}
                onInquiry={() => {}}
                recorderName="SP137 (แอดมิน)"
                recordDate="30 เม.ย. 2569 07:00"
                docNo="01R2-150300002"
                docLabel="เลขที่ใบส่งคืน"
                topOffset="top-[64px]"
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ส่งคืนสินค้า' },
                    { label: 'ส่งคืนผู้จำหน่าย', active: true }
                ]}
            />

            {/* Navigation Tabs */}
            <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm">
                {[
                    { id: 'info', label: 'ใบส่งคืนผู้จำหน่าย', icon: TbFileText },
                    { id: 'items', label: 'รายการสินค้าที่ส่งคืน', icon: TbPackage }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === tab.id ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                    >
                        <tab.icon size={20} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Main Content Area */}
            <main className="flex-1 p-10 overflow-auto">
                <div className="max-w-[1600px] mx-auto">
                    {activeTab === 'info' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                            
                            {/* Left Section: Main Form */}
                            <div className="lg:col-span-8 flex flex-col gap-8">
                                <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden p-12 relative">
                                    <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                        <TbTruckReturn size={160} />
                                    </div>
                                    
                                    <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                                        <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                                            <TbFileText size={32} />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารส่งคืน</h2>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Return Header Information & Vendor Details</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                                        <FormRow label="สาขาที่ส่งคืน" icon={TbBuildingStore}>
                                            <InputNew value="01" readOnly />
                                        </FormRow>
                                        <FormRow label="วันที่ส่งคืน" icon={TbCalendar}>
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="เลขที่ Invoice" icon={TbReceipt}>
                                            <InputNew placeholder="ระบุเลขที่ Invoice..." />
                                        </FormRow>
                                        <FormRow label="อ้างถึงใบกำกับ" icon={TbFileText}>
                                            <InputNew placeholder="ระบุเลขที่ใบกำกับ..." />
                                        </FormRow>
                                        <FormRow label="วันที่ Invoice" icon={TbCalendar}>
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="รหัสเจ้าหนี้" icon={TbUser}>
                                            <div className="flex gap-2 relative">
                                                <input 
                                                    placeholder="เลือกเจ้าหนี้..."
                                                    className="w-full px-4 py-2.5 bg-orange-50/30 border border-orange-200 rounded-xl text-sm font-bold text-orange-600 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all placeholder:text-orange-300"
                                                />
                                                <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-orange-400 hover:text-orange-600 transition-colors">
                                                    <TbSearch size={20} />
                                                </button>
                                            </div>
                                        </FormRow>
                                        <FormRow label="รหัสพนักงาน" icon={TbUser}>
                                            <InputNew placeholder="ค้นหาพนักงาน..." />
                                        </FormRow>
                                        <FormRow label="เลขที่ใบลดหนี้ (CN)" icon={TbFileText}>
                                            <InputNew placeholder="Auto Generate หรือระบุเอง..." className="bg-blue-50 border-blue-100 text-blue-600 focus:ring-blue-500/10 focus:border-blue-500" />
                                        </FormRow>
                                        <FormRow label="วันครบดีล" icon={TbCalendar}>
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="วันที่ใบกำกับ" icon={TbCalendar}>
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="อัตราภาษี (%)" icon={TbBox}>
                                            <div className="relative">
                                                <InputNew type="number" defaultValue="7.00" className="text-right pr-12" />
                                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">%</span>
                                            </div>
                                        </FormRow>
                                        <FormRow label="วันที่ใบลดหนี้" icon={TbCalendar}>
                                            <InputNew type="date" />
                                        </FormRow>
                                    </div>
                                </div>
                            </div>

                            {/* Right Section: Summary & Actions */}
                            <div className="lg:col-span-4 flex flex-col gap-10">
                                <div className="bg-orange-600 border border-orange-500 shadow-xl shadow-orange-200/50 rounded-[40px] p-10 flex flex-col space-y-10 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-6 text-white/10 pointer-events-none">
                                        <TbTruckReturn size={100} />
                                    </div>

                                    <div className="space-y-2 pb-6 border-b border-orange-500/30 relative z-10">
                                        <p className="text-[10px] font-bold text-orange-200 uppercase tracking-wider">เลขที่ใบส่งคืนสินค้า</p>
                                        <p className="text-3xl font-bold text-white tracking-tight leading-none">01R2-150300002</p>
                                    </div>

                                    <div className="space-y-4 relative z-10">
                                        <p className="text-[10px] font-bold text-orange-100 uppercase tracking-wider flex items-center gap-2">
                                            <TbReceipt size={14} /> ป้อนจำนวนเงินแบบ
                                        </p>
                                        <div className="grid grid-cols-2 gap-2 p-1.5 bg-orange-700/30 rounded-2xl border border-orange-500/30 backdrop-blur-sm">
                                            <button 
                                                onClick={() => setVatMode('include')}
                                                className={`py-3 rounded-xl text-xs font-bold transition-all ${vatMode === 'include' ? 'bg-white text-orange-600 shadow-md ring-1 ring-white/50' : 'text-orange-100 hover:text-white'}`}
                                            >
                                                รวม VAT
                                            </button>
                                            <button 
                                                onClick={() => setVatMode('exclude')}
                                                className={`py-3 rounded-xl text-xs font-bold transition-all ${vatMode === 'exclude' ? 'bg-white text-orange-600 shadow-md ring-1 ring-white/50' : 'text-orange-100 hover:text-white'}`}
                                            >
                                                แยก VAT
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-3 relative z-10">
                                        <label className="text-[10px] font-bold text-orange-100 uppercase tracking-wider flex items-center gap-2">
                                            <TbNote size={14} /> สาเหตุการส่งคืน
                                        </label>
                                        <textarea 
                                            rows={5}
                                            className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-3xl text-sm font-bold text-white placeholder:text-orange-200/50 outline-none focus:ring-4 focus:ring-white/10 focus:border-white/30 transition-all resize-none shadow-inner"
                                            placeholder="ระบุสาเหตุการส่งคืน..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm p-24 text-center">
                            <div className="mx-auto w-32 h-32 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mb-8 border border-slate-100">
                                <TbPackage size={64} className="opacity-20" />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-800 mb-2 tracking-tight">ยังไม่มีรายการสินค้าที่ส่งคืน</h3>
                            <p className="text-sm text-slate-400 font-bold max-w-xs mx-auto italic underline decoration-slate-200 underline-offset-4 tracking-wide mb-10">กรุณาเพิ่มรายการสินค้าที่ต้องการส่งคืนผู้จำหน่าย</p>
                            <button className="px-10 py-4 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center gap-3 mx-auto active:scale-95">
                                <TbPlus size={22} /> เพิ่มรายการสินค้า
                            </button>
                        </div>
                    )}
                </div>
            </main>

        </div>
    );
};

export default PremiumsReturnVendorPage;
