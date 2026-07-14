/**
 * SalesStickyFormHeader — ERP sticky top bar for sales pages
 * McLaren: Deep black (0A0A0A) header, orange primary button, gray secondary
 * 
 * Implements scroll transition matching /stock/receive
 */

import React, { useState, useEffect } from 'react';
import type { IconType } from 'react-icons';
import { TbArrowLeft, TbDeviceFloppy, TbFileText, TbPlus, TbSearch, TbCreditCard, TbPrinter, TbX } from 'react-icons/tb';
import PageHeader from '@/components/layout/PageHeader';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { Button } from '@/components';
import ActiveUserPresence from '@/components/data-display/ActiveUserPresence';
import { usePresence } from '@/regionAPI/presence/queries';
import NotifySave, { type NotifySaveHeaderConfig } from '@/components/notifysave/NotifySave';
import { CustomizableToolsDropdown, type ToolCatalogItem, type ToolDefinition } from '@/components';

/** @deprecated Use NotifySaveHeaderConfig from @/components/notifysave/NotifySave */
export type SalesNotifySaveConfig = NotifySaveHeaderConfig;
export type { ToolCatalogItem, ToolDefinition };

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
  /** รายการเครื่องมือที่หน้านี้ใช้งานได้จริง (พิมพ์ ฯลฯ) — ผู้ใช้เลือกเองได้ว่าจะปักหมุดตัวไหนไว้ในปุ่ม dropdown */
  toolsCatalog?: ToolCatalogItem[];
  /** รายการเครื่องมือ "ทั้งหมดในโมดูล" ไว้ให้เลือกในหน้าต่างจัดการ — ถ้าไม่ส่งมาจะเห็นได้แค่ toolsCatalog ของหน้านี้ */
  toolsFullCatalog?: ToolDefinition[];
  /** คีย์เฉพาะหน้า/เอกสาร ใช้แยกการตั้งค่าเครื่องมือของผู้ใช้แต่ละหน้าออกจากกัน (จำเป็นเมื่อส่ง toolsCatalog) */
  toolsScope?: string;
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
  toolsCatalog,
  toolsFullCatalog,
  toolsScope,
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
    pageKey,
    account?.branch_name,
    account?.department,
    account?.acc_user,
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
  const draftTriggerId = `${saveTriggerId}-draft`;
  const showSaveButton = Boolean(notifySave || onSave);
  const handleHeaderSave = notifySave
    ? () => document.getElementById(saveTriggerId)?.click()
    : onSave;
  const handleHeaderDraft = () => document.getElementById(draftTriggerId)?.click();

  const mobileBtnClass = '!px-2.5 sm:!px-4';
  const nonScrolledWidthClass = fullWidth
    ? 'w-full px-4 sm:px-5 lg:px-6 rounded-none'
    : 'w-full max-w-[1600px] mx-auto px-4 sm:px-5 rounded-xl sm:rounded-2xl';

  return (
    <>
      {isScrolled && <div className="h-[108px] sm:h-[76px] w-full shrink-0" />}
      <div 
        className={`
          ${isScrolled 
            ? 'fixed top-0 left-0 lg:left-[72px] right-0 z-[100] px-4 sm:px-5 lg:px-6 rounded-none animate-in slide-in-from-top-2' 
            : `relative z-30 ${nonScrolledWidthClass}`
          } 
          bg-white/90 backdrop-blur-xl border border-zinc-200 shadow-sm 
          py-3 sm:py-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between shrink-0 transition-all duration-300
        `}
      >
        {/* Left: Back + Title */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 [&_h2]:text-base sm:[&_h2]:text-xl">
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

          <div className="hidden sm:block h-5 w-px bg-gray-200 shrink-0" />
          <PageHeader icon={icon} title={title} />
        </div>

        {/* Right: Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 justify-end w-full sm:w-auto">
          <div className="hidden sm:flex pr-4 mr-2 border-r border-gray-200">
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
              title="สอบถาม"
              aria-label="สอบถาม"
              className={mobileBtnClass}
            >
              <span className="hidden sm:inline">สอบถาม</span>
            </Button>
          )}

          {leftActions}

          {onVoid && !isNew && (
            <Button
              variant="danger"
              onClick={onVoid}
            >
              {voidLabel}
            </Button>
          )}

          {((toolsCatalog && toolsCatalog.length > 0) || (toolsFullCatalog && toolsFullCatalog.length > 0)) && (
            <CustomizableToolsDropdown
              catalog={toolsCatalog ?? []}
              fullCatalog={toolsFullCatalog}
              scope={toolsScope ?? title}
            />
          )}

          {onCancel && (
            <Button
              variant="dark-danger"
              onClick={onCancel}
              icon={TbX}
              title="ยกเลิก"
              aria-label="ยกเลิก"
              className={mobileBtnClass}
            >
              <span className="hidden sm:inline">ยกเลิก</span>
            </Button>
          )}

          {onVoid && !isNew && (
            <Button
              variant="danger"
              onClick={onVoid}
              title={voidLabel}
              aria-label={voidLabel}
              className={mobileBtnClass}
            >
              <span className="sm:hidden">ปิด</span>
              <span className="hidden sm:inline">{voidLabel}</span>
            </Button>
          )}

          {extraActions}

          {onReceivePayment && (
            <Button
              variant="outline"
              onClick={onReceivePayment}
              icon={TbCreditCard}
              title="รับชำระ"
              aria-label="รับชำระ"
              className={mobileBtnClass}
            >
              <span className="hidden sm:inline">รับชำระ</span>
            </Button>
          )}

          {onPrintTaxInvoice && (
            <Button
              variant="outline"
              onClick={onPrintTaxInvoice}
              icon={TbPrinter}
              title="พิมพ์ใบกำกับภาษี"
              aria-label="พิมพ์ใบกำกับภาษี"
              className={mobileBtnClass}
            >
              <span className="hidden sm:inline">พิมพ์ใบกำกับภาษี</span>
            </Button>
          )}

          <div className="hidden sm:block w-px h-5 bg-gray-200" />

          {onNew && (
            <Button
              variant={newLabel === 'ยกเลิกรายการ' ? 'danger-solid' : 'dark'}
              onClick={onNew}
              icon={newIcon}
              title={newLabel}
              aria-label={newLabel}
              className={mobileBtnClass}
            >
              <span className="hidden sm:inline">{newLabel}</span>
            </Button>
          )}

          {notifySave?.onDraft && (
            <Button
              variant="dark"
              onClick={handleHeaderDraft}
              icon={TbFileText}
              title={notifySave.draftLabel ?? 'บันทึกฉบับร่าง'}
              aria-label={notifySave.draftLabel ?? 'บันทึกฉบับร่าง'}
              className={mobileBtnClass}
            >
              <span className="hidden sm:inline">{notifySave.draftLabel ?? 'บันทึกฉบับร่าง'}</span>
            </Button>
          )}

          {showSaveButton && (
            <Button
              variant="dark"
              onClick={handleHeaderSave}
              icon={TbDeviceFloppy}
              title={saveLabel}
              aria-label={saveLabel}
              className={mobileBtnClass}
            >
              <span className="hidden sm:inline">{saveLabel}</span>
            </Button>
          )}
        </div>
      </div>

      {notifySave && (
        <NotifySave
          hideButtons
          triggerId={saveTriggerId}
          draftTriggerId={draftTriggerId}
          editingId={notifySave.editingId}
          onCancel={notifySave.onCancel}
          onSubmit={notifySave.onSubmit}
          onDraft={notifySave.onDraft}
          formData={notifySave.formData}
          onBeforeSubmit={notifySave.onBeforeSubmit}
          draftLabel={notifySave.draftLabel}
          draftConfirmTitle={notifySave.draftConfirmTitle}
          draftConfirmDescription={notifySave.draftConfirmDescription}
        disabled={notifySave.disabled}
        ConfirmModalComponent={notifySave.ConfirmModalComponent}
      />
    )}
    </>
  );
};

export default SalesStickyFormHeader;
