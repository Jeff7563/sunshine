import React from 'react';
import { TbBox, TbPlus, TbSearch, TbTrash } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

const ReceivingItemsTable: React.FC = () => {
    return (
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary-50 text-primary-600 rounded-2xl border border-primary-100">
                        <TbBox size={24} />
                    </div>
                    <div>
                        <SectionTitle as="h4" className="text-lg font-black text-gray-800 tracking-tight">รายการสินค้าในเอกสาร</SectionTitle>
                        <BodyText className="text-[10px] font-medium text-gray-400 uppercase tracking-widest italic">Items being received into inventory</BodyText>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors" size={18} />
                        <input className="pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-normal text-gray-700 outline-none focus:bg-white focus:border-primary-500 transition-all w-64" placeholder="ค้นหารายการ..." />
                    </div>
                    <button className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-black hover:bg-primary-700 transition-all active:scale-95 shadow-lg shadow-primary-100">
                        <TbPlus size={18} />
                        เพิ่มรายการ (F2)
                    </button>
                </div>
            </div>

            <div className="p-8">
                <div className="overflow-x-auto border border-gray-50 rounded-[2rem] shadow-inner bg-gray-50/20">
                    <table className="w-full text-left">
                        <thead className="bg-slate-900 text-white">
                            <tr>
                                <th className="px-6 py-5 text-sm font-black text-center w-16">#</th>
                                <th className="px-6 py-5 text-sm font-black">รหัสสินค้า / รายการ</th>
                                <th className="px-6 py-5 text-sm font-black text-right">จำนวน</th>
                                <th className="px-6 py-5 text-sm font-black text-center">หน่วยนับ</th>
                                <th className="px-6 py-5 text-sm font-black text-right">ราคาต่อหน่วย</th>
                                <th className="px-6 py-5 text-sm font-black text-right">ส่วนลด</th>
                                <th className="px-6 py-5 text-sm font-black text-right">จำนวนเงิน</th>
                                <th className="px-6 py-5 text-sm font-black text-center">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            <tr className="bg-white/50 hover:bg-primary-50/40 transition-all">
                                <td className="px-6 py-8 text-center text-sm font-black text-gray-300">1</td>
                                <td className="px-6 py-8 font-black">
                                    <div className="flex flex-col">
                                        <span className="text-primary-600 tracking-tight">GIFT-001</span>
                                        <span className="text-[10px] text-gray-400 uppercase">หมวกกันน็อกเต็มใบ Premium</span>
                                    </div>
                                </td>
                                <td className="px-6 py-8 text-right font-black text-gray-700">10</td>
                                <td className="px-6 py-8 text-center font-black text-gray-400">ใบ</td>
                                <td className="px-6 py-8 text-right font-black text-gray-700">1,200.00</td>
                                <td className="px-6 py-8 text-right font-black text-gray-700">0.00</td>
                                <td className="px-6 py-8 text-right font-black text-primary-600">12,000.00</td>
                                <td className="px-6 py-8 text-center">
                                    <button className="p-2 text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all active:scale-90 mx-auto">
                                        <TbTrash size={20} />
                                    </button>
                                </td>
                            </tr>
                            {[...Array(3)].map((_, i) => (
                                <tr key={i} className="h-20">
                                    <td className="px-6 text-center text-gray-100 font-black">{i + 2}</td>
                                    <td className="px-6"></td>
                                    <td className="px-6"></td>
                                    <td className="px-6"></td>
                                    <td className="px-6"></td>
                                    <td className="px-6"></td>
                                    <td className="px-6"></td>
                                    <td className="px-6"></td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-slate-50 font-black">
                            <tr>
                                <td colSpan={6} className="px-8 py-6 text-right text-gray-500 uppercase tracking-widest text-xs">Total Amount</td>
                                <td className="px-8 py-6 text-right text-2xl text-gray-900 tracking-tighter">12,000.00</td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ReceivingItemsTable;