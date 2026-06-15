import { TbTrendingUp, TbClipboardList, TbTarget, TbCheck } from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

export type DashboardRole = 'branch' | 'hq' | 'executive';

interface DashboardMetricsProps {
  role?: DashboardRole;
  // In a real app, these would be passed down or fetched inside
  data?: {
    todaySales?: number;
    pendingTasks?: number;
    targetProgress?: number;
    totalRevenue?: number;
    growth?: number;
  };
}

export const DashboardMetrics = ({ role = 'branch', data }: DashboardMetricsProps) => {
  // Mock data for demonstration
  const stats = data || {
    todaySales: 150000,
    pendingTasks: 5,
    targetProgress: 75,
    totalRevenue: 4500000,
    growth: 12.5,
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', minimumFractionDigits: 0 }).format(val);

  if (role === 'executive') {
    return (
      <>
        <MetricCard title="รายได้รวม YTD" value={formatCurrency(stats.totalRevenue ?? 0)} icon={<TbTrendingUp />} trend={`+${stats.growth ?? 0}% เทียบกับปีที่แล้ว`} trendUp />
        <MetricCard title="เป้าหมายภาพรวม" value={`${stats.targetProgress ?? 0}%`} icon={<TbTarget />} trend="สาขาส่วนใหญ่ทำเป้าได้ตามกำหนด" trendUp />
        <MetricCard title="งานรออนุมัติระดับสูง" value={String(stats.pendingTasks ?? 0)} icon={<TbClipboardList />} trend="ต้องการตรวจสอบ" trendUp={false} />
      </>
    );
  }

  if (role === 'hq') {
    return (
      <>
        <MetricCard title="ยอดขายรวมทุกสาขา (เดือนนี้)" value={formatCurrency((stats.totalRevenue ?? 0) / 2)} icon={<TbTrendingUp />} trend={`+${stats.growth ?? 0}% เทียบกับเดือนที่แล้ว`} trendUp />
        <MetricCard title="สาขาที่ทำยอดดีที่สุด" value="สาขาเชียงใหม่" icon={<TbCheck />} trend="ยอดขายเติบโตสูงสุด" trendUp />
        <MetricCard title="งานที่ต้องตรวจสอบ" value={String((stats.pendingTasks ?? 0) * 3)} icon={<TbClipboardList />} trend="จาก 5 สาขา" trendUp={false} />
      </>
    );
  }

  // default: branch
  return (
    <>
      <MetricCard title="ยอดขายของสาขาวันนี้" value={formatCurrency(stats.todaySales ?? 0)} icon={<TbTrendingUp />} trend="สูงกว่าค่าเฉลี่ย 5%" trendUp />
      <MetricCard title="งานที่รอดำเนินการ" value={String(stats.pendingTasks ?? 0)} icon={<TbClipboardList />} trend="รีบจัดการภายในวันนี้" trendUp={false} />
      <MetricCard title="เป้าหมายส่วนตัว (KPI)" value={`${stats.targetProgress ?? 0}%`} icon={<TbTarget />} trend="เหลืออีก 25% จะถึงเป้า" trendUp />
    </>
  );
};

export interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
}

export const MetricCard = ({ title, value, icon, trend, trendUp = true }: MetricCardProps) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
      <div className="flex justify-between items-start mb-2 relative z-10">
        <div>
          <BodyText className="text-slate-500 font-medium text-sm">{title}</BodyText>
          <SectionTitle className="text-2xl font-bold text-slate-800 mt-1">{value}</SectionTitle>
        </div>
        <div className={`p-2.5 rounded-xl ${trendUp ? 'bg-primary-50 text-primary-500' : 'bg-primary-50 text-primary-500'}`}>
          {icon}
        </div>
      </div>
      
      {trend && (
        <div className="flex items-center gap-1.5 mt-2 relative z-10">
          <BodyText className={`text-xs font-medium ${trendUp ? 'text-primary-600' : 'text-primary-600'}`}>
            {trend}
          </BodyText>
        </div>
      )}
    </div>
  );
};
