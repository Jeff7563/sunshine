import React from 'react';
import { Typography } from './AuditLogsTypography';

export const StatCard = ({ title, value, icon: Icon, trend, colorClass }: any) => (
  <div className="bg-white p-5 rounded-lg border border-zinc-200 flex flex-col justify-between hover:border-zinc-300 transition-colors shadow-sm">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-2 rounded-md ${colorClass.bg}`}>
        <Icon className={`w-5 h-5 ${colorClass.text}`} />
      </div>
      {trend && (
        <span className={`text-[10px] font-medium px-2 py-0.5 rounded border uppercase tracking-wider ${colorClass.trendClass}`}>
          {trend}
        </span>
      )}
    </div>
    <div>
      <Typography variant="h1" weight="semibold" className="block mb-1">{value}</Typography>
      <Typography variant="body" color="text-zinc-500">{title}</Typography>
    </div>
  </div>
);
