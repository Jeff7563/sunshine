import React, { useState, useEffect } from 'react';
import { TbBan, TbClockHour4, TbInfoCircle } from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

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
          <SectionTitle as="h3" className="text-xl font-bold tracking-tight text-white uppercase">เอกสารฉบับนี้ถูกยกเลิกแล้ว</SectionTitle>
          <BodyText as="span" className="px-3 py-0.5 bg-red-600 text-white text-[10px] font-medium uppercase tracking-widest rounded-full">Read-Only Mode</BodyText>
        </div>
        <BodyText as="p" className="text-slate-400 text-sm font-medium flex items-center gap-2">
          <TbInfoCircle className="text-red-500 shrink-0" />
          เหตุผล: <BodyText as="span" className="text-white italic">{reason || 'ไม่ได้ระบุเหตุผลการยกเลิก'}</BodyText>
        </BodyText>
      </div>

      {/* Cancelled By */}
      <div className="text-right pl-6 hidden md:block min-w-[120px] shrink-0">
        <BodyText as="p" className="text-[10px] font-medium text-slate-500 uppercase tracking-widest mb-1">ยกเลิกโดย</BodyText>
        <BodyText as="p" className="text-base font-medium text-white leading-tight">{cancelledBy || 'ไม่ระบุชื่อ'}</BodyText>
      </div>
    </div>
  );
};
