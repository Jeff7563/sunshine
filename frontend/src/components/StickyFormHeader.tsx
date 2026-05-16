import React from 'react';
import type { IconType } from 'react-icons';
import { FaArrowLeft, FaFloppyDisk, FaPlus, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbUserCircle, TbCalendarSearch } from 'react-icons/tb';
import PageHeader from './PageHeader';
import { ActionType } from './types';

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
  topOffset?: string; // ระยะห่างจากด้านบน (เช่น 'top-[64px]')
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
  topOffset = 'top-0', // Default เป็น top-0 แต่สามารถปรับเปลี่ยนได้
}) => {
  return (
    <div className={`sticky ${topOffset} z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm`}>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('StickyFormHeader: Back button triggered');
              if (onBack) onBack();
              else window.history.back();
            }}
            className="p-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 active:scale-95 text-gray-600 transition-all bg-white shadow-sm cursor-pointer z-50"
          >
            <FaArrowLeft size={16} />
          </button>
          <PageHeader icon={icon} title={title} breadcrumbs={[]} />
        </div>

        <div className="hidden xl:flex items-center gap-6 shrink-0 px-6 py-2 bg-gray-50/30 rounded-2xl">
          <div className="flex items-center gap-3 group/meta">
            <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-orange-500 transition-colors">
              <TbUserCircle size={18} />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-gray-400 uppercase tracking-tight leading-none mb-1">ผู้บันทึก</span>
              <span className="text-base font-semibold text-gray-950 leading-tight">{recorderName}</span>
            </div>
          </div>

          <div className="w-px h-6 bg-gray-200/50"></div>

          <div className="flex items-center gap-3 group/meta">
            <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-orange-500 transition-colors">
              <TbCalendarSearch size={18} />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-gray-400 uppercase tracking-tight leading-none mb-1">วันที่บันทึก</span>
              <span className="text-base font-semibold text-gray-950 leading-tight">{recordDate}</span>
            </div>
          </div>
        </div>

        {(docNo || docLabel) && (
          <div className="hidden lg:flex flex-col items-start ml-2">
            <span className="text-sm font-semibold text-gray-400 uppercase tracking-tight leading-none mb-1">{docLabel}</span>
            <span className="text-base font-semibold text-gray-950 tracking-tight leading-tight">{docNo}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {onNew && (
          <button
            onClick={onNew}
            className="px-5 py-2 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all"
          >
            <FaPlus size={12} /> เริ่มรายการใหม่
          </button>
        )}
        {onInquiry && (
          <button
            onClick={onInquiry}
            className="px-5 py-2 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all"
          >
            <FaMagnifyingGlass size={16} /> สอบถาม
          </button>
        )}
        {leftActions}

        {onVoid && !isNew && (
          <button
            onClick={onVoid}
            className="px-5 py-2.5 border-2 border-gray-200 rounded-xl bg-white text-sm font-bold text-gray-500 hover:bg-gray-50 transition-all"
          >
            {voidLabel}
          </button>
        )}

        {extraActions}

        <div className="w-px h-6 bg-gray-200 mx-2" />

        {onSave && (
          <button
            onClick={onSave}
            className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-orange-200/50"
          >
            <FaFloppyDisk className="w-4 h-4" /> {saveLabel}
          </button>
        )}
      </div>
    </div>
  );
};

export default StickyFormHeader;
