import React from 'react';
import { TbBox, TbAlertTriangle, TbActivity, TbSum } from 'react-icons/tb';
import { GiftStockItem } from '@/regionAPI/pr/pageHooks/gift-spare_stock/constants';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface GiftSpareSummaryCardsProps {
    items: GiftStockItem[];
}

const GiftSpareSummaryCards: React.FC<GiftSpareSummaryCardsProps> = ({ items }) => {
    const totalItems = items.length;
    const totalStock = items.reduce((sum, item) => sum + item.stock, 0);
    const totalValue = items.reduce((sum, item) => sum + (item.stock * item.unitPrice), 0);
    const lowStockCount = items.filter(item => item.stock <= 5 && item.recommendation !== 'discontinued').length;

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <MetricCard 
                title="จำนวนรายการทั้งหมด" 
                value={`${totalItems.toLocaleString()} รายการ`} 
                icon={<TbSum size={24} />} 
                trendUp={true} 
            />
            <MetricCard 
                title="ยอดคงเหลือรวม" 
                value={`${totalStock.toLocaleString()} ชิ้น`} 
                icon={<TbBox size={24} />} 
                trendUp={true} 
            />
            <MetricCard 
                title="มูลค่าสต็อกรวม" 
                value={`฿${totalValue.toLocaleString()}`} 
                icon={<TbActivity size={24} />} 
                trendUp={true} 
            />
            <MetricCard 
                title="สินค้าใกล้หมด" 
                value={`${lowStockCount} รายการ`} 
                icon={<TbAlertTriangle size={24} />} 
                trendUp={false} 
                trend="สต๊อกต่ำหรือถึงจุดสั่งซื้อ"
            />
        </div>
    );
};

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
}

const MetricCard = ({ title, value, icon, trend, trendUp = true }: MetricCardProps) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
      <div className="flex justify-between items-start mb-2 relative z-10">
        <div>
          <BodyText className="text-slate-500 font-medium">{title}</BodyText>
          <SectionTitle className="font-bold text-slate-800 mt-0.5">{value}</SectionTitle>
        </div>
        <div className={`p-2.5 rounded-xl ${trendUp ? 'bg-primary-50 text-primary-500' : 'bg-red-50 text-red-500'}`}>
          {icon}
        </div>
      </div>

      {trend && (
        <div className="flex items-center gap-1.5 mt-1 relative z-10">
          <BodyText as="span" className={`text-xs font-medium ${trendUp ? 'text-primary-600' : 'text-red-600'}`}>
            {trend}
          </BodyText>
        </div>
      )}
    </div>
  );
};

export default GiftSpareSummaryCards;
