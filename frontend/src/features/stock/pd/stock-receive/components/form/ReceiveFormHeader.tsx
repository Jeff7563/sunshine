import { Alert } from '@/utils/alerts/sweetalert';
import { Button } from '@/components';
import type { LookupColumn } from '@/components/forms/LookupModal';
import InquiryButton from '@/components/forms/InquiryButton';
import { TbBuildingWarehouse, TbPrinter, TbDownload, TbSearch } from 'react-icons/tb';
import {
  StockStickyFormHeader,
  STOCK_TOOLS_CATALOG,
  type StockNotifySaveConfig,
} from '@/features/stock/components/layout';
import type { PresenceUser } from '@/regionAPI/presence/queries';
import type { StockReceiveFormData, StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';
import { VEHICLE_CONDITION } from '@/regionAPI/st/st_stock_receive/constants';

interface ReceiveFormHeaderProps {
  formData: StockReceiveFormData;
  editingId: number | null;
  vehicleCount: number;
  userName: string;
  allItems: StockReceiveItem[];
  globalActive: Record<string, PresenceUser[]>;
  inquiryColumns: LookupColumn[];
  activeUsers: PresenceUser[];
  myPresenceId?: string;
  formatMetaDate: (dateStr?: string) => string;
  onSave: () => void | Promise<void>;
  onGoBack: () => void;
  onNew: () => void;
  onDraft: () => void;
  onDownloadTemplate: () => void;
  onSelectInquiry: (row: StockReceiveItem & { _originalStatus?: string }) => void;
}

/** header ของฟอร์มรับสินค้า: ปุ่มบันทึก/ใหม่/สอบถามเอกสารเดิม + เครื่องมือพิมพ์/ดาวน์โหลด template */
export default function ReceiveFormHeader({
  formData,
  editingId,
  vehicleCount,
  userName,
  allItems,
  globalActive,
  inquiryColumns,
  activeUsers,
  myPresenceId,
  formatMetaDate,
  onSave,
  onGoBack,
  onNew,
  onDraft,
  onDownloadTemplate,
  onSelectInquiry,
}: ReceiveFormHeaderProps) {
  const notifySave: StockNotifySaveConfig | undefined =
    formData.status === 'pending'
      ? {
          editingId,
          onCancel: onGoBack,
          onSubmit: onSave,
          onDraft,
          onBeforeSubmit: () => ({
            'เลขที่รับรถ': formData.receive_id || 'สร้างใหม่อัตโนมัติ',
            'วันที่รับรถ': formData.receive_date,
            'เจ้าหนี้': formData.creditor_name || '-',
            'เลขที่ใบส่งของ': formData.delivery_no || '-',
            'วันที่ใบส่งของ': formData.delivery_date || '-',
            'เลขที่ใบกำกับ/Invoice': formData.invoice_no || '-',
            'วันที่ใบกำกับ/Invoice': formData.invoice_date || '-',
            'ผู้ออกใบกำกับ': formData.invoice_issuer_name || '-',
            'สภาพรถ':
              formData.condition === 'new'
                ? VEHICLE_CONDITION.NEW
                : formData.condition === 'used'
                  ? VEHICLE_CONDITION.USED
                  : formData.condition || '-',
            'แหล่งที่มา': formData.source_from || '-',
            'หมายเหตุ': formData.remark || '-',
            'จำนวนรถ': `${vehicleCount || 0} คัน`,
          }),
          formData,
        }
      : undefined;

  return (
    <StockStickyFormHeader
      title="บันทึกรับรถเข้าสต็อก"
      icon={TbBuildingWarehouse}
      topOffset="top-0"
      onBack={onGoBack}
      notifySave={notifySave}
      onNew={onNew}
      recorderName={formData.created_by || userName || '-'}
      recordDate={formatMetaDate(formData.created_date) || '-'}
      docNo={formData.receive_id || '--'}
      docLabel="Receive ID"
      saveLabel="บันทึกข้อมูล"
      newLabel="เพิ่มรายการใหม่"
      toolsScope="stock-receive"
      toolsFullCatalog={STOCK_TOOLS_CATALOG}
      toolsCatalog={[
        {
          id: 'print-form',
          label: 'พิมพ์ Form',
          icon: TbPrinter,
          onClick: () => Alert.info('กำลังพิมพ์เอกสาร...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'),
        },
        {
          id: 'download-template',
          label: 'ดาวน์โหลด Template',
          icon: TbDownload,
          onClick: onDownloadTemplate,
        },
      ]}
      leftActions={
        <InquiryButton
          title="ค้นหาเอกสารรับรถ"
          columns={inquiryColumns}
          data={(allItems || []).map((item) => {
            const activeUsersOnItem = globalActive[item.receive_id] || [];
            const editingUser = activeUsersOnItem.find((u) => u.status === 'editing');

            let displayStatus =
              item.status === 'pending'
                ? 'รอดำเนินการ'
                : item.status === 'received'
                  ? 'รับเข้าสต็อกแล้ว'
                  : item.status === 'cancelled'
                    ? 'ยกเลิก'
                    : item.status;

            if (editingUser) {
              displayStatus = `กำลังแก้ไขโดย [${editingUser.name}]`;
            }

            return {
              ...item,
              _originalStatus: item.status,
              status: displayStatus,
            };
          })}
          onSelect={onSelectInquiry}
          lazy={false}
          customTrigger={(onClick) => (
            <Button variant="outline" onClick={onClick} icon={TbSearch}>
              สอบถาม
            </Button>
          )}
        />
      }
      onCancel={onGoBack}
      activeUsers={activeUsers}
      myPresenceId={myPresenceId}
    />
  );
}
