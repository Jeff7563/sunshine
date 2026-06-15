import React from 'react';
import { TbCalendar, TbUser, TbInfoCircle, TbCurrencyDollar, TbTrendingUp, TbClock } from 'react-icons/tb';
import { SectionTitle, BodyText, FormRow, InputNew } from '@/features/premiums/components';

const PriceUpdateForm: React.FC = () => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-in fade-in duration-700">
            <div className="lg:col-span-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-10 relative overflow-hidden h-full">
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
                                className="text-primary-600"
                            />
                        </FormRow>
                        <FormRow label="พนักงานผู้บันทึก" required>
                            <InputNew 
                                value="SP137 - สมพร ใจดี" 
                                readOnly 
                                className="text-slate-400"
                            />
                        </FormRow>
                        <div className="md:col-span-2">
                            <div className="p-6 bg-blue-50 border border-blue-100 rounded-[2rem] flex items-start gap-5">
                                <div className="p-3 bg-white rounded-xl text-blue-500 shadow-sm border border-blue-50 shrink-0">
                                    <TbInfoCircle size={24} />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-xs font-black text-blue-800 uppercase tracking-widest">นโยบายการปรับราคา (Pricing Policy)</h4>
                                    <BodyText className="text-xs font-bold text-blue-700/80 leading-relaxed italic">
                                        ราคาใหม่จะมีผลในการคำนวณเบิกจ่าย และแสดงผลในหน้ารายการสินค้าทันทีนับจากวันที่ที่ระบุเป็นวันที่เริ่มมีผล (Effective Date) กรุณาตรวจสอบความถูกต้องของ Level ราคาให้ครบถ้วนตามเกณฑ์สาขา
                                    </BodyText>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="lg:col-span-4">
                <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden h-full group flex flex-col justify-between">
                    <div className="absolute top-0 right-0 p-8 text-white/5 group-hover:scale-110 transition-transform duration-1000">
                        <TbCurrencyDollar size={180} />
                    </div>
                    
                    <div className="relative z-10 space-y-8">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-primary-500 border border-white/5 shadow-inner">
                                <TbTrendingUp size={24} />
                            </div>
                            <h4 className="text-lg font-black tracking-tight uppercase">สรุปรายการ</h4>
                        </div>
                        
                        <div className="space-y-6">
                            <div className="flex justify-between items-end border-b border-white/5 pb-4">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">รายการที่ปรับราคา</span>
                                    <span className="text-3xl font-black text-primary-500 tracking-tighter">1 รายการ</span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">สถานะ</span>
                                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20">READY</span>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-4 bg-white/5 p-5 rounded-[1.5rem] border border-white/5 shadow-inner">
                                <div className="w-10 h-10 bg-primary-500/20 rounded-xl flex items-center justify-center text-primary-500">
                                    <TbClock size={20} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">บันทึกเวลาล่าสุด</span>
                                    <span className="text-sm font-bold text-slate-200 tracking-tight">25 เม.ย. 2569 | 07:00</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 pt-8 mt-auto">
                        <div className="bg-primary-500 text-white rounded-2xl p-6 text-center shadow-lg shadow-primary-900/20 group-hover:bg-primary-600 transition-colors">
                            <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Pricing Protocol</span>
                            <div className="text-sm font-bold mt-1 uppercase">Standard V4 Active</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PriceUpdateForm;
