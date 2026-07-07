import React from 'react';

interface RecordCreatorInfoProps {
  creatorName?: string;
  createdDate?: string;
  className?: string;
}

export const RecordCreatorInfo: React.FC<RecordCreatorInfoProps> = ({ 
  creatorName = '-', 
  createdDate = '--',
  className = ''
}) => {
  const initial = creatorName && creatorName !== '-' && creatorName.length > 0 
    ? creatorName.charAt(0).toUpperCase() 
    : '?';

  return (
    <div className={`flex flex-col md:flex-row md:items-center justify-start gap-4 mt-8 ${className}`}>
      <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-600 border border-slate-200/60 shadow-sm text-sm font-bold">
          {initial}
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-slate-500 text-xs">
            บันทึกโดย: <span className="font-bold text-primary-600 text-[13px]">{creatorName}</span>
          </p>
          <p className="text-slate-400 text-[11px]">เวลา: {createdDate}</p>
        </div>
      </div>
    </div>
  );
};
