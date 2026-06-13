/**
 * คอมโพเนนต์ตารางแสดงผลสำหรับรายงานความเคลื่อนไหวสินค้า (Movement Report Table)
 * ทำหน้าที่แสดงรายละเอียดการทำรายการเข้า-ออก และยอดคงเหลือแต่ละรายการ (Stock Card)
 */
import React from 'react';
import { TbTable, TbChevronDown } from 'react-icons/tb';
import { MovementRecord } from '../types';

interface MovementReportTableProps {
    data: MovementRecord[];
}

const MovementReportTable: React.FC<MovementReportTableProps> = ({ data }) => {
    return (
        <section className="mt-8 rounded-[40px] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 overflow-hidden animate-in slide-in-from-bottom duration-700">
            <div className="p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-4">
                    <div className="p-2.5 bg-white rounded-xl shadow-sm">
                        <TbTable size={24} className="text-orange-600" />
                    </div>
                    รายละเอียดการเคลื่อนไหวสต็อก (Stock Movement Analysis)
                </h3>
                <div className="flex flex-col md:flex-row items-center gap-4">
                    <div className="relative group w-full md:w-64">
                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors" size={18} />
                        <input
                            placeholder="ค้นหาประวัติ..."
                            className="text-sm font-semibold w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-800 bg-gray-900 text-white focus:bg-gray-800 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none shadow-sm transition-all"
                        />
                    </div>
                    <div className="flex items-center bg-gray-900 rounded-xl p-1.5 border border-gray-800 shadow-inner shrink-0">
                        <button className="p-2 hover:bg-gray-800 hover:shadow-sm rounded-lg text-gray-400 hover:text-emerald-500 transition-all active:scale-90" title="Export Excel">
                            <TbDownload size={20} />
                        </button>
                    </div>
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/30 text-gray-400">
                        <tr>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">ลำดับ</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">วันที่ / เวลา</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">เลขที่เอกสาร</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">ประเภท / รายละเอียด</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">รับเข้า (+)</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">จ่ายออก (-)</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">ยอดคงเหลือ</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400">ผู้บันทึก</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {data.map((item, idx) => (
                            <tr key={idx} className="hover:bg-orange-50/20 transition-all group cursor-pointer">
                                <td className="px-8 py-7 text-sm font-semibold text-gray-400">{idx + 1}</td>
                                <td className="px-8 py-7 text-sm font-semibold text-gray-700">{item.date}</td>
                                <td className="px-8 py-7 text-sm font-semibold text-orange-600 tracking-tight">{item.doc}</td>
                                <td className="px-8 py-7">
                                    <div className="flex flex-col">
                                        <span className={`text-sm font-semibold px-2 py-0.5 rounded-md w-fit mb-1 ${item.type === 'RECEIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                            {item.type}
                                        </span>
                                        <span className="text-sm font-semibold text-gray-500">{item.desc}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-7 text-right text-base font-semibold text-emerald-600">{item.in > 0 ? `+${item.in}` : '-'}</td>
                                <td className="px-8 py-7 text-right text-base font-semibold text-rose-600">{item.out > 0 ? `-${item.out}` : '-'}</td>
                                <td className="px-8 py-7 text-right text-xl font-bold text-gray-800">{item.balance}</td>
                                <td className="px-8 py-7">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-400 group-hover:bg-orange-600 group-hover:text-white transition-all">
                                            {item.user.charAt(0)}
                                        </div>
                                        <span className="text-sm font-semibold text-gray-600">{item.user}</span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="p-10 border-t border-gray-50 bg-gray-50/20 text-center">
                <button className="group flex items-center gap-3 mx-auto px-8 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-400 hover:text-orange-600 hover:border-orange-100 transition-all shadow-sm">
                    ดูประวัติการเคลื่อนไหวเพิ่มเติม (LOAD MORE)
                    <TbChevronDown className="group-hover:translate-y-0.5 transition-transform" />
                </button>
            </div>
        </section>
    );
};

export default MovementReportTable;
