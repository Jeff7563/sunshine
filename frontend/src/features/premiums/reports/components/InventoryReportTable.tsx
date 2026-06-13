/**
 * คอมโพเนนต์ตารางแสดงผลสำหรับรายงานสินค้าคงเหลือ (Inventory Report Table)
 * ทำหน้าที่แสดงรายการสินค้าคงเหลือ ยอดจอง และยอดพร้อมขายในรูปแบบตาราง
 */
import React from 'react';
import { TbTable, TbChevronDown } from 'react-icons/tb';
import { InventoryBalanceItem } from '../types';

interface InventoryReportTableProps {
    data: InventoryBalanceItem[];
}

const InventoryReportTable: React.FC<InventoryReportTableProps> = ({ data }) => {
    return (
        <section className="mt-8 rounded-[40px] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 overflow-hidden animate-in slide-in-from-bottom duration-700">
            <div className="p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-4">
                    <div className="p-2.5 bg-white rounded-xl shadow-sm">
                        <TbTable size={24} className="text-orange-600" />
                    </div>
                    รายละเอียดสินค้าคงเหลือแยกตามคลัง (Stock Balance Report)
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
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">รหัสสินค้า (SKU)</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">ชื่อรายการสินค้า</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-center">คลัง / ที่เก็บ</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">จำนวนคงเหลือ</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">จองไว้ (Allocated)</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">จำนวนที่ขายได้</th>
                            <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-center">หน่วยนับ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {data.map((item, idx) => (
                            <tr key={idx} className="hover:bg-orange-50/20 transition-all group cursor-pointer">
                                <td className="px-8 py-7 text-sm font-semibold text-orange-600 tracking-tight">{item.sku}</td>
                                <td className="px-8 py-7">
                                    <span className="text-base font-semibold text-gray-700 leading-tight">{item.name}</span>
                                </td>
                                <td className="px-8 py-7 text-center">
                                    <span className="px-4 py-2 rounded-xl text-sm font-semibold bg-gray-100 text-gray-500 border border-gray-200/50">
                                        {item.loc}
                                    </span>
                                </td>
                                <td className="px-8 py-7 text-right text-xl font-bold text-gray-800">{item.onh}</td>
                                <td className="px-8 py-7 text-right text-base font-semibold text-rose-400">{item.allo}</td>
                                <td className="px-8 py-7 text-right text-xl font-bold text-emerald-600">{item.avail}</td>
                                <td className="px-8 py-7 text-center text-sm font-semibold text-gray-400">{item.unit}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="p-10 border-t border-gray-50 bg-gray-50/20 text-center">
                <button className="group flex items-center gap-3 mx-auto px-8 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-400 hover:text-orange-600 hover:border-orange-100 transition-all shadow-sm">
                    ดูรายการสต็อกเพิ่มเติมทั้งหมด (LOAD MORE)
                    <TbChevronDown className="group-hover:translate-y-0.5 transition-transform" />
                </button>
            </div>
        </section>
    );
};

export default InventoryReportTable;
