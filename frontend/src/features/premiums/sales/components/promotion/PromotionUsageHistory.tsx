/**
 * คอมโพเนนต์ประวัติการใช้สิทธิ์โปรโมชัน (Promotion Usage History)
 * ทำหน้าที่แสดงประวัติการใช้งานแคมเปญโปรโมชันต่างๆ จากรายการขาย
 */
import React from 'react';
import { TbHistory } from 'react-icons/tb';
import { SaleRecord as PromotionSaleRecord, PromotionConfig } from '@/regionAPI/pr/pr_sales/types';
import { PremiumsPageHeader, BodyText } from '@/features/premiums/components';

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
        <div className="min-h-[calc(100vh-10rem)] space-y-4 bg-slate-50/50 p-4 font-sans animate-in fade-in duration-500 sm:space-y-6 sm:p-6 lg:space-y-8 lg:p-8">
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:rounded-[2rem] sm:p-6 lg:rounded-[2.5rem] lg:p-8">
                <PremiumsPageHeader
                    icon={TbHistory}
                    title="ประวัติการใช้สิทธิ์โปรโมชัน"
                    onBack={onBack}
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'โปรโมชันการขาย', onClick: onBack },
                        { label: 'ประวัติการใช้งาน', active: true },
                    ]}
                />
                <BodyText className="mt-2 text-xs font-medium uppercase tracking-widest text-gray-400">
                    ติดตามการใช้งานและยอดขายจากแคมเปญ
                </BodyText>
            </div>

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-500">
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
                            <tr key={rec.id} className="transition-all hover:bg-gray-50">
                                <td className="px-6 py-4 font-bold text-gray-400">{rec.saleDate}</td>
                                <td className="px-6 py-4 font-black text-gray-700">{promotions.find(p => p.id === rec.promotionId)?.name || 'Unknown'}</td>
                                <td className="px-6 py-4">
                                    <span className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-1 font-mono text-[11px] font-black text-blue-600">{rec.saleDocNo}</span>
                                </td>
                                <td className="px-6 py-4 text-right text-lg font-black text-gray-800">฿{rec.saleAmount.toLocaleString()}</td>
                                <td className="px-6 py-4 text-center">
                                    <span className="rounded-full border border-primary-100 bg-primary-50 px-3 py-1 text-[10px] font-black uppercase text-primary-600">ตรวจสอบแล้ว</span>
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
