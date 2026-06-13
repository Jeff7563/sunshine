import React from 'react';
import { TbCalendar, TbUser, TbInfoCircle, TbCurrencyDollar, TbTrendingUp, TbClock } from 'react-icons/tb';
import { FormRow } from '@/features/premiums/gift-spare/shared/components/FormRow';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

const PriceUpdateForm: React.FC = () => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-10 relative overflow-hidden h-full">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-1.5 h-6 bg-primary-600 rounded-full" />
                        <SectionTitle as="h3" className="text-xl font-black text-slate-800 tracking-tight uppercase">ข้อมูลพื้นฐานการปรับปรุงราคา</SectionTitle>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                        <FormRow label="วันที่เริ่มมีผล" icon={TbCalendar}>
                            <input type="date" className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm" defaultValue="2026-04-25" />
                        </FormRow>
                        <FormRow label="พนักงานผู้บันทึก" icon={TbUser}>
                            <input className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-400 outline-none cursor-not-allowed" value="SP137 - สมพร ใจดี" readOnly />
                        </FormRow>
                        <div className="md:col-span-2">
                            <div className="p-5 bg-blue-50 border border-blue-100 rounded-[2rem] flex items-center gap-4">
                                <div className="p-2.5 bg-white rounded-xl text-blue-500 shadow-sm border border-blue-50 shrink-0">
                                    <TbInfoCircle size={22} />
                                </div>
                                <BodyText className="text-xs font-medium text-blue-700 leading-relaxed">
                                    ราคาใหม่จะมีผลในการคำนวณเบิกจ่าย และแสดงผลในหน้ารายการสินค้าทันทีนับจากวันที่ที่ระบุเป็นวันที่เริ่มมีผล (Effective Date) กรุณาตรวจสอบความถูกต้องก่อนบันทึก
                                </BodyText>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="lg:col-span-4">
                <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-slate-200 relative overflow-hidden h-full group">
                    <TbCurrencyDollar className="absolute -right-6 -bottom-6 text-white/5 group-hover:scale-110 transition-transform duration-700" size={240} />
                    <div className="relative z-10 space-y-8">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-primary-500 border border-white/5 shadow-inner">
                                <TbTrendingUp size={24} />
                            </div>
                            <SectionTitle as="h4" className="text-lg font-black tracking-tight uppercase">สรุปการเปลี่ยนแปลง</SectionTitle>
                        </div>
                        <div className="space-y-6">
                            <div className="flex justify-between items-end border-b border-white/10 pb-4">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">รายการที่ปรับราคา</span>
                                    <span className="text-3xl font-black text-primary-500 tracking-tighter">1 รายการ</span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">สถานะ</span>
                                    <span className="text-xs font-black text-primary-400 uppercase tracking-widest bg-primary-400/10 px-3 py-1 rounded-full">พร้อมบันทึก</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                                <TbClock className="text-primary-500" size={20} />
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">บันทึกเวลาล่าสุด</span>
                                    <span className="text-sm font-bold">25/04/2026 07:00</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PriceUpdateForm;