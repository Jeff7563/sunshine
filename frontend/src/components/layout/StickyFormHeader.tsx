/**
 * StickyFormHeader — ERP sticky top bar for form pages
 * McLaren: Deep black (0A0A0A) header, orange primary button, gray secondary
 *
 * Buttons:
 *   - Save:   bg-gray-950 hover:bg-primary-500 (solid black, hover orange)
 *   - New:    bg-gray-950 hover:bg-primary-500 (solid black, hover orange)
 *   - Void:   border-gray-300 text-gray-500 hover:bg-gray-50
 *   - Inquiry: border-gray-300 text-gray-600 hover:bg-gray-50
 */

import React from 'react';
import type { IconType } from 'react-icons';
import { TbArrowLeft, TbDeviceFloppy, TbPlus, TbSearch, TbUserCircle, TbCalendar, TbCreditCard, TbPrinter } from 'react-icons/tb';
import PageHeader from './PageHeader';
import { BodyText } from '../data-display/Typography';
import { useAuth } from '@/features/auth/hooks/useAuth';
import Button from '../forms/Button';

interface StickyFormHeaderProps {
  title: string;
  icon: IconType;
  onBack: () => void;
  onSave?: () => void;
  onNew?: () => void;
  onInquiry?: () => void;
  onVoid?: () => void;
  onReceivePayment?: () => void;
  onPrintTaxInvoice?: () => void;
  voidLabel?: string;
  isNew?: boolean;
  recorderName?: string;
  recordDate?: string;
  docNo?: string;
  docLabel?: string;
  saveLabel?: string;
  newLabel?: string;
  newIcon?: IconType;
  extraActions?: React.ReactNode;
  leftActions?: React.ReactNode;
  topOffset?: string;
  sticky?: boolean;
  fullWidth?: boolean;
}

const StickyFormHeader: React.FC<StickyFormHeaderProps> = ({
  title,
  icon,
  onBack,
  onSave,
  onNew,
  onInquiry,
  onVoid,
  onReceivePayment,
  onPrintTaxInvoice,
  voidLabel = 'ปิดใบงาน',
  isNew = true,
  recorderName: propRecorderName = '-',
  recordDate: propRecordDate = '-',
  docNo = '--',
  docLabel = 'DOC NO.',
  saveLabel = 'บันทึกข้อมูล',
  newLabel = 'เริ่มรายการใหม่',
  newIcon = TbPlus,
  extraActions,
  leftActions,
  topOffset = 'top-[97px]',
  sticky = true,
  fullWidth = false,
}) => {
  const { account } = useAuth();
  const currentUserName = account ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() : '-';

  // Format today's date in Thai (e.g. 27 พ.ค. 2569)
  const todayStr = new Date().toLocaleDateString('th-TH', { day: '2-digit', month: 'short', year: 'numeric' });

  const recorderName = (propRecorderName === '-' || !propRecorderName) ? currentUserName || '-' : propRecorderName;
  const recordDate = (propRecordDate === '-' || !propRecordDate) && isNew ? todayStr : propRecordDate || '-';

  return (
    <div className={`${sticky ? `sticky ${topOffset}` : 'relative'} z-30 bg-white/90 backdrop-blur-xl border border-zinc-200 shadow-sm ${fullWidth ? 'w-full px-6 rounded-none' : 'max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 rounded-2xl'} py-3.5 flex items-center justify-between gap-4 shrink-0 transition-all duration-300`}>

      {/* ── Left: Back + Header + Meta ───────────────────────────────────────── */}
      <div className="flex items-center gap-4 min-w-0">
        {/* Back button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (onBack) onBack(); else globalThis.window.history.back();
          }}
          className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-all shrink-0 cursor-pointer"
          title="กลับ"
        >
          <TbArrowLeft size={16} />
        </button>

        {/* Divider */}
        <div className="h-5 w-px bg-gray-200 shrink-0" />

        {/* Page header (breadcrumbs removed as requested) */}
        <PageHeader icon={icon} title={title} />

        {/* Meta: recorder + date + doc no (sizes swapped as requested) */}
        <div className="hidden xl:flex items-center gap-5 ml-4 pl-4 border-l border-gray-100">
          {/* Recorder */}
          <div className="flex items-center gap-2">
            <TbUserCircle size={18} className="text-gray-400 shrink-0" />
            <div className="flex flex-col">
              <BodyText as="span" className="text-xs font-medium text-gray-400 leading-tight">
                ผู้บันทึก
              </BodyText>
              <BodyText as="span" className="text-sm font-medium text-gray-700 uppercase tracking-wide leading-none mt-1">
                {recorderName}
              </BodyText>
            </div>
          </div>

          {/* Date */}
          <div className="flex items-center gap-2">
            <TbCalendar size={18} className="text-gray-400 shrink-0" />
            <div className="flex flex-col">
              <BodyText as="span" className="text-xs font-medium text-gray-400 leading-tight">
                วันที่บันทึก
              </BodyText>
              <BodyText as="span" className="text-sm font-medium text-gray-700 uppercase tracking-wide leading-none mt-1">
                {recordDate}
              </BodyText>
            </div>
          </div>

          {/* Doc No */}
          {(docNo || docLabel) && (
            <div className="hidden lg:flex flex-col">
              <BodyText as="span" className="text-xs font-medium text-gray-400 leading-tight">
                {docLabel}
              </BodyText>
              <BodyText as="span" className="text-sm font-medium text-primary-600 uppercase tracking-wide leading-none mt-1">
                {docNo || '--'}
              </BodyText>
            </div>
          )}
        </div>
      </div>

      {/* ── Right: Action Buttons ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Presence (show on md+) */}
        <div className="hidden md:flex mr-2">
          <ActiveUserPresence users={presenceUsers} myId={presenceMyId} />
        </div>
        {/* Inquiry button — Moved to Left */}
        {onInquiry && (
          <Button
            variant="outline"
            onClick={onInquiry}
            icon={TbSearch}
          >
            สอบถาม
          </Button>
        )}

        {/* Left actions (custom, e.g. InquiryButton) */}
        {leftActions}

        {/* Void / Close button */}
        {onVoid && !isNew && (
          <Button
            variant="danger"
            onClick={onVoid}
          >
            {voidLabel}
          </Button>
        )}

        {/* Extra actions */}
        {extraActions}

        {/* Receive Payment Button */}
        {onReceivePayment && (
          <Button
            variant="outline"
            onClick={onReceivePayment}
            icon={TbCreditCard}
          >
            รับชำระ
          </Button>
        )}

        {/* Print Tax Invoice Button */}
        {onPrintTaxInvoice && (
          <Button
            variant="outline"
            onClick={onPrintTaxInvoice}
            icon={TbPrinter}
          >
            พิมพ์ใบกำกับภาษี
          </Button>
        )}

        {/* Divider */}
        <div className="w-px h-5 bg-gray-200" />

        {/* New button — same style as Save button */}
        {onNew && (
          <Button
            variant={newLabel === 'ยกเลิกรายการ' ? 'danger-solid' : 'dark'}
            onClick={onNew}
            icon={newIcon}
          >
            {newLabel}
          </Button>
        )}

        {/* Save button — solid black, hover orange */}
        {onSave && (
          <Button
            variant="dark"
            onClick={onSave}
            icon={TbDeviceFloppy}
          >
            {saveLabel}
          </Button>
        )}
      </div>
    </div>
  );
};

export default StickyFormHeader;
