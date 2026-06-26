import React from 'react';
import { TbChevronRight, TbDatabase, TbFlame } from 'react-icons/tb';

interface ReportCardProps {
  report: {
    title: string;
    description: string;
    icon: React.ElementType;
    path: string;
    featured?: boolean;
    categoryLabel: string;
    primaryTable?: string;
  };
  isSelected: boolean;
  onClick: () => void;
}

const ReportCard: React.FC<ReportCardProps> = ({ report, isSelected, onClick }) => {
  const ItemIcon = report.icon;
  
  return (
    <div
      onClick={onClick}
      className={`group relative p-5 rounded-2xl border transition-all duration-300 cursor-pointer ${
        isSelected 
          ? 'border-primary-500 bg-primary-50/20 shadow-md ring-1 ring-primary-500/20' 
          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
      }`}
    >
      {report.featured && (
        <span className="absolute top-4 right-4 flex items-center gap-1 text-[9px] font-bold text-primary-600 bg-primary-50 border border-primary-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
          <TbFlame size={10} />
          แนะนำ
        </span>
      )}

      <div className="flex gap-4 items-start pr-12">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
          isSelected 
            ? 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/10' 
            : 'bg-slate-50 border-slate-200 text-slate-500 group-hover:bg-primary-50 group-hover:border-primary-200 group-hover:text-primary-600 transition-colors'
        }`}>
          <ItemIcon size={20} />
        </div>
        
        <div className="min-w-0">
          <div className="text-slate-400 font-bold text-[9px] uppercase tracking-wider leading-none">
            {report.categoryLabel}
          </div>
          <h3 className="text-slate-800 font-bold text-sm mt-1.5 group-hover:text-primary-700 transition-colors leading-tight">
            {report.title}
          </h3>
          <p className="text-slate-500 text-xs font-medium mt-1.5 line-clamp-2 leading-relaxed">
            {report.description}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-bold">
        <span className="flex items-center gap-1">
          <TbDatabase size={12} />
          {report.primaryTable}
        </span>
        <span className="text-slate-400 group-hover:text-primary-500 transition-colors flex items-center gap-1 font-bold">
          เรียกดูรายงาน
          <TbChevronRight size={12} />
        </span>
      </div>
    </div>
  );
};

export default ReportCard;
