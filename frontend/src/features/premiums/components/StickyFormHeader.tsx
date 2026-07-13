import React from 'react';
import { TbPrinter } from 'react-icons/tb';
import type { IconType } from 'react-icons';
import { Alert } from '@/utils/alerts/sweetalert';
import {
  StockStickyFormHeader,
  type StockNotifySaveConfig,
  type ToolCatalogItem,
} from '@/features/stock/components/layout';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { usePresence } from '@/regionAPI/presence/queries';
import { PREMIUMS_TOOLS_CATALOG } from './premiumsToolsCatalog';

/**
 * Sticky form header สำหรับโมดูล premiums
 * ใช้ layout/พฤติกรรมเดียวกับ stock/receive (StockStickyFormHeader)
 *
 * รับ props แบบหลวมเพื่อรองรับหน้าเก่าที่ส่ง breadcrumbs/onExit/className ฯลฯ
 */
const StickyFormHeader = (props: Record<string, any>) => {
  const { account } = useAuth();
  const currentUser = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim()
    : localStorage.getItem('userName') || localStorage.getItem('user_name') || 'ผู้ใช้งาน';
  const pageKey = typeof window !== 'undefined' ? window.location.pathname : 'premiums';
  const presence = usePresence(currentUser, pageKey);

  const {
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
    voidLabel,
    isNew,
    recorderName,
    recordDate,
    docNo,
    docLabel,
    saveLabel,
    newLabel,
    newIcon,
    extraActions,
    toolsCatalog,
    toolsFullCatalog,
    toolsScope,
    leftActions,
    topOffset,
    sticky,
    fullWidth,
    onCancel,
    activeUsers,
    myPresenceId,
  } = props as {
    title: string;
    icon: IconType;
    onBack: () => void;
    onSave?: () => void;
    notifySave?: StockNotifySaveConfig;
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
    toolsCatalog?: ToolCatalogItem[];
    toolsFullCatalog?: typeof PREMIUMS_TOOLS_CATALOG;
    toolsScope?: string;
    leftActions?: React.ReactNode;
    topOffset?: string;
    sticky?: boolean;
    fullWidth?: boolean;
    onCancel?: () => void;
    activeUsers?: unknown[];
    myPresenceId?: string;
  };

  const defaultToolsCatalog: ToolCatalogItem[] = [
    {
      id: 'print-form',
      label: 'พิมพ์ Form',
      icon: TbPrinter,
      onClick: () => Alert.info('กำลังพิมพ์เอกสาร...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'),
    },
  ];

  return (
    <StockStickyFormHeader
      title={title}
      icon={icon}
      onBack={onBack}
      onSave={onSave}
      notifySave={notifySave}
      onNew={onNew}
      onInquiry={onInquiry}
      onVoid={onVoid}
      onReceivePayment={onReceivePayment}
      onPrintTaxInvoice={onPrintTaxInvoice}
      voidLabel={voidLabel}
      isNew={isNew}
      recorderName={recorderName}
      recordDate={recordDate}
      docNo={docNo}
      docLabel={docLabel}
      saveLabel={saveLabel ?? 'บันทึกข้อมูล'}
      newLabel={newLabel ?? 'เพิ่มรายการใหม่'}
      newIcon={newIcon}
      extraActions={extraActions}
      leftActions={leftActions}
      topOffset={topOffset}
      sticky={sticky}
      fullWidth={fullWidth}
      onCancel={onCancel ?? onBack}
      activeUsers={(activeUsers as any[]) ?? presence.users}
      myPresenceId={myPresenceId ?? String(account?.acc_id || '')}
      toolsScope={toolsScope ?? pageKey}
      toolsFullCatalog={toolsFullCatalog ?? PREMIUMS_TOOLS_CATALOG}
      toolsCatalog={toolsCatalog ?? defaultToolsCatalog}
    />
  );
};

export default StickyFormHeader;
