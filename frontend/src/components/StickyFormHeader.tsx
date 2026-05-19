/**
 * StickyFormHeader — ERP sticky top bar for form pages
 * McLaren: Deep black (0A0A0A) header, orange primary button, gray secondary
 *
 * Buttons:
 *   - Save:   bg-orange-500 hover:bg-orange-700 (solid, เข้ม)
 *   - New:    bg-gray-800 text-white hover:bg-gray-700 (solid dark, ไม่อ่อน)
 *   - Void:   border-gray-300 text-gray-500 hover:bg-gray-50
 *   - Inquiry: border-gray-300 text-gray-600 hover:bg-gray-50
 */

import React from 'react';
import type { IconType } from 'react-icons';
import { TbArrowLeft, TbDeviceFloppy, TbPlus, TbSearch, TbUserCircle, TbCalendar } from 'react-icons/tb';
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
  onSave?: () => void;
  onExit?: () => void;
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
  topOffset?: string;
}

const StickyFormHeader: React.FC<StickyFormHeaderProps> = ({
  title,
  icon,
  breadcrumbs,
  onBack,
  onSave,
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
  topOffset = 'top-0',
}) => {
  return (
    <div className={`sticky ${topOffset} z-50 bg-white/98 backdrop-blur-sm border-b border-gray-200 px-6 py-3 flex items-center justify-between gap-4 shrink-0 shadow-sm`}>

      {/* ── Left: Back + Header + Meta ───────────────────────────────────────── */}
      <div className="flex items-center gap-4 min-w-0">
        {/* Back button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (onBack) onBack(); else window.history.back();
          }}
          className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-all shrink-0 cursor-pointer"
          title="กลับ"
        >
          <TbArrowLeft size={16} />
        </button>

        {/* Divider */}
        <div className="h-5 w-px bg-gray-200 shrink-0" />

        {/* Page header */}
        <PageHeader icon={icon} title={title} breadcrumbs={breadcrumbs} />

        {/* Meta: recorder + date + doc no */}
        <div className="hidden xl:flex items-center gap-5 ml-4 pl-4 border-l border-gray-100">
          {/* Recorder */}
          <div className="flex items-center gap-2">
            <TbUserCircle size={15} className="text-gray-300 shrink-0" />
            <div className="flex flex-col">
              <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wide leading-none">ผู้บันทึก</span>
              <span className="text-xs font-medium text-gray-700 leading-tight mt-0.5">{recorderName}</span>
            </div>
          </div>

          {/* Date */}
          <div className="flex items-center gap-2">
            <TbCalendar size={15} className="text-gray-300 shrink-0" />
            <div className="flex flex-col">
              <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wide leading-none">วันที่บันทึก</span>
              <span className="text-xs font-medium text-gray-700 leading-tight mt-0.5">{recordDate}</span>
            </div>
          </div>

          {/* Doc No */}
          {(docNo || docLabel) && (
            <div className="hidden lg:flex flex-col">
              <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wide leading-none">{docLabel}</span>
              <span className="text-xs font-semibold text-gray-800 leading-tight mt-0.5 tracking-tight">{docNo}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Right: Action Buttons ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 shrink-0">
        {/* New button — solid dark, ไม่ใช้ light variant */}
        {onNew && (
          <button
            onClick={onNew}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
          >
            <TbPlus size={14} />
            เริ่มรายการใหม่
          </button>
        )}

        {/* Inquiry button */}
        {onInquiry && (
          <button
            onClick={onInquiry}
            className="px-4 py-2 border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
          >
            <TbSearch size={14} />
            สอบถาม
          </button>
        )}

        {/* Left actions (custom, e.g. InquiryButton) */}
        {leftActions}

        {/* Void / Close button */}
        {onVoid && !isNew && (
          <button
            onClick={onVoid}
            className="px-4 py-2 border border-gray-200 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-600 text-gray-500 text-xs font-semibold rounded-lg transition-colors"
          >
            {voidLabel}
          </button>
        )}

        {/* Extra actions */}
        {extraActions}

        {/* Divider */}
        <div className="w-px h-5 bg-gray-200" />

        {/* Save button — solid orange, hover darker */}
        {onSave && (
          <button
            onClick={onSave}
            className="px-5 py-2 bg-orange-500 hover:bg-orange-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <TbDeviceFloppy size={15} />
            {saveLabel}
          </button>
        )}
      </div>
    </div>
  );
};

export default StickyFormHeader;
