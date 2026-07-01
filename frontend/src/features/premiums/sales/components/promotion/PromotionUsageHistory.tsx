/**
 * คอมโพเนนต์ประวัติการใช้สิทธิ์โปรโมชัน (Promotion Usage History)
 * ทำหน้าที่แสดงประวัติการใช้งานแคมเปญโปรโมชันต่างๆ จากรายการขาย
 */
import React from 'react';
import { TbArrowLeft } from 'react-icons/tb';
import { SaleRecord as PromotionSaleRecord, PromotionConfig } from '@/regionAPI/pr/pageHooks/sales/types';
import { PageTitle, BodyText } from '@/features/premiums/components';


interface PromotionUsageHistoryProps {
    saleRecords: PromotionSaleRecord[];
    promotions: PromotionConfig[];
    onBack: () => void;
}

const PromotionUsageHistory: React.FC<PromotionUsageHistoryProps> = ({
    saleRecords,
    promotions,
    onBack
}) => {
    return (
        <div className="min-h-screen bg-gray-50/50 -mt-6 -mx-6 px-8 py-8 animate-in fade-in duration-500 space-y-8">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="p-3 bg-white border border-gray-200 text-gray-400 hover:text-primary-600 rounded-lg shadow-sm transition-all">
                    <TbArrowLeft size={24} />
                </button>
                <div>
                    <PageTitle className="text-2xl font-bold text-gray-800 tracking-normal">ประวัติการใช้สิทธิ์โปรโมชัน</PageTitle>
                    <BodyText className="text-xs font-medium text-gray-400 uppercase tracking-widest mt-0.5">ติดตามการใช้งานและยอดขายจากแคมเปญ</BodyText>
                </div>
            </div>

            <section className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-4">วันที่ใช้</th>
                            <th className="px-6 py-4">แคมเปญ</th>
                            <th className="px-6 py-4">เลขที่ใบเสร็จ</th>
                            <th className="px-6 py-4 text-right">ยอดขาย</th>
                            <th className="px-6 py-4 text-center">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {saleRecords.map(rec => (
                            <tr key={rec.id} className="hover:bg-gray-50 transition-all">
                                <td className="px-6 py-4 text-gray-400 font-bold">{rec.saleDate}</td>
                                <td className="px-6 py-4 font-black text-gray-700">{promotions.find(p => p.id === rec.promotionId)?.name || 'Unknown'}</td>
                                <td className="px-6 py-4">
                                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg font-mono text-[11px] font-black border border-blue-100">{rec.saleDocNo}</span>
                                </td>
                                <td className="px-6 py-4 text-right font-black text-gray-800 text-lg">฿{rec.saleAmount.toLocaleString()}</td>
                                <td className="px-6 py-4 text-center">
                                    <span className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-[10px] font-black border border-primary-100 uppercase">ตรวจสอบแล้ว</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </div>
    );
};

export default PromotionUsageHistory;
