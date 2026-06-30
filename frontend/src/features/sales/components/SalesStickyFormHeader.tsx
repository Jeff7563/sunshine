/**
 * SalesStickyFormHeader — ERP sticky top bar for sales pages
 * McLaren: Deep black (0A0A0A) header, orange primary button, gray secondary
 * 
 * Implements scroll transition matching /stock/receive
 */

import React, { useState, useEffect } from 'react';
import type { IconType } from 'react-icons';
import { TbArrowLeft, TbDeviceFloppy, TbPlus, TbSearch, TbCreditCard, TbPrinter, TbX } from 'react-icons/tb';
import PageHeader from '@/components/layout/PageHeader';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Button } from '@/components';
import ActiveUserPresence from '@/components/data-display/ActiveUserPresence';
import { usePresence } from '@/regionAPI/presence/hook';
import NotifySave, { type NotifySaveHeaderConfig } from '@/components/notifysave/NotifySave';

/** @deprecated Use NotifySaveHeaderConfig from @/components/notifysave/NotifySave */
export type SalesNotifySaveConfig = NotifySaveHeaderConfig;

interface SalesStickyFormHeaderProps {
  title: string;
  icon: IconType;
  onBack: () => void;
  /** @deprecated Prefer `notifySave` — header save will trigger NotifySave confirm flow. */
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
  sticky?: boolean;
  fullWidth?: boolean;
  onCancel?: () => void;
  activeUsers?: any[];
  myPresenceId?: string;
}

const SalesStickyFormHeader: React.FC<SalesStickyFormHeaderProps> = ({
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
  sticky = true,
  fullWidth = false,
  onCancel,
  activeUsers: propsActiveUsers,
  myPresenceId: propsMyPresenceId,
}) => {
  const { account } = useAuth();
  const [scrollY, setScrollY] = useState(0);

  // Generate a page key from path to sync active users presence
  const pageKey = typeof window !== 'undefined'
    ? `sales-${window.location.pathname.replace(/\//g, '-').replace(/^-|-$/g, '')}`
    : `sales-${title.replace(/\s+/g, '-').toLowerCase()}`;

  const { users: internalActiveUsers, myId: internalMyId } = usePresence(
    account?.acc_user || 'Guest',
    pageKey
  );

  const displayActiveUsers = propsActiveUsers || internalActiveUsers;
  const displayMyId = propsMyPresenceId || String(account?.acc_id || internalMyId);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isScrolled = sticky && scrollY > 140;

  const saveTriggerId = notifySave?.triggerId ?? 'notifysave-submit-btn';
  const showSaveButton = Boolean(notifySave || onSave);
  const handleHeaderSave = notifySave
    ? () => document.getElementById(saveTriggerId)?.click()
    : onSave;

  return (
    <>
      {isScrolled && <div className="h-[76px] w-full shrink-0" />}
      <div 
        className={`
          ${isScrolled 
            ? 'fixed top-0 left-[72px] right-0 z-[100] px-6 rounded-none animate-in slide-in-from-top-2' 
            : 'relative z-30 ' + (fullWidth ? 'w-full px-6 rounded-none' : 'max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 rounded-2xl')
          } 
          bg-white/90 backdrop-blur-xl border border-zinc-200 shadow-sm 
          py-3.5 flex items-center justify-between gap-4 shrink-0 transition-all duration-300
        `}
      >
        {/* Left: Back + Title */}
        <div className="flex items-center gap-4 min-w-0">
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
          <PageHeader icon={icon} title={title} />
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="pr-4 mr-2 border-r border-gray-200">
            <ActiveUserPresence 
              users={displayActiveUsers || []} 
              myId={displayMyId} 
              myCode={account?.acc_user || ''} 
            />
          </div>

          {onInquiry && (
            <Button
              variant="outline"
              onClick={onInquiry}
              icon={TbSearch}
            >
              สอบถาม
            </Button>
          )}

          {leftActions}

          {onCancel && (
            <Button
              variant="dark-danger"
              onClick={onCancel}
              icon={TbX}
            >
              ยกเลิก
            </Button>
          )}

          {onVoid && !isNew && (
            <Button
              variant="danger"
              onClick={onVoid}
            >
              {voidLabel}
            </Button>
          )}

          {extraActions}

          {onReceivePayment && (
            <Button
              variant="outline"
              onClick={onReceivePayment}
              icon={TbCreditCard}
            >
              รับชำระ
            </Button>
          )}

          {onPrintTaxInvoice && (
            <Button
              variant="outline"
              onClick={onPrintTaxInvoice}
              icon={TbPrinter}
            >
              พิมพ์ใบกำกับภาษี
            </Button>
          )}

          <div className="w-px h-5 bg-gray-200" />

          {onNew && (
            <Button
              variant={newLabel === 'ยกเลิกรายการ' ? 'danger-solid' : 'dark'}
              onClick={onNew}
              icon={newIcon}
            >
              {newLabel}
            </Button>
          )}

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

export default SalesStickyFormHeader;
