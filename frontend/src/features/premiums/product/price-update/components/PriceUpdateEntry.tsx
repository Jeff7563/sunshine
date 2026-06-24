import React, { useState } from 'react';
import {
    TbCurrencyDollar, TbTrendingUp, TbInfoCircle, TbClock, TbReceipt, TbSettings, TbPlus, TbSearch, TbTrash, TbArrowRight, TbArrowLeft
} from 'react-icons/tb';
import { 
    StickyFormHeader, ScrollToTop, SectionTitle, BodyText, FormRow, InputNew, StepFormLayout, DashboardMainTable
} from '@/features/premiums/components';

const dummyItems = [
    {
        id: 1,
        code: 'GIFT-001',
        name: 'หมวกกันน็อคเต็มใบ Premium',
        newPrice: { l1: '1,250.00', l2: '1,100.00', l3: '1,000.00' },
        oldPrice: { l1: '1,100.00', l2: '1,000.00', l3: '900.00' }
    }
];

interface PriceUpdateEntryProps {
    onBack: () => void;
    onSave: () => void;
}

export const PriceUpdateEntry: React.FC<PriceUpdateEntryProps> = ({
    onBack,
    onSave
}) => {
    const [currentStep, setCurrentStep] = useState<'header' | 'items'>('header');

    const steps = [
        {
            id: 'header',
            title: 'ข้อมูลการปรับปรุงราคา',
            subtitle: 'Pricing Policy & Effective Dates',
            isActive: currentStep === 'header',
            onClick: () => setCurrentStep('header'),
        },
        {
            id: 'items',
            title: 'รายการราคาสินค้า',
            subtitle: `1 รายการ`,
            isActive: currentStep === 'items',
            onClick: () => setCurrentStep('items'),
        }
    ];

    const tools = (
        <div className="space-y-6">
            <div className="bg-slate-900 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 text-white/5 pointer-events-none">
                    <TbCurrencyDollar size={120} />
                </div>
                <div className="relative z-10 space-y-4">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">รายการที่ปรับราคา</span>
                        <span className="text-sm font-black text-primary-500">1 รายการ</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">สถานะ</span>
                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20">READY</span>
                    </div>
                    <div className="pt-2">
                        <div className="flex items-center gap-3 bg-white/5 p-4 rounded-xl border border-white/5">
                            <div className="w-8 h-8 bg-primary-500/20 rounded-lg flex items-center justify-center text-primary-500">
                                <TbClock size={16} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">บันทึกเวลาล่าสุด</span>
                                <span className="text-xs font-bold text-slate-200">25 เม.ย. 2569 | 07:00</span>
                            </div>
                        </div>
                    </div>
                    <div className="pt-4">
                        <div className="bg-primary-500 text-primary-text rounded-xl p-4 text-center shadow-lg shadow-primary-900/20">
                            <span className="text-[9px] font-black uppercase tracking-widest opacity-80">Pricing Protocol</span>
                            <div className="text-xs font-bold mt-1 uppercase">Standard V4 Active</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title="บันทึกราคาขายใหม่ (Pricing Record)"
                        icon={TbCurrencyDollar}
                        onBack={onBack}
                        onSave={onSave}
                        onInquiry={() => {}}
                        recorderName="SP137 (แอดมิน)"
                        recordDate="25 เม.ย. 2569"
                        docNo="PRC-26040004"
                        docLabel="เลขที่เอกสารราคา"
                        topOffset="top-[64px]"
                    />
                }
                steps={steps}
                tools={tools}
            >
                <div className="w-full flex flex-col gap-8">
                    {currentStep === 'header' && (
                        <>
                            {/* Header Section */}
                            <div id="section-header" className="bg-white rounded-[2.5rem] border border-zinc-200 shadow-sm p-10 relative overflow-hidden animate-in fade-in duration-500">
                                <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-5 pointer-events-none">
                                    <TbCurrencyDollar size={160} />
                                </div>

                        <div className="flex items-start gap-5 mb-10 pb-6 border-b border-slate-50 relative z-10">
                            <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                                <TbTrendingUp size={32} />
                            </div>
                            <div>
                                <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">ข้อมูลการปรับปรุงราคา</SectionTitle>
                                <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">
                                    Pricing Policy & Effective Dates
                                </BodyText>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 relative z-10">
                            <FormRow label="วันที่เริ่มมีผล" required>
                                <InputNew 
                                    type="date" 
                                    defaultValue="2026-04-25" 
                                    className="text-primary-600 font-medium"
                                />
                            </FormRow>
                            <FormRow label="พนักงานผู้บันทึก" required>
                                <InputNew 
                                    value="SP137 - สมพร ใจดี" 
                                    readOnly 
                                    className="text-slate-400 font-medium"
                                />
                            </FormRow>
                            <div className="md:col-span-2">
                                <div className="p-6 bg-blue-50 border border-blue-100 rounded-[2rem] flex items-start gap-5">
                                    <div className="p-3 bg-white rounded-xl text-blue-500 shadow-sm border border-blue-50 shrink-0">
                                        <TbInfoCircle size={24} />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-xs font-black text-blue-800 uppercase tracking-widest">นโยบายการปรับราคา (Pricing Policy)</h4>
                                        <BodyText className="text-xs font-medium text-blue-700/80 leading-relaxed italic">
                                            ราคาใหม่จะมีผลในการคำนวณเบิกจ่าย และแสดงผลในหน้ารายการสินค้าทันทีนับจากวันที่ที่ระบุเป็นวันที่เริ่มมีผล (Effective Date) กรุณาตรวจสอบความถูกต้องของ Level ราคาให้ครบถ้วนตามเกณฑ์สาขา
                                        </BodyText>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                            
                            {/* Navigation Buttons for Step 1 */}
                            <div className="flex justify-end pt-4">
                                <button 
                                    onClick={() => setCurrentStep('items')}
                                    className="flex items-center gap-2 px-8 py-4 bg-primary-600 text-primary-text rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg active:scale-95 group"
                                >
                                    ถัดไป: จัดการรายการสินค้า
                                    <TbArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </>
                    )}

                    {currentStep === 'items' && (
                        <>
                            {/* Table Section */}
                            <div id="section-items" className="animate-in fade-in slide-in-from-right-4 duration-500">
                        <DashboardMainTable
                            title="รายการราคาสินค้า (SKU Setup)"
                            subtitle="Configure Pricing Levels for Selected Items"
                            icon={TbReceipt}
                            data={dummyItems}
                            columns={[
                                {
                                    header: '#',
                                    render: (_: any, index: number) => <span className="text-slate-300 font-bold">{index + 1}</span>,
                                    width: '70px',
                                    align: 'center',
                                },
                                {
                                    header: 'รหัสสินค้า / รายการ',
                                    render: (item: any) => (
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-2">
                                                <span className="text-primary-600 font-bold tracking-tight">{item.code}</span>
                                                <TbSearch className="text-slate-300 cursor-pointer hover:text-primary-500" size={14} />
                                            </div>
                                            <span className="text-[11px] font-medium text-slate-400 mt-1 uppercase tracking-tight">{item.name}</span>
                                        </div>
                                    ),
                                },
                                {
                                    header: 'ราคาใหม่ (L1)',
                                    render: (item: any) => <input type="text" defaultValue={item.newPrice.l1} className="w-24 px-3 py-2 bg-primary-50/50 border border-primary-100 rounded-xl text-right text-sm font-normal text-primary-700 outline-none focus:bg-white focus:ring-2 focus:ring-primary-500/10 transition-all shadow-inner" />,
                                    align: 'center',
                                },
                                {
                                    header: 'ราคาใหม่ (L2)',
                                    render: (item: any) => <input type="text" defaultValue={item.newPrice.l2} className="w-24 px-3 py-2 bg-primary-50/50 border border-primary-100 rounded-xl text-right text-sm font-normal text-primary-700 outline-none focus:bg-white focus:ring-2 focus:ring-primary-500/10 transition-all shadow-inner" />,
                                    align: 'center',
                                },
                                {
                                    header: 'ราคาใหม่ (L3)',
                                    render: (item: any) => <input type="text" defaultValue={item.newPrice.l3} className="w-24 px-3 py-2 bg-primary-50/50 border border-primary-100 rounded-xl text-right text-sm font-normal text-primary-700 outline-none focus:bg-white focus:ring-2 focus:ring-primary-500/10 transition-all shadow-inner" />,
                                    align: 'center',
                                },
                                {
                                    header: 'ราคาเดิม (L1)',
                                    render: (item: any) => <span className="text-slate-500 font-medium text-sm">{item.oldPrice.l1}</span>,
                                    align: 'right',
                                },
                                {
                                    header: 'ราคาเดิม (L2)',
                                    render: (item: any) => <span className="text-slate-500 font-medium text-sm">{item.oldPrice.l2}</span>,
                                    align: 'right',
                                },
                                {
                                    header: 'ราคาเดิม (L3)',
                                    render: (item: any) => <span className="text-slate-500 font-medium text-sm">{item.oldPrice.l3}</span>,
                                    align: 'right',
                                },
                                {
                                    header: 'จัดการ',
                                    render: () => (
                                        <button className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-lg transition-all active:scale-90 mx-auto bg-white shadow-sm"><TbTrash size={16} /></button>
                                    ),
                                    align: 'center',
                                    width: '80px',
                                }
                            ]}
                            headerActions={
                                <div className="flex items-center gap-4">
                                    <div className="bg-white/5 px-6 py-2 rounded-xl flex items-center gap-3 border border-white/5 hidden lg:flex">
                                        <div className="relative">
                                            <TbSettings className="text-primary-500 animate-spin-slow" size={18} />
                                            <div className="absolute inset-0 bg-primary-500 rounded-full blur-lg opacity-20 animate-pulse" />
                                        </div>
                                        <span className="text-[10px] font-bold text-white uppercase tracking-widest">Auto-Calculation Mode</span>
                                    </div>
                                    <button className="flex items-center justify-center w-full md:w-auto gap-2 px-6 py-2.5 bg-primary-600 text-primary-text rounded-xl text-sm font-bold hover:bg-primary-700 transition-all active:scale-95 shadow-lg shadow-primary-900/20 group">
                                        <TbPlus size={18} className="group-hover:rotate-90 transition-transform" /> เพิ่มรายการ (F2)
                                    </button>
                                </div>
                            }
                        />
                    </div>

                            {/* Navigation Buttons for Step 2 */}
                            <div className="flex justify-between items-center pt-4">
                                <button 
                                    onClick={() => setCurrentStep('header')}
                                    className="flex items-center gap-2 px-8 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-all active:scale-95 group"
                                >
                                    <TbArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                                    ย้อนกลับ
                                </button>
                                <button 
                                    onClick={onSave}
                                    className="flex items-center gap-2 px-10 py-4 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                                >
                                    <TbCurrencyDollar size={20} />
                                    ยืนยันการบันทึกราคา
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </StepFormLayout>
            <ScrollToTop />
        </div>
    );
};
