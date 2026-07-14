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

import React, { useState, useEffect } from 'react';
import type { IconType } from 'react-icons';
import { TbArrowLeft, TbDeviceFloppy, TbFileText, TbPlus, TbSearch, TbCreditCard, TbPrinter, TbX } from 'react-icons/tb';
import PageHeader from '@/components/layout/PageHeader';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { Button } from '@/components';
import ActiveUserPresence from '@/components/data-display/ActiveUserPresence';
import NotifySave, { type NotifySaveHeaderConfig } from '@/components/notifysave/NotifySave';
import { CustomizableToolsDropdown, type ToolCatalogItem, type ToolDefinition } from '@/components';

export type StockNotifySaveConfig = NotifySaveHeaderConfig;
export type { ToolCatalogItem, ToolDefinition };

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
  /** รายการเครื่องมือที่หน้านี้ใช้งานได้จริง (พิมพ์ ฯลฯ) — ผู้ใช้เลือกเองได้ว่าจะปักหมุดตัวไหนไว้ในปุ่ม dropdown */
  toolsCatalog?: ToolCatalogItem[];
  /** รายการเครื่องมือ "ทั้งหมดในโมดูล" ไว้ให้เลือกในหน้าต่างจัดการ — ถ้าไม่ส่งมาจะเห็นได้แค่ toolsCatalog ของหน้านี้ */
  toolsFullCatalog?: ToolDefinition[];
  /** คีย์เฉพาะหน้า/เอกสาร ใช้แยกการตั้งค่าเครื่องมือของผู้ใช้แต่ละหน้าออกจากกัน (จำเป็นเมื่อส่ง toolsCatalog) */
  toolsScope?: string;
  leftActions?: React.ReactNode;
  topOffset?: string;
  sticky?: boolean;
  fullWidth?: boolean;
  onCancel?: () => void;
  activeUsers?: any[];
  myPresenceId?: string;
}

const StockStickyFormHeader: React.FC<StickyFormHeaderProps> = ({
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
  activeUsers,
  myPresenceId,
}) => {
  const { account } = useAuth();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  // You can adjust this threshold based on where the header normally sits
  const isScrolled = sticky && scrollY > 140;

  const saveTriggerId = notifySave?.triggerId ?? 'notifysave-submit-btn';
  const draftTriggerId = `${saveTriggerId}-draft`;
  const showSaveButton = Boolean(notifySave || onSave);
  const handleHeaderSave = notifySave
    ? () => document.getElementById(saveTriggerId)?.click()
    : onSave;
  const handleHeaderDraft = () => document.getElementById(draftTriggerId)?.click();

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
        <div className="pr-4 mr-2 border-r border-gray-200">
          <ActiveUserPresence users={activeUsers || []} myId={String(account?.acc_id || myPresenceId || '')} myCode={account?.acc_user || ''} />
        </div>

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

        {/* Void / Close button */}
        {onVoid && !isNew && (
          <Button
            variant="danger"
            onClick={onVoid}
          >
            {voidLabel}
          </Button>
        )}

        {/* Tools dropdown */}
        {((toolsCatalog && toolsCatalog.length > 0) || (toolsFullCatalog && toolsFullCatalog.length > 0)) && (
          <CustomizableToolsDropdown
            catalog={toolsCatalog ?? []}
            fullCatalog={toolsFullCatalog}
            scope={toolsScope ?? title}
          />
        )}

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

        {/* Draft button — solid black, hover orange */}
        {notifySave?.onDraft && (
          <Button
            variant="dark"
            onClick={handleHeaderDraft}
            icon={TbFileText}
          >
            {notifySave.draftLabel ?? 'บันทึกฉบับร่าง'}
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

export default StockStickyFormHeader;
