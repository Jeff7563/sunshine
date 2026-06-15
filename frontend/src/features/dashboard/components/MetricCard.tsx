import type { IconType } from 'react-icons';

interface MetricCardProps {
  title: string;
  value: number;
  icon: IconType;
  trend?: { value: number; isUp: boolean };
  suffix?: string;
  loading?: boolean;
}

const MetricCard = ({ title, value, icon: Icon, trend, suffix, loading }: MetricCardProps) => {
  return (
    <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-semibold text-stone-500">{title}</p>
        <div className="p-2.5 bg-primary-50 text-primary-500 rounded-xl">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {loading ? (
        <div className="h-8 w-24 bg-stone-100 rounded-lg animate-pulse" />
      ) : (
        <p className="text-3xl font-bold text-stone-900">
          {value.toLocaleString()}
          {suffix && <span className="text-base font-semibold text-stone-500 ml-1">{suffix}</span>}
        </p>
      )}

      {trend && !loading && (
        <p className={`text-xs font-semibold mt-2 ${trend.isUp ? 'text-primary-600' : 'text-red-500'}`}>
          {trend.isUp ? '▲' : '▼'} {trend.value}% จากเดือนก่อน
        </p>
      )}
    </div>
  );
};

export default MetricCard;
