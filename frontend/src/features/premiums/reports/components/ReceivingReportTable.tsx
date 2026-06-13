/**
 * คอมโพเนนต์ตารางแสดงผลสำหรับรายงานการรับสินค้า (Receiving Report Table)
 * ทำหน้าที่แสดงรายละเอียดและประวัติรายการรับสินค้าเข้าคลัง
 */
import React from 'react';
import { TbTable, TbChevronDown } from 'react-icons/tb';
import { ReceivingRecord } from '../types';

interface ReceivingReportTableProps {
    data: ReceivingRecord[];
}

const ReceivingReportTable: React.FC<ReceivingReportTableProps> = ({ data }) => {
    return (
        <section className="mt-8 rounded-[40px] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 overflow-hidden animate-in slide-in-from-bottom duration-700">
            <div className="p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-4">
                    <div className="p-2.5 bg-white rounded-xl shadow-sm">
                        <TbTable size={24} className="text-orange-600" />
                    </div>
                    รายละเอียดการรับสินค้า (Goods Receiving Details)
                </h3>
                <div className="flex flex-col md:flex-row items-center gap-4">
                    <div className="relative group w-full md:w-64">
                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors" size={18} />
                        <input
                            placeholder="ค้นหารายการ..."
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
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">วันที่รับ</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">เลขที่ใบรับ / Invoice</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">ผู้ส่งมอบ / Vendor</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-center">ประเภท</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">จำนวนรายการ</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">ยอดเงินรวม</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 text-center">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {data.map((item, idx) => (
                            <tr key={idx} className="hover:bg-orange-50/20 transition-all group cursor-pointer">
                                <td className="px-8 py-7 text-sm font-semibold text-gray-400 group-hover:text-gray-600">{item.date}</td>
                                <td className="px-8 py-7">
                                    <div className="flex flex-col">
                                        <span className="text-base font-semibold text-orange-600 tracking-tight">{item.id}</span>
                                        <span className="text-sm font-semibold text-gray-300">{item.inv}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-7">
                                    <span className="text-base font-semibold text-gray-700 leading-tight">{item.vendor}</span>
                                </td>
                                <td className="px-8 py-7 text-center">
                                    <span className="px-4 py-2 rounded-xl text-sm font-semibold bg-gray-100 text-gray-500 border border-gray-200/50">
                                        {item.type}
                                    </span>
                                </td>
                                <td className="px-8 py-7 text-right text-lg font-bold text-gray-800">{item.count}</td>
                                <td className="px-8 py-7 text-right text-lg font-bold text-orange-600">
                                    {item.total > 0 ? item.total.toLocaleString() : '-'}
                                </td>
                                <td className="px-8 py-7 text-center">
                                    <span className={`px-4 py-2 rounded-xl text-sm font-semibold ${item.status === 'สำเร็จ' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-orange-50 text-orange-600 border border-orange-100'}`}>
                                        {item.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="p-10 border-t border-gray-50 bg-gray-50/20 text-center">
                <button className="group flex items-center gap-3 mx-auto px-8 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-400 hover:text-orange-600 hover:border-orange-100 transition-all shadow-sm">
                    ดูรายการรับสินค้าเพิ่มเติม (LOAD MORE)
                    <TbChevronDown className="group-hover:translate-y-0.5 transition-transform" />
                </button>
            </div>
        </section>
    );
};

export default ReceivingReportTable;
