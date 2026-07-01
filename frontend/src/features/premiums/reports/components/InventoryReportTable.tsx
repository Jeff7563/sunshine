import { SectionTitle } from '@/components';
/**
 * คอมโพเนนต์ตารางแสดงผลสำหรับรายงานสินค้าคงเหลือ (Inventory Report Table)
 * ทำหน้าที่แสดงรายการสินค้าคงเหลือ ยอดจอง และยอดพร้อมขายในรูปแบบตาราง
 */
import React from 'react';
import { TbTable, TbChevronDown } from 'react-icons/tb';
import { InventoryBalanceItem } from '@/regionAPI/pr/pageHooks/reports/types';

interface InventoryReportTableProps {
    data: InventoryBalanceItem[];
}

const InventoryReportTable: React.FC<InventoryReportTableProps> = ({ data }) => {
    return (
        <section className="mt-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[40px] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 overflow-hidden animate-in slide-in-from-bottom duration-700">
            <div className="p-4 sm:p-6 lg:p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                <SectionTitle as="h3" className="text-xl font-semibold text-gray-800 flex items-center gap-4">
                    <div className="p-2.5 bg-white rounded-xl shadow-sm">
                        <TbTable size={24} className="text-primary-600" />
                    </div>
                    รายละเอียดสินค้าคงเหลือแยกตามคลัง (Stock Balance Report)
                </SectionTitle>
                <div className="flex items-center gap-4">
                    <div className="px-5 py-2 bg-primary-50 text-primary-700 rounded-2xl text-sm font-semibold border border-primary-100">
                        มูลค่าคงคลังรวม: 1,240,500.00 บาท
                    </div>
                    <span className="px-5 py-2 bg-primary-50 text-primary-700 rounded-2xl text-sm font-semibold border border-primary-100">
                        {data.length} รายการพบ
                    </span>
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/30 text-gray-400">
                        <tr>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">รหัสสินค้า (SKU)</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">ชื่อรายการสินค้า</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-center">คลัง / ที่เก็บ</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">จำนวนคงเหลือ</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">จองไว้ (Allocated)</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">จำนวนที่ขายได้</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-center">หน่วยนับ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {data.map((item, idx) => (
                            <tr key={idx} className="hover:bg-primary-50/20 transition-all group cursor-pointer">
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm font-semibold text-primary-600 tracking-tight">{item.sku}</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7">
                                    <span className="text-base font-semibold text-gray-700 leading-tight">{item.name}</span>
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-center">
                                    <span className="px-4 py-2 rounded-xl text-sm font-semibold bg-gray-100 text-gray-500 border border-gray-200/50">
                                        {item.loc}
                                    </span>
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-right text-xl font-bold text-gray-800">{item.onh}</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-right text-base font-semibold text-rose-400">{item.allo}</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-right text-xl font-bold text-primary-600">{item.avail}</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-center text-sm font-semibold text-gray-400">{item.unit}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="p-10 border-t border-gray-50 bg-gray-50/20 text-center">
                <button className="group flex items-center gap-3 mx-auto px-4 py-2.5 sm:px-6 lg:px-8 lg:py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-400 hover:text-primary-600 hover:border-primary-100 transition-all shadow-sm">
                    ดูรายการสต็อกเพิ่มเติมทั้งหมด (LOAD MORE)
                    <TbChevronDown className="group-hover:translate-y-0.5 transition-transform" />
                </button>
            </div>
        </section>
    );
};

export default InventoryReportTable;
