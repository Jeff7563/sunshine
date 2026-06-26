import React from 'react';
import { TbChevronRight, TbDatabase } from 'react-icons/tb';
import { getCategoryBadgeStyle } from '@/utils';

interface ReportListItemProps {
  report: {
    title: string;
    icon: React.ElementType;
    path: string;
    featured?: boolean;
    categoryId: string;
    categoryLabel: string;
    primaryTable?: string;
    estimatedTime?: string;
  };
  isSelected: boolean;
  onClick: () => void;
}

const ReportListItem: React.FC<ReportListItemProps> = ({ report, isSelected, onClick }) => {
  const ItemIcon = report.icon;
  
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-6 p-4 hover:bg-slate-50/50 transition-all cursor-pointer ${
        isSelected ? 'bg-primary-50/20' : ''
      }`}
    >
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
        isSelected 
          ? 'bg-primary-500 border-primary-500 text-white' 
          : 'bg-slate-50 border-slate-200 text-slate-400'
      }`}>
        <ItemIcon size={18} />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border uppercase ${getCategoryBadgeStyle(report.categoryId)}`}>
            {report.categoryLabel}
          </span>
          {report.featured && (
            <span className="flex items-center gap-0.5 text-[9px] font-bold text-primary-600 bg-primary-50 border border-primary-100 px-1.5 py-0.2 rounded-md uppercase">
              แนะนำ
            </span>
          )}
        </div>
        <h4 className="text-slate-800 font-bold text-sm mt-1 truncate">{report.title}</h4>
      </div>

      <div className="text-[10px] text-slate-400 font-semibold truncate max-w-[150px] hidden sm:block">
        <span className="flex items-center gap-1 justify-end">
          <TbDatabase size={11} />
          {report.primaryTable}
        </span>
      </div>

      <div className="text-[10px] text-slate-500 font-bold text-right shrink-0">
        {report.estimatedTime}
      </div>

      <div className="shrink-0 text-slate-300 group-hover:text-primary-500 transition-colors">
        <TbChevronRight size={16} />
      </div>
    </div>
  );
};

export default ReportListItem;
