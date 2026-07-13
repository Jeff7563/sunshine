import type { VehicleLifecycleEventStatus } from '@/features/stock/tf/stock-transfer/lib/vehicleLifecycleTypes';

/** ป้ายสถานะเอกสารโอนย้าย (StockTransferItem.status) ใช้ใน TransferHistoryContainer/TransferHistoryView */
export const getTransferStatusLabel = (status?: string): string => {
  switch (status) {
    case 'pending':
      return 'รออนุมัติ';
    case 'approved':
      return 'อนุมัติแล้ว';
    case 'received':
      return 'รับโอนแล้ว';
    case 'completed':
      return 'เสร็จสิ้น';
    case 'cancelled':
      return 'ยกเลิก';
    default:
      return status || '-';
  }
};

/** ป้ายประเภทการโอนย้าย (transfer_type) ใช้ใน TransferHistoryContainer/TransferHistoryView */
export const getTransferTypeLabel = (transferType?: string): string => {
  if (transferType === 'warehouse') return 'โอนระหว่างคลัง';
  if (transferType === 'branch') return 'โอนระหว่างสาขา';
  return transferType || '-';
};

/** ป้ายสถานะ event ใน vehicle lifecycle timeline (VehicleLifecycleEventStatus) ใช้ใน LifecycleDetailModal/LifecycleTimeline */
export const getLifecycleEventStatusLabel = (status: VehicleLifecycleEventStatus): string => {
  switch (status) {
    case 'completed':
      return 'เสร็จสิ้น';
    case 'pending':
      return 'รอดำเนินการ';
    case 'in_progress':
      return 'กำลังดำเนินการ';
    case 'rejected':
      return 'ปฏิเสธ';
    case 'cancelled':
      return 'ยกเลิก';
    default:
      return 'ข้อมูล';
  }
};
