import React from 'react';
import { Link } from 'react-router-dom';
import { 
  TbClockHour4,
  TbDatabase,
  TbLayersIntersect,
  TbFilter,
  TbList,
  TbPlayerPlay
} from 'react-icons/tb';
import { getCategoryBadgeStyle } from '@/utils';

interface ReportPreviewPanelProps {
  report: {
    title: string;
    description: string;
    path: string;
    categoryId: string;
    categoryLabel: string;
    estimatedTime?: string;
    primaryTable?: string;
    fieldsCount?: number;
    parameters?: string[];
    columns?: string[];
  };
}

const ReportPreviewPanel: React.FC<ReportPreviewPanelProps> = ({ report }) => {
  return (
    <div className="w-full lg:w-[400px] shrink-0 bg-slate-50/50 rounded-3xl border border-slate-200 p-6 space-y-6 lg:sticky lg:top-6">
      <div>
        <span className={`text-[9px] font-bold px-2.5 py-1 rounded-lg border uppercase tracking-wider ${getCategoryBadgeStyle(report.categoryId)}`}>
          {report.categoryLabel}
        </span>
        <h3 className="text-slate-800 font-bold text-lg mt-3 leading-snug">{report.title}</h3>
        <p className="text-slate-500 text-xs font-medium mt-2 leading-relaxed">{report.description}</p>
      </div>

      <div className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex justify-between items-center text-xs font-bold">
          <span className="text-slate-400 flex items-center gap-1.5"><TbClockHour4 size={14} />เวลาดึงข้อมูลเฉลี่ย</span>
          <span className="text-slate-700 font-mono">{report.estimatedTime}</span>
        </div>
        <div className="flex justify-between items-center text-xs font-bold">
          <span className="text-slate-400 flex items-center gap-1.5"><TbDatabase size={14} />ฐานข้อมูลหลัก</span>
          <span className="text-slate-700 font-mono">{report.primaryTable}</span>
        </div>
        <div className="flex justify-between items-center text-xs font-bold">
          <span className="text-slate-400 flex items-center gap-1.5"><TbLayersIntersect size={14} />จำนวนฟิลด์สรุป</span>
          <span className="text-slate-700 font-mono">{report.fieldsCount} คอลัมน์</span>
        </div>
      </div>

      {report.parameters && (
        <div className="space-y-2.5 pt-4 border-t border-slate-200">
          <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <TbFilter size={14} className="text-primary-500" />
            พารามิเตอร์ที่กรองได้
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {report.parameters.map(param => (
              <span key={param} className="bg-white border border-slate-200 text-slate-600 px-2 py-1 rounded-lg text-[10px] font-semibold">
                {param}
              </span>
            ))}
          </div>
        </div>
      )}

      {report.columns && (
        <div className="space-y-2.5 pt-4 border-t border-slate-200">
          <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <TbList size={14} className="text-primary-500" />
            ฟิลด์ข้อมูลที่แสดงในเอกสาร
          </h4>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 list-none pl-0">
            {report.columns.map(col => (
              <li key={col} className="text-[10px] text-slate-500 font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0" />
                <span className="truncate">{col}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="pt-4 border-t border-slate-200">
        <Link 
          to={report.path}
          className="w-full py-3 bg-primary-500 hover:bg-primary-600 text-primary-text font-bold text-xs rounded-2xl shadow-md shadow-primary-500/10 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group/btn"
        >
          <TbPlayerPlay size={14} className="group-hover/btn:translate-x-0.5 transition-transform" />
          เรียกข้อมูลออกรายงาน
        </Link>
      </div>
    </div>
  );
};

export default ReportPreviewPanel;
