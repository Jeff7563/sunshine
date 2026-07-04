import { SectionTitle } from '@/components';
import React from 'react';
import { TbTable } from 'react-icons/tb';

export interface PromotionPerformanceRecord {
    campaignName: string;
    startDate: string;
    endDate: string;
    salesCount: number;
    totalDiscount: number;
    giftCount: number;
    status: string;
}

interface PromotionPerformanceReportTableProps {
    data: PromotionPerformanceRecord[];
}

const PromotionPerformanceReportTable: React.FC<PromotionPerformanceReportTableProps> = ({ data }) => {
    return (
        <section className="mt-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[40px] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 overflow-hidden animate-in slide-in-from-bottom duration-700">
            <div className="p-4 sm:p-6 lg:p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                <SectionTitle as="h3" className="text-xl font-semibold text-gray-800 flex items-center gap-4">
                    <div className="p-2.5 bg-white rounded-xl shadow-sm">
                        <TbTable size={24} className="text-primary-600" />
                    </div>
                    รายละเอียดประสิทธิภาพโปรโมชัน (Promotion Performance Details)
                </SectionTitle>
                <div className="flex items-center gap-4">
                    <span className="px-5 py-2 bg-primary-50 text-primary-700 rounded-2xl text-sm font-semibold border border-primary-100">
                        พบ {data.length} รายการ
                    </span>
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/30 text-gray-400">
                        <tr>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">ชื่อแคมเปญ</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">ระยะเวลาโปรโมชัน</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">จำนวนยอดขาย</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">ส่วนลดรวมที่ให้</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">ของแถมที่แจก</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-center">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {data.map((item, idx) => (
                            <tr key={idx} className="hover:bg-primary-50/20 transition-all group cursor-pointer">
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm font-semibold text-primary-600 group-hover:text-primary-700">{item.campaignName}</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm font-semibold text-gray-500">
                                    {item.startDate} - {item.endDate}
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-right text-base font-bold text-gray-700">{item.salesCount.toLocaleString()} รายการ</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-right text-base font-bold text-primary-600">{item.totalDiscount.toLocaleString()} ฿</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-right text-base font-bold text-gray-600">{item.giftCount.toLocaleString()} ชิ้น</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-center">
                                    <span className={`px-4 py-2 rounded-xl text-sm font-semibold ${item.status === 'เปิดใช้งาน' ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-gray-50 text-gray-500 border border-gray-200'}`}>
                                        {item.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
};

export default PromotionPerformanceReportTable;
