import React from 'react';
import { formatNumber } from '../../../utils';

interface MetricCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  trend?: {
    value: number;
    isUp: boolean;
  };
  suffix?: string;
  loading?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  suffix = '', 
  loading = false 
}) => {
  return (
    <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm transition-all duration-200 hover:shadow-md relative group">
      <div className="flex items-start justify-between">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold text-stone-400 uppercase tracking-[0.1em]">{title}</p>
          <div className="flex items-baseline gap-1.5">
            <h3 className="text-3xl font-bold text-stone-900 tabular-nums">
              {loading ? (
                <div className="h-9 w-20 bg-stone-100 animate-pulse rounded-md" />
              ) : (
                formatNumber(value)
              )}
            </h3>
            {suffix && <span className="text-sm font-semibold text-stone-500">{suffix}</span>}
          </div>
          
          {trend && !loading && (
            <div className={`flex items-center gap-1 text-[11px] font-bold ${trend.isUp ? 'text-green-600' : 'text-red-600'}`}>
              <span className="text-[10px]">{trend.isUp ? '▲' : '▼'}</span>
              <span>{trend.value}%</span>
              <span className="text-stone-400 font-medium lowercase ml-0.5">vs last month</span>
            </div>
          )}
        </div>

        <div className={`p-3.5 rounded-xl bg-orange-50 text-orange-600 border border-orange-100 shadow-sm group-hover:bg-orange-600 group-hover:text-white group-hover:border-orange-600 transition-all duration-300`}>
          <Icon className="text-xl" />
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
