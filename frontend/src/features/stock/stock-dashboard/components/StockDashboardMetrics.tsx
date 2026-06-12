import { TbTruckDelivery, TbArrowsTransferDown, TbTools } from 'react-icons/tb';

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
          <h4 className="text-slate-500 font-semibold text-[12px]">{title}</h4>
          <p className="text-xl font-bold text-slate-800 mt-0.5">{value}</p>
        </div>
        <div className={`p-2.5 rounded-xl ${trendUp ? 'bg-emerald-50 text-emerald-500' : 'bg-orange-50 text-orange-500'}`}>
          {icon}
        </div>
      </div>
      
      {trend && (
        <div className="flex items-center gap-1.5 mt-1 relative z-10">
          <span className={`text-[11px] font-bold ${trendUp ? 'text-emerald-600' : 'text-orange-600'}`}>
            {trend}
          </span>
        </div>
      )}
    </div>
  );
};
