import { TbTruckDelivery, TbArrowsTransferDown, TbTools } from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface StockDashboardMetricsProps {
  data: {
    receivesToday: number;
    pendingTransfers: number;
    pendingRepairs: number;
  };
}

export const StockDashboardMetrics = ({ data }: StockDashboardMetricsProps) => {
  return (
    <>
      <MetricCard 
        title="รถรับเข้าสต็อกวันนี้" 
        value={`${data.receivesToday} คัน`} 
        icon={<TbTruckDelivery />} 
        trend="ตรวจสอบความถูกต้องและสภาพรถ" 
        trendUp={true} 
      />
      <MetricCard 
        title="รายการรอโอนย้าย" 
        value={`${data.pendingTransfers} รายการ`} 
        icon={<TbArrowsTransferDown />} 
        trend="รออนุมัติหรืออยู่ระหว่างจัดส่ง" 
        trendUp={false} 
      />
      <MetricCard 
        title="จำนวนรถส่งซ่อม" 
        value={`${data.pendingRepairs} คัน`} 
        icon={<TbTools />} 
        trend="รอแจ้งซ่อมหรือบันทึกต้นทุน" 
        trendUp={false} 
      />
    </>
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
          <BodyText className="text-slate-500 font-semibold">{title}</BodyText>
          <SectionTitle className="font-bold text-slate-800 mt-0.5">{value}</SectionTitle>
        </div>
        <div className={`p-2.5 rounded-xl ${trendUp ? 'bg-primary-50 text-primary-500' : 'bg-primary-50 text-primary-500'}`}>
          {icon}
        </div>
      </div>

      {trend && (
        <div className="flex items-center gap-1.5 mt-1 relative z-10">
          <BodyText as="span" className={`text-xs font-bold ${trendUp ? 'text-primary-600' : 'text-primary-600'}`}>
            {trend}
          </BodyText>
        </div>
      )}
    </div>
  );
};
