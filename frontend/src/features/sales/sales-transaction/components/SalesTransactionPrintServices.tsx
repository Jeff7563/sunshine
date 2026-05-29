/**
 * Sales Transaction Print Services Component
 *
 * Handles various print document generation for sales transactions
 * Uses ActionSpeedDial for print action selection
 */

import { Alert } from '@/utils/sweetalert';
import type { ActionType } from '@/components/types';

export interface SalesTransactionPrintActionsProps {
  transactionId?: string | number;
  disabled?: boolean;
}

/**
 * Handle print action execution
 */
export const executePrintAction = (action: ActionType, transactionId?: string | number) => {
  if (!transactionId) {
    Alert.error('ไม่พบข้อมูล', 'No data found in this item');
    return;
  }

  switch (action) {
    case 'print_form':
      Alert.info('พิมพ์ใบทะเบียน', 'กำลังพิมพ์เอกสารใบทะเบียน...');
      break;
    case 'receipt':
      Alert.info('พิมพ์ใบเสร็จ', 'กำลังพิมพ์เอกสารใบเสร็จรับเงิน...');
      break;
    case 'tax_invoice':
      Alert.info('พิมพ์ใบกำกับภาษี', 'กำลังพิมพ์เอกสารใบกำกับภาษี...');
      break;
    case 'delivery_note':
      Alert.info('พิมพ์ใบส่งมอบ', 'กำลังพิมพ์เอกสารใบส่งมอบ...');
      break;
    case 'approval_sale':
      Alert.info('พิมพ์ใบอนุมัติการขาย', 'กำลังพิมพ์เอกสารใบอนุมัติการขาย...');
      break;
    case 'lease_agreement':
      Alert.info('พิมพ์หนังสือสัญญาเช่าซื้อ', 'กำลังพิมพ์เอกสารหนังสือสัญญา...');
      break;
    case 'installment_table':
      Alert.info('พิมพ์ตารางค่างวด', 'กำลังพิมพ์เอกสารตารางค่างวด...');
      break;
    case 'export_excel':
      Alert.info('ส่งออก Excel', 'กำลังสร้างไฟล์ Excel...');
      break;
    default:
      Alert.info('พิมพ์เอกสาร', 'กำลังเตรียมไฟล์เอกสาร...');
  }
};

/**
 * Available print actions for sales transaction
 */
export const SALES_TRANSACTION_PRINT_ACTIONS: ActionType[] = [
  'print_form',
  'receipt',
  'tax_invoice',
  'delivery_note',
  'approval_sale',
  'lease_agreement',
  'installment_table',
  'export_excel',
];
