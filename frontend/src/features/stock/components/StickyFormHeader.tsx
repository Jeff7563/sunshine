import React from 'react';
import type { IconType } from 'react-icons';
import { FaArrowLeft, FaFloppyDisk } from 'react-icons/fa6';
import { TbUserCircle, TbCalendarSearch } from 'react-icons/tb';
import PageHeader from './PageHeader';

interface BreadcrumbItem {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

interface StickyFormHeaderProps {
  title: string;
  icon: IconType;
  breadcrumbs: BreadcrumbItem[];
  onBack: () => void;
  onSave: () => void;
  onExit: () => void;
  onNew?: () => void;
  onInquiry?: () => void;
  onVoid?: () => void;
  voidLabel?: string;
  isNew?: boolean;
  recorderName?: string;
  recordDate?: string;
  docNo?: string;
  docLabel?: string;
  saveLabel?: string;
  extraActions?: React.ReactNode;
  leftActions?: React.ReactNode;
}

const StickyFormHeader: React.FC<StickyFormHeaderProps> = ({
  title,
  icon,
  breadcrumbs,
  onBack,
  onSave,
  onExit,
  onNew,
  onInquiry,
  onVoid,
  voidLabel = 'ปิดใบงาน',
  isNew = true,
  recorderName = '-',
  recordDate = '-',
  docNo = '--',
  docLabel = 'DOC NO.',
  saveLabel = 'บันทึกข้อมูล',
  extraActions,
  leftActions,
}) => {
  return (
    <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
      <div className="flex-1 flex items-center gap-3">
        <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
          <button 
            onClick={onBack} 
            className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all border border-gray-100"
          >
            <FaArrowLeft size={16} />
          </button>
          <PageHeader icon={icon} title={title} breadcrumbs={breadcrumbs} />
        </div>

        <div className="flex items-center gap-2 ml-4">
          {onNew && (
            <button 
              onClick={onNew} 
              className="px-5 py-2.5 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all shadow-sm"
            >
              <div className="w-5 h-5 rounded-md bg-orange-200 flex items-center justify-center font-bold text-[10px] text-orange-700 shadow-sm">
                +
              </div> 
              เริ่มรายการใหม่
            </button>
          )}
          {onInquiry && (
            <button 
              onClick={onInquiry} 
              className="px-5 py-2.5 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all shadow-sm"
            >
              <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-bold text-[10px] text-gray-500 shadow-sm">
                ?
              </div> 
              สอบถาม
            </button>
          )}
          {leftActions}
        </div>
      </div>

      <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
        <div className="flex items-center gap-3 group/meta">
          <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-orange-500 transition-colors">
            <TbUserCircle size={18} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
            <span className="text-[12px] font-bold text-gray-700">{recorderName}</span>
          </div>
        </div>

        <div className="w-px h-6 bg-gray-200/50"></div>

        <div className="flex items-center gap-3 group/meta">
          <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-orange-500 transition-colors">
            <TbCalendarSearch size={18} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
            <span className="text-[12px] font-bold text-gray-700">{recordDate}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {(docNo || docLabel) && (
          <div className="hidden lg:flex flex-col items-end mr-4">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">{docLabel}</span>
            <span className="text-[14px] font-bold text-gray-900 tracking-tight leading-none mt-1">{docNo}</span>
          </div>
        )}
        <div className="w-px h-6 bg-gray-200 mx-2" />
        
        {onVoid && !isNew && (
          <button 
            onClick={onVoid} 
            className="px-5 py-2.5 border-2 border-gray-200 rounded-xl bg-white text-sm font-bold text-gray-500 hover:bg-gray-50 transition-all"
          >
            {voidLabel}
          </button>
        )}

        {extraActions}

        <button 
          onClick={onSave} 
          className="px-8 py-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-orange-200/50 border border-orange-400"
        >
          <FaFloppyDisk className="w-4 h-4" /> {saveLabel}
        </button>
        <button 
          onClick={onExit} 
          className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 bg-white text-sm font-bold text-gray-500 transition-all"
        >
          ออก
        </button>
      </div>
    </div>
  );
};

export default StickyFormHeader;
