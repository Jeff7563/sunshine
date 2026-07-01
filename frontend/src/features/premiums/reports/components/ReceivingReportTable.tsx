import { SectionTitle } from '@/components';
/**
 * คอมโพเนนต์ตารางแสดงผลสำหรับรายงานการรับสินค้า (Receiving Report Table)
 * ทำหน้าที่แสดงรายละเอียดและประวัติรายการรับสินค้าเข้าคลัง
 */
import React from 'react';
import { TbTable, TbChevronDown } from 'react-icons/tb';
import { ReceivingRecord } from '@/regionAPI/pr/pageHooks/reports/types';

interface ReceivingReportTableProps {
    data: ReceivingRecord[];
}

const ReceivingReportTable: React.FC<ReceivingReportTableProps> = ({ data }) => {
    return (
        <section className="mt-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[40px] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 overflow-hidden animate-in slide-in-from-bottom duration-700">
            <div className="p-4 sm:p-6 lg:p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                <SectionTitle as="h3" className="text-xl font-semibold text-gray-800 flex items-center gap-4">
                    <div className="p-2.5 bg-white rounded-xl shadow-sm">
                        <TbTable size={24} className="text-primary-600" />
                    </div>
                    รายละเอียดการรับสินค้า (Goods Receiving Details)
                </SectionTitle>
                <div className="flex items-center gap-4">
                    <div className="px-5 py-2 bg-primary-50 text-primary-700 rounded-2xl text-sm font-semibold border border-primary-100">
                        มูลค่ารับรวม: 84,200.00 บาท
                    </div>
                    <span className="px-5 py-2 bg-primary-50 text-primary-700 rounded-2xl text-sm font-semibold border border-primary-100">
                        พบ {data.length} รายการรับเข้า
                    </span>
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/30 text-gray-400">
                        <tr>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">วันที่รับ</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">เลขที่ใบรับ / Invoice</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">ผู้ส่งมอบ / Vendor</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-center">ประเภท</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">จำนวนรายการ</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">ยอดเงินรวม</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 text-center">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {data.map((item, idx) => (
                            <tr key={idx} className="hover:bg-primary-50/20 transition-all group cursor-pointer">
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm font-semibold text-gray-400 group-hover:text-gray-600">{item.date}</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7">
                                    <div className="flex flex-col">
                                        <span className="text-base font-semibold text-primary-600 tracking-tight">{item.id}</span>
                                        <span className="text-sm font-semibold text-gray-300">{item.inv}</span>
                                    </div>
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7">
                                    <span className="text-base font-semibold text-gray-700 leading-tight">{item.vendor}</span>
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-center">
                                    <span className="px-4 py-2 rounded-xl text-sm font-semibold bg-gray-100 text-gray-500 border border-gray-200/50">
                                        {item.type}
                                    </span>
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-right text-lg font-bold text-gray-800">{item.count}</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-right text-lg font-bold text-primary-600">
                                    {item.total > 0 ? item.total.toLocaleString() : '-'}
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-center">
                                    <span className={`px-4 py-2 rounded-xl text-sm font-semibold ${item.status === 'สำเร็จ' ? 'bg-primary-50 text-primary-600 border border-primary-100' : 'bg-primary-50 text-primary-600 border border-primary-100'}`}>
                                        {item.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="p-10 border-t border-gray-50 bg-gray-50/20 text-center">
                <button className="group flex items-center gap-3 mx-auto px-4 py-2.5 sm:px-6 lg:px-8 lg:py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-400 hover:text-primary-600 hover:border-primary-100 transition-all shadow-sm">
                    ดูรายการรับสินค้าเพิ่มเติม (LOAD MORE)
                    <TbChevronDown className="group-hover:translate-y-0.5 transition-transform" />
                </button>
            </div>
        </section>
    );
};

export default ReceivingReportTable;
