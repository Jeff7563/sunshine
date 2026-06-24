import React from 'react';
import { TbBox, TbTrash, TbArrowRight, TbTrendingDown } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


const DepreciationItems: React.FC = () => {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 h-full flex flex-col">
            {/* Items Table Section */}
            <div className="flex-1 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest w-20 text-center">ลำดับ</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">รหัสสินค้า / รายการ</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">ประเภท</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">จำนวน</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">ราคาทุนเดิม</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">อัตราลด (%)</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">มูลค่าที่ลด</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        <tr className="group hover:bg-primary-50/30 transition-colors">
                            <td className="px-8 py-6 text-center text-slate-400 font-bold">1</td>
                            <td className="px-8 py-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-white group-hover:text-primary-500 transition-all border border-transparent group-hover:border-primary-100">
                                        <TbBox size={20} />
                                    </div>
                                    <div>
                                        <BodyText className="font-medium text-slate-800 text-sm">HG-001</BodyText>
                                        <BodyText className="text-[11px] font-medium text-slate-400 uppercase tracking-tight">หมวกกันน็อกเต็มใบ (RED)</BodyText>
                                    </div>
                                </div>
                            </td>
                            <td className="px-8 py-6 text-center">
                                <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100">ของแถม</span>
                            </td>
                            <td className="px-8 py-6 text-right font-black text-slate-700">1.00</td>
                            <td className="px-8 py-6 text-right font-black text-slate-700">฿950.00</td>
                            <td className="px-8 py-6 text-center">
                                <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-50 text-rose-600 rounded-lg border border-rose-100 font-black text-[11px]">
                                    10%
                                </div>
                            </td>
                            <td className="px-8 py-6 text-right">
                                <span className="font-black text-rose-600 text-base">฿95.00</span>
                            </td>
                            <td className="px-8 py-6 text-center">
                                <button className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
                                    <TbTrash size={20} />
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Summary Footer Section */}
            <div className="bg-slate-900 rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 text-white/5 pointer-events-none">
                    <TbTrendingDown size={140} />
                </div>

                <div className="flex items-center gap-8 relative z-10">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">จำนวนรายการรวม</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black text-white">1</span>
                            <span className="text-xs font-bold text-slate-400 uppercase">รายการ</span>
                        </div>
                    </div>
                    <div className="w-px h-12 bg-white/10 hidden md:block" />
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">มูลค่ารวมที่ลดลง</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black text-primary-500">฿95.00</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6 relative z-10">
                    <div className="text-right">
                        <BodyText className="text-[10px] font-medium text-slate-500 uppercase tracking-widest mb-1">สถานะตรวจสอบ</BodyText>
                        <BodyText className="text-xs font-medium text-primary-400 uppercase tracking-widest flex items-center justify-end gap-2">
                            <div className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" /> ข้อมูลถูกต้อง
                        </BodyText>
                    </div>
                    <button className="flex items-center gap-3 px-10 py-4 bg-primary-600 text-primary-text rounded-2xl font-black text-sm hover:bg-primary-700 transition-all shadow-lg shadow-primary-900/20 active:scale-95 group">
                        ยืนยันความถูกต้อง <TbArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DepreciationItems;
