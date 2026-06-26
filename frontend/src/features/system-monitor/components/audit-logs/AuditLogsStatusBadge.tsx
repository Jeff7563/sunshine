import React from 'react';
import { CheckCircle2, AlertCircle, Clock, Trash2 } from 'lucide-react';
import { Typography } from './AuditLogsTypography';

export const StatusBadge = ({ status }: { status: string }) => {
  const config: Record<string, any> = {
    'สำเร็จ': { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', icon: <CheckCircle2 className="w-3 h-3 mr-1" /> },
    'ล้มเหลว': { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200', icon: <AlertCircle className="w-3 h-3 mr-1" /> },
    'กำลังดำเนินการ': { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200', icon: <Clock className="w-3 h-3 mr-1" /> },
    'ลบข้อมูล': { bg: 'bg-zinc-100', text: 'text-zinc-700', border: 'border-zinc-300', icon: <Trash2 className="w-3 h-3 mr-1" /> },
  };
  const current = config[status] || { bg: 'bg-zinc-100', text: 'text-zinc-700', border: 'border-zinc-300', icon: null };

  return (
    <div className={`inline-flex items-center px-2 py-0.5 rounded-full border ${current.bg} ${current.text} ${current.border}`}>
      {current.icon}
      <Typography variant="caption" weight="medium" color={current.text}>{status}</Typography>
    </div>
  );
};
