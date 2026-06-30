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
import { TbArrowLeft, TbDeviceFloppy, TbPlus, TbSearch, TbCreditCard, TbPrinter, TbX } from 'react-icons/tb';
import PageHeader from './PageHeader';
import { useAuth } from '@/features/auth/hooks/useAuth';
import Button from '../forms/Button';
import ActiveUserPresence from '../data-display/ActiveUserPresence';
import NotifySave, { type NotifySaveHeaderConfig } from '@/components/notifysave/NotifySave';

interface StickyFormHeaderProps {
  title: string;
  icon: IconType;
  onBack: () => void;
  /** @deprecated Prefer `notifySave` */
  onSave?: () => void;
  notifySave?: NotifySaveHeaderConfig;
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
  onCancel?: () => void;
  activeUsers?: any[];
}

const StickyFormHeader: React.FC<StickyFormHeaderProps> = ({
  title,
  icon,
  onBack,
  onSave,
  notifySave,
  onNew,
  onInquiry,
  onVoid,
  onReceivePayment,
  onPrintTaxInvoice,
  voidLabel = 'ปิดใบงาน',
  isNew = true,
  recorderName: _recorderName = '-',
  recordDate: _recordDate = '-',
  docNo: _docNo = '--',
  docLabel: _docLabel = 'DOC NO.',
  saveLabel = 'บันทึกข้อมูล',
  newLabel = 'เริ่มรายการใหม่',
  newIcon = TbPlus,
  extraActions,
  leftActions,
  topOffset = 'top-[97px]',
  sticky = true,
  fullWidth = false,
  onCancel,
  activeUsers,
}) => {
  const { account } = useAuth();

  const saveTriggerId = notifySave?.triggerId ?? 'notifysave-submit-btn';
  const showSaveButton = Boolean(notifySave || onSave);
  const handleHeaderSave = notifySave
    ? () => document.getElementById(saveTriggerId)?.click()
    : onSave;

  return (
    <>
    <div 
      className={`
        ${sticky ? `sticky ${topOffset}` : 'relative'} 
        z-30 bg-white/90 backdrop-blur-xl border border-zinc-200 shadow-sm 
        ${fullWidth ? 'w-full px-6 rounded-none' : 'max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 rounded-2xl'} 
        py-3.5 flex items-center justify-between gap-4 shrink-0 transition-all duration-300
      `}
    >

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

        <div className="h-5 w-px bg-gray-200 shrink-0" />

        {/* Page header (breadcrumbs removed as requested) */}
        <PageHeader icon={icon} title={title} />
      </div>

      {/* ── Right: Action Buttons ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 shrink-0">
        
        {/* Active Users Presence */}
        {activeUsers && activeUsers.length > 0 && (
          <div className="pr-4 mr-2 border-r border-gray-200">
            <ActiveUserPresence users={activeUsers} myId={String(account?.acc_id || '')} myCode={account?.acc_user || ''} />
          </div>
        )}

        {/* Inquiry button */}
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

        {/* Cancel button */}
        {onCancel && (
          <Button
            variant="dark-danger"
            onClick={onCancel}
            icon={TbX}
          >
            ยกเลิก
          </Button>
        )}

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
        {showSaveButton && (
          <Button
            variant="dark"
            onClick={handleHeaderSave}
            icon={TbDeviceFloppy}
          >
            {saveLabel}
          </Button>
        )}
      </div>
    </div>

    {notifySave && (
      <NotifySave
        hideButtons
        triggerId={saveTriggerId}
        editingId={notifySave.editingId}
        onCancel={notifySave.onCancel}
        onSubmit={notifySave.onSubmit}
        formData={notifySave.formData}
        onBeforeSubmit={notifySave.onBeforeSubmit}
        disabled={notifySave.disabled}
        ConfirmModalComponent={notifySave.ConfirmModalComponent}
      />
    )}
    </>
  );
};

export default StickyFormHeader;
