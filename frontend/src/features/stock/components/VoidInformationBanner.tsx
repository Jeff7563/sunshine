import React from 'react';
import { TbBan, TbInfoCircle } from 'react-icons/tb';

interface VoidInformationBannerProps {
  reason?: string;
  cancelledBy?: string;
  recordDate?: string;
}

export const VoidInformationBanner: React.FC<VoidInformationBannerProps> = ({
  reason,
  cancelledBy,
  recordDate
}) => {


  return (
    <div className="mb-8 flex items-center gap-6 bg-slate-950 text-white rounded-[2rem] px-8 py-6 shadow-sm border-l-[12px] border-l-red-600 animate-in slide-in-from-top duration-500 overflow-hidden relative group">
      {/* Background Glow Orb */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none" />

      {/* Icon */}
      <div className="p-4 bg-red-600/20 text-red-500 rounded-2xl border border-red-500/30 shrink-0 shadow-lg shadow-red-500/10">
        <TbBan size={32} />
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-1">
          <h3 className="text-xl font-bold tracking-tight text-white uppercase">เอกสารฉบับนี้ถูกยกเลิกแล้ว</h3>
          <span className="px-3 py-0.5 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full">Read-Only Mode</span>
        </div>
        <p className="text-slate-400 text-sm font-semibold flex items-center gap-2">
          <TbInfoCircle className="text-red-500 shrink-0" />
          เหตุผล: <span className="text-white italic">{reason || 'ไม่ได้ระบุเหตุผลการยกเลิก'}</span>
        </p>
      </div>



      {/* Cancelled By & Date */}
      <div className="text-right pl-6 hidden md:block min-w-[140px] shrink-0 border-l border-white/10 ml-4">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">ยกเลิกโดย</p>
        <p className="text-base font-bold text-white leading-tight mb-2">{cancelledBy || 'ไม่ระบุชื่อ'}</p>
        {recordDate && (
          <>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">เมื่อวันที่</p>
            <p className="text-sm font-bold text-red-500 leading-tight">
              {new Date(recordDate).toLocaleString('th-TH', { 
                year: 'numeric', 
                month: '2-digit', 
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
              }).replace(',', '')}
            </p>
          </>
        )}
      </div>
    </div>
  );
};
