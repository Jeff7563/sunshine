import React, { useState, useEffect } from 'react';
import { TbBan, TbClockHour4, TbInfoCircle } from 'react-icons/tb';

interface VoidInformationBannerProps {
  reason?: string;
  cancelledBy?: string;
  /** ISO timestamp of when the document was cancelled — used for the 24-hour countdown */
  createdDate?: string;
}

export const VoidInformationBanner: React.FC<VoidInformationBannerProps> = ({
  reason,
  cancelledBy,
  createdDate
}) => {
  const [timeLeft, setTimeLeft] = useState('24:00:00');
  // 🔗 Capture mount time for fallback once
  const [mountTime] = useState(new Date().toISOString());

  useEffect(() => {
    const calculateTime = () => {
      // Fallback: หากไม่มี createdDate ให้ใช้เวลาตอนที่ Component mount
      const baseDate = createdDate || mountTime;
      const start = new Date(baseDate).getTime();

      if (isNaN(start)) {
        setTimeLeft('24:00:00');
        return true;
      }

      const now = Date.now();
      const diff = (start + 24 * 60 * 60 * 1000) - now;

      if (diff <= 0) {
        setTimeLeft('00:00:00');
        return false;
      }

      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
      return true;
    };

    calculateTime();
    const timer = setInterval(() => {
      if (!calculateTime()) clearInterval(timer);
    }, 1000);

    return () => clearInterval(timer);
  }, [createdDate]);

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

      {/* Countdown Timer */}
      <div className="flex flex-col items-center px-8 border-x border-white/10 shrink-0">
        <div className="flex items-center gap-2 text-red-500 mb-1">
          <TbClockHour4 size={18} className="animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Expires In</span>
        </div>
        <div className="text-3xl font-black tabular-nums tracking-tighter text-white font-mono">
          {timeLeft}
        </div>
      </div>

      {/* Cancelled By */}
      <div className="text-right pl-6 hidden md:block min-w-[120px] shrink-0">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">ยกเลิกโดย</p>
        <p className="text-base font-bold text-white leading-tight">{cancelledBy || 'ไม่ระบุชื่อ'}</p>
      </div>
    </div>
  );
};
