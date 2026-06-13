import React from 'react';
import { TbReceipt, TbSettings, TbPlus, TbSearch, TbTrash } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

const PriceUpdateTable: React.FC = () => {
    return (
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-slate-900 p-8 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <div className="w-14 h-14 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center text-primary-500 shadow-inner">
                        <TbReceipt size={32} />
                    </div>
                    <div>
                        <SectionTitle as="h4" className="text-xl font-black text-white uppercase tracking-tight">รายการราคาสินค้า (SKU Setup)</SectionTitle>
                        <BodyText className="text-slate-500 text-[10px] font-medium uppercase tracking-widest mt-1 italic">Configure Pricing Levels for Selected Items</BodyText>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="bg-white/5 px-6 py-3 rounded-2xl flex items-center gap-3 border border-white/5 hidden md:flex">
                        <div className="relative">
                            <TbSettings className="text-primary-500 animate-spin-slow" size={20} />
                            <div className="absolute inset-0 bg-primary-500 rounded-full blur-lg opacity-20 animate-pulse" />
                        </div>
                        <span className="text-[10px] font-black text-white uppercase tracking-widest">Auto-Calculation Mode</span>
                    </div>
                    <button className="flex items-center gap-3 px-8 py-3.5 bg-primary-600 text-white rounded-2xl text-sm font-black hover:bg-primary-700 transition-all active:scale-95 shadow-xl shadow-primary-900/20 group">
                        <TbPlus size={20} className="group-hover:rotate-90 transition-transform" /> เพิ่มรายการ (F2)
                    </button>
                </div>
            </div>

            <div className="p-8">
                <div className="overflow-x-auto border border-slate-100 rounded-[2rem] shadow-inner bg-slate-50/20">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-slate-800 text-white">
                                <th className="px-6 py-6 w-20 text-center" rowSpan={2}>#</th>
                                <th className="px-8 py-6 text-left border-r border-white/5" rowSpan={2}>รหัสสินค้า / รายการ</th>
                                <th className="px-6 py-3 text-center border-b border-white/5" colSpan={3}>ราคาใหม่ (New)</th>
                                <th className="px-6 py-3 text-center border-b border-white/5 bg-slate-700" colSpan={3}>ราคาเดิม (Old)</th>
                                <th className="px-6 py-6 w-24 text-center" rowSpan={2}>จัดการ</th>
                            </tr>
                            <tr className="bg-slate-900 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                <th className="px-4 py-3 text-right border-r border-white/5">Level 1</th>
                                <th className="px-4 py-3 text-right border-r border-white/5">Level 2</th>
                                <th className="px-4 py-3 text-right border-r border-white/5 text-primary-500">Level 3</th>
                                <th className="px-4 py-3 text-right border-r border-white/5 bg-slate-800/50">Level 1</th>
                                <th className="px-4 py-3 text-right border-r border-white/5 bg-slate-800/50">Level 2</th>
                                <th className="px-4 py-3 text-right bg-slate-800/50">Level 3</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white/50 font-sans">
                            <tr className="border-b border-slate-100 group hover:bg-primary-50/40 transition-all">
                                <td className="px-6 py-8 text-center text-slate-300 font-black">1</td>
                                <td className="px-8 py-8 border-r border-slate-100">
                                    <div className="flex gap-2 items-center">
                                        <span className="text-primary-600 font-black tracking-tight">GIFT-001</span>
                                        <TbSearch className="text-slate-300 group-hover:text-primary-400 cursor-pointer" />
                                    </div>
                                    <BodyText className="text-[11px] font-medium text-slate-400 mt-1 uppercase tracking-tight">หมวกกันน็อคเต็มใบ Premium</BodyText>
                                </td>
                                <td className="px-3 border-r border-slate-100">
                                    <input type="text" defaultValue="1,250.00" className="w-full px-3 py-3 bg-primary-50/50 border border-primary-100 rounded-xl text-right text-base font-normal text-primary-700 outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all shadow-inner" />
                                </td>
                                <td className="px-3 border-r border-slate-100">
                                    <input type="text" defaultValue="1,100.00" className="w-full px-3 py-3 bg-primary-50/50 border border-primary-100 rounded-xl text-right text-base font-normal text-primary-700 outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all shadow-inner" />
                                </td>
                                <td className="px-3 border-r border-slate-100">
                                    <input type="text" defaultValue="1,000.00" className="w-full px-3 py-3 bg-primary-50/50 border border-primary-100 rounded-xl text-right text-base font-normal text-primary-700 outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all shadow-inner" />
                                </td>
                                <td className="px-6 text-right text-slate-400 border-r border-slate-100 bg-slate-50/50 font-black text-sm">1,100.00</td>
                                <td className="px-6 text-right text-slate-400 border-r border-slate-100 bg-slate-50/50 font-black text-sm">1,000.00</td>
                                <td className="px-6 text-right text-slate-400 bg-slate-50/50 font-black text-sm">900.00</td>
                                <td className="px-6 py-8 text-center">
                                    <button className="w-10 h-10 flex items-center justify-center text-slate-200 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all active:scale-90 mx-auto"><TbTrash size={22} /></button>
                                </td>
                            </tr>
                            {[...Array(2)].map((_, i) => (
                                <tr key={i} className="border-b border-slate-50 h-24">
                                    <td className="px-6 text-center text-slate-100 font-black">{i + 2}</td>
                                    <td className="px-8 border-r border-slate-50"></td>
                                    <td className="px-3 border-r border-slate-50"></td>
                                    <td className="px-3 border-r border-slate-50"></td>
                                    <td className="px-3 border-r border-slate-50"></td>
                                    <td className="px-6 border-r border-slate-50 bg-slate-50/10"></td>
                                    <td className="px-6 border-r border-slate-50 bg-slate-50/10"></td>
                                    <td className="px-6 bg-slate-50/10"></td>
                                    <td className="px-6 text-center"></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PriceUpdateTable;